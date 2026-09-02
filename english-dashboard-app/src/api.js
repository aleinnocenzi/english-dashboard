import { supabase, isSupabaseConfigured } from './supabaseClient'

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Falta configurar Supabase. Copia .env.example a .env.local y define VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.',
    )
  }
}

// ---------- students / profiles ----------

export async function fetchAllStudents() {
  ensureConfigured()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'student')
    .order('display_name', { ascending: true })
  if (error) throw error
  return data.map(fromDbStudent)
}

export async function updateStudentProfile(studentId, changes) {
  ensureConfigured()
  const payload = {}
  if (changes.level !== undefined) payload.level = changes.level
  if (changes.hoursGoal !== undefined) payload.hours_goal = changes.hoursGoal

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', studentId)
    .select()
    .single()
  if (error) throw error
  return fromDbStudent(data)
}

function fromDbStudent(row) {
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

// ---------- grades ----------

export async function fetchGrades(studentId) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('grades')
    .select('*')
    .eq('student_id', studentId)
    .order('lesson_date', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromDbGrade)
}

export async function addGrade(grade) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('grades')
    .insert({
      student_id: grade.studentId,
      reading: grade.reading,
      speaking: grade.speaking,
      writing: grade.writing,
      listening: grade.listening,
      attitude: grade.attitude,
      homework_done: grade.homeworkDone,
      homework_grade: grade.homeworkDone ? grade.homeworkGrade : null,
      comment: grade.comment || null,
      duration_hours: grade.durationHours,
      lesson_date: grade.lessonDate,
      created_by: grade.createdBy,
    })
    .select()
    .single()
  if (error) throw error
  return fromDbGrade(data)
}

function fromDbGrade(row) {
  return {
    id: row.id,
    studentId: row.student_id,
    reading: row.reading,
    speaking: row.speaking,
    writing: row.writing,
    listening: row.listening,
    attitude: row.attitude,
    homeworkDone: row.homework_done,
    homeworkGrade: row.homework_grade,
    comment: row.comment,
    durationHours: Number(row.duration_hours),
    lessonDate: row.lesson_date,
    createdAt: row.created_at,
  }
}

// ---------- tasks ----------

export async function fetchTasks(studentId) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map(fromDbTask)
}

export async function addTask(task) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      student_id: task.studentId,
      type: task.type,
      title: task.title,
      description: task.description || null,
      created_by: task.createdBy,
    })
    .select()
    .single()
  if (error) throw error
  return fromDbTask(data)
}

export async function updateTask(id, changes) {
  ensureConfigured()
  const payload = { updated_at: new Date().toISOString() }
  if (changes.status !== undefined) payload.status = changes.status
  if (changes.grade !== undefined) payload.grade = changes.grade
  if (changes.comment !== undefined) payload.comment = changes.comment

  const { data, error } = await supabase.from('tasks').update(payload).eq('id', id).select().single()
  if (error) throw error
  return fromDbTask(data)
}

function fromDbTask(row) {
  return {
    id: row.id,
    studentId: row.student_id,
    type: row.type,
    title: row.title,
    description: row.description,
    status: row.status,
    grade: row.grade,
    comment: row.comment,
    createdAt: row.created_at,
  }
}

// ---------- stars / rewards (read-only for the client, maintained by DB triggers) ----------

const emptyStars = {
  readingStars: 0,
  writingStars: 0,
  listeningStars: 0,
  attitudeStars: 0,
  totalStars: 0,
}

const emptyRewards = { gems: 0, purpleGems: 0 }

export async function fetchStars(studentId) {
  ensureConfigured()
  const { data, error } = await supabase.from('stars').select('*').eq('student_id', studentId).maybeSingle()
  if (error) throw error
  return data ? fromDbStars(data) : emptyStars
}

export async function fetchRewards(studentId) {
  ensureConfigured()
  const { data, error } = await supabase.from('rewards').select('*').eq('student_id', studentId).maybeSingle()
  if (error) throw error
  return data ? fromDbRewards(data) : emptyRewards
}

function fromDbStars(row) {
  return {
    readingStars: Number(row.reading_stars),
    writingStars: Number(row.writing_stars),
    listeningStars: Number(row.listening_stars),
    attitudeStars: Number(row.attitude_stars),
    totalStars: Number(row.total_stars),
  }
}

function fromDbRewards(row) {
  return { gems: row.gems, purpleGems: row.purple_gems }
}

// ---------- readings / exercises (shared content, teacher-managed) ----------

export async function fetchReadingsAndExercises() {
  ensureConfigured()
  const [readingsRes, exercisesRes] = await Promise.all([
    supabase.from('readings').select('*').order('reading', { ascending: true }).order('session', { ascending: true }),
    supabase.from('exercises').select('*').order('created_at', { ascending: true }),
  ])
  if (readingsRes.error) throw readingsRes.error
  if (exercisesRes.error) throw exercisesRes.error
  return {
    readings: readingsRes.data.map(fromDbReading),
    exercises: exercisesRes.data.map(fromDbExercise),
  }
}

export async function upsertReading(reading) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('readings')
    .upsert(
      {
        reading: reading.reading,
        session: reading.session,
        idioma: reading.idioma,
        title: reading.title,
        text: reading.text,
      },
      { onConflict: 'reading,session' },
    )
    .select()
    .single()
  if (error) throw error
  return fromDbReading(data)
}

export async function addExercise(exercise) {
  ensureConfigured()
  const { data, error } = await supabase
    .from('exercises')
    .insert({
      reading: exercise.reading,
      session: exercise.session,
      type: exercise.type,
      description: exercise.description,
      class_date: new Date().toLocaleDateString('es-ES'),
    })
    .select()
    .single()
  if (error) throw error
  return fromDbExercise(data)
}

export async function updateExercise(id, changes) {
  ensureConfigured()
  const payload = {}
  if (changes.type !== undefined) payload.type = changes.type
  if (changes.description !== undefined) payload.description = changes.description

  const { data, error } = await supabase.from('exercises').update(payload).eq('id', id).select().single()
  if (error) throw error
  return fromDbExercise(data)
}

function fromDbReading(row) {
  return {
    id: row.id,
    reading: row.reading,
    session: row.session,
    idioma: row.idioma,
    title: row.title,
    text: row.text,
  }
}

function fromDbExercise(row) {
  return {
    id: row.id,
    reading: row.reading,
    session: row.session,
    type: row.type,
    description: row.description,
    date: row.class_date,
  }
}
