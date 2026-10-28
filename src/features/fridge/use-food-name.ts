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
