import { useState } from 'react'
import ClassesTab from './ClassesTab'
import ReadingsTab from './ReadingsTab'
import ExercisesTab from './ExercisesTab'

const TABS = [
  { id: 'clases', label: 'Clases' },
  { id: 'lecturas', label: 'Lecturas' },
  { id: 'ejercicios', label: 'Ejercicios' },
]

export default function AdminPanel({ data, setData, onClose }) {
  const [activeTab, setActiveTab] = useState('clases')

  return (
    <div className="admin-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div className="admin-header">Panel de Administración</div>
        <button type="button" className="btn-secondary" onClick={onClose}>Cerrar</button>
      </div>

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

      {activeTab === 'clases' && <ClassesTab data={data} setData={setData} />}
      {activeTab === 'lecturas' && <ReadingsTab data={data} setData={setData} />}
      {activeTab === 'ejercicios' && <ExercisesTab data={data} setData={setData} />}
    </div>
  )
}
