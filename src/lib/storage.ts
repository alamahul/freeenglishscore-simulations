import type { AttemptRecord, MockTestResult, UserProgress } from '../types'

const STORAGE_KEY = 'englishscore-study-progress-v1'

export const DEFAULT_PROGRESS: UserProgress = {
  attempts: {},
  bookmarks: [],
  completedStrategies: [],
  mockHistory: [],
  theme: 'light',
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROGRESS
    const parsed = JSON.parse(raw) as Partial<UserProgress>
    return {
      attempts: parsed.attempts ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedStrategies: Array.isArray(parsed.completedStrategies) ? parsed.completedStrategies : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Ignore storage quota failures silently
  }
}

export function recordAttempt(
  prev: UserProgress,
  questionId: string,
  selected: string,
  correctKey: string,
): UserProgress {
  const attempt: AttemptRecord = {
    questionId,
    selected,
    isCorrect: selected === correctKey,
    updatedAt: new Date().toISOString(),
  }
  return {
    ...prev,
    attempts: {
      ...prev.attempts,
      [questionId]: attempt,
    },
  }
}

export function toggleBookmark(prev: UserProgress, questionId: string): UserProgress {
  const exists = prev.bookmarks.includes(questionId)
  return {
    ...prev,
    bookmarks: exists
      ? prev.bookmarks.filter((id) => id !== questionId)
      : [...prev.bookmarks, questionId],
  }
}

export function toggleStrategyDone(prev: UserProgress, moduleId: string): UserProgress {
  const exists = prev.completedStrategies.includes(moduleId)
  return {
    ...prev,
    completedStrategies: exists
      ? prev.completedStrategies.filter((id) => id !== moduleId)
      : [...prev.completedStrategies, moduleId],
  }
}

export function appendMockResult(prev: UserProgress, result: MockTestResult): UserProgress {
  return {
    ...prev,
    mockHistory: [result, ...prev.mockHistory].slice(0, 20),
  }
}

export function validateImportedProgress(jsonText: string): UserProgress | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<UserProgress>
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return {
      attempts: typeof parsed.attempts === 'object' && parsed.attempts !== null ? parsed.attempts : {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((x) => typeof x === 'string') : [],
      completedStrategies: Array.isArray(parsed.completedStrategies)
        ? parsed.completedStrategies.filter((x) => typeof x === 'string')
        : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return null
  }
}
