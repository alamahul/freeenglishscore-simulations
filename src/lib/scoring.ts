import type { CefrLevel, MockTestResult, StudyQuestion } from '../types'

const LEVEL_WEIGHT: Record<CefrLevel, number> = {
  A2: 1,
  B1: 1.35,
  B2: 1.75,
  C1: 2.2,
}

export const CAMPUS_TARGET_SCORE = 260

export function cefrFromScore(score: number): string {
  if (score >= 500) return 'C1'
  if (score >= 400) return 'B2'
  if (score >= 300) return 'B1'
  if (score >= 200) return 'A2'
  return 'Below A2'
}

export function determinePathway(gvScore: number): {
  pathway: MockTestResult['pathway']
  levels: CefrLevel[]
  maxAllowedScore: number
} {
  if (gvScore < 150) {
    return { pathway: 'Lowest', levels: ['A2'], maxAllowedScore: 350 }
  }
  if (gvScore < 250) {
    return { pathway: 'Breakthrough+', levels: ['A2', 'B1'], maxAllowedScore: 450 }
  }
  if (gvScore < 350) {
    return { pathway: 'Threshold+', levels: ['B1', 'B2'], maxAllowedScore: 599 }
  }
  return { pathway: 'Vantage+', levels: ['B2', 'C1'], maxAllowedScore: 599 }
}

export function scoreSectionQuestions(
  items: StudyQuestion[],
  answers: Record<string, string>,
): number {
  if (items.length === 0) return 0
  let earned = 0
  let totalWeight = 0
  for (const q of items) {
    const w = LEVEL_WEIGHT[q.level]
    totalWeight += w
    if (answers[q.id] === q.correctKey) {
      earned += w
    }
  }
  const ratio = totalWeight > 0 ? earned / totalWeight : 0
  // Map weighted accuracy cleanly across EnglishScore 0-599 scale calibrated by highest item tier present
  const levels = new Set(items.map((i) => i.level))
  let minBand = 80
  let maxBand = 599
  if (levels.size === 1 && levels.has('A2')) {
    minBand = 80
    maxBand = 295
  } else if (levels.has('A2') && levels.has('B1') && !levels.has('B2')) {
    minBand = 120
    maxBand = 410
  } else if (levels.has('B1') && levels.has('B2') && !levels.has('A2')) {
    minBand = 210
    maxBand = 505
  } else if (levels.has('B2') && levels.has('C1') && !levels.has('B1')) {
    minBand = 310
    maxBand = 599
  }
  return Math.round(minBand + ratio * (maxBand - minBand))
}

export function computeAdaptiveMockResult(params: {
  gvItems: StudyQuestion[]
  readingItems: StudyQuestion[]
  listeningItems: StudyQuestion[]
  answers: Record<string, string>
  durationSeconds: number
}): MockTestResult {
  const gvScore = scoreSectionQuestions(params.gvItems, params.answers)
  const { pathway, maxAllowedScore } = determinePathway(gvScore)
  const readingScore = scoreSectionQuestions(params.readingItems, params.answers)
  const listeningScore = scoreSectionQuestions(params.listeningItems, params.answers)

  // Equal weighting across G&V, Reading, Listening, capped by Part 1 G&V threshold (Validity Report p.25-26)
  const uncappedTotal = Math.round((gvScore + readingScore + listeningScore) / 3)
  const totalScore = Math.min(uncappedTotal, maxAllowedScore)

  return {
    id: `mock-${Date.now()}`,
    finishedAt: new Date().toISOString(),
    gvScore,
    readingScore,
    listeningScore,
    totalScore,
    uncappedTotal,
    maxAllowedScore,
    cefrBand: cefrFromScore(totalScore),
    pathway,
    passedCampusTarget: totalScore >= CAMPUS_TARGET_SCORE,
    durationSeconds: params.durationSeconds,
  }
}

export function pickRandomSample<T>(items: T[], count: number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy.slice(0, Math.min(count, copy.length))
}

export function buildAdaptiveGvSet(allEsQuestions: StudyQuestion[]): StudyQuestion[] {
  const gv = allEsQuestions.filter((q) => q.skill === 'grammar' || q.skill === 'vocabulary')
  // Scaled adaptive Part 1 (24 questions = 4 A2, 8 B1, 8 B2, 4 C1, matching the 8:16:16:8 ratio)
  return [
    ...pickRandomSample(gv.filter((q) => q.level === 'A2'), 4),
    ...pickRandomSample(gv.filter((q) => q.level === 'B1'), 8),
    ...pickRandomSample(gv.filter((q) => q.level === 'B2'), 8),
    ...pickRandomSample(gv.filter((q) => q.level === 'C1'), 4),
  ]
}

export function buildPathwaySkillSet(
  allEsQuestions: StudyQuestion[],
  skill: 'reading' | 'listening',
  levels: CefrLevel[],
): StudyQuestion[] {
  const pool = allEsQuestions.filter((q) => q.skill === skill)
  if (levels.length === 1) {
    return pickRandomSample(pool.filter((q) => q.level === levels[0]), 6)
  }
  return [
    ...pickRandomSample(pool.filter((q) => q.level === levels[0]), 4),
    ...pickRandomSample(pool.filter((q) => q.level === levels[1]), 4),
  ]
}
