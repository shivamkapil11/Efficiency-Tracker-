export const motionPress = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.97 },
  transition: { type: 'spring', stiffness: 400, damping: 25 },
}

export function todayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60 * 1000).toISOString().slice(0, 10)
}

export const TRACKING_START_DATE = '2026-05-01'

export function activeTrackingDateIso() {
  return todayIso() > TRACKING_START_DATE ? todayIso() : TRACKING_START_DATE
}

export function formatDisplayDate(value, options = {}) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('en-US', options).format(date)
}

export function formatConsoleDate(value) {
  return formatDisplayDate(value, {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatShortDate(value) {
  return formatDisplayDate(value, {
    month: 'short',
    day: 'numeric',
  })
}

export function formatDuration(minutes) {
  if (!minutes) {
    return '0m'
  }
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (hours && remainder) {
    return `${hours}h ${String(remainder).padStart(2, '0')}m`
  }
  if (hours) {
    return `${hours}h`
  }
  return `${remainder}m`
}

export function toSliderValue(value) {
  return Number.isFinite(value) ? value : 0
}

export function statusTone(status) {
  if (status === 'on track') {
    return 'good'
  }
  if (status === 'at risk') {
    return 'warn'
  }
  return 'accent'
}
