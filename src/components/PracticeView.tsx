import { useEffect, useMemo, useState } from 'react'
import { allStudyQuestions } from '../lib/dataset'
import type { CefrLevel, SkillType, UserProgress } from '../types'
import { QuestionCard } from './QuestionCard'

interface PracticeViewProps {
  progress: UserProgress
  initialSkill?: SkillType | 'all'
  initialMistakesOnly?: boolean
  onAnswer: (questionId: string, selected: string, correctKey: string) => void
  onToggleBookmark: (questionId: string) => void
}

type SourceFilter = 'all' | 'official' | 'lecturer'
type StatusFilter = 'all' | 'unanswered' | 'mistakes_or_bookmarks'

export function PracticeView({
  progress,
  initialSkill = 'all',
  initialMistakesOnly = false,
  onAnswer,
  onToggleBookmark,
}: PracticeViewProps) {
  const [skillFilter, setSkillFilter] = useState<SkillType | 'all'>(initialSkill)
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'all'>('all')
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialMistakesOnly ? 'mistakes_or_bookmarks' : 'all',
  )
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    setSkillFilter(initialSkill)
    setStatusFilter(initialMistakesOnly ? 'mistakes_or_bookmarks' : 'all')
    setCurrentIndex(0)
  }, [initialSkill, initialMistakesOnly])

  const filteredQuestions = useMemo(() => {
    return allStudyQuestions.filter((q) => {
      if (q.skill === 'listening' && skillFilter !== 'listening') {
        // Listening has its own Studio tab, unless explicitly filtered or reviewing mistakes
        if (statusFilter !== 'mistakes_or_bookmarks') return false
      }
      if (skillFilter !== 'all' && q.skill !== skillFilter) return false
      if (levelFilter !== 'all' && q.level !== levelFilter) return false
      if (sourceFilter === 'official' && !q.id.startsWith('es-')) return false
      if (sourceFilter === 'lecturer' && !q.id.startsWith('prak-')) return false

      const att = progress.attempts[q.id]
      const bookmarked = progress.bookmarks.includes(q.id)
      if (statusFilter === 'unanswered' && att) return false
      if (statusFilter === 'mistakes_or_bookmarks' && !bookmarked && (!att || att.isCorrect)) {
        return false
      }
      return true
    })
  }, [skillFilter, levelFilter, sourceFilter, statusFilter, progress.attempts, progress.bookmarks])

  const safeIdx = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1))
  const currentQ = filteredQuestions[safeIdx]

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (!currentQ) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1))
      } else if (currentQ.taskType !== 'sentence-order' && currentQ.options) {
        const mapKey: Record<string, string> = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' }
        const chosen = mapKey[e.key]
        if (chosen && currentQ.options[chosen]) {
          onAnswer(currentQ.id, chosen, currentQ.correctKey)
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentQ, filteredQuestions.length, onAnswer])

  function resetFilters() {
    setSkillFilter('all')
    setLevelFilter('all')
    setSourceFilter('all')
    setStatusFilter('all')
    setCurrentIndex(0)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold">Bank Latihan Terpadu</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
            Fokus 1 soal per layar. Gunakan tombol panah kiri/kanan untuk berpindah soal dan angka 1-3 untuk memilih opsi.
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--accent-text)' }}>
          {filteredQuestions.length > 0 ? `Soal ${safeIdx + 1} dari ${filteredQuestions.length}` : '0 soal cocok'}
        </span>
      </header>

      {/* Filter Bar */}
      <section
        aria-label="Filter bank soal"
        className="rounded-xl border p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-1">
          <label htmlFor="filter-skill" className="block text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            Skill
          </label>
          <select
            id="filter-skill"
            value={skillFilter}
            onChange={(e) => {
              setSkillFilter(e.target.value as SkillType | 'all')
              setCurrentIndex(0)
            }}
            className="w-full min-h-[44px] rounded-lg border px-3 text-sm"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)', color: 'var(--ink-primary)' }}
          >
            <option value="all">G&amp;V + Reading (Semua)</option>
            <option value="grammar">Grammar (50 soal)</option>
            <option value="vocabulary">Vocabulary (50 soal)</option>
            <option value="reading">Reading (103 soal)</option>
            <option value="listening">Listening (50 soal)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="filter-level" className="block text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            Level CEFR
          </label>
          <select
            id="filter-level"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value as CefrLevel | 'all')
              setCurrentIndex(0)
            }}
            className="w-full min-h-[44px] rounded-lg border px-3 text-sm"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)', color: 'var(--ink-primary)' }}
          >
            <option value="all">Semua Level (A2 - C1)</option>
            <option value="A2">A2 (Prioritas Target 260)</option>
            <option value="B1">B1 (Jalur Breakthrough/Threshold)</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="filter-source" className="block text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            Sumber Materi
          </label>
          <select
            id="filter-source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as SourceFilter)
              setCurrentIndex(0)
            }}
            className="w-full min-h-[44px] rounded-lg border px-3 text-sm"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)', color: 'var(--ink-primary)' }}
          >
            <option value="all">Semua Sumber</option>
            <option value="official">EnglishScore Practice PDF</option>
            <option value="lecturer">Slide Praktikum Dosen</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="filter-status" className="block text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            Status Pengerjaan
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter)
              setCurrentIndex(0)
            }}
            className="w-full min-h-[44px] rounded-lg border px-3 text-sm"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)', color: 'var(--ink-primary)' }}
          >
            <option value="all">Semua Soal</option>
            <option value="unanswered">Belum Dikerjakan</option>
            <option value="mistakes_or_bookmarks">Salah / Ditandai Saja</option>
          </select>
        </div>
      </section>

      {/* Empty State (R-27) */}
      {!currentQ ? (
        <section
          className="rounded-xl border p-8 text-center space-y-3"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <h3 className="text-lg font-semibold">Tidak ada soal pada filter ini</h3>
          <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
            Coba ubah kombinasi filter di atas atau kembali tampilkan seluruh bank soal.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[44px] rounded-lg px-5 py-2.5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
          >
            Tampilkan Semua Soal
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {currentQ.skill === 'listening' && currentQ.localAudio && (
            <div
              className="rounded-xl border p-4 space-y-2"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                Audio Soal Listening (Offline MP3)
              </p>
              <audio controls src={currentQ.localAudio} className="w-full" preload="none" />
            </div>
          )}

          <QuestionCard
            question={currentQ}
            selectedAnswer={progress.attempts[currentQ.id]?.selected}
            onSubmitAnswer={(sel) => onAnswer(currentQ.id, sel, currentQ.correctKey)}
            isBookmarked={progress.bookmarks.includes(currentQ.id)}
            onToggleBookmark={() => onToggleBookmark(currentQ.id)}
          />

          {/* Bottom Prev/Next & Quick Jump */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="min-h-[44px] rounded-lg border px-5 py-2 text-sm font-semibold disabled:opacity-45"
              style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-card)' }}
            >
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="jump-question" className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                Lompat ke:
              </label>
              <select
                id="jump-question"
                value={safeIdx}
                onChange={(e) => setCurrentIndex(Number(e.target.value))}
                className="min-h-[44px] rounded-lg border px-3 text-xs font-medium"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-control)' }}
              >
                {filteredQuestions.map((q, idx) => {
                  const att = progress.attempts[q.id]
                  const statusMark = att ? (att.isCorrect ? '[Benar]' : '[Salah]') : '[Baru]'
                  return (
                    <option key={q.id} value={idx}>
                      #{idx + 1} {q.level} - {q.title.slice(0, 28)} {statusMark}
                    </option>
                  )
                })}
              </select>
            </div>

            <button
              type="button"
              disabled={safeIdx >= filteredQuestions.length - 1}
              onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
              className="min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-45"
              style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
            >
              Soal Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
