import { STUDENTS } from '../constants'

export default function StudentSelector({ currentStudent, onSelect }) {
  return (
    <div className="card">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <p style={{ color: '#666', fontSize: '14px' }}>Selecciona tu nombre</p>
      </div>
      <div className="student-selector">
        {STUDENTS.map((student) => (
          <button
            key={student.id}
            type="button"
            className={`student-button${currentStudent === student.id ? ' selected' : ''}`}
            onClick={() => onSelect(student.id)}
          >
            {student.buttonLabel}
          </button>
        ))}
      </div>
    </div>
  )
}
