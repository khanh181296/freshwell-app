import { addDays, dayKey } from './calc'
import { useFridgeStore } from './store'

const now = new Date(2026, 9, 29, 10, 0)
const today = dayKey(now)

beforeEach(() => useFridgeStore.setState({ items: [], log: [], shopping: [] }))

describe('fridge store', () => {
  it('adds, edits and removes items', () => {
    const store = useFridgeStore.getState()
    const milk = store.add(
      { name: 'Milk', emoji: '🥛', food: 'milk', place: 'fridge', expires: addDays(today, 7) },
      now,
    )
    store.update(milk.id, { expires: addDays(today, 2) })
    expect(useFridgeStore.getState().items[0]).toMatchObject({
      name: 'Milk',
      expires: '2026-10-31',
    })
    store.remove(milk.id)
    expect(useFridgeStore.getState().items).toEqual([])
  })

  it('logs used food with the days it had left', () => {
    const store = useFridgeStore.getState()
    const fish = store.add({ name: 'Fish', emoji: '🐟', place: 'fridge', expires: today }, now)
    const entry = store.use(fish.id, 'eaten', now)
    expect(entry).toMatchObject({ name: 'Fish', outcome: 'eaten', daysLeft: 0 })
    expect(useFridgeStore.getState().items).toEqual([])
    expect(useFridgeStore.getState().log).toHaveLength(1)
    expect(store.use('missing', 'tossed', now)).toBeNull()
  })

  it('keeps one open entry per name on the shopping list', () => {
    const store = useFridgeStore.getState()
    store.addShopping({ name: 'Eggs', emoji: '🥚', food: 'eggs' })
    store.addShopping({ name: ' eggs ', emoji: '🥚' })
    store.addShopping({ name: '   ', emoji: '🥚' })
    expect(useFridgeStore.getState().shopping).toHaveLength(1)
  })

  it('puts ticked shopping away with the usual keeping time', () => {
    const store = useFridgeStore.getState()
    store.addShopping({ name: 'Eggs', emoji: '🥚', food: 'eggs' })
    store.addShopping({ name: 'Kimchi', emoji: '🥫' })
    store.addShopping({ name: 'Bread', emoji: '🍞', food: 'bread' })
    for (const item of useFridgeStore.getState().shopping.slice(0, 2)) store.toggleShopping(item.id)
    expect(store.stockBought(now)).toBe(2)
    const state = useFridgeStore.getState()
    expect(state.shopping.map((item) => item.name)).toEqual(['Bread'])
    expect(state.items.map((item) => [item.name, item.place, item.expires])).toEqual([
      ['Eggs', 'fridge', addDays(today, 21)],
      ['Kimchi', 'fridge', addDays(today, 5)],
    ])
  })
})
