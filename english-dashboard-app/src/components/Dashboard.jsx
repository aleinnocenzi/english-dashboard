import { MAX_CLASSES, calcClassPoints } from '../constants'
import StarsDisplay from './StarsDisplay'

export default function Dashboard({ student, studentData }) {
  const classes = studentData.classes || []
  const readings = studentData.readings || []
  const exercises = studentData.exercises || []

  const totalClasses = classes.length
  const completedPercent = Math.round((totalClasses / MAX_CLASSES) * 100)

  let totalReading = 0
  let totalSpeaking = 0
  let totalGrammar = 0
  let totalVocabulary = 0
  let totalPoints = 0

  classes.forEach((cls) => {
    totalReading += cls.readingStars || 0
    totalSpeaking += cls.speakingStars || 0
    totalGrammar += cls.grammarStars || 0
    totalVocabulary += cls.vocabularyStars || 0
    totalPoints += calcClassPoints(cls)
  })

  return (
    <div className="dashboard active">
      <div className="card">
        <div className="student-name">{student.greeting}</div>

        <div className="progress-section">
          <div className="progress-label">{student.progressLabel}</div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${completedPercent}%` }} />
          </div>
          <div className="progress-text">
            <span>{completedPercent}</span>
            {student.progressSuffix}
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{totalClasses}</div>
            <div className="stat-label">{student.classesLabel}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{Math.max(0, totalPoints)}</div>
            <div className="stat-label">{student.pointsLabel}</div>
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <div className="stars-row">
            <div className="stars-label">{student.starsLabels.reading}</div>
            <StarsDisplay count={totalReading} />
          </div>
          <div className="stars-row">
            <div className="stars-label">{student.starsLabels.speaking}</div>
            <StarsDisplay count={totalSpeaking} />
          </div>
          <div className="stars-row">
            <div className="stars-label">{student.starsLabels.grammar}</div>
            <StarsDisplay count={totalGrammar} />
          </div>
          <div className="stars-row">
            <div className="stars-label">{student.starsLabels.vocabulary}</div>
            <StarsDisplay count={totalVocabulary} />
          </div>
        </div>

        <div className="reading-section">
          <div className="section-title">{student.readingsSectionTitle}</div>
          {readings.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#999' }}>{student.noReadingsText}</p>
          ) : (
            readings.map((reading) => {
              const relatedExercises = exercises.filter(
                (e) => e.reading === reading.reading && e.session === reading.session,
              )
              return (
                <div className="reading-item" key={`${reading.reading}-${reading.session}`}>
                  <div className="reading-title">
                    Lectura {reading.reading} - Sesión {reading.session}: {reading.title}
                  </div>
                  <div className="reading-text">{reading.text}</div>
                  {relatedExercises.length > 0 && (
                    <div className="exercises-list">
                      <strong style={{ color: '#333' }}>Ejercicios:</strong>
                      {relatedExercises.map((e, idx) => (
                        <div className="exercise-item" key={idx}>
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
    </div>
  )
}
