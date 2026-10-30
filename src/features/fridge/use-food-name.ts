import { useTranslation } from 'react-i18next'

import { i18n } from '@/lib/i18n'

import { FOOD_KEYS, type FoodKey } from './foods'

/** The food's name in the current language */
export const foodName = (food: FoodKey) => i18n.t(`foods.${food}`)

/** The known food whose name matches what was typed, in the current language */
export const matchFood = (text: string): FoodKey | undefined => {
  const typed = text.trim().toLowerCase()
  if (!typed) return undefined
  return FOOD_KEYS.find((food) => foodName(food).toLowerCase() === typed)
}

/** Re-renders with the language so food names stay translated */
export function useFoodName() {
  useTranslation()
  return foodName
}

/**
 * The name to show for a stocked or listed food: a known food still under its own name (in any
 * language) follows the app language; a name the user typed themselves is kept as written.
 */
export function itemName(entry: { name: string; food?: FoodKey }) {
  const food = entry.food
  if (!food) return entry.name
  const typed = entry.name.trim().toLowerCase()
  const own = Object.keys(i18n.options.resources ?? {}).some(
    (lng) => i18n.t(`foods.${food}`, { lng }).toLowerCase() === typed,
  )
  return own || !typed ? foodName(food) : entry.name
}
