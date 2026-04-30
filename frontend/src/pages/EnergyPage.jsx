import { Bars, EnergyCurve, Radial } from '../components/charts'
import { Card, Pill, SectionHeader } from '../components/primitives'

export default function EnergyPage({ dashboardStats }) {
  if (!dashboardStats) {
    return null
  }

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Signal" title="Energy and recovery" sub="Self reported energy, sleep, and recovery. The shape of the day, not a score." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-secondary">Circadian, last 24h</div>
              <div className="mt-1 font-switzer text-xl font-medium text-white sm:text-2xl">Peak 10:30, Trough 14:15</div>
            </div>
            <Pill tone="accent">Afternoon dip</Pill>
          </div>
          <EnergyCurve data={dashboardStats.energy_curve} />
        </Card>
        <Card className="lg:col-span-4">
          <div className="flex justify-center">
            <Radial value={78} label="Energy Index" size={160} stroke={12} />
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: 'Sleep', value: '7h 24m', delta: '+0h 18m' },
              { label: 'RHR', value: '58 bpm', delta: '-2' },
              { label: 'HRV', value: '64 ms', delta: '+5' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 rounded-xl border border-subtle/15 bg-abyss p-3">
                <div className="font-mono text-xs uppercase tracking-widest text-secondary">{item.label}</div>
                <div className="flex min-w-0 items-baseline gap-2">
                  <div className="truncate font-mono text-sm tracking-widest text-white">{item.value}</div>
                  <div className="font-mono text-[10px] tracking-widest text-emerald-400">{item.delta}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-12">
          <Bars data={dashboardStats.weekly_bars} label="Weekly focus hours" />
        </Card>
      </div>
    </div>
  )
}
