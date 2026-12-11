import { useEffect, useState } from 'react'
import { DashboardView, type NavTab } from './components/DashboardView'
import {
  BookIcon,
  CompassIcon,
  HeadphonesIcon,
  LayersIcon,
  SunMoonIcon,
  TimerIcon,
} from './components/Icons'
import { ListeningStudioView } from './components/ListeningStudioView'
import { MockTestView } from './components/MockTestView'
import { PracticeView } from './components/PracticeView'
import { StrategyCardsView } from './components/StrategyCardsView'
import {
  appendMockResult,
  DEFAULT_PROGRESS,
  loadProgress,
  recordAttempt,
  saveProgress,
  toggleBookmark,
  toggleStrategyDone,
} from './lib/storage'
import type { MockTestResult, SkillType, UserProgress } from './types'

const NAV_ITEMS: Array<{ id: NavTab; label: string; shortLabel: string }> = [
  { id: 'dashboard', label: 'Ringkasan', shortLabel: 'Beranda' },
  { id: 'strategies', label: 'Kartu Strategi', shortLabel: 'Strategi' },
  { id: 'practice', label: 'Bank Latihan', shortLabel: 'Latihan' },
  { id: 'listening', label: 'Listening Studio', shortLabel: 'Audio' },
  { id: 'mock', label: 'Simulasi Adaptif', shortLabel: 'Simulasi' },
]

function renderNavIcon(id: NavTab) {
  switch (id) {
    case 'dashboard':
      return <CompassIcon className="w-4 h-4" />
    case 'strategies':
      return <LayersIcon className="w-4 h-4" />
    case 'practice':
      return <BookIcon className="w-4 h-4" />
    case 'listening':
      return <HeadphonesIcon className="w-4 h-4" />
    case 'mock':
      return <TimerIcon className="w-4 h-4" />
  }
}

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress())
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard')
  const [practicePreset, setPracticePreset] = useState<{
    skill: SkillType | 'all'
    onlyMistakesOrBookmarks: boolean
  }>({ skill: 'all', onlyMistakesOrBookmarks: false })

  useEffect(() => {
    saveProgress(progress)
    document.documentElement.dataset.theme = progress.theme
  }, [progress])

  function handleNavigate(
    tab: NavTab,
    preset?: { skill?: SkillType | 'all'; onlyMistakesOrBookmarks?: boolean },
  ) {
    if (tab === 'practice') {
      setPracticePreset({
        skill: preset?.skill ?? 'all',
        onlyMistakesOrBookmarks: Boolean(preset?.onlyMistakesOrBookmarks),
      })
    }
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function handleAnswer(questionId: string, selected: string, correctKey: string) {
    setProgress((prev) => recordAttempt(prev, questionId, selected, correctKey))
  }

  function handleToggleBookmark(questionId: string) {
    setProgress((prev) => toggleBookmark(prev, questionId))
  }

  function handleToggleStrategy(moduleId: string) {
    setProgress((prev) => toggleStrategyDone(prev, moduleId))
  }

  function handleSaveMock(result: MockTestResult) {
    setProgress((prev) => appendMockResult(prev, result))
  }

  function toggleTheme() {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }))
  }

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top Workspace Header */}
      <header
        className="sticky top-0 z-20 border-b"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-editorial font-bold text-sm shrink-0"
              style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
              aria-hidden="true"
            >
              ES
            </div>
            <div className="truncate">
              <h1 className="text-sm sm:text-base font-bold truncate">EnglishScore Prep Studio</h1>
              <p className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                Praktikum Bahasa Inggris | Target A2-260
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavigate(item.id)}
                  className="min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold flex items-center gap-2 border transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand)' : 'transparent',
                    color: active ? 'var(--brand-ink)' : 'var(--ink-primary)',
                    borderColor: active ? 'var(--brand)' : 'transparent',
                  }}
                >
                  {renderNavIcon(item.id)}
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={progress.theme === 'dark' ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
            className="min-h-[44px] min-w-[44px] rounded-lg border px-3 py-2 text-xs font-semibold flex items-center gap-2 shrink-0"
            style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-paper)' }}
          >
            <SunMoonIcon dark={progress.theme === 'dark'} className="w-4 h-4" />
            <span className="hidden sm:inline">{progress.theme === 'dark' ? 'Terang' : 'Gelap'}</span>
          </button>
        </div>
      </header>

      {/* Main Content with reserved space for mobile bottom nav */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 md:py-8 pb-24 md:pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            progress={progress}
            onNavigate={handleNavigate}
            onImportProgress={(next) => setProgress(next)}
            onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
          />
        )}
        {activeTab === 'strategies' && (
          <StrategyCardsView
            completedIds={progress.completedStrategies}
            onToggleComplete={handleToggleStrategy}
            onStartPractice={(skill) => {
              if (skill === 'listening') {
                handleNavigate('listening')
              } else {
                handleNavigate('practice', { skill })
              }
            }}
          />
        )}
        {activeTab === 'practice' && (
          <PracticeView
            progress={progress}
            initialSkill={practicePreset.skill}
            initialMistakesOnly={practicePreset.onlyMistakesOrBookmarks}
            onAnswer={handleAnswer}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
        {activeTab === 'listening' && (
          <ListeningStudioView
            progress={progress}
            onAnswer={handleAnswer}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
        {activeTab === 'mock' && (
          <MockTestView mockHistory={progress.mockHistory} onSaveResult={handleSaveMock} />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-1 py-1 grid grid-cols-5 gap-1"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => handleNavigate(item.id)}
              className="min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: active ? 'var(--bg-subtle)' : 'transparent',
                color: active ? 'var(--accent-text)' : 'var(--ink-primary)',
              }}
            >
              {renderNavIcon(item.id)}
              <span>{item.shortLabel}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default App
