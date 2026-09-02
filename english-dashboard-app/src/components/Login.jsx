import { useState } from 'react'
import { PEOPLE, signIn } from '../auth'

export default function Login() {
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const handleSignIn = async () => {
    setSigningIn(true)
    setError('')
    try {
      await signIn(selectedPerson.id, password)
      // App re-renders automatically via subscribeToAuth once the session changes.
    } catch {
      setError('Contraseña incorrecta')
    } finally {
      setSigningIn(false)
    }
  }

  const closeModal = () => {
    setSelectedPerson(null)
    setPassword('')
    setError('')
  }

  return (
    <div className="card">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <p style={{ color: '#666', fontSize: '14px' }}>¿Quién eres?</p>
      </div>
      <div className="student-selector">
        {PEOPLE.map((person) => (
          <button
            key={person.id}
            type="button"
            className="student-button"
            onClick={() => setSelectedPerson(person)}
          >
            {person.emoji} {person.label}
          </button>
        ))}
      </div>

      {selectedPerson && (
        <div className="modal active">
          <div className="modal-content">
            <div className="modal-title">
              {selectedPerson.emoji} {selectedPerson.label}
            </div>
            <p style={{ color: '#666', fontSize: '13px', marginBottom: '15px' }}>Ingresa tu contraseña</p>
            <input
              type="password"
              placeholder="Contraseña"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSignIn()
              }}
            />
            {error && <div className="error">{error}</div>}
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button type="button" style={{ flex: 1 }} onClick={handleSignIn} disabled={signingIn}>
                {signingIn ? 'Entrando...' : 'Entrar'}
              </button>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={closeModal}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
