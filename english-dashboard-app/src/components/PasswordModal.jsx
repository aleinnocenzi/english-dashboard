import { useState } from 'react'
import { checkPassword } from '../api'

export default function PasswordModal({ onSuccess, onClose }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleCheck = async () => {
    setChecking(true)
    setError('')
    try {
      const valid = await checkPassword(password)
      if (valid) {
        const enteredPassword = password
        setPassword('')
        onSuccess(enteredPassword)
      } else {
        setError('Contraseña incorrecta')
      }
    } catch {
      setError('Error de conexión, intenta de nuevo')
    } finally {
      setChecking(false)
    }
  }

  const handleClose = () => {
    setPassword('')
    setError('')
    onClose()
  }

  return (
    <div className="modal active">
      <div className="modal-content">
        <div className="modal-title">Panel de Administración</div>
        <p style={{ color: '#666', fontSize: '13px', marginBottom: '15px' }}>Ingresa la contraseña</p>
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCheck()
          }}
        />
        {error && <div className="error">{error}</div>}
        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button type="button" style={{ flex: 1 }} onClick={handleCheck} disabled={checking}>
            {checking ? 'Verificando...' : 'Entrar'}
          </button>
          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={handleClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
