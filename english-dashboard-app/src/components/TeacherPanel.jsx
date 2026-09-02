import { useEffect, useState } from 'react'
import { fetchAllStudents, fetchStars, fetchRewards, updateStudentProfile } from '../api'
import { LEVELS } from '../constants'
import GradesForm from './GradesForm'
import TasksManager from './TasksManager'
import ReadingsTab from './ReadingsTab'
import ExercisesTab from './ExercisesTab'
import RewardsSummary from './RewardsSummary'

const TABS = [
  { id: 'grades', label: 'Grades' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'lecturas', label: 'Lecturas' },
  { id: 'ejercicios', label: 'Ejercicios' },
]

export default function TeacherPanel({ teacherId }) {
  const [students, setStudents] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [activeTab, setActiveTab] = useState('grades')
  const [stars, setStars] = useState(null)
  const [rewards, setRewards] = useState(null)

  useEffect(() => {
    fetchAllStudents().then((list) => {
      setStudents(list)
      if (list.length > 0) setSelectedId(list[0].id)
    })
  }, [])

  const selectedStudent = students?.find((s) => s.id === selectedId)

  const reloadRewards = () => {
    if (!selectedId) return
    fetchStars(selectedId).then(setStars)
    fetchRewards(selectedId).then(setRewards)
  }

  useEffect(() => {
    reloadRewards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const updateLevel = async (level) => {
    const updated = await updateStudentProfile(selectedId, { level })
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
  }

  if (!students) {
    return (
      <div className="admin-panel">
        <p style={{ color: '#666', fontSize: '14px' }}>Cargando...</p>
      </div>
    )
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">Teacher Panel</div>

      <div className="form-group">
        <label>Student</label>
        <select value={selectedId || ''} onChange={(e) => setSelectedId(e.target.value)}>
          {students.map((s) => (
            <option key={s.id} value={s.id}>{s.emoji} {s.displayName}</option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <div className="form-row" style={{ marginBottom: '20px' }}>
          <div className="form-group">
            <label>Level</label>
            <select value={selectedStudent.level || ''} onChange={(e) => updateLevel(e.target.value)}>
              <option value="">—</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            {stars && rewards && <RewardsSummary stars={stars} rewards={rewards} />}
          </div>
        </div>
      )}

      <div className="admin-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {selectedId && activeTab === 'grades' && (
        <GradesForm studentId={selectedId} teacherId={teacherId} onSaved={reloadRewards} />
      )}
      {selectedId && activeTab === 'tasks' && (
        <TasksManager studentId={selectedId} teacherId={teacherId} />
      )}
      {activeTab === 'lecturas' && <ReadingsTab />}
      {activeTab === 'ejercicios' && <ExercisesTab />}
    </div>
  )
}
