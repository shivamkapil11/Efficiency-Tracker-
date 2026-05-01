import { motion } from 'framer-motion'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'

import { formatDisplayDate, motionPress } from '../lib/utils'

function parseIsoDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function toIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function monthLabel(date) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date)
}

function buildCalendarDays(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const start = new Date(firstOfMonth)
  start.setDate(firstOfMonth.getDate() - firstOfMonth.getDay())

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}

export default function DatePickerPopover({ value, onChange, align = 'right', className = '' }) {
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => parseIsoDate(value))
  const days = useMemo(() => buildCalendarDays(viewDate), [viewDate])

  const changeMonth = (offset) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const selectDate = (date) => {
    onChange(toIsoDate(date))
    setViewDate(date)
    setOpen(false)
  }

  return (
    <div className={`relative ${className}`}>
      <motion.button
        type="button"
        aria-label={`Choose date, ${formatDisplayDate(value, { month: 'long', day: 'numeric', year: 'numeric' })}`}
        onClick={() => setOpen((current) => !current)}
        {...motionPress}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-subtle/25 bg-abyss px-3 text-left font-mono text-xs tracking-widest text-white outline-none focus:border-accent"
      >
        <span>{formatDisplayDate(value, { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
        <CalendarDays className="h-[18px] w-[18px] shrink-0 text-secondary" strokeWidth={1.75} />
      </motion.button>

      {open ? (
        <div
          className={`absolute top-[calc(100%+8px)] z-[70] w-[292px] rounded-2xl border border-subtle/30 bg-base p-3 shadow-2xl ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <motion.button
              type="button"
              onClick={() => changeMonth(-1)}
              {...motionPress}
              className="grid h-8 w-8 place-items-center rounded-full bg-elevated text-secondary"
            >
              <ChevronLeft className="h-[17px] w-[17px]" strokeWidth={1.75} />
            </motion.button>
            <div className="font-mono text-[11px] uppercase tracking-widest text-white">{monthLabel(viewDate)}</div>
            <motion.button
              type="button"
              onClick={() => changeMonth(1)}
              {...motionPress}
              className="grid h-8 w-8 place-items-center rounded-full bg-elevated text-secondary"
            >
              <ChevronRight className="h-[17px] w-[17px]" strokeWidth={1.75} />
            </motion.button>
          </div>

          <div className="grid grid-cols-7 gap-1 pb-1 font-mono text-[10px] uppercase tracking-widest text-secondary">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
              <div key={`${label}-${index}`} className="grid h-7 place-items-center">
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((date) => {
              const iso = toIsoDate(date)
              const inMonth = date.getMonth() === viewDate.getMonth()
              const isSelected = iso === value
              const isToday = iso === toIsoDate(new Date())

              return (
                <motion.button
                  type="button"
                  key={iso}
                  aria-label={formatDisplayDate(iso, { month: 'long', day: 'numeric', year: 'numeric' })}
                  onClick={() => selectDate(date)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className={`grid h-8 place-items-center rounded-full font-mono text-[11px] ${
                    isSelected
                      ? 'bg-accent text-white'
                      : isToday
                        ? 'border border-accent/40 text-white'
                        : inMonth
                          ? 'text-white hover:bg-elevated'
                          : 'text-secondary/40 hover:bg-elevated/60'
                  }`}
                >
                  {date.getDate()}
                </motion.button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
