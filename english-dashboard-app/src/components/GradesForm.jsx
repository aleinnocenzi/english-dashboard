import { useState } from 'react'
import { GRADE_CATEGORIES } from '../constants'
import { addGrade } from '../api'

const emptyScores = { reading: 50, speaking: 50, writing: 50, listening: 50, attitude: 50 }

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export default function GradesForm({ studentId, teacherId, onSaved }) {
  const [scores, setScores] = useState(emptyScores)
  const [homeworkDone, setHomeworkDone] = useState(false)
  const [homeworkGrade, setHomeworkGrade] = useState(100)
  const [durationHours, setDurationHours] = useState(1)
  const [lessonDate, setLessonDate] = useState(todayIso())
  const [comment, setComment] = useState('')
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    setMessage(null)
    try {
      await addGrade({
        studentId,
        ...scores,
        homeworkDone,
        homeworkGrade,
        durationHours: Number(durationHours) || 1,
        lessonDate,
        comment: comment.trim(),
        createdBy: teacherId,
      })
      setScores(emptyScores)
      setHomeworkDone(false)
      setHomeworkGrade(100)
      setDurationHours(1)
      setLessonDate(todayIso())
      setComment('')
      setMessage({ type: 'success', text: '✓ Grades saved' })
      setTimeout(() => setMessage(null), 3000)
      onSaved?.()
    } catch {
      setMessage({ type: 'error', text: 'Error saving. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '15px', color: '#333' }}>
        Grade this lesson
      </h3>

      {GRADE_CATEGORIES.map((c) => (
        <div className="form-group" key={c.key}>
          <label>
            {c.emoji} {c.label}: {scores[c.key]}/100
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={scores[c.key]}
            onChange={(e) => setScores({ ...scores, [c.key]: Number(e.target.value) })}
          />
        </div>
      ))}

      <div className="form-group">
        <label>Homework</label>
        <div className="checkbox-group">
          <div className="checkbox-item">
            <input
              type="checkbox"
              id="homework-done"
              checked={homeworkDone}
              onChange={(e) => setHomeworkDone(e.target.checked)}
            />
            <label htmlFor="homework-done" style={{ margin: 0 }}>Did homework</label>
          </div>
        </div>
        {homeworkDone && (
          <input
            type="number"
            min="0"
            max="100"
            style={{ marginTop: '10px' }}
            placeholder="Homework grade (0-100)"
            value={homeworkGrade}
            onChange={(e) => setHomeworkGrade(Number(e.target.value))}
          />
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Lesson date</label>
          <input type="date" value={lessonDate} onChange={(e) => setLessonDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Duration (hours)</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={durationHours}
            onChange={(e) => setDurationHours(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Comment</label>
        <textarea
          placeholder="Excellent participation..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

      <div className="button-row">
        <button type="button" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save grades'}
        </button>
      </div>
      {message && <div className={message.type}>{message.text}</div>}
    </div>
  )
}
