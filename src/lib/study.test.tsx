import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { QuestionCard } from '../components/QuestionCard'
import {
  allStudyQuestions,
  esQuestions,
  praktikumListeningLabs,
  praktikumReadingDrills,
  strategiesData,
} from './dataset'
import {
  CAMPUS_TARGET_SCORE,
  computeAdaptiveMockResult,
  determinePathway,
  scoreSectionQuestions,
} from './scoring'
import {
  DEFAULT_PROGRESS,
  recordAttempt,
  toggleBookmark,
  validateImportedProgress,
} from './storage'

beforeAll(() => {
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: vi.fn(),
  })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Dataset integrity', () => {
  it('contains all 200 official EnglishScore questions across 4 skills', () => {
    expect(esQuestions).toHaveLength(200)
    expect(esQuestions.filter((q) => q.skill === 'grammar')).toHaveLength(50)
    expect(esQuestions.filter((q) => q.skill === 'vocabulary')).toHaveLength(50)
    expect(esQuestions.filter((q) => q.skill === 'reading')).toHaveLength(50)
    expect(esQuestions.filter((q) => q.skill === 'listening')).toHaveLength(50)
  })

  it('contains Praktikum reading drills, listening labs, and strategy modules', () => {
    expect(praktikumReadingDrills).toHaveLength(53)
    expect(allStudyQuestions).toHaveLength(253)
    expect(praktikumListeningLabs).toHaveLength(4)
    expect(strategiesData.modules.length).toBeGreaterThanOrEqual(8)
    expect(strategiesData.campusTarget.certificationRule.targetScore).toBe(CAMPUS_TARGET_SCORE)
  })

  it('ensures every question has a non-empty key and every listening item has localAudio & transcript', () => {
    for (const q of allStudyQuestions) {
      expect(q.correctKey.length).toBeGreaterThan(0)
      if (q.skill === 'listening') {
        expect(q.localAudio).toMatch(/^\/audio\/.*\.mp3$/)
        expect(q.transcript?.length).toBeGreaterThan(0)
      }
    }
  })
})

describe('Adaptive scoring engine (Validity Report mechanics)', () => {
  it('enforces G&V pathway thresholds and maximum score caps', () => {
    expect(determinePathway(120)).toEqual({
      pathway: 'Lowest',
      levels: ['A2'],
      maxAllowedScore: 350,
    })
    expect(determinePathway(190)).toEqual({
      pathway: 'Breakthrough+',
      levels: ['A2', 'B1'],
      maxAllowedScore: 450,
    })
    expect(determinePathway(290)).toEqual({
      pathway: 'Threshold+',
      levels: ['B1', 'B2'],
      maxAllowedScore: 599,
    })
    expect(determinePathway(380)).toEqual({
      pathway: 'Vantage+',
      levels: ['B2', 'C1'],
      maxAllowedScore: 599,
    })
  })

  it('caps overall score when G&V score is below 150 despite high Reading/Listening', () => {
    const gvItems = esQuestions.filter((q) => q.skill === 'grammar' && q.level === 'A2').slice(0, 6)
    const readingItems = esQuestions.filter((q) => q.skill === 'reading' && q.level === 'B2').slice(0, 6)
    const listeningItems = esQuestions.filter((q) => q.skill === 'listening' && q.level === 'B2').slice(0, 6)

    const answers: Record<string, string> = {}
    // 0 correct in G&V -> score 80 -> maxAllowedScore 350
    for (const q of readingItems) answers[q.id] = q.correctKey
    for (const q of listeningItems) answers[q.id] = q.correctKey

    const res = computeAdaptiveMockResult({
      gvItems,
      readingItems,
      listeningItems,
      answers,
      durationSeconds: 600,
    })

    expect(scoreSectionQuestions(gvItems, answers)).toBeLessThan(150)
    expect(res.pathway).toBe('Lowest')
    expect(res.maxAllowedScore).toBe(350)
    expect(res.uncappedTotal).toBeGreaterThan(350)
    expect(res.totalScore).toBe(350)
  })
})

describe('Progress persistence helpers', () => {
  it('records attempts, toggles bookmarks, and validates JSON import safely', () => {
    let state = recordAttempt(DEFAULT_PROGRESS, 'es-grammar-a2-01', 'B', 'B')
    expect(state.attempts['es-grammar-a2-01'].isCorrect).toBe(true)

    state = toggleBookmark(state, 'es-grammar-a2-01')
    expect(state.bookmarks).toEqual(['es-grammar-a2-01'])

    expect(validateImportedProgress('not json')).toBeNull()
    expect(validateImportedProgress('[]')).toBeNull()
    const imported = validateImportedProgress(JSON.stringify(state))
    expect(imported?.bookmarks).toEqual(['es-grammar-a2-01'])
  })
})

describe('Interactive UI components', () => {
  it('renders MCQ QuestionCard and shows instant verification after selection', () => {
    const sample = esQuestions.find((q) => q.id === 'es-grammar-a2-01')!
    const handleAnswer = vi.fn()
    render(
      <QuestionCard
        question={sample}
        selectedAnswer={undefined}
        onSubmitAnswer={handleAnswer}
      />,
    )

    fireEvent.click(screen.getByRole('radio', { name: /B\.\s*to finish/i }))
    expect(handleAnswer).toHaveBeenCalledWith('B')
  })

  it('supports interactive 3-sentence ordering for B1 Reading questions', () => {
    const sampleB1 = esQuestions.find((q) => q.taskType === 'sentence-order')!
    const handleAnswer = vi.fn()
    render(
      <QuestionCard
        question={sampleB1}
        selectedAnswer={undefined}
        onSubmitAnswer={handleAnswer}
      />,
    )

    const buttons = sampleB1.correctKey.split('').map((k) =>
      screen.getByRole('button', { name: new RegExp(`^.*${k}\\.`, 'i') }),
    )
    fireEvent.click(buttons[0])
    fireEvent.click(buttons[1])
    fireEvent.click(buttons[2])
    expect(handleAnswer).toHaveBeenCalledWith(sampleB1.correctKey)
  })

  it('navigates across views and toggles theme cleanly without errors', () => {
    window.scrollTo = vi.fn()
    render(<App />)
    expect(screen.getByText(/Minimal Skor A2 260/i)).toBeTruthy()

    const nav = within(screen.getByRole('navigation', { name: /Navigasi utama/i }))

    fireEvent.click(nav.getByRole('button', { name: 'Kartu Strategi' }))
    expect(screen.getByText(/Kartu Strategi Belajar/i)).toBeTruthy()

    fireEvent.click(nav.getByRole('button', { name: 'Bank Latihan' }))
    expect(screen.getByText(/Bank Latihan Terpadu/i)).toBeTruthy()

    fireEvent.click(nav.getByRole('button', { name: 'Listening Studio' }))
    expect(screen.getByText(/50 Audio EnglishScore/i)).toBeTruthy()

    fireEvent.click(nav.getByRole('button', { name: 'Simulasi Adaptif' }))
    expect(screen.getByText(/Mulai Simulasi Sekarang/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Ubah ke tema gelap/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
