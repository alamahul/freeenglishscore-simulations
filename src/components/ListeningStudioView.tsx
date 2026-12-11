import { useEffect, useMemo, useRef, useState } from 'react'
import { esQuestions, praktikumListeningLabs } from '../lib/dataset'
import type { CefrLevel, UserProgress } from '../types'
import { QuestionCard } from './QuestionCard'

interface ListeningStudioViewProps {
  progress: UserProgress
  onAnswer: (questionId: string, selected: string, correctKey: string) => void
  onToggleBookmark: (questionId: string) => void
}

type StudioTab = 'mp3' | 'labs'

export function ListeningStudioView({
  progress,
  onAnswer,
  onToggleBookmark,
}: ListeningStudioViewProps) {
  const [tab, setTab] = useState<StudioTab>('mp3')
  const [levelFilter, setLevelFilter] = useState<CefrLevel | 'all'>('all')
  const [examCapMode, setExamCapMode] = useState(false)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})
  const [showTranscript, setShowTranscript] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [audioError, setAudioError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  // Classroom visual lab interactive gap-fills
  const [labInputs, setLabInputs] = useState<Record<string, string>>({})
  const [labChecked, setLabChecked] = useState<Record<string, boolean>>({})
  const [showLabAnswerImg, setShowLabAnswerImg] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)

  const listeningItems = useMemo(() => {
    return esQuestions.filter(
      (q) => q.skill === 'listening' && (levelFilter === 'all' || q.level === levelFilter),
    )
  }, [levelFilter])

  const safeIdx = Math.min(currentIndex, Math.max(0, listeningItems.length - 1))
  const currentQ = listeningItems[safeIdx]
  const currentPlays = currentQ ? (playCounts[currentQ.id] ?? 0) : 0
  const maxPlaysReached = examCapMode && currentPlays >= 2
  const hasAnswered = Boolean(currentQ && progress.attempts[currentQ.id])

  useEffect(() => {
    setShowTranscript(false)
    setAudioError(null)
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current.playbackRate = playbackRate
    }
  }, [currentQ?.id, playbackRate])

  function handlePlayAudio() {
    if (!currentQ || !audioRef.current) return
    if (maxPlaysReached) return
    setAudioError(null)

    if (audioRef.current.paused) {
      if (audioRef.current.currentTime === 0 || audioRef.current.ended) {
        setPlayCounts((prev) => ({
          ...prev,
          [currentQ.id]: (prev[currentQ.id] ?? 0) + 1,
        }))
      }
      audioRef.current.playbackRate = playbackRate
      audioRef.current.play().catch(() => {
        setAudioError('Audio lokal gagal diputar. Pastikan file MP3 tersedia di folder public/audio.')
      })
    } else {
      audioRef.current.pause()
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold">Listening Studio (Offline MP3)</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
            50 audio resmi EnglishScore yang sudah diunduh lokal beserta transkrip dan latihan visual slide dosen.
          </p>
        </div>
        <div className="flex gap-2" role="tablist" aria-label="Pilih mode Listening Studio">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mp3'}
            onClick={() => setTab('mp3')}
            className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: tab === 'mp3' ? 'var(--brand)' : 'var(--bg-card)',
              color: tab === 'mp3' ? 'var(--brand-ink)' : 'var(--ink-primary)',
              borderColor: tab === 'mp3' ? 'var(--brand)' : 'var(--border-control)',
            }}
          >
            50 Audio EnglishScore
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'labs'}
            onClick={() => setTab('labs')}
            className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: tab === 'labs' ? 'var(--brand)' : 'var(--bg-card)',
              color: tab === 'labs' ? 'var(--brand-ink)' : 'var(--ink-primary)',
              borderColor: tab === 'labs' ? 'var(--brand)' : 'var(--border-control)',
            }}
          >
            Lab Slide Dosen ({praktikumListeningLabs.length})
          </button>
        </div>
      </header>

      {tab === 'mp3' && (
        <div className="space-y-5">
          {/* Controls bar */}
          <section
            aria-label="Pengaturan audio listening"
            className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="listening-level" className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                Level:
              </label>
              <select
                id="listening-level"
                value={levelFilter}
                onChange={(e) => {
                  setLevelFilter(e.target.value as CefrLevel | 'all')
                  setCurrentIndex(0)
                }}
                className="min-h-[44px] rounded-lg border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)' }}
              >
                <option value="all">Semua Level (50 audio)</option>
                <option value="A2">A2 (12 audio)</option>
                <option value="B1">B1 (13 audio)</option>
                <option value="B2">B2 (12 audio)</option>
                <option value="C1">C1 (13 audio)</option>
              </select>

              <label htmlFor="listening-speed" className="text-xs font-semibold ml-1" style={{ color: 'var(--ink-muted)' }}>
                Kecepatan:
              </label>
              <select
                id="listening-speed"
                value={playbackRate}
                onChange={(e) => setPlaybackRate(Number(e.target.value))}
                className="min-h-[44px] rounded-lg border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-control)' }}
              >
                <option value={0.85}>0.85x (Lebih lambat)</option>
                <option value={1}>1.0x (Normal)</option>
                <option value={1.15}>1.15x (Cepat)</option>
              </select>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={examCapMode}
              onClick={() => setExamCapMode((v) => !v)}
              className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: examCapMode ? 'var(--accent-tint)' : 'var(--bg-paper)',
                borderColor: examCapMode ? 'var(--accent)' : 'var(--border-control)',
                color: examCapMode ? 'var(--accent-text)' : 'var(--ink-primary)',
              }}
            >
              {examCapMode ? 'Mode Ujian Aktif (Maks 2x Putar)' : 'Mode Belajar (Putar Bebas)'}
            </button>
          </section>

          {currentQ && (
            <div className="space-y-4">
              {/* Audio Deck */}
              <div
                className="rounded-xl border p-5 space-y-4"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
                      Audio {safeIdx + 1} dari {listeningItems.length} ({currentQ.level})
                    </p>
                    <p className="text-sm font-medium mt-0.5">{currentQ.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                      Diputar: {currentPlays}{examCapMode ? ' / 2 maks' : 'x'}
                    </span>
                    <button
                      type="button"
                      disabled={maxPlaysReached}
                      onClick={handlePlayAudio}
                      className="min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-45"
                      style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
                    >
                      {maxPlaysReached ? 'Batas 2x Terpenuhi' : 'Putar / Jeda Audio'}
                    </button>
                  </div>
                </div>

                <audio
                  ref={audioRef}
                  controls={!examCapMode}
                  src={currentQ.localAudio}
                  onError={() =>
                    setAudioError('File audio tidak dapat dimuat. Pastikan server berjalan dari folder study-app.')
                  }
                  className="w-full"
                  preload="metadata"
                />

                {audioError && (
                  <p
                    role="alert"
                    className="rounded-md border px-3 py-2 text-xs font-medium"
                    style={{ backgroundColor: 'var(--err-bg)', color: 'var(--err-ink)', borderColor: 'var(--err-border)' }}
                  >
                    {audioError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={examCapMode && !hasAnswered}
                    onClick={() => setShowTranscript((v) => !v)}
                    className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold disabled:opacity-45"
                    style={{ borderColor: 'var(--border-control)' }}
                  >
                    {examCapMode && !hasAnswered
                      ? 'Transkrip Terkunci (Jawab Soal Dahulu)'
                      : showTranscript
                        ? 'Sembunyikan Transkrip'
                        : 'Tampilkan Transkrip Resmi'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayCounts((p) => ({ ...p, [currentQ.id]: 0 }))
                      if (audioRef.current) {
                        audioRef.current.currentTime = 0
                      }
                    }}
                    className="min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-semibold"
                    style={{ borderColor: 'var(--border-control)' }}
                  >
                    Reset Hitungan Putar
                  </button>
                </div>

                {showTranscript && currentQ.transcript && (
                  <div
                    className="rounded-lg border p-4 space-y-2 text-sm"
                    style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                      Transkrip Resmi (PDF Hal. {currentQ.page})
                    </p>
                    {currentQ.transcript.map((line, i) => (
                      <p key={i} className="leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <QuestionCard
                question={currentQ}
                selectedAnswer={progress.attempts[currentQ.id]?.selected}
                onSubmitAnswer={(sel) => onAnswer(currentQ.id, sel, currentQ.correctKey)}
                isBookmarked={progress.bookmarks.includes(currentQ.id)}
                onToggleBookmark={() => onToggleBookmark(currentQ.id)}
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="min-h-[44px] rounded-lg border px-5 py-2 text-sm font-semibold disabled:opacity-45"
                  style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-card)' }}
                >
                  Audio Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= listeningItems.length - 1}
                  onClick={() => setCurrentIndex((i) => Math.min(listeningItems.length - 1, i + 1))}
                  className="min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-45"
                  style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
                >
                  Audio Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'labs' && (
        <div className="space-y-6">
          {praktikumListeningLabs.map((lab) => (
            <section
              key={lab.id}
              className="rounded-xl border p-5 md:p-6 space-y-4"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-editorial text-xl font-semibold">{lab.title}</h3>
                <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  Slide Praktikum Hal. {lab.page}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
                {lab.prompt}
              </p>

              <div className="grid gap-4 md:grid-cols-2 items-start">
                <img
                  src={lab.slideImage}
                  alt={`Visual materi ${lab.title}`}
                  width={800}
                  height={500}
                  className="w-full h-auto rounded-lg border object-contain bg-white"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />

                <div className="space-y-3">
                  {lab.secondaryImage && (
                    <img
                      src={lab.secondaryImage}
                      alt={`Latihan tambahan ${lab.title}`}
                      width={700}
                      height={450}
                      className="w-full h-auto rounded-lg border object-contain bg-white"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  )}

                  {lab.symptomsVerified && (
                    <div
                      className="rounded-lg border p-3 text-xs space-y-1"
                      style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
                    >
                      <p className="font-semibold">Gejala Pasien (Kunci Slide 137):</p>
                      <ul className="list-disc pl-4">
                        {lab.symptomsVerified.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {lab.answerImage && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setShowLabAnswerImg((v) => !v)}
                        className="min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold"
                        style={{ borderColor: 'var(--border-control)' }}
                      >
                        {showLabAnswerImg ? 'Sembunyikan Kunci Slide 124' : 'Lihat Kunci & Skrip Slide 124'}
                      </button>
                      {showLabAnswerImg && (
                        <img
                          src={lab.answerImage}
                          alt="Kunci jawaban dan skrip shopping slide 124"
                          width={700}
                          height={450}
                          className="w-full h-auto rounded-lg border object-contain bg-white"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        />
                      )}
                    </div>
                  )}

                  {lab.gapFills.length > 0 && (
                    <div className="space-y-2.5">
                      {lab.gapFills.map((gf, gIdx) => {
                        const fieldKey = `${lab.id}-${gIdx}`
                        const val = labInputs[fieldKey] ?? ''
                        const checked = labChecked[lab.id] ?? false
                        const ok = val.trim().toLowerCase() === gf.answer.toLowerCase()
                        return (
                          <div key={fieldKey} className="space-y-1">
                            <label htmlFor={fieldKey} className="block text-xs font-medium">
                              {gf.sentence}
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                id={fieldKey}
                                type="text"
                                value={val}
                                onChange={(e) =>
                                  setLabInputs((prev) => ({ ...prev, [fieldKey]: e.target.value }))
                                }
                                placeholder="Ketik jawaban..."
                                className="flex-1 min-h-[44px] rounded-lg border px-3 text-sm"
                                style={{
                                  backgroundColor: 'var(--bg-paper)',
                                  borderColor: checked
                                    ? ok
                                      ? 'var(--ok-border)'
                                      : 'var(--err-border)'
                                    : 'var(--border-control)',
                                }}
                              />
                              {checked && (
                                <span
                                  className="text-xs font-semibold shrink-0"
                                  style={{ color: ok ? 'var(--ok-ink)' : 'var(--err-ink)' }}
                                >
                                  {ok ? 'Benar' : `Kunci: ${gf.answer}`}
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                      <button
                        type="button"
                        onClick={() => setLabChecked((prev) => ({ ...prev, [lab.id]: true }))}
                        className="min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold"
                        style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
                      >
                        Periksa Isian
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
