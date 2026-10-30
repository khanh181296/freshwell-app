import type { FoodKey, Place } from './foods'

export type Item = {
  id: string
  name: string
  emoji: string
  food?: FoodKey
  place: Place
  /** When it was put away (ms) */
  added: number
  /** Use-by day, "YYYY-MM-DD" in local time */
  expires: string
}

export type Outcome = 'eaten' | 'tossed'

export type LogEntry = {
  id: string
  name: string
  emoji: string
  food?: FoodKey
  outcome: Outcome
  at: number
  /** Days left when it was used or thrown away; negative once past the date */
  daysLeft: number
}

export type ShoppingItem = {
  id: string
  name: string
  emoji: string
  food?: FoodKey
  done: boolean
}

export type Freshness = 'expired' | 'today' | 'soon' | 'week' | 'later'

export const FRESHNESS: readonly Freshness[] = ['expired', 'today', 'soon', 'week', 'later']

const pad = (value: number) => String(value).padStart(2, '0')

/** "YYYY-MM-DD" for a date in local time */
export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const fromKey = (key: string) => {
  const [year = 1970, month = 1, day = 1] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (key: string, days: number) => {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

/** Whole days from today until the use-by day: 0 today, -1 yesterday */
export const daysLeft = (expires: string, now = new Date()) =>
  Math.round((fromKey(expires).getTime() - fromKey(dayKey(now)).getTime()) / 86400000)

export const freshness = (days: number): Freshness =>
  days < 0 ? 'expired' : days === 0 ? 'today' : days <= 2 ? 'soon' : days <= 7 ? 'week' : 'later'

/** Soonest to expire first, then by name */
export const byExpiry = (a: Item, b: Item) =>
  a.expires.localeCompare(b.expires) || a.name.localeCompare(b.name)

/** Items sorted by expiry and grouped by freshness, skipping empty groups */
export function groupByFreshness(items: Item[], now = new Date()) {
  const groups = new Map<Freshness, Item[]>()
  for (const item of [...items].sort(byExpiry)) {
    const key = freshness(daysLeft(item.expires, now))
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  return FRESHNESS.filter((key) => groups.has(key)).map((key) => ({
    key,
    items: groups.get(key)!,
  }))
}

/** How many items are past their date, and how many should be used within two days */
export function fridgeMood(items: Item[], now = new Date()) {
  let expired = 0
  let soon = 0
  for (const item of items) {
    const days = daysLeft(item.expires, now)
    if (days < 0) expired++
    else if (days <= 2) soon++
  }
  return { expired, soon, mood: expired ? 'sad' : soon ? 'worried' : 'happy' } as const
}

/** Items that reach their use-by day on `key` or the day after */
export const expiringAround = (items: Item[], key: string) => {
  const next = addDays(key, 1)
  return items.filter((item) => item.expires === key || item.expires === next).sort(byExpiry)
}

/** Totals for the log entries of the last `days` days */
export function wasteStats(log: LogEntry[], days: number, now = new Date()) {
  const from = fromKey(addDays(dayKey(now), -(days - 1))).getTime()
  const recent = log.filter((entry) => entry.at >= from)
  const eaten = recent.filter((entry) => entry.outcome === 'eaten').length
  const tossed = recent.length - eaten
  const rescued = recent.filter((entry) => entry.outcome === 'eaten' && entry.daysLeft <= 1).length
  const counts = new Map<string, { name: string; emoji: string; food?: FoodKey; count: number }>()
  for (const entry of recent) {
    if (entry.outcome !== 'tossed') continue
    const key = entry.food ?? entry.name.toLowerCase()
    const current = counts.get(key) ?? {
      name: entry.name,
      emoji: entry.emoji,
      food: entry.food,
      count: 0,
    }
    counts.set(key, { ...current, count: current.count + 1 })
  }
  return {
    eaten,
    tossed,
    rescued,
    wasteRate: recent.length ? tossed / recent.length : 0,
    mostTossed: [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 5),
  }
}

/** Days since something was last thrown away, counting from the first entry when nothing was */
export function daysWithoutWaste(log: LogEntry[], now = new Date()) {
  if (!log.length) return 0
  const lastToss = log.filter((entry) => entry.outcome === 'tossed').at(-1)
  const since = lastToss ? lastToss.at : log[0]!.at - 86400000
  return Math.max(0, daysLeft(dayKey(now), new Date(since)))
}
