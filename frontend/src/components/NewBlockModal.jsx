import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { motionPress } from '../lib/utils'

const CATEGORIES = ['Deep Work', 'Meeting', 'Planning', 'Admin', 'Recovery', 'Analysis']
const ENERGY_LEVELS = ['High', 'Med', 'Low']

const DEFAULT_FORM = {
  start_time: '18:00',
  title: '',
  category: 'Deep Work',
  focus_score: 70,
  duration_minutes: 45,
  energy_level: 'Med',
  narrative: '',
}

export default function NewBlockModal({ open, onClose, onSave }) {
  const [form, setForm] = useState(DEFAULT_FORM)

  useEffect(() => {
    if (open) {
      setForm(DEFAULT_FORM)
    }
  }, [open])

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  if (!open) {
    return null
  }

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-abyss/80 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-xl rounded-2xl border border-subtle/30 bg-base p-6"
        >
          <div className="mb-5 flex items-start justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">Log</div>
              <h3 className="mt-1 font-switzer text-xl font-medium text-white">New block</h3>
            </div>
            <motion.button
              onClick={onClose}
              {...motionPress}
              className="grid h-9 w-9 place-items-center rounded-full bg-elevated text-secondary"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </motion.button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="col-span-1 font-mono text-xs uppercase tracking-widest text-secondary">
              Time
              <input
                type="time"
                value={form.start_time}
                onChange={(event) => setField('start_time', event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-subtle/25 bg-abyss px-3 font-mono tracking-widest text-white outline-none focus:border-accent"
              />
            </label>
            <label className="col-span-1 font-mono text-xs uppercase tracking-widest text-secondary">
              Duration
              <input
                value={form.duration_minutes}
                onChange={(event) => setField('duration_minutes', Number(event.target.value))}
                className="mt-2 h-11 w-full rounded-xl border border-subtle/25 bg-abyss px-3 font-mono tracking-widest text-white outline-none focus:border-accent"
              />
            </label>
            <label className="col-span-2 font-mono text-xs uppercase tracking-widest text-secondary">
              Block
              <input
                value={form.title}
                onChange={(event) => setField('title', event.target.value)}
                placeholder="e.g. Focus work block"
                className="mt-2 h-11 w-full rounded-xl border border-subtle/25 bg-abyss px-3 text-white outline-none placeholder:text-secondary focus:border-accent"
              />
            </label>
            <label className="col-span-1 font-mono text-xs uppercase tracking-widest text-secondary">
              Category
              <select
                value={form.category}
                onChange={(event) => setField('category', event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-subtle/25 bg-abyss px-3 text-white outline-none focus:border-accent"
              >
                {CATEGORIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="col-span-1 font-mono text-xs uppercase tracking-widest text-secondary">
              Energy
              <select
                value={form.energy_level}
                onChange={(event) => setField('energy_level', event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-subtle/25 bg-abyss px-3 text-white outline-none focus:border-accent"
              >
                {ENERGY_LEVELS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="col-span-2 font-mono text-xs uppercase tracking-widest text-secondary">
              Focus score, {form.focus_score}
              <input
                type="range"
                min="0"
                max="100"
                value={form.focus_score}
                onChange={(event) => setField('focus_score', Number(event.target.value))}
                className="mt-2 w-full accent-accent"
              />
            </label>
            <label className="col-span-2 font-mono text-xs uppercase tracking-widest text-secondary">
              Narrative
              <textarea
                rows="3"
                value={form.narrative}
                onChange={(event) => setField('narrative', event.target.value)}
                placeholder="What was decided, what changed."
                className="mt-2 w-full rounded-xl border border-subtle/25 bg-abyss px-3 py-2 text-white outline-none placeholder:text-secondary focus:border-accent"
              />
            </label>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <motion.button onClick={onClose} {...motionPress} className="h-10 rounded-full bg-elevated px-4 text-sm text-secondary">
              Cancel
            </motion.button>
            <motion.button
              onClick={() => {
                onSave(form)
                onClose()
              }}
              {...motionPress}
              className="flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm text-white"
            >
              <Check className="h-[18px] w-[18px]" strokeWidth={1.75} />
              Save block
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
