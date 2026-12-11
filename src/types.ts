export type CefrLevel = 'A2' | 'B1' | 'B2' | 'C1'
export type SkillType = 'grammar' | 'vocabulary' | 'reading' | 'listening'
export type TaskType =
  | 'gv-dialogue'
  | 'complete-text'
  | 'sentence-order'
  | 'choose-heading'
  | 'comprehension'
  | 'listening-mcq'

export interface StudyQuestion {
  id: string
  source: string
  skill: SkillType
  taskType: TaskType
  level: CefrLevel
  num: number
  page: number
  title: string
  instruction: string
  turns?: string[]
  passage?: string
  openingSentence?: string
  sentences?: Record<'A' | 'B' | 'C', string>
  question?: string
  options?: Record<string, string>
  audioUrl?: string
  localAudio?: string
  audioFile?: string
  transcript?: string[]
  correctKey: string
  answerText?: string
  answerSource?: 'verified_slide' | 'inferred_from_passage'
  explanation?: string
}

export interface ListeningLab {
  id: string
  title: string
  page: number
  slideImage: string
  answerImage?: string
  secondaryImage?: string
  prompt: string
  symptomsVerified?: string[]
  gapFills: Array<{ sentence: string; answer: string }>
}

export interface StrategyPoint {
  heading: string
  detail: string
}

export interface DiscourseCategory {
  name: string
  markers: string[]
  function: string
  example: string
}

export interface StrategyModule {
  id: string
  skill: 'reading' | 'listening' | 'grammar'
  level: CefrLevel
  title: string
  source: string
  summary: string
  points?: StrategyPoint[]
  categories?: DiscourseCategory[]
  annotatedPassage?: {
    title: string
    text: string
  }
}

export interface StrategiesDataset {
  campusTarget: {
    course: string
    lecturer: string
    meetings: number
    minAttendancePercent: number
    gradingWeights: Array<{ label: string; percent: number }>
    certificationRule: {
      targetScore: number
      targetCefr: string
      maxAttempts: number
      requirement: string
      fallback: string
    }
  }
  testMechanics: {
    totalDurationMinutes: number
    scaleMin: number
    scaleMax: number
    cefrBands: Array<{ cefr: string; range: string; min: number; max: number }>
    sections: Array<{
      name: string
      part: number
      realQuestions: number
      breakdown: string
      recommendedMinutes: number
      notes: string
    }>
    adaptiveRules: Array<{
      gvScore: string
      pathway: string
      maxTotalScore: number
    }>
  }
  modules: StrategyModule[]
}

export interface AttemptRecord {
  questionId: string
  selected: string
  isCorrect: boolean
  updatedAt: string
}

export interface MockTestResult {
  id: string
  finishedAt: string
  gvScore: number
  readingScore: number
  listeningScore: number
  totalScore: number
  uncappedTotal: number
  maxAllowedScore: number
  cefrBand: string
  pathway: 'Lowest' | 'Breakthrough+' | 'Threshold+' | 'Vantage+'
  passedCampusTarget: boolean
  durationSeconds: number
}

export interface UserProgress {
  attempts: Record<string, AttemptRecord>
  bookmarks: string[]
  completedStrategies: string[]
  mockHistory: MockTestResult[]
  theme: 'light' | 'dark'
}
