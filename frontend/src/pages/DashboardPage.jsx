import { motion } from 'framer-motion'
import { CalendarDays, Check, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { EnergyCurve, Heatmap, Radial, TrendGraph } from '../components/charts'
import DatePickerPopover from '../components/DatePickerPopover'
import { Card, Pill, SectionHeader } from '../components/primitives'
import { formatConsoleDate, formatShortDate, motionPress } from '../lib/utils'

export default function DashboardPage({ dashboardStats, selectedDate, onSaveBriefPointers }) {
  const [briefOpen, setBriefOpen] = useState(false)
  const [briefDate, setBriefDate] = useState(selectedDate || '')
  const [briefDraft, setBriefDraft] = useState('')
  const [saveState, setSaveState] = useState('idle')
  const sourcePointers = (dashboardStats?.active_log?.key_wins || []).join('\n')

  useEffect(() => {
    setBriefDate(selectedDate || '')
    setBriefDraft(sourcePointers)
    setSaveState('idle')
  }, [sourcePointers, selectedDate])

  if (!dashboardStats) {
    return null
  }

  const openBriefModal = () => {
    setBriefDate(selectedDate || dashboardStats.date)
    setBriefDraft(sourcePointers)
    setSaveState('idle')
    setBriefOpen(true)
  }

  const handleSaveBrief = async () => {
    if (!onSaveBriefPointers || saveState === 'saving') {
      return
    }
    setSaveState('saving')
    const pointers = briefDraft
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean)
    try {
      await onSaveBriefPointers(briefDate, pointers)
      setSaveState('saved')
      window.setTimeout(() => setBriefOpen(false), 450)
    } catch {
      setSaveState('error')
    }
  }

  const saveStatusLabel = saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : saveState === 'error' ? 'Save failed' : 'Draft'

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={formatConsoleDate(selectedDate || dashboardStats.date)}
        title="Today’s executive page"
        sub="One screen of truth. The week’s few levers and where you stand on each."
        actions={
          <>
            <motion.button
              {...motionPress}
              className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-elevated px-4 text-sm text-secondary"
            >
              <CalendarDays className="h-[18px] w-[18px]" strokeWidth={1.75} /> {formatShortDate(dashboardStats.date)}
            </motion.button>
            <motion.button
              onClick={openBriefModal}
              {...motionPress}
              className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 text-sm text-white"
            >
              Add Quick Brief <span className="font-mono">→</span>
            </motion.button>
          </>
        }
      />

      {briefOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-abyss/80 p-4 backdrop-blur-sm" onClick={() => setBriefOpen(false)}>
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-subtle/30 bg-base p-6"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">Dashboard brief</div>
                <h3 className="mt-1 font-switzer text-xl font-medium text-white">Add Quick Brief</h3>
              </div>
              <motion.button
                onClick={() => setBriefOpen(false)}
                {...motionPress}
                className="grid h-9 w-9 place-items-center rounded-full bg-elevated text-secondary"
              >
                <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </motion.button>
            </div>

            <label className="mb-4 block font-mono text-xs uppercase tracking-widest text-secondary">
              Date
              <DatePickerPopover value={briefDate} onChange={setBriefDate} align="left" className="mt-2" />
            </label>

            <textarea
              rows="7"
              value={briefDraft}
              onChange={(event) => setBriefDraft(event.target.value)}
              placeholder="One pointer per line. Example: Close investor memo draft"
              className="w-full rounded-2xl border border-subtle/25 bg-abyss px-4 py-3 text-sm leading-relaxed text-white outline-none placeholder:text-secondary focus:border-accent"
            />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Pill tone={saveState === 'error' ? 'warn' : saveState === 'saved' ? 'good' : 'accent'}>{saveStatusLabel}</Pill>
              <div className="flex items-center justify-end gap-2">
                <motion.button onClick={() => setBriefOpen(false)} {...motionPress} className="h-10 rounded-full bg-elevated px-4 text-sm text-secondary">
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleSaveBrief}
                  disabled={saveState === 'saving'}
                  {...motionPress}
                  className="flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <Check className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {saveState === 'saving' ? 'Saving' : 'Save'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {dashboardStats.kpis.map((item) => (
          <Card key={item.id}>
            <div className="truncate font-mono text-[10px] uppercase tracking-widest text-secondary sm:text-xs">{item.label}</div>
            <div className="mt-3 font-switzer text-[32px] font-semibold leading-none tracking-tight text-white sm:text-[40px]">
              {item.value}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={`font-mono text-[11px] tracking-widest sm:text-xs ${item.up ? 'text-emerald-400' : 'text-red-400'}`}>
                {item.delta}
              </span>
              <span className="text-[11px] text-secondary sm:text-xs">{item.sub}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <TrendGraph values={dashboardStats.trend} />
        </Card>

        <Card className="flex flex-col gap-6 lg:col-span-4">
          <div className="flex items-center gap-5">
            <Radial value={dashboardStats.radial.value} label={dashboardStats.radial.label} />
            <div className="space-y-1">
              <div className="font-mono text-xs uppercase tracking-widest text-secondary">Week target</div>
              <div className="font-switzer text-xl font-medium text-white">{dashboardStats.radial.target_hours}</div>
              <div className="text-sm text-secondary">{dashboardStats.radial.remaining}</div>
              <Pill tone="accent">{dashboardStats.radial.tone}</Pill>
            </div>
          </div>
          <div className="h-px bg-subtle/20" />
          <Heatmap grid={dashboardStats.heatmap} />
        </Card>

        <Card className="lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-secondary">{dashboardStats.agenda_summary.title}</div>
              <div className="mt-1 font-switzer text-xl font-medium text-white">
                {dashboardStats.agenda_summary.blocks} blocks · {dashboardStats.agenda_summary.deep_work_hours} deep work
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              <Pill tone="good">{dashboardStats.agenda_summary.status}</Pill>
              <Pill>{dashboardStats.agenda_summary.cap}</Pill>
            </div>
          </div>
          <div className="space-y-2">
            {dashboardStats.agenda_blocks.map((block, index) => (
              <motion.div
                key={`${block.time}-${block.block}`}
                whileHover={{ scale: 1.005 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="grid grid-cols-12 items-center gap-2 rounded-xl border border-subtle/15 bg-abyss p-3 sm:gap-4"
              >
                <div className="col-span-3 font-mono text-[11px] tracking-widest text-secondary sm:col-span-2 sm:text-xs">{block.time}</div>
                <div className="col-span-9 min-w-0 sm:col-span-5">
                  <div className="truncate font-switzer text-[14px] font-medium text-white sm:text-[15px]">{block.block}</div>
                  <div className="text-xs text-secondary">{block.category}</div>
                </div>
                <div className="col-span-8 sm:col-span-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${block.focus}%` }}
                      transition={{ duration: 0.8, delay: index * 0.05 }}
                      className="h-full bg-accent"
                    />
                  </div>
                  <div className="mt-1 font-mono text-[10px] tracking-widest text-secondary">FOCUS {block.focus}</div>
                </div>
                <div className="col-span-4 text-right font-mono text-[11px] tracking-widest text-secondary sm:col-span-2 sm:text-xs">
                  {block.duration}
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="font-mono text-xs uppercase tracking-widest text-secondary">Energy, Today</div>
            <Pill tone="accent">Peak 10:30</Pill>
          </div>
          <div className="-mx-2">
            <EnergyCurve data={dashboardStats.energy_curve} height={200} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center sm:gap-3">
            {dashboardStats.energy_cards.map((card) => (
              <div key={card.label} className="min-w-0 rounded-xl border border-subtle/15 bg-abyss p-3">
                <div className="font-switzer text-xl font-semibold text-white sm:text-2xl">{card.value}</div>
                <div className="truncate font-mono text-[10px] uppercase tracking-widest text-secondary">{card.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
