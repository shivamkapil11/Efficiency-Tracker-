import { motion } from 'framer-motion'

import { TrendGraph } from '../components/charts'
import { Card, Pill, SectionHeader } from '../components/primitives'
import { formatShortDate } from '../lib/utils'

export default function ReviewPage({ dashboardStats, compare }) {
  if (!dashboardStats) {
    return null
  }

  const review = dashboardStats.review

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={compare ? `${formatShortDate(compare.current.start_date)} to ${formatShortDate(compare.current.end_date)}` : 'Weekly review'}
        title="Weekly review"
        sub="What shipped, what slipped, and the one thing to carry forward."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-secondary">Shipped</div>
          <ul className="space-y-3">
            {review.shipped.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white">
                <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="lg:col-span-4">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-secondary">Slipped</div>
          <ul className="space-y-3">
            {review.slipped.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white">
                <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="lg:col-span-4">
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-secondary">One to carry</div>
          <p className="font-switzer text-lg font-medium leading-snug tracking-tight text-white sm:text-xl">“{review.carry}”</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill tone="accent">commit</Pill>
            <Pill>repeat weekly</Pill>
          </div>
        </Card>

        <Card className="lg:col-span-8">
          <TrendGraph values={dashboardStats.trend} label="Output, quarter" />
        </Card>
        <Card className="lg:col-span-4">
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">Time allocation</div>
          <div className="mt-5 space-y-3">
            {review.time_allocation.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-secondary">
                  <span>{item.label}</span>
                  <span>{item.value}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-elevated">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }} transition={{ duration: 0.9 }} className="h-full" style={{ background: item.color }} />
                </div>
              </div>
            ))}
          </div>
          {compare ? (
            <div className="mt-6 rounded-2xl border border-subtle/20 bg-abyss p-4">
              <div className="font-mono text-xs uppercase tracking-widest text-secondary">Week over week</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">Deep focus</div>
                  <div className="font-switzer text-2xl font-semibold text-white">
                    {compare.deltas.deep_focus_hours > 0 ? '+' : ''}
                    {compare.deltas.deep_focus_hours}h
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">Output</div>
                  <div className="font-switzer text-2xl font-semibold text-white">
                    {compare.deltas.output_score > 0 ? '+' : ''}
                    {compare.deltas.output_score}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  )
}
