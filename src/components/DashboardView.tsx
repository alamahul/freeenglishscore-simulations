import { useRef, useState } from 'react'
import { allStudyQuestions, strategiesData } from '../lib/dataset'
import { CAMPUS_TARGET_SCORE } from '../lib/scoring'
import { validateImportedProgress } from '../lib/storage'
import type { SkillType, UserProgress } from '../types'

export type NavTab = 'dashboard' | 'strategies' | 'practice' | 'listening' | 'mock'

interface DashboardViewProps {
  progress: UserProgress
  onNavigate: (tab: NavTab, preset?: { skill?: SkillType | 'all'; onlyMistakesOrBookmarks?: boolean }) => void
  onImportProgress: (next: UserProgress) => void
  onResetProgress: () => void
}

const SKILL_LABELS: Record<SkillType, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  reading: 'Reading',
  listening: 'Listening',
}

export function DashboardView({
  progress,
  onNavigate,
  onImportProgress,
  onResetProgress,
}: DashboardViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [ioNotice, setIoNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const totalItems = allStudyQuestions.length
  const answeredIds = Object.keys(progress.attempts)
  const answeredCount = answeredIds.length
  const correctCount = answeredIds.filter((id) => progress.attempts[id].isCorrect).length
  const wrongCount = answeredIds.filter((id) => !progress.attempts[id].isCorrect).length
  const latestMock = progress.mockHistory[0] ?? null

  const a2B1GvPool = allStudyQuestions.filter(
    (q) => (q.skill === 'grammar' || q.skill === 'vocabulary') && (q.level === 'A2' || q.level === 'B1'),
  )
  const a2B1GvDone = a2B1GvPool.filter((q) => progress.attempts[q.id]?.isCorrect).length

  const skillStats = (['grammar', 'vocabulary', 'reading', 'listening'] as SkillType[]).map((skill) => {
    const pool = allStudyQuestions.filter((q) => q.skill === skill)
    const attempted = pool.filter((q) => progress.attempts[q.id])
    const correct = attempted.filter((q) => progress.attempts[q.id].isCorrect)
    return {
      skill,
      label: SKILL_LABELS[skill],
      total: pool.length,
      attempted: attempted.length,
      correct: correct.length,
    }
  })

  function handleExport() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `englishscore-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setIoNotice({ kind: 'ok', text: 'File progres JSON berhasil diunduh.' })
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const parsed = validateImportedProgress(text)
      if (!parsed) {
        setIoNotice({ kind: 'err', text: 'Format JSON tidak valid. Gunakan file hasil ekspor aplikasi ini.' })
        return
      }
      onImportProgress(parsed)
      setIoNotice({ kind: 'ok', text: 'Progres belajar berhasil dipulihkan.' })
    }
    reader.onerror = () => {
      setIoNotice({ kind: 'err', text: 'Gagal membaca file dari perangkat.' })
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const { certificationRule } = strategiesData.campusTarget

  return (
    <div className="space-y-8">
      {/* Primary Focal Banner: Target A2-260 & Main Next Action */}
      <section
        aria-labelledby="target-heading"
        className="rounded-xl border p-6 md:p-8"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
              Target Kelulusan Sidang Akhir
            </p>
            <h2 id="target-heading" className="font-editorial text-2xl md:text-3xl font-semibold tracking-tight">
              Minimal Skor {certificationRule.targetCefr} {CAMPUS_TARGET_SCORE} (Maks {certificationRule.maxAttempts} Kesempatan)
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {certificationRule.requirement} Menurut Validity Report, bagian Grammar &amp; Vocabulary (Part 1) menentukan jalur adaptif dan batas skor maksimal. Kuasai G&amp;V A2-B1 lebih dulu sebelum simulasi penuh.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('practice', { skill: 'grammar' })}
                className="min-h-[44px] rounded-lg px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
              >
                Latih Grammar A2-B1
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mock')}
                className="min-h-[44px] rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors"
                style={{
                  borderColor: 'var(--border-control)',
                  color: 'var(--ink-primary)',
                  backgroundColor: 'var(--bg-paper)',
                }}
              >
                Mulai Simulasi 40 Menit
              </button>
              {(wrongCount > 0 || progress.bookmarks.length > 0) && (
                <button
                  type="button"
                  onClick={() => onNavigate('practice', { skill: 'all', onlyMistakesOrBookmarks: true })}
                  className="min-h-[44px] rounded-lg border px-4 py-2.5 text-sm font-semibold"
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                    backgroundColor: 'var(--accent-tint)',
                  }}
                >
                  Tinjau Soal Sulit ({wrongCount} salah, {progress.bookmarks.length} ditandai)
                </button>
              )}
            </div>
          </div>

          <div
            className="rounded-lg border p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium" style={{ color: 'var(--ink-muted)' }}>
                Simulasi Terakhir
              </span>
              <span className="text-2xl font-bold tabular-nums">
                {latestMock ? `${latestMock.totalScore} / 599` : 'Belum ada'}
              </span>
            </div>
            {latestMock ? (
              <div className="text-xs space-y-1" style={{ color: 'var(--ink-muted)' }}>
                <p>
                  Level CEFR: <strong style={{ color: 'var(--ink-primary)' }}>{latestMock.cefrBand}</strong> ({latestMock.pathway})
                </p>
                <p>
                  Status target {CAMPUS_TARGET_SCORE}:{' '}
                  <strong style={{ color: latestMock.passedCampusTarget ? 'var(--ok-ink)' : 'var(--err-ink)' }}>
                    {latestMock.passedCampusTarget ? 'Memenuhi syarat' : 'Perlu penguatan G&V / Reading'}
                  </strong>
                </p>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Selesaikan satu kali Simulasi Adaptif untuk melihat estimasi skor 0-599 dan jalur Anda.
              </p>
            )}
            <div className="border-t pt-3 space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--ink-muted)' }}>G&amp;V A2-B1 Dikuasai</span>
                <span className="font-semibold tabular-nums">
                  {a2B1GvDone} / {a2B1GvPool.length}
                </span>
              </div>
              <div className="h-2 w-full rounded bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded transition-all"
                  style={{
                    width: `${a2B1GvPool.length ? Math.round((a2B1GvDone / a2B1GvPool.length) * 100) : 0}%`,
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Progress Per Skill (Table/Rows instead of uniform stat cards) */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div
          className="rounded-xl border p-6 space-y-4"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold">Kemajuan Bank Soal ({totalItems} Item Tersedia)</h3>
            <span className="text-sm tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {answeredCount} dikerjakan, {correctCount} benar
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {skillStats.map((row) => {
              const pct = row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0
              return (
                <div
                  key={row.skill}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div>
                    <p className="font-medium text-sm">{row.label}</p>
                    <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      {row.correct} benar dari {row.attempted} dijawab (total {row.total} soal)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold tabular-nums w-10 text-right">{pct}%</span>
                    <button
                      type="button"
                      onClick={() => onNavigate(row.skill === 'listening' ? 'listening' : 'practice', { skill: row.skill })}
                      className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold"
                      style={{ borderColor: 'var(--border-control)', color: 'var(--ink-primary)' }}
                    >
                      Buka {row.label}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Aturan Kampus & Kartu Strategi Snapshot */}
        <div className="space-y-6">
          <div
            className="rounded-xl border p-6 space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">Kartu Strategi Slide Dosen</h3>
              <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                {progress.completedStrategies.length} / {strategiesData.modules.length} dipelajari
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
              Ringkasan 144 halaman slide {strategiesData.campusTarget.lecturer}: Discourse Markers, Referencing, Theme-Rheme, Heading B2, C1 Scanning, dan 7 Topik Listening A2.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('strategies')}
              className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold"
              style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
            >
              Baca Kartu Strategi
            </button>
          </div>

          <div
            className="rounded-xl border p-6 space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <h3 className="text-base font-semibold">Cadangkan Progres Belajar</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              Progres tersimpan otomatis di browser ini. Ekspor JSON jika ingin memindahkan catatan ke perangkat lain.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold"
                style={{ borderColor: 'var(--border-control)' }}
              >
                Ekspor JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold"
                style={{ borderColor: 'var(--border-control)' }}
              >
                Impor JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Pilih file progres JSON untuk diimpor"
              />
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-control)', color: 'var(--err-ink)' }}
                >
                  Reset Progres
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress()
                      setConfirmReset(false)
                      setIoNotice({ kind: 'ok', text: 'Semua riwayat latihan telah direset.' })
                    }}
                    className="min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--err-border)', color: '#ffffff' }}
                  >
                    Konfirmasi Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold"
                    style={{ borderColor: 'var(--border-control)' }}
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
            {ioNotice && (
              <p
                role="status"
                className="rounded-md border px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: ioNotice.kind === 'ok' ? 'var(--ok-bg)' : 'var(--err-bg)',
                  color: ioNotice.kind === 'ok' ? 'var(--ok-ink)' : 'var(--err-ink)',
                  borderColor: ioNotice.kind === 'ok' ? 'var(--ok-border)' : 'var(--err-border)',
                }}
              >
                {ioNotice.text}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
