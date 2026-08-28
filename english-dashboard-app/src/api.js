import { supabase, isSupabaseConfigured } from './supabaseClient'

export async function fetchAllData() {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Falta configurar Supabase. Copia .env.example a .env.local y define VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.',
    )
  }

  const [classesRes, readingsRes, exercisesRes] = await Promise.all([
    supabase.from('classes').select('*').order('created_at', { ascending: true }),
    supabase.from('readings').select('*').order('reading', { ascending: true }).order('session', { ascending: true }),
    supabase.from('exercises').select('*').order('created_at', { ascending: true }),
  ])

  if (classesRes.error) throw classesRes.error
  if (readingsRes.error) throw readingsRes.error
  if (exercisesRes.error) throw exercisesRes.error

  return {
    classes: classesRes.data.map(fromDbClass),
    readings: readingsRes.data.map(fromDbReading),
    exercises: exercisesRes.data.map(fromDbExercise),
  }
}

export async function checkPassword(password) {
  if (!isSupabaseConfigured) {
    throw new Error('Falta configurar Supabase.')
  }

  const { data, error } = await supabase.rpc('check_admin_password', { p_password: password })
  if (error) throw error
  return data === true
}

export async function addClass(password, cls) {
  const { data, error } = await supabase.rpc('add_class', {
    p_password: password,
    p_student: cls.student,
    p_reading: cls.reading,
    p_session: cls.session,
    p_reading_stars: cls.readingStars,
    p_speaking_stars: cls.speakingStars,
    p_grammar_stars: cls.grammarStars,
    p_vocabulary_stars: cls.vocabularyStars,
    p_task1: cls.tasks[0],
    p_task2: cls.tasks[1],
    p_task3: cls.tasks[2],
    p_class_date: new Date().toLocaleDateString('es-ES'),
  })
  if (error) throw error
  return fromDbClass(data)
}

export async function upsertReading(password, reading) {
  const { data, error } = await supabase.rpc('upsert_reading', {
    p_password: password,
    p_reading: reading.reading,
    p_session: reading.session,
    p_idioma: reading.idioma,
    p_title: reading.title,
    p_text: reading.text,
  })
  if (error) throw error
  return fromDbReading(data)
}

export async function addExercise(password, exercise) {
  const { data, error } = await supabase.rpc('add_exercise', {
    p_password: password,
    p_reading: exercise.reading,
    p_session: exercise.session,
    p_type: exercise.type,
    p_description: exercise.description,
    p_class_date: new Date().toLocaleDateString('es-ES'),
  })
  if (error) throw error
  return fromDbExercise(data)
}

function fromDbClass(row) {
  return {
    id: row.id,
    student: row.student,
    reading: row.reading,
    session: row.session,
    readingStars: row.reading_stars,
    speakingStars: row.speaking_stars,
    grammarStars: row.grammar_stars,
    vocabularyStars: row.vocabulary_stars,
    tasks: [row.task1, row.task2, row.task3],
    date: row.class_date,
  }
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
