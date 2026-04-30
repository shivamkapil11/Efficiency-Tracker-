import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'

function seriesPath(values, width, height, pad = 8) {
  const pointCount = values.length
  const min = Math.min(...values)
  const max = Math.max(...values)
  const xs = values.map((_, index) => pad + (index / Math.max(1, pointCount - 1)) * (width - pad * 2))
  const ys = values.map((value) => height - pad - ((value - min) / (max - min || 1)) * (height - pad * 2))
  let d = `M ${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`

  for (let index = 0; index < pointCount - 1; index += 1) {
    const p0 = { x: xs[index > 0 ? index - 1 : index], y: ys[index > 0 ? index - 1 : index] }
    const p1 = { x: xs[index], y: ys[index] }
    const p2 = { x: xs[index + 1], y: ys[index + 1] }
    const p3 = {
      x: xs[index + 2 < pointCount ? index + 2 : index + 1],
      y: ys[index + 2 < pointCount ? index + 2 : index + 1],
    }
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }

  return { d, xs, ys }
}

function useChartWidth(defaultWidth = 600) {
  const boxRef = useRef(null)
  const [width, setWidth] = useState(defaultWidth)

  useEffect(() => {
    const node = boxRef.current
    if (!node) {
      return undefined
    }
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [boxRef, width]
}

export function TrendGraph({ values = [], height = 220, label = 'Output · 28 days' }) {
  const [boxRef, width] = useChartWidth()
  const { d, xs, ys } = useMemo(() => seriesPath(values, width, height, 16), [values, width, height])
  const area = `${d} L ${xs[xs.length - 1]} ${height - 8} L ${xs[0]} ${height - 8} Z`
  const last = values[values.length - 1] ?? 0
  const previous = values[Math.max(0, values.length - 8)] ?? 0
  const delta = last - previous

  return (
    <div ref={boxRef} className="w-full">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-secondary">{label}</div>
          <div className="mt-1 flex items-baseline gap-3">
            <div className="font-switzer text-3xl font-semibold tracking-tight text-white">{last}</div>
            <div className={`font-mono text-xs tracking-widest ${delta >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {delta >= 0 ? '+' : ''}
              {delta} · 7d
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          {['7D', '28D', 'QTR'].map((token, index) => (
            <motion.button
              key={token}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={`h-7 rounded-full px-3 font-mono text-[10px] tracking-widest ${
                index === 1 ? 'bg-elevated text-white' : 'text-secondary hover:text-white'
              }`}
            >
              {token}
            </motion.button>
          ))}
        </div>
      </div>
      <svg width={width} height={height} className="block">
        <defs>
          <linearGradient id="tg-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D06E5C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D06E5C" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tg-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D06E5C" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((factor) => (
          <line
            key={factor}
            x1="0"
            x2={width}
            y1={height * factor}
            y2={height * factor}
            stroke="#6a6d72"
            strokeOpacity="0.18"
            strokeDasharray="2 4"
          />
        ))}
        <path d={area} fill="url(#tg-area)" />
        <motion.path
          d={d}
          fill="none"
          stroke="url(#tg-line)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
        />
        <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="4" fill="#D06E5C" />
        <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="10" fill="#D06E5C" opacity="0.15" />
      </svg>
    </div>
  )
}

export function Heatmap({ grid = [] }) {
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="flex flex-col gap-1">
      <div className="mb-1 flex items-center justify-between">
        <div className="font-mono text-xs uppercase tracking-widest text-secondary">Consistency · 7 wks</div>
        <div className="flex items-center gap-1">
          {[0.15, 0.3, 0.55, 0.8, 1].map((opacity) => (
            <div key={opacity} className="h-3 w-3 rounded-[3px]" style={{ background: `rgba(208,110,92,${opacity})` }} />
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <div className="flex flex-col justify-between py-[2px] font-mono text-[10px] tracking-widest text-secondary">
          {labels.map((label, index) => (
            <div key={`${label}-${index}`} className="h-5 leading-5">
              {label}
            </div>
          ))}
        </div>
        <div className="grid flex-1 grid-flow-col auto-cols-fr gap-1">
          {grid.map((column, columnIndex) => (
            <div key={columnIndex} className="grid grid-rows-7 gap-1">
              {column.map((value, rowIndex) => (
                <motion.div
                  key={`${columnIndex}-${rowIndex}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (columnIndex * 7 + rowIndex) * 0.008, duration: 0.25 }}
                  className="h-5 rounded-[4px]"
                  style={{
                    background: `rgba(208,110,92,${value})`,
                    outline: '1px solid rgba(106,109,114,0.15)',
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Radial({ value = 72, label = 'Focus', size = 140, stroke = 10 }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#2c343c" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#D06E5C"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-switzer text-2xl font-semibold tracking-tight text-white">
          {value}
          <span className="text-sm text-secondary">%</span>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-secondary">{label}</div>
      </div>
    </div>
  )
}

export function EnergyCurve({ data = [], height = 260 }) {
  const [boxRef, width] = useChartWidth()
  const values = data.map((entry) => entry.v)
  const { d, xs } = useMemo(() => seriesPath(values, width, height, 20), [values, width, height])
  const area = `${d} L ${xs[xs.length - 1]} ${height - 10} L ${xs[0]} ${height - 10} Z`

  return (
    <div ref={boxRef} className="w-full">
      <svg width={width} height={height}>
        <defs>
          <linearGradient id="en-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D06E5C" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#D06E5C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((factor) => (
          <line
            key={factor}
            x1="0"
            x2={width}
            y1={height * factor}
            y2={height * factor}
            stroke="#6a6d72"
            strokeOpacity="0.18"
            strokeDasharray="2 4"
          />
        ))}
        <path d={area} fill="url(#en-area)" />
        <motion.path
          d={d}
          fill="none"
          stroke="#D06E5C"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
        {xs.map((x, index) =>
          index % 3 === 0 ? (
            <text
              key={index}
              x={x}
              y={height - 2}
              textAnchor="middle"
              style={{ fill: '#acaaac', fontSize: 10, letterSpacing: '0.15em', fontFamily: 'Geist Mono, monospace' }}
            >
              {String(data[index]?.h ?? 0).padStart(2, '0')}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  )
}

export function Bars({ data = [], height = 160, label = 'Weekly focus hours' }) {
  const max = Math.max(...data.map((entry) => entry.v), 1)
  return (
    <div>
      <div className="mb-4 font-mono text-xs uppercase tracking-widest text-secondary">{label}</div>
      <div className="flex items-end gap-3" style={{ height }}>
        {data.map((entry) => (
          <div key={entry.label} className="flex flex-1 flex-col items-center gap-2">
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: `${(entry.v / max) * 100}%`, opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="w-full rounded-t-md bg-gradient-to-t from-accent to-accentSecondary"
              style={{ minHeight: 4 }}
            />
            <div className="font-mono text-[10px] tracking-widest text-secondary">{entry.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
