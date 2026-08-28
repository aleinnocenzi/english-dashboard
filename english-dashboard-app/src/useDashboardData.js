import { useEffect, useState } from 'react'
import { LOCAL_STORAGE_KEY, defaultData } from './constants'

function loadData() {
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved)
    } catch {
      return defaultData()
    }
  }
  return defaultData()
}

export function useDashboardData() {
  const [data, setData] = useState(loadData)

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data))
  }, [data])

  return [data, setData]
}
