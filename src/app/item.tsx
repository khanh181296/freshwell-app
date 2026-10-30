import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { dialog, toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, DatePicker, Input, SegmentedControl, Text } from '@/components/ui'
import {
  addDays,
  CUSTOM_EMOJI,
  dayKey,
  daysLeft,
  DEFAULT_DAYS,
  defaultPlace,
  FOOD_KEYS,
  type FoodKey,
  FOODS,
  fromKey,
  itemName,
  matchFood,
  type Place,
  PLACE_EMOJI,
  PLACES,
  shelfDays,
  useDaysLabel,
  useFoodName,
  useFridgeStore,
} from '@/features/fridge'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

const QUICK_DAYS = [0, 1, 2, 3, 5, 7, 14, 30, 90] as const

/** Foods offered first, before the whole list is opened */
const POPULAR: readonly FoodKey[] = [
  'milk',
  'eggs',
  'chicken',
  'beef',
  'pork',
  'fish',
  'leftovers',
  'lettuce',
  'tomato',
  'carrot',
  'apple',
  'banana',
]

const keepingDays = (food: FoodKey | undefined, place: Place) =>
  (food && shelfDays(food, place)) ?? DEFAULT_DAYS[place]

/** Add a food to the fridge, or edit one already there (`?id=`) */
export default function ItemScreen() {
  const { t, i18n } = useTranslation()
  const insets = useSafeAreaInsets()
  const foodName = useFoodName()
  const daysLabel = useDaysLabel()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = useFridgeStore((state) => state.items.find((item) => item.id === id))
  const today = dayKey(new Date())
  const [name, setName] = useState(existing ? itemName(existing) : '')
  const [emoji, setEmoji] = useState(existing?.emoji ?? CUSTOM_EMOJI[0])
  const [food, setFood] = useState<FoodKey | undefined>(existing?.food)
  const [place, setPlace] = useState<Place>(existing?.place ?? 'fridge')
  const [expires, setExpires] = useState(existing?.expires ?? addDays(today, DEFAULT_DAYS.fridge))
  /** Once the date is picked by hand, changing the food or place no longer moves it */
  const [dateSet, setDateSet] = useState(Boolean(existing))
  const [showAll, setShowAll] = useState(false)
  const left = daysLeft(expires)
  const typical = food ? shelfDays(food, place) : null
  const typed = name.trim().toLowerCase()
  const searching = Boolean(typed) && !food
  const suggestions = searching
    ? FOOD_KEYS.filter((key) => foodName(key).toLowerCase().includes(typed))
    : showAll
      ? FOOD_KEYS
      : food && !POPULAR.includes(food)
        ? [food, ...POPULAR]
        : POPULAR

  const pick = (key: FoodKey) => {
    void Haptics.selectionAsync()
    const where = defaultPlace(key)
    setFood(key)
    setName(foodName(key))
    setEmoji(FOODS[key].emoji)
    setPlace(where)
    setExpires(addDays(today, keepingDays(key, where)))
    setDateSet(false)
  }

  const rename = (text: string) => {
    setName(text)
    const match = matchFood(text)
    if (match === food) return
    setFood(match)
    if (!match) return
    setEmoji(FOODS[match].emoji)
    if (!dateSet) setExpires(addDays(today, keepingDays(match, place)))
  }

  const move = (where: Place) => {
    setPlace(where)
    if (!dateSet) setExpires(addDays(today, keepingDays(food, where)))
  }

  const setDate = (key: string) => {
    setExpires(key)
    setDateSet(true)
  }

  const save = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error(t('item.nameRequired'))
      return
    }
    const store = useFridgeStore.getState()
    const values = { name: trimmed, emoji, food, place, expires }
    if (existing) {
      store.update(existing.id, values)
      toast.success(t('item.saved'))
      router.back()
      return
    }
    store.add(values)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('add')
    analytics.track({ name: 'food_added', food: food ?? 'custom', place })
    toast.success(t('item.added', { name: trimmed }))
    router.back()
    maybeShowInterstitial()
  }

  const remove = async () => {
    if (!existing) return
    const confirmed = await dialog.confirm({
      title: t('item.deleteConfirm', { name: itemName(existing) }),
      message: t('item.deleteHint'),
      confirmLabel: t('item.delete'),
      destructive: true,
    })
    if (!confirmed) return
    useFridgeStore.getState().remove(existing.id)
    router.back()
  }

  return (
    <SubScreen
      title={existing ? t('item.titleEdit') : t('item.titleAdd')}
      footer={
        <View className="gap-2 px-5 pt-2" style={{ paddingBottom: insets.bottom + 12 }}>
          <Button
            label={existing ? t('item.save') : t('item.saveAdd')}
            onPress={save}
            testID="save-food"
          />
          {existing && (
            <Button label={t('item.delete')} variant="ghost" onPress={() => void remove()} />
          )}
        </View>
      }
    >
      <View className="flex-row items-end gap-3">
        <View className="size-14 items-center justify-center rounded-2xl bg-secondary">
          <Text className="text-3xl">{emoji}</Text>
        </View>
        <Input
          label={t('item.name')}
          placeholder={t('item.namePlaceholder')}
          value={name}
          onChangeText={rename}
          maxLength={40}
          returnKeyType="done"
          className="flex-1"
          testID="food-name"
        />
      </View>

      <Section title={searching ? t('item.matches') : t('item.suggestions')}>
        {suggestions.length ? (
          suggestions.map((key) => (
            <Chip
              key={key}
              emoji={FOODS[key].emoji}
              label={foodName(key)}
              selected={food === key}
              onPress={() => pick(key)}
            />
          ))
        ) : (
          <Text variant="caption" tone="muted">
            {t('item.custom')}
          </Text>
        )}
        {!searching && (
          <Chip
            label={showAll ? t('item.less') : t('item.more', { count: FOOD_KEYS.length })}
            onPress={() => setShowAll((value) => !value)}
          />
        )}
      </Section>

      {!food && (
        <Section title={t('item.emoji')}>
          {CUSTOM_EMOJI.map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: emoji === value }}
              onPress={() => setEmoji(value)}
              className={
                emoji === value
                  ? 'size-11 items-center justify-center rounded-xl bg-primary/20'
                  : 'size-11 items-center justify-center rounded-xl bg-muted'
              }
            >
              <Text className="text-xl">{value}</Text>
            </Pressable>
          ))}
        </Section>
      )}

      <View className="gap-2">
        <Text variant="label">{t('item.place')}</Text>
        <SegmentedControl<Place>
          options={PLACES.map((value) => ({
            value,
            label: `${PLACE_EMOJI[value]} ${t(`fridge.places.${value}`)}`,
          }))}
          value={place}
          onChange={move}
        />
        {food && (
          <Text variant="caption" tone="muted">
            {typical === null ? t('item.notTypical') : t('item.typical', { count: typical })}
          </Text>
        )}
      </View>

      <Section title={t('item.expires')}>
        {QUICK_DAYS.map((days) => (
          <Chip
            key={days}
            label={days === 0 ? t('fridge.today') : t('item.plusDays', { count: days })}
            selected={left === days}
            onPress={() => setDate(addDays(today, days))}
          />
        ))}
      </Section>
      <DatePicker
        label={t('item.pickDate')}
        value={fromKey(expires)}
        onChange={(date) => setDate(dayKey(date))}
      />
      <View className="rounded-2xl bg-secondary p-4">
        <Text variant="label" className="text-secondary-foreground">
          {t('item.summary', {
            date: new Intl.DateTimeFormat(i18n.language, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            }).format(fromKey(expires)),
            left: daysLabel(left),
          })}
        </Text>
      </View>
      <Text variant="caption" tone="muted">
        {t('fridge.note')}
      </Text>
    </SubScreen>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="label">{title}</Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  )
}
