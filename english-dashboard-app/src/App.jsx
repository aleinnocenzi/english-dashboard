import { useState } from 'react'
import './App.css'
import { STUDENTS } from './constants'
import { useDashboardData } from './useDashboardData'
import StudentSelector from './components/StudentSelector'
import Dashboard from './components/Dashboard'
import PasswordModal from './components/PasswordModal'
import AdminPanel from './components/AdminPanel'

function App() {
  const [data, setData] = useDashboardData()
  const [currentStudentId, setCurrentStudentId] = useState(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showAdminPanel, setShowAdminPanel] = useState(false)

  const currentStudent = STUDENTS.find((s) => s.id === currentStudentId)

  return (
    <>
      <div className="header">
        <h1>🌍 English Learning</h1>
        <p>Curso de 4 meses • A1 Level</p>
      </div>

      <div className="container">
        <StudentSelector currentStudent={currentStudentId} onSelect={setCurrentStudentId} />

        {currentStudent && (
          <Dashboard student={currentStudent} studentData={data[currentStudent.id]} />
        )}
      </div>

      <button type="button" className="admin-toggle" onClick={() => setShowPasswordModal(true)}>
        ⚙️
      </button>

      {showPasswordModal && (
        <PasswordModal
          onSuccess={() => {
            setShowPasswordModal(false)
            setShowAdminPanel(true)
          }}
          onClose={() => setShowPasswordModal(false)}
        />
      )}

      {showAdminPanel && (
        <AdminPanel data={data} setData={setData} onClose={() => setShowAdminPanel(false)} />
      )}
    </>
  )
}

export default App
