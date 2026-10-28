import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import {
  addDays,
  dayKey,
  daysLeft,
  type Item,
  type LogEntry,
  type Outcome,
  type ShoppingItem,
} from './calc'
import { DEFAULT_DAYS, defaultPlace, shelfDays } from './foods'

/** Log entries kept for the stats; older ones are dropped */
const MAX_LOG = 500

type NewItem = Omit<Item, 'id' | 'added'>

type FridgeState = {
  items: Item[]
  log: LogEntry[]
  shopping: ShoppingItem[]
  add: (item: NewItem, now?: Date) => Item
  update: (id: string, patch: Partial<NewItem>) => void
  /** Takes an item out of the fridge as eaten or thrown away; returns the log entry */
  use: (id: string, outcome: Outcome, now?: Date) => LogEntry | null
  remove: (id: string) => void
  removeLog: (id: string) => void
  addShopping: (item: Omit<ShoppingItem, 'id' | 'done'>) => void
  toggleShopping: (id: string) => void
  removeShopping: (id: string) => void
  clearBought: () => void
  /** Puts every ticked shopping item away with its usual keeping time; returns how many */
  stockBought: (now?: Date) => number
}

const newId = (now: number) => `${now}-${Math.random().toString(36).slice(2, 8)}`

export const useFridgeStore = create<FridgeState>()(
  persist(
    (set, get) => ({
      items: [],
      log: [],
      shopping: [],
      add: (item, now = new Date()) => {
        const created: Item = { ...item, id: newId(now.getTime()), added: now.getTime() }
        set({ items: [...get().items, created] })
        return created
      },
      update: (id, patch) =>
        set({ items: get().items.map((item) => (item.id === id ? { ...item, ...patch } : item)) }),
      use: (id, outcome, now = new Date()) => {
        const item = get().items.find((entry) => entry.id === id)
        if (!item) return null
        const entry: LogEntry = {
          id: newId(now.getTime()),
          name: item.name,
          emoji: item.emoji,
          food: item.food,
          outcome,
          at: now.getTime(),
          daysLeft: daysLeft(item.expires, now),
        }
        set({
          items: get().items.filter((other) => other.id !== id),
          log: [...get().log, entry].slice(-MAX_LOG),
        })
        return entry
      },
      remove: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
      removeLog: (id) => set({ log: get().log.filter((entry) => entry.id !== id) }),
      addShopping: (item) => {
        const name = item.name.trim()
        if (!name) return
        const exists = get().shopping.some(
          (other) => !other.done && other.name.toLowerCase() === name.toLowerCase(),
        )
        if (exists) return
        set({
          shopping: [...get().shopping, { ...item, name, id: newId(Date.now()), done: false }],
        })
      },
      toggleShopping: (id) =>
        set({
          shopping: get().shopping.map((item) =>
            item.id === id ? { ...item, done: !item.done } : item,
          ),
        }),
      removeShopping: (id) => set({ shopping: get().shopping.filter((item) => item.id !== id) }),
      clearBought: () => set({ shopping: get().shopping.filter((item) => !item.done) }),
      stockBought: (now = new Date()) => {
        const bought = get().shopping.filter((item) => item.done)
        const today = dayKey(now)
        for (const item of bought) {
          const place = item.food ? defaultPlace(item.food) : 'fridge'
          const days = (item.food && shelfDays(item.food, place)) ?? DEFAULT_DAYS[place]
          get().add(
            {
              name: item.name,
              emoji: item.emoji,
              food: item.food,
              place,
              expires: addDays(today, days),
            },
            now,
          )
        }
        get().clearBought()
        return bought.length
      },
    }),
    { name: 'fridge', storage: createJSONStorage(() => zustandStorage) },
  ),
)
