export type Place = 'fridge' | 'freezer' | 'pantry'

export const PLACES: readonly Place[] = ['fridge', 'freezer', 'pantry']

export const PLACE_EMOJI: Record<Place, string> = { fridge: '🧊', freezer: '❄️', pantry: '🧺' }

type Shelf = Partial<Record<Place, number>>

/**
 * Common foods with typical keeping times in days, once opened or bought fresh.
 * These are rough guides from food-safety tables; the label and your senses come first.
 */
export const FOODS = {
  milk: { emoji: '🥛', days: { fridge: 7, freezer: 90 } },
  yogurt: { emoji: '🥣', days: { fridge: 14 } },
  cheese: { emoji: '🧀', days: { fridge: 21, freezer: 180 } },
  butter: { emoji: '🧈', days: { fridge: 30, freezer: 180 } },
  eggs: { emoji: '🥚', days: { fridge: 21 } },
  tofu: { emoji: '🥢', days: { fridge: 4 } },
  chicken: { emoji: '🍗', days: { fridge: 2, freezer: 270 } },
  beef: { emoji: '🥩', days: { fridge: 3, freezer: 180 } },
  pork: { emoji: '🥓', days: { fridge: 3, freezer: 180 } },
  fish: { emoji: '🐟', days: { fridge: 2, freezer: 180 } },
  shrimp: { emoji: '🦐', days: { fridge: 2, freezer: 180 } },
  sausage: { emoji: '🌭', days: { fridge: 7, freezer: 60 } },
  dumplings: { emoji: '🥟', days: { freezer: 90, fridge: 2 } },
  leftovers: { emoji: '🍱', days: { fridge: 3, freezer: 60 } },
  soup: { emoji: '🍲', days: { fridge: 3, freezer: 90 } },
  rice: { emoji: '🍚', days: { fridge: 4, freezer: 30 } },
  noodles: { emoji: '🍜', days: { fridge: 3 } },
  bread: { emoji: '🍞', days: { pantry: 4, freezer: 90 } },
  cake: { emoji: '🍰', days: { fridge: 4, freezer: 60 } },
  lettuce: { emoji: '🥬', days: { fridge: 5 } },
  tomato: { emoji: '🍅', days: { fridge: 7, pantry: 4 } },
  carrot: { emoji: '🥕', days: { fridge: 21 } },
  broccoli: { emoji: '🥦', days: { fridge: 5, freezer: 300 } },
  cucumber: { emoji: '🥒', days: { fridge: 7 } },
  pepper: { emoji: '🫑', days: { fridge: 10 } },
  mushroom: { emoji: '🍄', days: { fridge: 5 } },
  corn: { emoji: '🌽', days: { fridge: 3, freezer: 240 } },
  herbs: { emoji: '🌿', days: { fridge: 5 } },
  potato: { emoji: '🥔', days: { pantry: 30 } },
  onion: { emoji: '🧅', days: { pantry: 30 } },
  garlic: { emoji: '🧄', days: { pantry: 90 } },
  apple: { emoji: '🍎', days: { fridge: 30, pantry: 7 } },
  banana: { emoji: '🍌', days: { pantry: 5 } },
  orange: { emoji: '🍊', days: { fridge: 21, pantry: 7 } },
  lemon: { emoji: '🍋', days: { fridge: 21, pantry: 7 } },
  grapes: { emoji: '🍇', days: { fridge: 7 } },
  strawberry: { emoji: '🍓', days: { fridge: 4, freezer: 240 } },
  watermelon: { emoji: '🍉', days: { fridge: 4 } },
  mango: { emoji: '🥭', days: { pantry: 4, fridge: 5 } },
  avocado: { emoji: '🥑', days: { pantry: 4, fridge: 5 } },
  juice: { emoji: '🧃', days: { fridge: 7 } },
  icecream: { emoji: '🍨', days: { freezer: 60 } },
  sauce: { emoji: '🥫', days: { fridge: 90 } },
} as const satisfies Record<string, { emoji: string; days: Shelf }>

export type FoodKey = keyof typeof FOODS

export const FOOD_KEYS = Object.keys(FOODS) as FoodKey[]

/** Where a food usually goes: the first place listed for it */
export const defaultPlace = (food: FoodKey): Place => Object.keys(FOODS[food].days)[0] as Place

/** Typical keeping time for a food in a place, or null when it does not belong there */
export const shelfDays = (food: FoodKey, place: Place): number | null =>
  (FOODS[food].days as Shelf)[place] ?? null

/** Fallback keeping time for something the app does not know */
export const DEFAULT_DAYS: Record<Place, number> = { fridge: 5, freezer: 90, pantry: 14 }

/** Emojis to pick from for foods typed by hand */
export const CUSTOM_EMOJI = [
  '🍽️',
  '🥫',
  '🍖',
  '🍤',
  '🧆',
  '🥗',
  '🍝',
  '🍛',
  '🥙',
  '🍕',
  '🍪',
  '🍫',
  '🍯',
  '🥜',
  '🫐',
  '🍐',
  '🍑',
  '🍍',
  '🥝',
  '🍒',
] as const
