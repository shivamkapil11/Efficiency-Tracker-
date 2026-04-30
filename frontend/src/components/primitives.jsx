import { motion } from 'framer-motion'

export function Card({ className = '', children, pad = 'p-6' }) {
  return (
    <div className={`rounded-2xl border border-subtle/25 bg-base ${pad} ${className}`}>
      {children}
    </div>
  )
}

export function Pill({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-elevated text-secondary',
    accent: 'border border-accent/30 bg-accent/15 text-accent',
    good: 'border border-emerald-400/20 bg-emerald-400/10 text-emerald-400',
    warn: 'border border-red-400/20 bg-red-400/10 text-red-400',
  }

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function SectionHeader({ eyebrow, title, sub, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">{eyebrow}</div>
        <h2 className="mt-1 font-switzer text-2xl font-medium tracking-tight text-white sm:text-3xl">{title}</h2>
        {sub ? <p className="mt-2 max-w-[60ch] text-sm text-secondary">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function IconButton({ className = '', children, ...props }) {
  return (
    <motion.button
      className={`grid h-9 w-9 place-items-center rounded-full bg-elevated text-secondary ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
