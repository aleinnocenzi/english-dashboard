import { useEffect, useState } from 'react'
import { fetchAllStudents, fetchGrades, fetchStars, fetchRewards } from '../api'
import { totalHours, averageGrade, GRADE_CATEGORIES } from '../constants'
import ProgressBar from './ProgressBar'
import RewardsSummary from './RewardsSummary'

export default function MomDashboard() {
  const [children, setChildren] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAllStudents()
      .then(async (students) => {
        const withData = await Promise.all(
          students.map(async (student) => {
            const [grades, stars, rewards] = await Promise.all([
              fetchGrades(student.id),
              fetchStars(student.id),
              fetchRewards(student.id),
            ])
            return { student, grades, stars, rewards }
          }),
        )
        setChildren(withData)
      })
      .catch((err) => setError(err.message || 'No se pudo cargar la información'))
  }, [])

  if (error) {
    return (
      <div className="card">
        <p className="error">Error al cargar los datos: {error}</p>
      </div>
    )
  }

  if (!children) {
    return (
      <div className="card">
        <p style={{ color: '#666', fontSize: '14px' }}>Cargando...</p>
      </div>
    )
  }

  const familyHours = children.reduce((sum, c) => sum + totalHours(c.grades), 0)
  const familyHoursGoal = children.reduce((sum, c) => sum + c.student.hoursGoal, 0)
  const allGrades = children.flatMap((c) => c.grades)
  const familyAverage = averageGrade(allGrades)
  const ranked = [...children].sort((a, b) => averageGrade(b.grades) - averageGrade(a.grades))

  return (
    <div className="card">
      <div className="student-name">👩 Family Summary</div>
      <ProgressBar label="Combined hours" value={familyHours} max={familyHoursGoal} suffix="hours" />
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{familyAverage}</div>
          <div className="stat-label">Family average grade</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{ranked[0]?.student.displayName || '—'}</div>
          <div className="stat-label">Doing best right now</div>
        </div>
      </div>

      {children.map(({ student, grades, stars, rewards }) => {
        const hours = totalHours(grades)
        const lastThree = grades.slice(0, 3)
        return (
          <div key={student.id} className="reading-item" style={{ marginTop: '20px' }}>
            <div className="student-name" style={{ fontSize: '18px' }}>
              {student.emoji} {student.displayName}{' '}
              <span style={{ fontSize: '13px', color: '#666' }}>({student.level || '—'})</span>
            </div>

            <ProgressBar label="Hours completed" value={hours} max={student.hoursGoal} suffix="hours" />
            <RewardsSummary stars={stars} rewards={rewards} />

            <div className="section-title">Last 3 grades</div>
            <div className="data-list">
              {lastThree.length === 0 ? (
                <p style={{ color: '#999', fontSize: '13px' }}>Sin calificaciones aún</p>
              ) : (
                lastThree.map((g) => (
                  <div className="data-item" key={g.id}>
                    <div className="data-item-title">{g.lessonDate}</div>
                    <div className="data-item-text">
                      {GRADE_CATEGORIES.map((c) => `${c.emoji} ${g[c.key]}`).join('  ')}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div style={{ fontSize: '13px', color: '#666', marginTop: '8px' }}>
              Overall average: <strong>{averageGrade(grades)}</strong>/100
            </div>
          </div>
        )
      })}
    </div>
  )
}
