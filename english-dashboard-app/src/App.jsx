import { useEffect, useState } from 'react'
import './App.css'
import { STUDENTS } from './constants'
import { fetchAllData } from './api'
import StudentSelector from './components/StudentSelector'
import Dashboard from './components/Dashboard'
import PasswordModal from './components/PasswordModal'
import AdminPanel from './components/AdminPanel'

function App() {
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [currentStudentId, setCurrentStudentId] = useState(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [adminPassword, setAdminPassword] = useState(null)

  useEffect(() => {
    fetchAllData()
      .then(setData)
      .catch((err) => setLoadError(err.message || 'No se pudo cargar la información'))
  }, [])

  const currentStudent = STUDENTS.find((s) => s.id === currentStudentId)

  return (
    <>
      <div className="header">
        <h1>🌍 English Learning</h1>
        <p>Curso de 4 meses • A1 Level</p>
      </div>

      <div className="container">
        <StudentSelector currentStudent={currentStudentId} onSelect={setCurrentStudentId} />

        {loadError && (
          <div className="card">
            <p className="error">Error al cargar los datos: {loadError}</p>
          </div>
        )}

        {!loadError && !data && (
          <div className="card">
            <p style={{ color: '#666', fontSize: '14px' }}>Cargando...</p>
          </div>
        )}

        {data && currentStudent && (
          <Dashboard
            student={currentStudent}
            classes={data.classes}
            readings={data.readings}
            exercises={data.exercises}
          />
        )}
      </div>

      <button type="button" className="admin-toggle" onClick={() => setShowPasswordModal(true)}>
        ⚙️
      </button>

      {showPasswordModal && (
        <PasswordModal
          onSuccess={(password) => {
            setAdminPassword(password)
            setShowPasswordModal(false)
          }}
          onClose={() => setShowPasswordModal(false)}
        />
      )}

      {adminPassword && data && (
        <AdminPanel
          password={adminPassword}
          data={data}
          onDataChange={setData}
          onClose={() => setAdminPassword(null)}
        />
      )}
    </>
  )
}

export default App
