import { motion } from 'framer-motion'
import { Bell, CalendarDays } from 'lucide-react'

import DatePickerPopover from './DatePickerPopover'
import { motionPress } from '../lib/utils'

export default function TopBar({ title, selectedDate, profileName = 'Shivam', onDateChange, onToday }) {
  return (
    <div className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-subtle/25 bg-abyss/85 px-4 backdrop-blur sm:px-8">
      <div className="flex min-w-0 items-center gap-2 text-sm text-secondary sm:gap-3">
        <span className="hidden font-mono text-[11px] uppercase tracking-widest sm:inline">Console</span>
        <span className="hidden sm:inline">/</span>
        <span className="truncate font-switzer font-medium text-white">{title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <motion.button
          onClick={onToday}
          {...motionPress}
          className="flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-elevated px-3 text-sm text-secondary sm:px-4"
        >
          <CalendarDays className="h-[18px] w-[18px]" strokeWidth={1.75} />
          <span className="hidden sm:inline">Today</span>
        </motion.button>
        <DatePickerPopover value={selectedDate} onChange={onDateChange} className="w-[148px]" />
        <motion.button {...motionPress} className="grid h-9 w-9 place-items-center rounded-full bg-elevated text-secondary">
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </motion.button>
        <div className="flex h-9 items-center gap-2 rounded-full bg-elevated pl-1 pr-3 text-sm">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-accent to-accentSecondary" />
          <span className="hidden font-switzer text-white sm:inline">{profileName}</span>
        </div>
      </div>
    </div>
  )
}
