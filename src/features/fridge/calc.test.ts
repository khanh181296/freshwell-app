import {
  addDays,
  dayKey,
  daysLeft,
  daysWithoutWaste,
  expiringAround,
  freshness,
  fridgeMood,
  groupByFreshness,
  type Item,
  type LogEntry,
  wasteStats,
} from './calc'
import { defaultPlace, FOOD_KEYS, FOODS, shelfDays } from './foods'

const now = new Date(2026, 9, 29, 10, 0)
const today = dayKey(now)

const item = (name: string, days: number, place: Item['place'] = 'fridge'): Item => ({
  id: name,
  name,
  emoji: '🍽️',
  place,
  added: now.getTime(),
  expires: addDays(today, days),
})

const entry = (
  outcome: LogEntry['outcome'],
  daysAgo: number,
  left = 3,
  name = 'Milk',
): LogEntry => ({
  id: `${name}-${daysAgo}-${outcome}`,
  name,
  emoji: '🥛',
  outcome,
  at: now.getTime() - daysAgo * 86400000,
  daysLeft: left,
})

describe('dates', () => {
  it('formats and shifts local day keys, across months', () => {
    expect(today).toBe('2026-10-29')
    expect(addDays(today, 3)).toBe('2026-11-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('counts whole days left regardless of the time of day', () => {
    expect(daysLeft(today, now)).toBe(0)
    expect(daysLeft(addDays(today, 1), new Date(2026, 9, 29, 23, 59))).toBe(1)
    expect(daysLeft(addDays(today, -2), now)).toBe(-2)
  })

  it('maps days left to freshness', () => {
    expect([-1, 0, 1, 2, 3, 7, 8].map(freshness)).toEqual([
      'expired',
      'today',
      'soon',
      'soon',
      'week',
      'week',
      'later',
    ])
  })
})

describe('fridge', () => {
  const items = [item('Fish', 1), item('Rice', -1), item('Cheese', 20), item('Eggs', 0)]

  it('groups items soonest first and skips empty groups', () => {
    const groups = groupByFreshness(items, now)
    expect(groups.map((group) => group.key)).toEqual(['expired', 'today', 'soon', 'later'])
    expect(groups.flatMap((group) => group.items.map((entry) => entry.name))).toEqual([
      'Rice',
      'Eggs',
      'Fish',
      'Cheese',
    ])
  })

  it('reads the mood from expired and soon items', () => {
    expect(fridgeMood(items, now)).toEqual({ expired: 1, soon: 2, mood: 'sad' })
    expect(fridgeMood([item('Fish', 2)], now).mood).toBe('worried')
    expect(fridgeMood([item('Cheese', 20)], now).mood).toBe('happy')
    expect(fridgeMood([], now).mood).toBe('happy')
  })

  it('finds what expires on a day or the next', () => {
    expect(expiringAround(items, today).map((entry) => entry.name)).toEqual(['Eggs', 'Fish'])
    expect(expiringAround(items, addDays(today, 5))).toEqual([])
  })
})

describe('stats', () => {
  const log = [
    entry('eaten', 40),
    entry('tossed', 10, -1, 'Rice'),
    entry('tossed', 8, -2, 'Rice'),
    entry('eaten', 3, 0),
    entry('eaten', 1, 5),
  ]

  it('counts used, thrown away and rescued food in the range', () => {
    const stats = wasteStats(log, 30, now)
    expect(stats).toMatchObject({ eaten: 2, tossed: 2, rescued: 1, wasteRate: 0.5 })
    expect(stats.mostTossed).toEqual([{ name: 'Rice', emoji: '🥛', count: 2 }])
    expect(wasteStats(log, 7, now)).toMatchObject({ eaten: 2, tossed: 0, wasteRate: 0 })
    expect(wasteStats([], 7, now).wasteRate).toBe(0)
  })

  it('counts days since the last thing was thrown away', () => {
    expect(daysWithoutWaste(log, now)).toBe(8)
    expect(daysWithoutWaste([], now)).toBe(0)
  })
})

describe('foods', () => {
  it('has a keeping time for its default place', () => {
    for (const food of FOOD_KEYS) {
      expect(shelfDays(food, defaultPlace(food))).toBeGreaterThan(0)
      expect(FOODS[food].emoji).toBeTruthy()
    }
    expect(shelfDays('icecream', 'pantry')).toBeNull()
  })
})
