import { useEffect, useState } from 'react'
import { EXERCISE_TYPES } from '../constants'
import { fetchReadingsAndExercises, addExercise, updateExercise } from '../api'

const emptyForm = { reading: '', session: '', type: 'comprehension', description: '' }

export default function ExercisesTab() {
  const [exercises, setExercises] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const reload = () => fetchReadingsAndExercises().then((d) => setExercises(d.exercises))

  useEffect(() => {
    reload()
  }, [])

  const saveExercise = async () => {
    const readingNum = parseInt(form.reading, 10)
    const sessionNum = parseInt(form.session, 10)

    if (!readingNum || !sessionNum || !form.type || !form.description) {
      setMessage({ type: 'error', text: 'Completa todos los campos' })
      return
    }

    setSaving(true)
    try {
      if (editingId) {
        await updateExercise(editingId, { type: form.type, description: form.description })
        setMessage({ type: 'success', text: '✓ Ejercicio actualizado' })
      } else {
        await addExercise({
          reading: readingNum,
          session: sessionNum,
          type: form.type,
          description: form.description,
        })
        setMessage({ type: 'success', text: '✓ Ejercicio guardado' })
      }

      setForm(emptyForm)
      setEditingId(null)
      setTimeout(() => setMessage(null), 3000)
      await reload()
    } catch {
      setMessage({ type: 'error', text: 'Error al guardar. Intenta de nuevo.' })
    } finally {
      setSaving(false)
    }
  }

  const editExercise = (exercise) => {
    setEditingId(exercise.id)
    setForm({
      reading: String(exercise.reading),
      session: String(exercise.session),
      type: exercise.type,
      description: exercise.description,
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const allExercises = exercises
    ? [...exercises].sort((a, b) => a.reading - b.reading || a.session - b.session)
    : []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          {editingId ? 'Editar Ejercicio' : 'Agregar Ejercicio'}
        </h3>

        <div className="form-row">
          <div className="form-group">
            <label>Lectura (1-16)</label>
            <input
              type="number"
              min="1"
              max="16"
              value={form.reading}
              disabled={Boolean(editingId)}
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
              disabled={Boolean(editingId)}
              onChange={(e) => setForm({ ...form, session: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Tipo de Ejercicio</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {EXERCISE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Descripción/Enunciado del Ejercicio</label>
          <textarea
            placeholder="Describe el ejercicio o pega el enunciado completo..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="button-row">
          <button type="button" onClick={saveExercise} disabled={saving}>
            {saving ? 'Guardando...' : editingId ? 'Actualizar Ejercicio' : 'Guardar Ejercicio'}
          </button>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={cancelEdit}>
              Cancelar edición
            </button>
          )}
        </div>
        {message && <div className={message.type}>{message.text}</div>}
      </div>

      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Ejercicios Guardados (clic para editar)
        </h3>
        <div className="data-list">
          {allExercises.length === 0 ? (
            <p style={{ color: '#999', fontSize: '13px' }}>Sin ejercicios guardados</p>
          ) : (
            allExercises.map((exercise) => (
              <div
                className="data-item"
                key={exercise.id}
                style={{ cursor: 'pointer' }}
                onClick={() => editExercise(exercise)}
              >
                <div className="data-item-title">
                  L{exercise.reading}S{exercise.session} - {exercise.type}
                </div>
                <div className="data-item-text">
                  {exercise.description.substring(0, 70)}...
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
