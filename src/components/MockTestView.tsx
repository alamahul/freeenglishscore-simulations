import { useEffect, useRef, useState } from 'react'
import { esQuestions } from '../lib/dataset'
import {
  buildAdaptiveGvSet,
  buildPathwaySkillSet,
  CAMPUS_TARGET_SCORE,
  computeAdaptiveMockResult,
  determinePathway,
  scoreSectionQuestions,
} from '../lib/scoring'
import type { MockTestResult, StudyQuestion } from '../types'
import { CheckCircleIcon, XCircleIcon } from './Icons'
import { QuestionCard } from './QuestionCard'

interface MockTestViewProps {
  mockHistory: MockTestResult[]
  onSaveResult: (result: MockTestResult) => void
}

type Stage = 'intro' | 'gv' | 'gv-checkpoint' | 'reading' | 'listening' | 'result'

const TOTAL_SECONDS = 40 * 60

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MockTestView({ mockHistory, onSaveResult }: MockTestViewProps) {
  const [stage, setStage] = useState<Stage>('intro')
  const [gvItems, setGvItems] = useState<StudyQuestion[]>([])
  const [readingItems, setReadingItems] = useState<StudyQuestion[]>([])
  const [listeningItems, setListeningItems] = useState<StudyQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [qIndex, setQIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [playsUsed, setPlaysUsed] = useState<Record<string, number>>({})
  const [latestResult, setLatestResult] = useState<MockTestResult | null>(null)
  const [gvCheckpointInfo, setGvCheckpointInfo] = useState<{
    gvScore: number
    pathway: MockTestResult['pathway']
    maxAllowedScore: number
  } | null>(null)

  const audioRef = useRef<HTMLAudioElement>(null)

  const activeItems =
    stage === 'gv' ? gvItems : stage === 'reading' ? readingItems : stage === 'listening' ? listeningItems : []
  const currentQ = activeItems[qIndex]

  useEffect(() => {
    if (stage !== 'gv' && stage !== 'reading' && stage !== 'listening') return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [stage])

  useEffect(() => {
    if (secondsLeft === 0 && (stage === 'gv' || stage === 'reading' || stage === 'listening')) {
      finishExam()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
  }, [currentQ?.id, stage])

  function startSimulation() {
    const gv = buildAdaptiveGvSet(esQuestions)
    setGvItems(gv)
    setReadingItems([])
    setListeningItems([])
    setAnswers({})
    setPlaysUsed({})
    setQIndex(0)
    setSecondsLeft(TOTAL_SECONDS)
    setLatestResult(null)
    setGvCheckpointInfo(null)
    setStage('gv')
  }

  function advancePart() {
    if (stage === 'gv') {
      const gvScore = scoreSectionQuestions(gvItems, answers)
      const { pathway, levels, maxAllowedScore } = determinePathway(gvScore)
      setReadingItems(buildPathwaySkillSet(esQuestions, 'reading', levels))
      setListeningItems(buildPathwaySkillSet(esQuestions, 'listening', levels))
      setGvCheckpointInfo({ gvScore, pathway, maxAllowedScore })
      setQIndex(0)
      setStage('gv-checkpoint')
      return
    }
    if (stage === 'reading') {
      setQIndex(0)
      setStage('listening')
      return
    }
    if (stage === 'listening') {
      finishExam()
    }
  }

  function finishExam() {
    const res = computeAdaptiveMockResult({
      gvItems,
      readingItems,
      listeningItems,
      answers,
      durationSeconds: TOTAL_SECONDS - secondsLeft,
    })
    setLatestResult(res)
    onSaveResult(res)
    setStage('result')
  }

  function playCurrentExamAudio() {
    if (!currentQ || !audioRef.current) return
    const used = playsUsed[currentQ.id] ?? 0
    if (used >= 2) return
    if (audioRef.current.paused) {
      if (audioRef.current.currentTime === 0 || audioRef.current.ended) {
        setPlaysUsed((prev) => ({ ...prev, [currentQ.id]: used + 1 }))
      }
      void audioRef.current.play()
    } else {
      audioRef.current.pause()
    }
  }

  if (stage === 'intro') {
    return (
      <div className="space-y-6">
        <header>
          <h2 className="font-editorial text-2xl font-semibold">Simulasi Adaptif EnglishScore</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
            Simulasi 3 tahap berdurasi 40 menit meniru aturan routing adaptif, batas skor G&amp;V, dan maksimal 2x putar audio dari Validity Report.
          </p>
        </header>

        <section
          className="rounded-xl border p-6 space-y-5"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs font-semibold uppercase" style={{ color: 'var(--accent-text)' }}>
                Tahap 1: G&amp;V (24 Soal)
              </p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                Proporsi 4 A2, 8 B1, 8 B2, 4 C1. Skor tahap ini menentukan jalur level Reading &amp; Listening.
              </p>
            </div>
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs font-semibold uppercase" style={{ color: 'var(--accent-text)' }}>
                Tahap 2: Reading Adaptif
              </p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                6-8 soal sesuai jalur yang terbuka (Lowest A2, Breakthrough+ A2/B1, Threshold+ B1/B2, atau Vantage+ B2/C1).
              </p>
            </div>
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs font-semibold uppercase" style={{ color: 'var(--accent-text)' }}>
                Tahap 3: Listening (Maks 2x Play)
              </p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                6-8 soal sesuai jalur adaptif tanpa transkrip dan dengan batas keras maksimal 2x putar per audio.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startSimulation}
            className="min-h-[48px] rounded-lg px-6 py-3 text-sm font-semibold"
            style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
          >
            Mulai Simulasi Sekarang (Timer 40:00)
          </button>
        </section>

        {mockHistory.length > 0 && (
          <section
            className="rounded-xl border p-6 space-y-3"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
          >
            <h3 className="text-base font-semibold">Riwayat Simulasi Terakhir</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                    <th className="py-2 pr-3">Tanggal</th>
                    <th className="py-2 pr-3">Total (0-599)</th>
                    <th className="py-2 pr-3">CEFR</th>
                    <th className="py-2 pr-3">G&amp;V / R / L</th>
                    <th className="py-2">Target A2-260</th>
                  </tr>
                </thead>
                <tbody>
                  {mockHistory.map((h) => (
                    <tr key={h.id} className="border-b tabular-nums" style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="py-2 pr-3">{new Date(h.finishedAt).toLocaleDateString('id-ID')}</td>
                      <td className="py-2 pr-3 font-bold">{h.totalScore}</td>
                      <td className="py-2 pr-3">{h.cefrBand} ({h.pathway})</td>
                      <td className="py-2 pr-3">
                        {h.gvScore} / {h.readingScore} / {h.listeningScore}
                      </td>
                      <td className="py-2 font-semibold" style={{ color: h.passedCampusTarget ? 'var(--ok-ink)' : 'var(--err-ink)' }}>
                        {h.passedCampusTarget ? 'Lulus' : 'Belum'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    )
  }

  if (stage === 'gv-checkpoint' && gvCheckpointInfo) {
    return (
      <section
        className="rounded-xl border p-6 md:p-8 space-y-5 max-w-2xl mx-auto"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
          Tahap 1 Selesai: Penentuan Jalur Adaptif
        </p>
        <h2 className="font-editorial text-2xl font-semibold">
          Estimasi Skor G&amp;V: {gvCheckpointInfo.gvScore} | Jalur {gvCheckpointInfo.pathway}
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          Sesuai aturan Validity Report, skor G&amp;V Anda membuka paket soal Reading &amp; Listening jalur{' '}
          <strong>{gvCheckpointInfo.pathway}</strong> dengan batas skor total maksimal{' '}
          <strong>{gvCheckpointInfo.maxAllowedScore}</strong>.
        </p>
        <button
          type="button"
          onClick={() => setStage('reading')}
          className="min-h-[48px] rounded-lg px-6 py-3 text-sm font-semibold"
          style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
        >
          Lanjut ke Tahap 2: Reading ({readingItems.length} Soal)
        </button>
      </section>
    )
  }

  if (stage === 'result' && latestResult) {
    const allAsked = [...gvItems, ...readingItems, ...listeningItems]
    const wrongItems = allAsked.filter((q) => answers[q.id] !== q.correctKey)

    return (
      <div className="space-y-6">
        <section
          className="rounded-xl border p-6 md:p-8 space-y-5"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
                Hasil Simulasi Adaptif
              </p>
              <h2 className="font-editorial text-3xl font-bold mt-1 tabular-nums">
                {latestResult.totalScore} / 599 ({latestResult.cefrBand})
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--ink-muted)' }}>
                Jalur adaptif: {latestResult.pathway} | Waktu pengerjaan: {formatTime(latestResult.durationSeconds)}
              </p>
            </div>
            <div
              className="rounded-lg border px-4 py-3 text-sm font-semibold flex items-center gap-2"
              style={{
                backgroundColor: latestResult.passedCampusTarget ? 'var(--ok-bg)' : 'var(--err-bg)',
                borderColor: latestResult.passedCampusTarget ? 'var(--ok-border)' : 'var(--err-border)',
                color: latestResult.passedCampusTarget ? 'var(--ok-ink)' : 'var(--err-ink)',
              }}
            >
              {latestResult.passedCampusTarget ? <CheckCircleIcon className="w-5 h-5" /> : <XCircleIcon className="w-5 h-5" />}
              {latestResult.passedCampusTarget
                ? `Mencapai Target Minimal ${CAMPUS_TARGET_SCORE}`
                : `Di Bawah Target ${CAMPUS_TARGET_SCORE} (Perlu Latihan)`}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Grammar &amp; Vocabulary</p>
              <p className="text-xl font-bold tabular-nums mt-1">{latestResult.gvScore}</p>
            </div>
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Reading ({latestResult.pathway})</p>
              <p className="text-xl font-bold tabular-nums mt-1">{latestResult.readingScore}</p>
            </div>
            <div className="rounded-lg border p-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-paper)' }}>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Listening ({latestResult.pathway})</p>
              <p className="text-xl font-bold tabular-nums mt-1">{latestResult.listeningScore}</p>
            </div>
          </div>

          {latestResult.uncappedTotal > latestResult.totalScore && (
            <p className="text-xs font-medium" style={{ color: 'var(--accent-text)' }}>
              Catatan Score Cap: Rata-rata mentah Anda {latestResult.uncappedTotal}, tetapi dibatasi ke {latestResult.maxAllowedScore} oleh skor Part 1 G&amp;V.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startSimulation}
              className="min-h-[44px] rounded-lg px-5 py-2.5 text-sm font-semibold"
              style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
            >
              Ulangi Simulasi Baru
            </button>
            <button
              type="button"
              onClick={() => setStage('intro')}
              className="min-h-[44px] rounded-lg border px-4 py-2.5 text-sm font-semibold"
              style={{ borderColor: 'var(--border-control)' }}
            >
              Kembali ke Ringkasan
            </button>
          </div>
        </section>

        {/* Review wrong answers */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold">
            Evaluasi Jawaban Salah ({wrongItems.length} dari {allAsked.length} soal)
          </h3>
          {wrongItems.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--ok-ink)' }}>
              Semua soal pada simulasi ini terjawab benar.
            </p>
          ) : (
            <div className="space-y-4">
              {wrongItems.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  selectedAnswer={answers[q.id] ?? '(Tidak dijawab)'}
                  onSubmitAnswer={() => {}}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    )
  }

  // Active exam view (gv / reading / listening)
  const partLabel =
    stage === 'gv'
      ? 'Tahap 1: Grammar & Vocabulary'
      : stage === 'reading'
        ? 'Tahap 2: Reading'
        : 'Tahap 3: Listening'
  const usedPlays = currentQ ? (playsUsed[currentQ.id] ?? 0) : 0

  return (
    <div className="space-y-5">
      <div
        className="rounded-xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <p className="text-sm font-semibold">{partLabel}</p>
          <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
            Soal {qIndex + 1} dari {activeItems.length}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--accent-text)' }}>
            Sisa Waktu: {formatTime(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={finishExam}
            className="min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold"
            style={{ borderColor: 'var(--border-control)' }}
          >
            Akhiri Tes
          </button>
        </div>
      </div>

      {stage === 'listening' && currentQ?.localAudio && (
        <div
          className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="text-xs font-semibold">Audio Ujian (Batas Maksimal 2x Putar)</p>
            <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Kesempatan terpakai: {usedPlays} / 2
            </p>
          </div>
          <audio ref={audioRef} src={currentQ.localAudio} preload="metadata" className="sr-only" />
          <button
            type="button"
            disabled={usedPlays >= 2}
            onClick={playCurrentExamAudio}
            className="min-h-[44px] rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-45"
            style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
          >
            {usedPlays >= 2 ? 'Batas Putar Habis' : 'Putar / Jeda Audio'}
          </button>
        </div>
      )}

      {currentQ && (
        <QuestionCard
          question={currentQ}
          selectedAnswer={answers[currentQ.id]}
          onSubmitAnswer={(sel) => setAnswers((prev) => ({ ...prev, [currentQ.id]: sel }))}
          examMode
        />
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={qIndex === 0}
          onClick={() => setQIndex((i) => Math.max(0, i - 1))}
          className="min-h-[44px] rounded-lg border px-5 py-2 text-sm font-semibold disabled:opacity-45"
          style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-card)' }}
        >
          Sebelumnya
        </button>

        {qIndex < activeItems.length - 1 ? (
          <button
            type="button"
            onClick={() => setQIndex((i) => i + 1)}
            className="min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold"
            style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
          >
            Berikutnya
          </button>
        ) : (
          <button
            type="button"
            onClick={advancePart}
            className="min-h-[44px] rounded-lg px-5 py-2 text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
          >
            {stage === 'listening' ? 'Selesai & Lihat Skor' : 'Selesaikan Tahap Ini'}
          </button>
        )}
      </div>
    </div>
  )
}
