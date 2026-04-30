import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'

import {
  createGoal,
  getCompare,
  getDashboardStats,
  getGoals,
  getSettings,
  submitLog,
  updateBriefPointers,
  updateGoal,
  updateSettings,
} from './api'
import HeroLoader from './components/HeroLoader'
import Sidebar, { NAV } from './components/Sidebar'
import TopBar from './components/TopBar'
import DashboardPage from './pages/DashboardPage'
import EnergyPage from './pages/EnergyPage'
import FocusPage from './pages/FocusPage'
import GoalsPage from './pages/GoalsPage'
import ReviewPage from './pages/ReviewPage'
import SettingsPage from './pages/SettingsPage'
import TrackerPage from './pages/TrackerPage'
import { activeTrackingDateIso } from './lib/utils'

const INITIAL_DATE = activeTrackingDateIso()

const PAGE_COMPONENTS = {
  dashboard: DashboardPage,
  tracker: TrackerPage,
  goals: GoalsPage,
  focus: FocusPage,
  energy: EnergyPage,
  review: ReviewPage,
  settings: SettingsPage,
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [heroDone, setHeroDone] = useState(false)
  const [heroDismissed, setHeroDismissed] = useState(false)
  const [heroExiting, setHeroExiting] = useState(false)
  const [selectedDate, setSelectedDate] = useState(INITIAL_DATE)
  const [dashboardStats, setDashboardStats] = useState(null)
  const [dailyLog, setDailyLog] = useState(null)
  const [goals, setGoals] = useState([])
  const [settings, setSettings] = useState(null)
  const [compare, setCompare] = useState(null)
  const [appError, setAppError] = useState('')
  const [parserState, setParserState] = useState({ status: 'idle', error: '' })
  const [booting, setBooting] = useState(true)

  const scrollYProgress = useMotionValue(0)
  const heroExitTimerRef = useRef(null)

  useEffect(() => {
    const read = () => {
      if (heroDismissed) {
        scrollYProgress.set(1)
        return
      }
      if (heroExiting) {
        return
      }
      const viewportHeight = window.innerHeight || 1
      const scrollOffset =
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
      const progress = Math.min(1, Math.max(0, scrollOffset / (viewportHeight * 1.2)))
      scrollYProgress.set(progress)
      if (progress > 0.32) {
        setHeroDone(true)
      } else if (progress < 0.28) {
        setHeroDone(false)
      }
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [heroDismissed, heroExiting, scrollYProgress])

  useEffect(() => {
    return () => {
      if (heroExitTimerRef.current) {
        window.clearTimeout(heroExitTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    async function boot() {
      setBooting(true)
      setAppError('')
      setParserState({ status: 'idle', error: '' })
      try {
        const [stats, goalsResponse, settingsResponse, compareResponse] = await Promise.all([
          getDashboardStats(selectedDate),
          getGoals(),
          getSettings(),
          getCompare(selectedDate),
        ])
        setDashboardStats(stats)
        setDailyLog(stats.active_log)
        setGoals(goalsResponse)
        setSettings(settingsResponse)
        setCompare(compareResponse)
      } catch (error) {
        setAppError(error.message)
      } finally {
        setBooting(false)
      }
    }
    boot()
  }, [selectedDate])

  const dashboardOpacity = useTransform(scrollYProgress, [0.15, 0.3], [0, 1])
  const dashboardScale = useTransform(scrollYProgress, [0.15, 0.3], [0.95, 1])

  const enterDashboard = () => {
    if (heroDone || heroExiting) {
      return
    }
    setHeroExiting(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    heroExitTimerRef.current = window.setTimeout(() => {
      setHeroDismissed(true)
      setHeroDone(true)
      setHeroExiting(false)
      scrollYProgress.set(1)
    }, 500)
  }

  const activeNav = useMemo(() => NAV.find((item) => item.id === page), [page])
  const CurrentPage = PAGE_COMPONENTS[page] || DashboardPage

  const refreshSummary = async () => {
    const [stats, compareResponse] = await Promise.all([
      getDashboardStats(selectedDate),
      getCompare(selectedDate),
    ])
    setDashboardStats(stats)
    setDailyLog(stats.active_log)
    setCompare(compareResponse)
  }

  const handleParseSubmit = async (rawText) => {
    setParserState({ status: 'loading', error: '' })
    try {
      const response = await submitLog({ date: selectedDate, raw_text: rawText, mode: 'parse' })
      setDailyLog(response.daily_log)
      setDashboardStats(response.dashboard_stats)
      setCompare(await getCompare(selectedDate))
      setParserState({ status: 'success', error: '' })
    } catch (error) {
      setParserState({ status: 'error', error: error.message })
    }
  }

  const handleAddManualBlock = async (block) => {
    setParserState({ status: 'loading', error: '' })
    try {
      await submitLog({
        date: selectedDate,
        mode: 'manual',
        manual_blocks: [block],
      })
      await refreshSummary()
      setParserState({ status: 'success', error: '' })
    } catch (error) {
      setParserState({ status: 'error', error: error.message })
    }
  }

  const handleSaveBriefPointers = async (briefDate, pointers) => {
    const response = await updateBriefPointers(briefDate, pointers)
    setDailyLog(response.daily_log)
    setDashboardStats(response.dashboard_stats)
    setCompare(await getCompare(briefDate))
    if (briefDate !== selectedDate) {
      setSelectedDate(briefDate)
    }
    return response
  }

  const handleCreateGoal = async (goal) => {
    const created = await createGoal(goal)
    setGoals((current) => [...current, created])
    return created
  }

  const handleUpdateGoal = async (goalId, patch) => {
    setGoals((current) => current.map((goal) => (goal.id === goalId ? { ...goal, ...patch } : goal)))
    try {
      const updated = await updateGoal(goalId, patch)
      setGoals((current) => current.map((goal) => (goal.id === goalId ? updated : goal)))
    } catch (error) {
      setAppError(error.message)
      await refreshSummary()
    }
  }

  const handleUpdateSettings = async (patch) => {
    const previous = settings
    setSettings((current) => ({ ...current, ...patch }))
    try {
      const updated = await updateSettings(patch)
      setSettings(updated)
      setDashboardStats(await getDashboardStats(selectedDate))
    } catch (error) {
      setSettings(previous)
      setAppError(error.message)
    }
  }

  return (
    <div className="relative min-h-[160vh] bg-abyss text-white">
      <div id="hero-anchor" className="absolute top-0" />
      {!heroDone ? (
        <HeroLoader
          active={!heroExiting}
          scrollYProgress={scrollYProgress}
          onEnter={enterDashboard}
          forceOpacity={heroExiting ? 0.45 : null}
          forceScale={heroExiting ? 1 : null}
          forceY={heroExiting ? 0 : null}
        />
      ) : null}

      {!heroDone ? (
        <div className="fixed bottom-20 left-1/2 z-40 hidden -translate-x-1/2 sm:block">
          <motion.button
            onClick={enterDashboard}
            disabled={heroExiting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="flex h-10 items-center gap-2 rounded-full border border-subtle/40 bg-elevated/80 px-5 text-sm text-white backdrop-blur disabled:cursor-not-allowed disabled:opacity-60"
          >
            Enter console <span className="font-mono">→</span>
          </motion.button>
        </div>
      ) : null}

      <div id="dash-anchor" className="absolute top-0" />
      <motion.div
        style={heroDone ? { opacity: 1, scale: 1 } : { opacity: dashboardOpacity, scale: dashboardScale }}
        className="relative z-10 min-h-screen bg-abyss"
      >
        <Sidebar page={page} setPage={setPage} onAddLog={() => setPage('tracker')} />
        <div className="pl-16">
          <TopBar
            title={activeNav?.label || 'Dashboard'}
            selectedDate={selectedDate}
            profileName={settings?.profile_name || 'Shivam'}
            onDateChange={setSelectedDate}
            onToday={() => setSelectedDate(activeTrackingDateIso())}
          />
          <div className="p-4 sm:p-6 md:p-8">
            {appError ? (
              <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{appError}</div>
            ) : null}

            {booting ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-48 animate-pulse rounded-2xl bg-base lg:col-span-8" />
                <div className="h-48 animate-pulse rounded-2xl bg-base lg:col-span-4" />
                <div className="h-80 animate-pulse rounded-2xl bg-base lg:col-span-12" />
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={page}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <CurrentPage
                    dashboardStats={dashboardStats}
                    dailyLog={dailyLog}
                    goals={goals}
                    settings={settings}
                    compare={compare}
                    focusSessions={dashboardStats?.focus_sessions || []}
                    radial={dashboardStats?.radial}
                    onSubmitParser={handleParseSubmit}
                    onAddManualBlock={handleAddManualBlock}
                    parserState={parserState}
                    onCreateGoal={handleCreateGoal}
                    onUpdateGoal={handleUpdateGoal}
                    onUpdateSettings={handleUpdateSettings}
                    onSaveBriefPointers={handleSaveBriefPointers}
                    selectedDate={selectedDate}
                  />
                </motion.div>
              </AnimatePresence>
            )}

            <footer className="mt-16 flex flex-col items-start justify-between gap-2 pb-8 font-mono text-xs uppercase tracking-widest text-secondary sm:flex-row sm:items-center">
              <span>Executive Efficiency Tracker, daily tracking</span>
              <span>Clean start, May 1 onward</span>
            </footer>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
