import { useEffect, useState } from 'react'
import { TASK_TYPES } from '../constants'
import { fetchTasks, addTask, updateTask } from '../api'

const emptyForm = { type: 'reading', title: '', description: '' }

export default function TasksManager({ studentId, teacherId }) {
  const [tasks, setTasks] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const reload = () => fetchTasks(studentId).then(setTasks)

  useEffect(() => {
    setTasks(null)
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId])

  const createTask = async () => {
    if (!form.title.trim()) {
      setMessage({ type: 'error', text: 'Title is required' })
      return
    }
    setSaving(true)
    try {
      await addTask({ studentId, type: form.type, title: form.title.trim(), description: form.description.trim(), createdBy: teacherId })
      setForm(emptyForm)
      setMessage({ type: 'success', text: '✓ Task assigned' })
      setTimeout(() => setMessage(null), 3000)
      await reload()
    } catch {
      setMessage({ type: 'error', text: 'Error assigning task. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async (task, changes) => {
    await updateTask(task.id, changes)
    await reload()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Assign task
        </h3>

        <div className="form-group">
          <label>Type</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TASK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            placeholder="Ej: Read chapter 3"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Details for the student..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="button-row">
          <button type="button" onClick={createTask} disabled={saving}>
            {saving ? 'Saving...' : 'Assign task'}
          </button>
        </div>
        {message && <div className={message.type}>{message.text}</div>}
      </div>

      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
          Tasks
        </h3>
        <div className="data-list">
          {!tasks || tasks.length === 0 ? (
            <p style={{ color: '#999', fontSize: '13px' }}>Sin tareas asignadas</p>
          ) : (
            tasks.map((t) => {
              const typeInfo = TASK_TYPES.find((tt) => tt.value === t.type)
              return (
                <div className="data-item" key={t.id}>
                  <div className="data-item-title">{typeInfo?.emoji} {t.title}</div>
                  {t.description && <div className="data-item-text">{t.description}</div>}
                  <div className="form-row" style={{ marginTop: '8px' }}>
                    <select
                      value={t.status}
                      onChange={(e) => handleUpdate(t, { status: e.target.value })}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In progress</option>
                      <option value="graded">Graded</option>
                    </select>
                    {t.status === 'graded' && (
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Grade"
                        value={t.grade ?? ''}
                        onChange={(e) => handleUpdate(t, { grade: Number(e.target.value) })}
                      />
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Comment"
                    style={{ marginTop: '8px' }}
                    defaultValue={t.comment || ''}
                    onBlur={(e) => {
                      if (e.target.value !== (t.comment || '')) handleUpdate(t, { comment: e.target.value })
                    }}
                  />
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
