import { useEffect, useState } from 'react'
import { fetchGrades, fetchTasks, fetchStars, fetchRewards, fetchReadingsAndExercises } from '../api'
import { totalHours, GRADE_CATEGORIES, TASK_TYPES } from '../constants'
import ProgressBar from './ProgressBar'
import RewardsSummary from './RewardsSummary'

const TASK_STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In progress',
  graded: 'Graded',
}

export default function StudentDashboard({ profile }) {
  const [grades, setGrades] = useState(null)
  const [tasks, setTasks] = useState(null)
  const [stars, setStars] = useState(null)
  const [rewards, setRewards] = useState(null)
  const [content, setContent] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      fetchGrades(profile.id),
      fetchTasks(profile.id),
      fetchStars(profile.id),
      fetchRewards(profile.id),
      fetchReadingsAndExercises(),
    ])
      .then(([g, t, s, r, c]) => {
        setGrades(g)
        setTasks(t)
        setStars(s)
        setRewards(r)
        setContent(c)
      })
      .catch((err) => setError(err.message || 'No se pudo cargar la información'))
  }, [profile.id])

  if (error) {
    return (
      <div className="card">
        <p className="error">Error al cargar los datos: {error}</p>
      </div>
    )
  }

  if (!grades) {
    return (
      <div className="card">
        <p style={{ color: '#666', fontSize: '14px' }}>Cargando...</p>
      </div>
    )
  }

  const hours = totalHours(grades)

  return (
    <div className="card">
      <div className="student-name">
        {profile.emoji} My Progress — {profile.displayName}
      </div>

      <ProgressBar label="Hours completed" value={hours} max={profile.hoursGoal} suffix="hours" />
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{profile.level || '—'}</div>
          <div className="stat-label">Current level</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{grades.length}</div>
          <div className="stat-label">Lessons graded</div>
        </div>
      </div>

      <div className="section-title" style={{ marginTop: '25px' }}>✨ My Rewards</div>
      <RewardsSummary stars={stars} rewards={rewards} />

      <div className="section-title" style={{ marginTop: '25px' }}>📊 My Grades</div>
      <div className="data-list">
        {grades.length === 0 ? (
          <p style={{ color: '#999', fontSize: '13px' }}>Sin calificaciones aún</p>
        ) : (
          grades.map((g) => (
            <div className="data-item" key={g.id}>
              <div className="data-item-title">{g.lessonDate}</div>
              <div className="data-item-text">
                {GRADE_CATEGORIES.map((c) => `${c.emoji} ${c.label}: ${g[c.key]}/100`).join('  ')}
              </div>
              <div className="data-item-text">
                📝 Homework: {g.homeworkDone ? `Yes (${g.homeworkGrade ?? '—'}/100)` : 'No'}
              </div>
              {g.comment && <div className="data-item-text">💬 {g.comment}</div>}
            </div>
          ))
        )}
      </div>

      <div className="section-title" style={{ marginTop: '25px' }}>📚 My Tasks</div>
      <div className="data-list">
        {tasks.length === 0 ? (
          <p style={{ color: '#999', fontSize: '13px' }}>Sin tareas asignadas</p>
        ) : (
          tasks.map((t) => {
            const typeInfo = TASK_TYPES.find((tt) => tt.value === t.type)
            return (
              <div className="data-item" key={t.id}>
                <div className="data-item-title">
                  {typeInfo?.emoji} {t.title} — {TASK_STATUS_LABELS[t.status]}
                </div>
                {t.description && <div className="data-item-text">{t.description}</div>}
                {t.status === 'graded' && (
                  <div className="data-item-text">Grade: {t.grade ?? '—'}/100</div>
                )}
                {t.comment && <div className="data-item-text">💬 {t.comment}</div>}
              </div>
            )
          })
        )}
      </div>

      <div className="reading-section">
        <div className="section-title">📖 Readings</div>
        {content.readings.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#999' }}>Sin lecturas cargadas aún</p>
        ) : (
          content.readings.map((reading) => {
            const relatedExercises = content.exercises.filter(
              (e) => e.reading === reading.reading && e.session === reading.session,
            )
            return (
              <div className="reading-item" key={reading.id}>
                <div className="reading-title">
                  Lectura {reading.reading} - Sesión {reading.session}: {reading.title}
                </div>
                <div className="reading-text">{reading.text}</div>
                {relatedExercises.length > 0 && (
                  <div className="exercises-list">
                    <strong style={{ color: '#333' }}>Ejercicios:</strong>
                    {relatedExercises.map((e) => (
                      <div className="exercise-item" key={e.id}>
                        <strong>{e.type}:</strong> {e.description.substring(0, 100)}...
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
