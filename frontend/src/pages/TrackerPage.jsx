import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'

import NewBlockModal from '../components/NewBlockModal'
import { Radial } from '../components/charts'
import { Card, Pill, SectionHeader } from '../components/primitives'
import { formatShortDate, motionPress } from '../lib/utils'

function trackerTone(category) {
  if (category === 'Deep Work') {
    return 'accent'
  }
  if (category === 'Meeting') {
    return 'warn'
  }
  return 'neutral'
}

export default function TrackerPage({ dailyLog, onSubmitParser, onAddManualBlock, parserState }) {
  const [openRow, setOpenRow] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [rawText, setRawText] = useState('')
  const [filter, setFilter] = useState('')

  const rows = useMemo(() => dailyLog?.time_blocks || [], [dailyLog])
  const filteredRows = useMemo(() => {
    if (!filter) {
      return rows
    }
    return rows.filter((row) => row.title.toLowerCase().includes(filter.toLowerCase()))
  }, [filter, rows])

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={`Log, ${dailyLog?.log_date ? formatShortDate(dailyLog.log_date) : 'New day'}`}
        title="Daily tracker"
        sub="Dense log of the day’s blocks. Expand any row for context, decisions, and energy notes."
        actions={
          <>
            <div className="flex h-9 min-w-0 items-center gap-2 rounded-full border border-subtle/25 bg-base px-3 text-sm text-secondary">
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
              <input
                className="w-28 min-w-0 bg-transparent outline-none placeholder:text-secondary sm:w-40"
                placeholder="Filter blocks"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              />
            </div>
            <motion.button
              onClick={() => setModalOpen(true)}
              {...motionPress}
              className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 text-sm text-white"
            >
              <Plus className="h-[18px] w-[18px]" strokeWidth={1.75} />
              New block
            </motion.button>
          </>
        }
      />

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="font-mono text-xs uppercase tracking-widest text-secondary">Parser, day note</div>
            <h3 className="mt-1 font-switzer text-xl font-medium text-white">Turn a raw executive note into a structured day</h3>
            <p className="mt-2 max-w-[64ch] text-sm text-secondary">
              Paste a rough daily narrative, meeting dump, or shorthand timeline. The backend will parse it into blocks,
              wins, friction, and Drucker action buckets.
            </p>
          </div>
          {dailyLog ? (
            <div className="flex flex-wrap gap-1">
              <Pill tone="accent">wake {dailyLog.wake_up_time || '—'}</Pill>
              <Pill tone="good">score {dailyLog.efficiency_score}</Pill>
              <Pill>{dailyLog.drucker_summary.keep} keep</Pill>
            </div>
          ) : null}
        </div>

        <textarea
          rows="6"
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          placeholder="06:30 Wake up&#10;07:00 Planning review 30m&#10;08:00 Focus work 2h&#10;11:00 Client sync 45m&#10;14:00 Admin cleanup 30m"
          className="w-full rounded-2xl border border-subtle/25 bg-abyss px-4 py-3 text-sm leading-relaxed text-white outline-none placeholder:text-secondary focus:border-accent"
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-h-6 text-sm text-secondary">
            {parserState.status === 'loading' ? 'Parsing and saving the day note…' : null}
            {parserState.status === 'success' ? 'Structured day saved. Dashboard and review panels are refreshed.' : null}
            {parserState.status === 'error' ? parserState.error : null}
            {dailyLog?.friction_insight && parserState.status !== 'loading' ? `Friction insight: ${dailyLog.friction_insight}` : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              onClick={() => setRawText('')}
              {...motionPress}
              className="h-10 rounded-full bg-elevated px-4 text-sm text-secondary"
            >
              Clear
            </motion.button>
            <motion.button
              onClick={() => onSubmitParser(rawText)}
              {...motionPress}
              disabled={parserState.status === 'loading'}
              className="flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm text-white disabled:opacity-60"
            >
              {parserState.status === 'loading' ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                  Parsing
                </>
              ) : (
                <>
                  <Check className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  Parse and save
                </>
              )}
            </motion.button>
          </div>
        </div>
      </Card>

      <Card pad="p-0">
        <div className="hidden grid-cols-12 border-b border-subtle/20 px-6 py-3 font-mono text-xs uppercase tracking-wider text-secondary md:grid">
          <div className="col-span-2">Time</div>
          <div className="col-span-4">Block</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Focus</div>
          <div className="col-span-1">Energy</div>
          <div className="col-span-1 text-right">Duration</div>
        </div>

        <div className="divide-y divide-subtle/15">
          {filteredRows.map((row, index) => {
            const isOpen = openRow === index
            return (
              <div key={`${row.start_time}-${row.title}`}>
                <motion.button
                  onClick={() => setOpenRow(isOpen ? -1 : index)}
                  whileHover={{ scale: 1.002 }}
                  whileTap={{ scale: 0.998 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="grid w-full grid-cols-12 items-center gap-2 px-4 py-4 text-left hover:bg-elevated/40 sm:gap-4 sm:px-6"
                >
                  <div className="col-span-3 font-mono text-xs tracking-widest text-white sm:text-sm md:col-span-2">{row.start_time}</div>
                  <div className="col-span-9 flex min-w-0 items-center gap-3 md:col-span-4">
                    <motion.div animate={{ rotate: isOpen ? 90 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }} className="shrink-0 text-secondary">
                      <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </motion.div>
                    <div className="min-w-0">
                      <div className="truncate font-switzer text-[14px] font-medium text-white sm:text-[15px]">{row.title}</div>
                      <div className="truncate text-[11px] text-secondary md:hidden">
                        {row.category}, {row.duration_minutes}m
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:col-span-2 md:block">
                    <Pill tone={trackerTone(row.category)}>{row.category}</Pill>
                  </div>
                  <div className="col-span-8 md:col-span-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-elevated">
                      <div className="h-full bg-accent" style={{ width: `${row.focus_score}%` }} />
                    </div>
                    <div className="mt-1 font-mono text-[10px] tracking-widest text-secondary">{row.focus_score}</div>
                  </div>
                  <div className="hidden font-mono text-xs tracking-widest text-secondary md:col-span-1 md:block">{row.energy_level.toUpperCase()}</div>
                  <div className="col-span-4 text-right font-mono text-xs tracking-widest text-white sm:text-sm md:col-span-1">
                    {row.duration_minutes}m
                  </div>
                </motion.button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 gap-4 px-4 pb-6 pt-2 md:grid-cols-12 md:gap-6 md:px-6">
                        <div className="rounded-xl border border-subtle/15 bg-abyss p-5 md:col-span-7">
                          <div className="mb-2 font-mono text-xs uppercase tracking-widest text-secondary">Narrative</div>
                          <p className="text-sm leading-relaxed text-white/90">{row.narrative || 'No narrative captured for this block yet.'}</p>
                        </div>
                        <div className="space-y-3 rounded-xl border border-subtle/15 bg-abyss p-5 md:col-span-3">
                          <div className="font-mono text-xs uppercase tracking-widest text-secondary">Drucker</div>
                          <div className="space-y-2 text-sm text-white">
                            <div className="flex items-start gap-2">
                              <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent" strokeWidth={1.75} />
                              <span>{row.drucker_action === 'keep' ? 'Keep protected and repeat.' : 'Candidate for delegation or removal.'}</span>
                            </div>
                            <div className="flex items-start gap-2">
                              <X className="mt-0.5 h-[18px] w-[18px] shrink-0 text-secondary" strokeWidth={1.75} />
                              <span>{row.category} load shaped this block.</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-center justify-center rounded-xl border border-subtle/15 bg-abyss p-5 md:col-span-2">
                          <Radial value={row.focus_score} label="Focus" size={110} stroke={8} />
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </Card>

      <NewBlockModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={onAddManualBlock}
      />
    </div>
  )
}
