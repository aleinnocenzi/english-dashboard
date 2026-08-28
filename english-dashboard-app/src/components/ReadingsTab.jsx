import { useState } from 'react'

const emptyForm = { reading: '', session: '', idioma: 'es', title: '', text: '' }

export default function ReadingsTab({ data, setData }) {
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState(null)

  const saveReading = () => {
    const readingNum = parseInt(form.reading, 10)
    const sessionNum = parseInt(form.session, 10)

    if (!readingNum || !sessionNum || !form.title || !form.text) {
      setMessage({ type: 'error', text: 'Completa todos los campos' })
      return
    }

    const readingData = {
      reading: readingNum,
      session: sessionNum,
      title: form.title,
      text: form.text,
      idioma: form.idioma,
    }

    setData((prev) => {
      const next = { ...prev }
      ;['hector', 'ricardo'].forEach((student) => {
        const readings = [...next[student].readings]
        const existing = readings.findIndex((r) => r.reading === readingNum && r.session === sessionNum)
        if (existing >= 0) {
          readings[existing] = readingData
        } else {
          readings.push(readingData)
        }
        next[student] = { ...next[student], readings }
      })
      return next
    })

    setForm(emptyForm)
    setMessage({ type: 'success', text: '✓ Lectura guardada' })
    setTimeout(() => setMessage(null), 3000)
  }

  const allReadings = [...data.hector.readings].sort(
    (a, b) => a.reading - b.reading || a.session - b.session,
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Agregar/Editar Lectura
        </h3>

        <div className="form-row-3">
          <div className="form-group">
            <label>Lectura (1-16)</label>
            <input
              type="number"
              min="1"
              max="16"
              value={form.reading}
              onChange={(e) => setForm({ ...form, reading: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Sesión (1-2)</label>
            <input
              type="number"
              min="1"
              max="2"
              value={form.session}
              onChange={(e) => setForm({ ...form, session: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Idioma</label>
            <select value={form.idioma} onChange={(e) => setForm({ ...form, idioma: e.target.value })}>
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Título de la Lectura</label>
          <input
            type="text"
            placeholder="Ej: My Family"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Texto de la Lectura</label>
          <textarea
            placeholder="Pega el texto completo de la lectura aquí..."
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
          />
        </div>

        <div className="button-row">
          <button type="button" onClick={saveReading}>Guardar Lectura</button>
        </div>
        {message && <div className={message.type}>{message.text}</div>}
      </div>

      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Lecturas Guardadas
        </h3>
        <div className="data-list">
          {allReadings.length === 0 ? (
            <p style={{ color: '#999', fontSize: '13px' }}>Sin lecturas guardadas</p>
          ) : (
            allReadings.map((reading) => (
              <div className="data-item" key={`${reading.reading}-${reading.session}`}>
                <div className="data-item-title">
                  Lectura {reading.reading} - Sesión {reading.session}
                </div>
                <div className="data-item-text" style={{ marginBottom: '8px' }}>
                  <strong>{reading.title}</strong>
                  <br />
                  {reading.text.substring(0, 80)}...
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
