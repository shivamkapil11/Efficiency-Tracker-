import { motion } from 'framer-motion'
import { Coffee, Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Card, SectionHeader } from '../components/primitives'
import { motionPress } from '../lib/utils'

export default function FocusPage({ focusSessions = [], radial }) {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(52 * 60)

  useEffect(() => {
    if (!running) {
      return undefined
    }
    const timer = window.setInterval(() => setSeconds((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [running])

  const minutesLabel = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secondsLabel = String(seconds % 60).padStart(2, '0')

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Deep Work" title="Focus sessions" sub="Start a block, name the decision you owe yourself, and protect it." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex flex-col items-center text-center lg:col-span-5">
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">Current session</div>
          <div className="my-4 font-switzer text-[72px] font-semibold leading-none tracking-tight text-white sm:text-[96px]">
            <span className="font-mono tracking-widest">
              {minutesLabel}:{secondsLabel}
            </span>
          </div>
          <div className="max-w-[30ch] text-sm text-secondary">“Finalise board narrative, one page, clean.”</div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              onClick={() => setRunning((current) => !current)}
              {...motionPress}
              className="pulse-glow flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-white"
            >
              {running ? <Pause className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Play className="h-[18px] w-[18px]" strokeWidth={1.75} />}
              {running ? 'Pause' : 'Start'}
            </motion.button>
            <motion.button {...motionPress} className="flex h-12 items-center gap-2 rounded-full bg-elevated px-5 text-sm text-secondary">
              <Coffee className="h-[18px] w-[18px]" strokeWidth={1.75} /> 10m break
            </motion.button>
          </div>
          <div className="mt-6 grid w-full grid-cols-3 gap-3">
            {[
              { label: 'This week', value: radial?.target_hours?.split('/')[0]?.trim() || '14.4h' },
              { label: 'Avg session', value: '52m' },
              { label: 'Best streak', value: '11d' },
            ].map((card) => (
              <div key={card.label} className="min-w-0 rounded-xl border border-subtle/15 bg-abyss p-3 sm:p-4">
                <div className="truncate font-switzer text-xl font-semibold text-white sm:text-2xl">{card.value}</div>
                <div className="truncate font-mono text-[10px] uppercase tracking-widest text-secondary">{card.label}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <div className="mb-5 font-mono text-xs uppercase tracking-widest text-secondary">Recent sessions</div>
          <div className="space-y-2">
            {focusSessions.map((session) => (
              <motion.div
                key={session.id}
                whileHover={{ scale: 1.005 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="grid grid-cols-12 items-center gap-3 rounded-xl border border-subtle/15 bg-abyss p-4 sm:gap-4"
              >
                <div className="col-span-6 min-w-0 sm:col-span-5">
                  <div className="truncate font-switzer text-[15px] font-medium text-white">{session.title}</div>
                  <div className="truncate text-xs text-secondary">
                    {session.date}, {session.tag}
                  </div>
                </div>
                <div className="hidden font-mono text-xs tracking-widest text-secondary sm:col-span-3 sm:block">{session.length}</div>
                <div className="col-span-4 sm:col-span-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${session.score}%` }}
                      transition={{ duration: 0.9 }}
                      className="h-full bg-accent"
                    />
                  </div>
                </div>
                <div className="col-span-2 text-right font-mono text-sm tracking-widest text-white sm:col-span-1">{session.score}</div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
