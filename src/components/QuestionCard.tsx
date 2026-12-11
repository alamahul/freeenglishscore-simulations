import { useEffect, useState } from 'react'
import type { StudyQuestion } from '../types'
import { BookmarkIcon, CheckCircleIcon, XCircleIcon } from './Icons'

interface QuestionCardProps {
  question: StudyQuestion
  selectedAnswer?: string
  onSubmitAnswer: (selected: string) => void
  isBookmarked?: boolean
  onToggleBookmark?: () => void
  examMode?: boolean
  headerExtra?: React.ReactNode
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const

export function QuestionCard({
  question,
  selectedAnswer,
  onSubmitAnswer,
  isBookmarked = false,
  onToggleBookmark,
  examMode = false,
  headerExtra,
}: QuestionCardProps) {
  const [orderSeq, setOrderSeq] = useState<Array<'A' | 'B' | 'C'>>([])

  useEffect(() => {
    if (question.taskType === 'sentence-order' && selectedAnswer && selectedAnswer.length === 3) {
      setOrderSeq(selectedAnswer.split('') as Array<'A' | 'B' | 'C'>)
    } else {
      setOrderSeq([])
    }
  }, [question.id, question.taskType, selectedAnswer])

  const hasAnswered = Boolean(selectedAnswer)
  const showFeedback = hasAnswered && !examMode
  const isCorrect = hasAnswered && selectedAnswer === question.correctKey

  function handleSentenceTap(letter: 'A' | 'B' | 'C') {
    if (showFeedback) return
    let next: Array<'A' | 'B' | 'C'>
    if (orderSeq.includes(letter)) {
      next = orderSeq.filter((x) => x !== letter)
    } else {
      next = [...orderSeq, letter]
    }
    setOrderSeq(next)
    if (next.length === 3) {
      onSubmitAnswer(next.join(''))
    }
  }

  function clearOrder() {
    setOrderSeq([])
    if (examMode && selectedAnswer) {
      onSubmitAnswer('')
    }
  }

  const availableOptionKeys = question.options
    ? OPTION_KEYS.filter((k) => Boolean(question.options?.[k]))
    : []

  return (
    <article
      className="rounded-xl border p-5 md:p-7 space-y-5"
      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
    >
      {/* Card Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-md px-2.5 py-1 text-xs font-semibold uppercase"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }}
          >
            {question.skill} / {question.level}
          </span>
          <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            {question.source} (Hal. {question.page})
          </span>
        </div>
        <div className="flex items-center gap-2">
          {headerExtra}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Hapus tanda soal sulit' : 'Tandai sebagai soal sulit'}
              className="min-h-[44px] min-w-[44px] rounded-lg border px-3 py-2 text-xs font-semibold flex items-center gap-1.5"
              style={{
                borderColor: isBookmarked ? 'var(--accent)' : 'var(--border-control)',
                backgroundColor: isBookmarked ? 'var(--accent-tint)' : 'var(--bg-paper)',
                color: isBookmarked ? 'var(--accent-text)' : 'var(--ink-primary)',
              }}
            >
              <BookmarkIcon filled={isBookmarked} className="w-4 h-4" />
              <span className="hidden sm:inline">{isBookmarked ? 'Ditandai' : 'Tandai'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Title & Instruction */}
      <div>
        <h3 className="font-editorial text-xl font-semibold">{question.title}</h3>
        <p className="text-xs mt-1 font-medium" style={{ color: 'var(--ink-muted)' }}>
          {question.instruction}
        </p>
      </div>

      {/* Dialogue turns for G&V */}
      {question.turns && question.turns.length > 0 && (
        <div className="space-y-2.5">
          {question.turns.map((turn, idx) => (
            <div
              key={idx}
              className="rounded-lg border px-4 py-3 text-sm md:text-base leading-relaxed"
              style={{
                backgroundColor: idx % 2 === 0 ? 'var(--bg-paper)' : 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <span className="text-xs font-semibold uppercase tracking-wide mr-2" style={{ color: 'var(--ink-muted)' }}>
                {idx % 2 === 0 ? 'Pembicara 1:' : 'Pembicara 2:'}
              </span>
              <span>{turn}</span>
            </div>
          ))}
        </div>
      )}

      {/* Reading Passage */}
      {question.passage && (
        <div
          className="rounded-lg border p-4 md:p-5"
          style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
        >
          <p className="font-editorial text-base md:text-[17px] leading-relaxed whitespace-pre-line">
            {question.passage}
          </p>
        </div>
      )}

      {/* Comprehension / Listening Prompt */}
      {question.question && (
        <p className="text-base font-semibold leading-snug">{question.question}</p>
      )}

      {/* Standard Multiple-Choice Options */}
      {question.taskType !== 'sentence-order' && question.options && (
        <div className="space-y-2.5" role="radiogroup" aria-label={question.title}>
          {availableOptionKeys.map((key) => {
            const optionText = question.options?.[key] ?? ''
            const chosen = selectedAnswer === key
            const isKeyCorrect = key === question.correctKey

            let bg = 'var(--bg-paper)'
            let border = 'var(--border-control)'
            let ink = 'var(--ink-primary)'

            if (showFeedback) {
              if (isKeyCorrect) {
                bg = 'var(--ok-bg)'
                border = 'var(--ok-border)'
                ink = 'var(--ok-ink)'
              } else if (chosen && !isKeyCorrect) {
                bg = 'var(--err-bg)'
                border = 'var(--err-border)'
                ink = 'var(--err-ink)'
              }
            } else if (chosen) {
              bg = 'var(--accent-tint)'
              border = 'var(--accent)'
              ink = 'var(--accent-text)'
            }

            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={chosen}
                onClick={() => onSubmitAnswer(key)}
                className="w-full min-h-[48px] rounded-lg border px-4 py-3 text-left text-sm md:text-base flex items-center justify-between gap-3 transition-colors"
                style={{ backgroundColor: bg, borderColor: border, color: ink }}
              >
                <span className="flex items-start gap-3">
                  <span className="font-bold shrink-0">{key}.</span>
                  <span>{optionText}</span>
                </span>
                {showFeedback && isKeyCorrect && <CheckCircleIcon className="w-5 h-5 shrink-0" />}
                {showFeedback && chosen && !isKeyCorrect && <XCircleIcon className="w-5 h-5 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}

      {/* Interactive Sentence Reordering (B1 Reading) */}
      {question.taskType === 'sentence-order' && question.sentences && (
        <div className="space-y-4">
          <div
            className="rounded-lg border p-4 space-y-2"
            style={{ backgroundColor: 'var(--bg-paper)', borderColor: 'var(--border-subtle)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent-text)' }}>
              Kalimat Pembuka (Terkunci)
            </p>
            <p className="font-editorial text-base leading-relaxed">{question.openingSentence}</p>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                Klik kalimat di bawah secara berurutan (1, 2, 3):
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tabular-nums">
                  Urutan dipilih: {orderSeq.length > 0 ? orderSeq.join(' -> ') : 'Belum ada'}
                </span>
                {orderSeq.length > 0 && !showFeedback && (
                  <button
                    type="button"
                    onClick={clearOrder}
                    className="min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-semibold"
                    style={{ borderColor: 'var(--border-control)' }}
                  >
                    Ulangi
                  </button>
                )}
              </div>
            </div>

            {(['A', 'B', 'C'] as const).map((letter) => {
              const rank = orderSeq.indexOf(letter)
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={showFeedback}
                  onClick={() => handleSentenceTap(letter)}
                  className="w-full min-h-[48px] rounded-lg border px-4 py-3 text-left text-sm md:text-base flex items-start gap-3 transition-colors"
                  style={{
                    backgroundColor: rank >= 0 ? 'var(--accent-tint)' : 'var(--bg-paper)',
                    borderColor: rank >= 0 ? 'var(--accent)' : 'var(--border-control)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <span
                    className="shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold border"
                    style={{
                      borderColor: 'var(--border-control)',
                      backgroundColor: rank >= 0 ? 'var(--brand)' : 'var(--bg-card)',
                      color: rank >= 0 ? 'var(--brand-ink)' : 'var(--ink-primary)',
                    }}
                  >
                    {rank >= 0 ? rank + 1 : letter}
                  </span>
                  <span>
                    <strong className="mr-1.5">{letter}.</strong>
                    {question.sentences?.[letter]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Feedback Box */}
      {showFeedback && (
        <div
          role="status"
          className="rounded-lg border p-4 space-y-1.5 text-sm"
          style={{
            backgroundColor: isCorrect ? 'var(--ok-bg)' : 'var(--err-bg)',
            borderColor: isCorrect ? 'var(--ok-border)' : 'var(--err-border)',
            color: isCorrect ? 'var(--ok-ink)' : 'var(--err-ink)',
          }}
        >
          <div className="flex items-center justify-between gap-2 font-semibold">
            <span className="flex items-center gap-2">
              {isCorrect ? <CheckCircleIcon className="w-4 h-4" /> : <XCircleIcon className="w-4 h-4" />}
              {isCorrect
                ? 'Jawaban Benar'
                : `Kurang Tepat (Jawaban Anda: ${selectedAnswer}, Kunci: ${question.correctKey})`}
            </span>
            {question.taskType === 'sentence-order' && !isCorrect && (
              <button
                type="button"
                onClick={clearOrder}
                className="underline text-xs font-semibold"
              >
                Coba susun ulang
              </button>
            )}
          </div>
          {question.answerText && (
            <p className="text-xs">
              Teks kunci: <strong>{question.answerText}</strong>
            </p>
          )}
          {question.explanation && <p className="text-xs">{question.explanation}</p>}
          {question.answerSource === 'inferred_from_passage' && (
            <p className="text-[11px] opacity-90">
              Catatan: Slide dosen untuk soal ini tidak memuat slide kunci terpisah; kunci diverifikasi dari kohesi teks.
            </p>
          )}
        </div>
      )}
    </article>
  )
}
