import { motion } from 'framer-motion'
import { Flag, Plus } from 'lucide-react'
import { useState } from 'react'

import { Radial } from '../components/charts'
import { Card, Pill, SectionHeader } from '../components/primitives'
import { motionPress, statusTone } from '../lib/utils'

export default function GoalsPage({ goals = [], onCreateGoal, onUpdateGoal }) {
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    setCreating(true)
    try {
      await onCreateGoal({
        title: 'New executive goal',
        tag: 'Focus',
        owner: 'Self',
        due_date: null,
        progress: 15,
        status: 'steady',
      })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Active goals"
        title="Goals"
        sub="Five bets for the quarter. Anything off track surfaces in the weekly review."
        actions={
          <motion.button
            onClick={handleCreate}
            {...motionPress}
            className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 text-sm text-white"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {creating ? 'Adding…' : 'New goal'}
          </motion.button>
        }
      />
      {goals.length === 0 ? (
        <Card>
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">No goals yet</div>
          <div className="mt-2 font-switzer text-xl font-medium text-white">Start with one focus target for the week.</div>
          <p className="mt-2 text-sm text-secondary">Use New goal to create your first real tracking goal.</p>
        </Card>
      ) : null}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {goals.map((goal) => (
          <Card key={goal.id}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-secondary">
                  <Flag className="h-[18px] w-[18px]" strokeWidth={1.75} /> {goal.tag}
                </div>
                <h3 className="mt-2 font-switzer text-lg font-medium tracking-tight text-white sm:text-xl">{goal.title}</h3>
                <div className="mt-2 text-xs text-secondary">Due {goal.due_date || 'Quarter'}, Owner {goal.owner}</div>
              </div>
              <Radial value={goal.progress} label="Done" size={92} stroke={8} />
            </div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-elevated">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${goal.progress}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-accent to-accentSecondary"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <Pill tone={statusTone(goal.status)}>{goal.status}</Pill>
              <div className="flex gap-2">
                <motion.button
                  onClick={() => onUpdateGoal(goal.id, { progress: Math.min(100, goal.progress + 5) })}
                  {...motionPress}
                  className="h-8 rounded-full bg-elevated px-3 text-xs text-secondary"
                >
                  +5%
                </motion.button>
                <motion.button {...motionPress} className="flex h-8 items-center gap-1 rounded-full bg-elevated px-3 text-xs text-secondary">
                  Open <span className="font-mono">→</span>
                </motion.button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
