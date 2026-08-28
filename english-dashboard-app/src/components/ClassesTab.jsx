import { useState } from 'react'
import { calcClassPoints } from '../constants'
import { addClass } from '../api'
import StarsInput from './StarsInput'

const emptyForm = {
  student: '',
  reading: '',
  session: '',
  task1: true,
  task2: true,
  task3: false,
}

const emptyStars = { reading: 0, speaking: 0, grammar: 0, vocabulary: 0 }

export default function ClassesTab({ password, data, onDataChange }) {
  const [form, setForm] = useState(emptyForm)
  const [stars, setStars] = useState(emptyStars)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const saveClass = async () => {
    const readingNum = parseInt(form.reading, 10)
    const sessionNum = parseInt(form.session, 10)

    if (!form.student || !readingNum || !sessionNum) {
      setMessage({ type: 'error', text: 'Completa todos los campos' })
      return
    }

    setSaving(true)
    try {
      const newClass = await addClass(password, {
        student: form.student,
        reading: readingNum,
        session: sessionNum,
        readingStars: stars.reading || 0,
        speakingStars: stars.speaking || 0,
        grammarStars: stars.grammar || 0,
        vocabularyStars: stars.vocabulary || 0,
        tasks: [form.task1, form.task2, form.task3],
      })

      onDataChange((prev) => ({ ...prev, classes: [...prev.classes, newClass] }))

      setForm(emptyForm)
      setStars(emptyStars)
      setMessage({ type: 'success', text: '✓ Clase registrada' })
      setTimeout(() => setMessage(null), 3000)
    } catch {
      setMessage({ type: 'error', text: 'Error al guardar. Intenta de nuevo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Registrar Clase
        </h3>

        <div className="form-group">
          <label>Alumno</label>
          <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
            <option value="">Seleccionar...</option>
            <option value="hector">Héctor</option>
            <option value="ricardo">Ricardo</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Lectura (1-16)</label>
            <input
              type="number"
              min="1"
              max="16"
              placeholder="Ej: 1"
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
              placeholder="Ej: 1"
              value={form.session}
              onChange={(e) => setForm({ ...form, session: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label>READING - Estrellas (0-3)</label>
          <StarsInput value={stars.reading} onChange={(v) => setStars({ ...stars, reading: v })} />
        </div>

        <div className="form-group">
          <label>SPEAKING - Estrellas (0-3)</label>
          <StarsInput value={stars.speaking} onChange={(v) => setStars({ ...stars, speaking: v })} />
        </div>

        <div className="form-group">
          <label>GRAMMAR - Estrellas (0-3)</label>
          <StarsInput value={stars.grammar} onChange={(v) => setStars({ ...stars, grammar: v })} />
        </div>

        <div className="form-group">
          <label>VOCABULARY - Estrellas (0-3)</label>
          <StarsInput value={stars.vocabulary} onChange={(v) => setStars({ ...stars, vocabulary: v })} />
        </div>

        <div className="form-group">
          <label>Tareas</label>
          <div className="checkbox-group">
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="task1"
                checked={form.task1}
                onChange={(e) => setForm({ ...form, task1: e.target.checked })}
              />
              <label htmlFor="task1" style={{ margin: 0 }}>Tarea 1</label>
            </div>
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="task2"
                checked={form.task2}
                onChange={(e) => setForm({ ...form, task2: e.target.checked })}
              />
              <label htmlFor="task2" style={{ margin: 0 }}>Tarea 2</label>
            </div>
            <div className="checkbox-item">
              <input
                type="checkbox"
                id="task3"
                checked={form.task3}
                onChange={(e) => setForm({ ...form, task3: e.target.checked })}
              />
              <label htmlFor="task3" style={{ margin: 0 }}>Tarea 3</label>
            </div>
          </div>
        </div>

        <div className="button-row">
          <button type="button" onClick={saveClass} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar Clase'}
          </button>
        </div>
        {message && <div className={message.type}>{message.text}</div>}
      </div>

      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Historial de Clases
        </h3>
        <div className="data-list">
          {data.classes.length === 0 ? (
            <p style={{ color: '#999', fontSize: '13px' }}>Sin registros</p>
          ) : (
            data.classes.map((cls) => (
              <div className="data-item" key={cls.id}>
                <div className="data-item-title">
                  {cls.student === 'hector' ? 'Héctor' : 'Ricardo'} | L{cls.reading}S{cls.session}
                </div>
                <div className="data-item-text">
                  📖{cls.readingStars} 🎤{cls.speakingStars} 📝{cls.grammarStars} 📚{cls.vocabularyStars} | {calcClassPoints(cls)} pts
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
