export const HOURS_GOAL_DEFAULT = 600
export const TASKS_PER_GEM = 3
export const ATTITUDE_STARS_PER_PURPLE_GEM = 15
export const MAX_STARS_PER_CATEGORY = 5

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export const GRADE_CATEGORIES = [
  { key: 'reading', emoji: '📖', label: 'Reading' },
  { key: 'speaking', emoji: '🎤', label: 'Speaking' },
  { key: 'writing', emoji: '✍️', label: 'Writing' },
  { key: 'listening', emoji: '👂', label: 'Listening' },
  { key: 'attitude', emoji: '😊', label: 'Attitude' },
]

export const TASK_TYPES = [
  { value: 'reading', emoji: '📖', label: 'Reading' },
  { value: 'video', emoji: '🎬', label: 'Video' },
  { value: 'quiz', emoji: '📝', label: 'Quiz' },
]

export const EXERCISE_TYPES = [
  { value: 'comprehension', label: 'Comprensión de lectura' },
  { value: 'vocabulary', label: 'Vocabulario' },
  { value: 'grammar', label: 'Gramática' },
  { value: 'speaking', label: 'Speaking practice' },
  { value: 'writing', label: 'Escritura' },
]

// Display-only helpers mirroring the DB's recompute_student_rewards() logic
// (see supabase/schema_v2.sql) — used for optimistic UI, the DB stays the
// source of truth on refetch.
export function starsFromScore(score) {
  return (score / 100) * MAX_STARS_PER_CATEGORY
}

export function totalHours(grades) {
  return grades.reduce((sum, g) => sum + (g.durationHours || 0), 0)
}

export function averageGrade(grades) {
  if (grades.length === 0) return 0
  const categories = ['reading', 'speaking', 'writing', 'listening', 'attitude']
  const sum = grades.reduce(
    (acc, g) => acc + categories.reduce((s, c) => s + (g[c] || 0), 0) / categories.length,
    0,
  )
  return Math.round(sum / grades.length)
}
