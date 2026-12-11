import { useMemo, useState } from 'react'
import { strategiesData } from '../lib/dataset'
import type { StrategyModule } from '../types'
import { CheckCircleIcon } from './Icons'

interface StrategyCardsViewProps {
  completedIds: string[]
  onToggleComplete: (id: string) => void
  onStartPractice: (skill: 'grammar' | 'reading' | 'listening') => void
}

type FilterSkill = 'all' | 'reading' | 'listening' | 'grammar'

export function StrategyCardsView({
  completedIds,
  onToggleComplete,
  onStartPractice,
}: StrategyCardsViewProps) {
  const [skillFilter, setSkillFilter] = useState<FilterSkill>('all')
  const [selectedId, setSelectedId] = useState<string>(strategiesData.modules[0]?.id ?? '')
  const [showRefModal, setShowRefModal] = useState(false)

  const filteredModules = useMemo(() => {
    if (skillFilter === 'all') return strategiesData.modules
    return strategiesData.modules.filter((m) => m.skill === skillFilter)
  }, [skillFilter])

  const activeIndex = Math.max(
    0,
    filteredModules.findIndex((m) => m.id === selectedId),
  )
  const activeModule: StrategyModule | undefined = filteredModules[activeIndex] ?? filteredModules[0]

  function handleSelectSkill(next: FilterSkill) {
    setSkillFilter(next)
    const first =
      next === 'all' ? strategiesData.modules[0] : strategiesData.modules.find((m) => m.skill === next)
    if (first) setSelectedId(first.id)
  }

  function stepModule(delta: number) {
    if (filteredModules.length === 0) return
    const nextIdx = (activeIndex + delta + filteredModules.length) % filteredModules.length
    setSelectedId(filteredModules[nextIdx].id)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold">Kartu Strategi Belajar</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
            Materi inti dari 144 slide perkuliahan dan Validity Report disusun per kartu tanpa scroll panjang.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowRefModal((v) => !v)}
          aria-expanded={showRefModal}
          className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold self-start sm:self-auto"
          style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-card)' }}
        >
          {showRefModal ? 'Tutup Aturan Skor & Kontrak' : 'Lihat Aturan Skor & Kontrak'}
        </button>
      </header>

      {showRefModal && (
        <section
          aria-label="Aturan Kampus dan Mekanisme Skor"
          className="rounded-xl border p-5 grid gap-6 md:grid-cols-2"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="space-y-2.5">
            <h3 className="font-semibold text-sm">Kontrak Perkuliahan ({strategiesData.campusTarget.course})</h3>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Dosen: {strategiesData.campusTarget.lecturer} | Kehadiran minimal {strategiesData.campusTarget.minAttendancePercent}% dari {strategiesData.campusTarget.meetings} pertemuan.
            </p>
            <ul className="text-xs space-y-1">
              {strategiesData.campusTarget.gradingWeights.map((w) => (
                <li key={w.label} className="flex justify-between border-b py-1" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span>{w.label}</span>
                  <span className="font-semibold tabular-nums">{w.percent}%</span>
                </li>
              ))}
            </ul>
            <p className="text-xs pt-1" style={{ color: 'var(--ink-muted)' }}>
              Alternatif jika belum lulus dalam 4 kali tes: {strategiesData.campusTarget.certificationRule.fallback}
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-semibold text-sm">Mekanisme Adaptif &amp; Score Cap (Validity Report)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                    <th className="py-1.5 pr-3">Skor G&amp;V (Part 1)</th>
                    <th className="py-1.5 pr-3">Jalur Reading/Listening</th>
                    <th className="py-1.5">Batas Skor Total</th>
                  </tr>
                </thead>
                <tbody>
                  {strategiesData.testMechanics.adaptiveRules.map((r) => (
                    <tr key={r.gvScore} className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="py-1.5 pr-3 font-medium tabular-nums">{r.gvScore}</td>
                      <td className="py-1.5 pr-3">{r.pathway}</td>
                      <td className="py-1.5 font-semibold tabular-nums">{r.maxTotalScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {strategiesData.testMechanics.cefrBands.map((b) => (
                <span
                  key={b.cefr}
                  className="rounded-md border px-2 py-0.5 text-xs tabular-nums"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
                >
                  {b.cefr}: {b.range}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori strategi">
        {(
          [
            ['all', 'Semua Modul'],
            ['reading', 'Reading (A2-C1)'],
            ['listening', 'Listening A2'],
            ['grammar', 'G&V Roadmap'],
          ] as Array<[FilterSkill, string]>
        ).map(([val, label]) => {
          const active = skillFilter === val
          return (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectSkill(val)}
              className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--brand)' : 'var(--bg-card)',
                color: active ? 'var(--brand-ink)' : 'var(--ink-primary)',
                borderColor: active ? 'var(--brand)' : 'var(--border-control)',
              }}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_1fr] items-start">
        {/* Module index */}
        <nav
          aria-label="Daftar kartu strategi"
          className="rounded-xl border divide-y"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          {filteredModules.map((mod) => {
            const selected = activeModule?.id === mod.id
            const done = completedIds.includes(mod.id)
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedId(mod.id)}
                className="w-full min-h-[52px] text-left px-4 py-3 flex items-start justify-between gap-2 transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--bg-subtle)' : 'transparent',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
                    {mod.skill} / {mod.level}
                  </span>
                  <p className="text-sm font-medium mt-0.5">{mod.title}</p>
                </div>
                {done && (
                  <span className="shrink-0 mt-1" style={{ color: 'var(--ok-ink)' }} aria-label="Sudah dipelajari">
                    <CheckCircleIcon className="w-4 h-4" />
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Active Study Card */}
        {activeModule && (
          <article
            className="rounded-xl border p-6 md:p-7 space-y-5"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {activeModule.source}
                </p>
                <h3 className="font-editorial text-xl md:text-2xl font-semibold mt-1">{activeModule.title}</h3>
                <p className="text-sm mt-1.5" style={{ color: 'var(--ink-muted)' }}>
                  {activeModule.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleComplete(activeModule.id)}
                className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold flex items-center gap-2"
                style={{
                  borderColor: completedIds.includes(activeModule.id) ? 'var(--ok-border)' : 'var(--border-control)',
                  backgroundColor: completedIds.includes(activeModule.id) ? 'var(--ok-bg)' : 'var(--bg-paper)',
                  color: completedIds.includes(activeModule.id) ? 'var(--ok-ink)' : 'var(--ink-primary)',
                }}
              >
                <CheckCircleIcon className="w-4 h-4" />
                {completedIds.includes(activeModule.id) ? 'Sudah Dipahami' : 'Tandai Selesai'}
              </button>
            </div>

            {activeModule.points && (
              <ol className="space-y-3">
                {activeModule.points.map((pt, idx) => (
                  <li
                    key={pt.heading}
                    className="rounded-lg border p-4"
                    style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
                  >
                    <p className="text-sm font-semibold">
                      {idx + 1}. {pt.heading}
                    </p>
                    <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                      {pt.detail}
                    </p>
                  </li>
                ))}
              </ol>
            )}

            {activeModule.categories && (
              <div className="grid gap-3 md:grid-cols-2">
                {activeModule.categories.map((cat) => (
                  <div
                    key={cat.name}
                    className="rounded-lg border p-4 space-y-2"
                    style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
                  >
                    <p className="text-sm font-semibold">{cat.name}</p>
                    <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      {cat.function}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.markers.map((m) => (
                        <span
                          key={m}
                          className="rounded-md px-2 py-0.5 text-xs font-medium"
                          style={{ backgroundColor: 'var(--accent-tint)', color: 'var(--accent-text)' }}
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs italic pt-1" style={{ color: 'var(--ink-muted)' }}>
                      "{cat.example}"
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeModule.annotatedPassage && (
              <div
                className="rounded-lg border p-5 space-y-2"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
                  Teks Beranotasi Slide Dosen: {activeModule.annotatedPassage.title}
                </p>
                <p className="font-editorial text-sm md:text-base leading-relaxed">
                  {activeModule.annotatedPassage.text.split(/(\[[^\]]+\])/g).map((part, i) =>
                    part.startsWith('[') && part.endsWith(']') ? (
                      <mark
                        key={i}
                        className="rounded px-1 py-0.5 font-semibold"
                        style={{ backgroundColor: 'var(--accent-tint)', color: 'var(--accent-text)' }}
                      >
                        {part.slice(1, -1)}
                      </mark>
                    ) : (
                      <span key={i}>{part}</span>
                    ),
                  )}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => stepModule(-1)}
                  className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-control)' }}
                >
                  Kartu Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => stepModule(1)}
                  className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-control)' }}
                >
                  Kartu Berikutnya
                </button>
              </div>
              <button
                type="button"
                onClick={() => onStartPractice(activeModule.skill)}
                className="min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold"
                style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
              >
                Langsung Latihan {activeModule.skill === 'grammar' ? 'G&V' : activeModule.skill}
              </button>
            </div>
          </article>
        )}
      </div>
    </div>
  )
}
