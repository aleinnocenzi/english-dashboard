import { useEffect, useState } from 'react'
import './App.css'
import { isSupabaseConfigured } from './supabaseClient'
import { subscribeToAuth, getSession, fetchMyProfile, signOut } from './auth'
import Login from './components/Login'
import StudentDashboard from './components/StudentDashboard'
import MomDashboard from './components/MomDashboard'
import TeacherPanel from './components/TeacherPanel'

function App() {
  const [session, setSession] = useState(undefined) // undefined = not checked yet, null = signed out
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError(
        'Falta configurar Supabase. Copia .env.example a .env.local y define VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.',
      )
      return
    }

    getSession().then(setSession).catch((err) => setError(err.message))
    return subscribeToAuth(setSession)
  }, [])

  useEffect(() => {
    if (!session) {
      setProfile(null)
      return
    }
    fetchMyProfile()
      .then(setProfile)
      .catch((err) => setError(err.message || 'No se pudo cargar el perfil'))
  }, [session])

  return (
    <>
      <div className="header">
        <h1>🌍 English Learning</h1>
        <p>Curso de 4 meses</p>
      </div>

      <div className="container">
        {error && (
          <div className="card">
            <p className="error">Error: {error}</p>
          </div>
        )}

        {!error && session === undefined && (
          <div className="card">
            <p style={{ color: '#666', fontSize: '14px' }}>Cargando...</p>
          </div>
        )}

        {!error && session === null && <Login />}

        {!error && session && !profile && (
          <div className="card">
            <p style={{ color: '#666', fontSize: '14px' }}>Cargando perfil...</p>
          </div>
        )}

        {!error && session && profile && (
          <>
            {profile.role === 'student' && <StudentDashboard profile={profile} />}
            {profile.role === 'mom' && <MomDashboard />}
            {profile.role === 'teacher' && <TeacherPanel teacherId={profile.id} />}
          </>
        )}
      </div>

      {session && (
        <button type="button" className="admin-toggle" onClick={() => signOut()} title="Cerrar sesión">
          🚪
        </button>
      )}
    </>
  )
}

export default App
