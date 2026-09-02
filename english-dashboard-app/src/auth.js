import { supabase, isSupabaseConfigured } from './supabaseClient'

// The login screen shows names, never emails — each person maps to a fixed
// Supabase Auth account created ahead of time in the Supabase dashboard
// (see supabase/schema_v2.sql for the exact emails to use).
export const PEOPLE = [
  { id: 'ricardo', label: 'Ricardo', emoji: '👦', email: 'ricardo.13@family.edu' },
  { id: 'leilany', label: 'Leilany', emoji: '👧', email: 'leilany.16@family.edu' },
  { id: 'hector', label: 'Héctor', emoji: '👦', email: 'hector.07@family.edu' },
  { id: 'mom', label: 'Mom', emoji: '👩', email: 'mama.03@family.edu' },
  { id: 'teacher', label: 'Teacher', emoji: '👨‍🏫', email: 'teacher@family.edu' },
]

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Falta configurar Supabase. Copia .env.example a .env.local y define VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.',
    )
  }
}

export async function signIn(personId, password) {
  ensureConfigured()
  const person = PEOPLE.find((p) => p.id === personId)
  if (!person) throw new Error('Usuario desconocido')

  const { data, error } = await supabase.auth.signInWithPassword({
    email: person.email,
    password,
  })
  if (error) throw error
  return data.session
}

export async function signOut() {
  ensureConfigured()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export function subscribeToAuth(callback) {
  ensureConfigured()
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => subscription.unsubscribe()
}

export async function getSession() {
  ensureConfigured()
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export async function fetchMyProfile() {
  ensureConfigured()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) throw userError
  if (!user) throw new Error('No hay sesión activa')

  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (error) throw error
  return fromDbProfile(data)
}

export function fromDbProfile(row) {
  return {
    id: row.id,
    role: row.role,
    displayName: row.display_name,
    emoji: row.emoji,
    age: row.age,
    level: row.level,
    hoursGoal: row.hours_goal,
  }
}
