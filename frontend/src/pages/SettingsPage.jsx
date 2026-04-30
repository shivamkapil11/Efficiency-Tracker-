import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

import { Card, SectionHeader } from '../components/primitives'
import { motionPress } from '../lib/utils'

function Toggle({ value, onChange }) {
  return (
    <motion.button
      onClick={() => onChange(!value)}
      {...motionPress}
      className={`relative h-8 w-14 shrink-0 rounded-full ${value ? 'bg-accent' : 'bg-elevated'}`}
    >
      <motion.span layout className={`absolute top-1 h-6 w-6 rounded-full bg-white ${value ? 'left-7' : 'left-1'}`} />
    </motion.button>
  )
}

export default function SettingsPage({ settings, onUpdateSettings }) {
  if (!settings) {
    return null
  }

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Configure" title="Settings" sub="Targets, caps, and notification behaviour." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-5 lg:col-span-6">
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">Targets</div>
          <div>
            <div className="flex items-baseline justify-between">
              <div className="text-sm text-white">Profile name</div>
              <div className="font-mono text-xs tracking-widest text-secondary">console identity</div>
            </div>
            <input
              type="text"
              value={settings.profile_name}
              onChange={(event) => onUpdateSettings({ profile_name: event.target.value || 'Shivam' })}
              className="mt-2 h-11 w-full rounded-full border border-subtle/25 bg-abyss px-4 text-sm text-white outline-none focus:border-accent"
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <div className="text-sm text-white">Deep work per week</div>
              <div className="font-mono text-sm tracking-widest text-white">{settings.deep_work_target_hours}h</div>
            </div>
            <input
              type="range"
              min="8"
              max="30"
              value={settings.deep_work_target_hours}
              onChange={(event) => onUpdateSettings({ deep_work_target_hours: Number(event.target.value) })}
              className="mt-2 w-full accent-accent"
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <div className="text-sm text-white">Meeting cap per week</div>
              <div className="font-mono text-sm tracking-widest text-white">{settings.meeting_cap_hours}h</div>
            </div>
            <input
              type="range"
              min="6"
              max="30"
              value={settings.meeting_cap_hours}
              onChange={(event) => onUpdateSettings({ meeting_cap_hours: Number(event.target.value) })}
              className="mt-2 w-full accent-accent"
            />
          </div>
        </Card>

        <Card className="space-y-5 lg:col-span-6">
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">Behaviour</div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-white">Quiet hours</div>
              <div className="text-xs text-secondary">Mute every ping {settings.quiet_start} to {settings.quiet_end}.</div>
            </div>
            <Toggle value={settings.quiet_hours_enabled} onChange={(value) => onUpdateSettings({ quiet_hours_enabled: value })} />
          </div>
          <div className="h-px bg-subtle/20" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ['Start week Mon', 'start_week_on_monday'],
              ['Metric units', 'metric_units'],
              ['Share weekly brief', 'share_weekly_brief'],
              ['Keyboard only mode', 'keyboard_only_mode'],
            ].map(([label, field]) => (
              <motion.button
                key={field}
                onClick={() => onUpdateSettings({ [field]: !settings[field] })}
                {...motionPress}
                className="flex h-11 items-center justify-between rounded-full bg-elevated px-4 text-left text-sm text-white"
              >
                <span className="truncate">{label}</span>
                <ChevronRight className="h-[18px] w-[18px] shrink-0 text-secondary" strokeWidth={1.75} />
              </motion.button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
