import { AnimatePresence, motion } from 'framer-motion'
import { Bolt, Gauge, Plus, Settings, Sparkles, Table2, Target, TimerReset } from 'lucide-react'
import { useState } from 'react'

import { motionPress } from '../lib/utils'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: Gauge },
  { id: 'tracker', label: 'Daily Tracker', icon: Table2 },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'focus', label: 'Focus Sessions', icon: TimerReset },
  { id: 'energy', label: 'Energy', icon: Bolt },
  { id: 'review', label: 'Weekly Review', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ page, setPage, onAddLog }) {
  const [hover, setHover] = useState(false)
  const expanded = hover

  return (
    <motion.aside
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      animate={{ width: expanded ? 256 : 64 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="fixed inset-y-0 left-0 z-20 flex flex-col overflow-hidden border-r border-subtle/30 bg-base"
    >
      <div className="flex h-16 items-center gap-3 border-b border-subtle/20 px-4">
        <div className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl bg-elevated">
          <div className="foil-conic absolute inset-0 opacity-60" />
          <div className="foil-sheen absolute inset-0" />
          <div className="relative h-2 w-2 rounded-full bg-white" />
        </div>
        <AnimatePresence>
          {expanded ? (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
              className="whitespace-nowrap font-switzer text-[15px] font-semibold tracking-tight text-white"
            >
              Executive Tracker
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <nav className="flex-1 space-y-1 px-2 py-3">
        {NAV.map((item) => {
          const active = page === item.id
          const Icon = item.icon
          return (
            <motion.button
              key={item.id}
              aria-label={item.label}
              onClick={() => setPage(item.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left ${
                active ? 'bg-elevated text-white' : 'text-secondary hover:text-white'
              }`}
            >
              {active ? <motion.span layoutId="nav-active" className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-accent" /> : null}
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <AnimatePresence>
                {expanded ? (
                  <motion.span
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.16 }}
                    className="whitespace-nowrap text-sm"
                  >
                    {item.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </nav>

      <div className="border-t border-subtle/20 p-3">
        <motion.button
          aria-label="Add Today's Log"
          onClick={onAddLog}
          {...motionPress}
          className="pulse-glow flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-3 text-white"
        >
          <Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <AnimatePresence>
            {expanded ? (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.16 }}
                className="whitespace-nowrap text-sm font-medium"
              >
                Add Today&apos;s Log
              </motion.span>
            ) : null}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.aside>
  )
}

export { NAV }
