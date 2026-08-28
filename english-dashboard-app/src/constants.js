export const ADMIN_PASSWORD = 'marifer2025'
export const MAX_CLASSES = 32
export const MAX_STARS_PER_TYPE = 3
export const LOCAL_STORAGE_KEY = 'englishDashboardData'

export const STUDENTS = [
  {
    id: 'hector',
    buttonLabel: '👦 Héctor',
    greeting: '🌈 ¡Hola Héctor!',
    progressLabel: 'Progreso del Curso',
    progressSuffix: '% completado',
    classesLabel: 'Clases completadas',
    pointsLabel: '🏆 Puntos totales',
    starsLabels: {
      reading: '📖 Reading',
      speaking: '🎤 Speaking',
      grammar: '📝 Grammar',
      vocabulary: '📚 Vocabulary',
    },
    readingsSectionTitle: '📖 Lecturas',
    noReadingsText: 'Sin lecturas cargadas aún',
  },
  {
    id: 'ricardo',
    buttonLabel: '👨 Ricardo',
    greeting: '⚡ Hey Ricardo!',
    progressLabel: 'Course Progress',
    progressSuffix: '% completed',
    classesLabel: 'Sessions completed',
    pointsLabel: 'Total points',
    starsLabels: {
      reading: 'READING',
      speaking: 'SPEAKING',
      grammar: 'GRAMMAR',
      vocabulary: 'VOCABULARY',
    },
    readingsSectionTitle: '📖 Readings',
    noReadingsText: 'No readings loaded yet',
  },
]

export const EXERCISE_TYPES = [
  { value: 'comprehension', label: 'Comprensión de lectura' },
  { value: 'vocabulary', label: 'Vocabulario' },
  { value: 'grammar', label: 'Gramática' },
  { value: 'speaking', label: 'Speaking practice' },
  { value: 'writing', label: 'Escritura' },
]

export const emptyStudentData = () => ({ classes: [], readings: [], exercises: [] })

export const defaultData = () => ({
  hector: emptyStudentData(),
  ricardo: emptyStudentData(),
})

export function calcTaskPoints(tasks) {
  return (tasks[0] ? 10 : -5) + (tasks[1] ? 10 : -5) + (tasks[2] ? 10 : -5)
}

export function calcClassPoints(cls) {
  const totalStars = cls.readingStars + cls.speakingStars + cls.grammarStars + cls.vocabularyStars
  return totalStars * 10 + calcTaskPoints(cls.tasks)
}
