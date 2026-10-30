import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Check, Plus, Trash2 } from 'lucide-react-native'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, { FadeInDown, FadeOutRight, LinearTransition } from 'react-native-reanimated'

import { toast } from '@/components/feedback'
import { Confetti } from '@/components/motion'
import { Icon, Screen, SegmentedControl, Text } from '@/components/ui'
import {
  DaysBadge,
  daysLeft,
  FridgeDoor,
  fridgeMood,
  groupByFreshness,
  type Item,
  itemName,
  type Outcome,
  type Place,
  PLACE_EMOJI,
  useFreshColor,
  useFridgeStore,
} from '@/features/fridge'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

type Filter = 'all' | Place

export default function FridgeScreen() {
  const { t } = useTranslation()
  const items = useFridgeStore((state) => state.items)
  const [filter, setFilter] = useState<Filter>('all')
  const [burst, setBurst] = useState(0)
  const groups = useMemo(
    () =>
      groupByFreshness(filter === 'all' ? items : items.filter((item) => item.place === filter)),
    [items, filter],
  )
  const { expired, soon, mood } = fridgeMood(items)
  // The door creaks open once when the fridge first appears
  useEffect(() => playEffect('door'), [])
  const now = new Date()

  const status = !items.length
    ? t('fridge.moodEmpty')
    : expired
      ? t('fridge.moodSad', { count: expired })
      : soon
        ? t('fridge.moodWorried', { count: soon })
        : t('fridge.moodHappy')

  const use = (item: Item, outcome: Outcome) => {
    const entry = useFridgeStore.getState().use(item.id, outcome)
    if (!entry) return
    analytics.track({ name: 'food_used', outcome, daysLeft: entry.daysLeft })
    if (outcome === 'tossed') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      playEffect('trash')
      toast.info(t('fridge.tossedToast', { name: itemName(item) }))
      return
    }
    if (entry.daysLeft >= 0 && entry.daysLeft <= 1) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      playEffect('marimba')
      setBurst((value) => value + 1)
      toast.success(t('fridge.rescuedToast', { name: itemName(item) }))
      return
    }
    void Haptics.selectionAsync()
    playEffect('crunch')
    toast.success(t('fridge.eatenToast', { name: itemName(item) }))
  }

  return (
    <View className="flex-1 bg-background">
      <Screen scroll contentClassName="gap-4 pb-28">
        <View className="flex-row items-end justify-between">
          <Text variant="h1">{t('fridge.title')}</Text>
          <Text variant="label" tone="muted">
            {t('fridge.count', { count: items.length })}
          </Text>
        </View>

        <View>
          {burst > 0 && <Confetti burstKey={String(burst)} emojis={['🥬', '✨', '🥕', '💚']} />}
          <FridgeDoor items={items} mood={mood} />
        </View>
        <View className="gap-0.5 px-1">
          <Text variant="h3">{status}</Text>
          <Text variant="caption" tone="muted">
            {t('fridge.note')}
          </Text>
        </View>

        <SegmentedControl<Filter>
          options={[
            { value: 'all', label: t('fridge.all') },
            { value: 'fridge', label: t('fridge.places.fridge') },
            { value: 'freezer', label: t('fridge.places.freezer') },
            { value: 'pantry', label: t('fridge.places.pantry') },
          ]}
          value={filter}
          onChange={setFilter}
        />

        {groups.length ? (
          groups.map((group) => (
            <View key={group.key} className="gap-2">
              <Text variant="label" tone={group.key === 'expired' ? 'destructive' : 'muted'}>
                {t(`fridge.groups.${group.key}`)}
              </Text>
              {group.items.map((item, index) => (
                <Animated.View
                  key={item.id}
                  entering={FadeInDown.delay(Math.min(index, 6) * 40)}
                  exiting={FadeOutRight.duration(260)}
                  layout={LinearTransition}
                >
                  <Row item={item} days={daysLeft(item.expires, now)} onUse={use} />
                </Animated.View>
              ))}
            </View>
          ))
        ) : (
          <View className="items-center gap-2 rounded-3xl border border-dashed border-border p-8">
            <Text className="text-5xl">🧺</Text>
            <Text variant="h3" className="text-center">
              {t('fridge.emptyTitle')}
            </Text>
            <Text tone="muted" className="text-center">
              {t('fridge.emptyHint')}
            </Text>
          </View>
        )}
      </Screen>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('fridge.add')}
        onPress={() => router.push('/item')}
        testID="add-food"
        className="absolute bottom-5 right-5 h-14 flex-row items-center gap-2 rounded-full bg-tomato px-5 shadow-lg active:scale-95"
      >
        <Icon as={Plus} size={22} color="enamel" />
        <Text variant="h3" className="text-white">
          {t('fridge.add')}
        </Text>
      </Pressable>
    </View>
  )
}

function Row({
  item,
  days,
  onUse,
}: {
  item: Item
  days: number
  onUse: (item: Item, outcome: Outcome) => void
}) {
  const { t } = useTranslation()
  const color = useFreshColor()
  return (
    <View className="flex-row items-center overflow-hidden rounded-2xl border border-border bg-card">
      <View style={{ width: 6, alignSelf: 'stretch', backgroundColor: color(days) }} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('item.titleEdit')}
        onPress={() => router.push({ pathname: '/item', params: { id: item.id } })}
        className="flex-1 flex-row items-center gap-3 py-3 pl-3 active:opacity-70"
      >
        <View className="size-12 items-center justify-center rounded-2xl bg-frost">
          <Text className="text-2xl">{item.emoji}</Text>
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-nunito-bold text-base" numberOfLines={1}>
            {itemName(item)}
          </Text>
          <View className="flex-row items-center gap-2">
            <DaysBadge days={days} />
            <Text variant="caption">{PLACE_EMOJI[item.place]}</Text>
          </View>
        </View>
      </Pressable>
      <View className="flex-row gap-2 pr-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('fridge.eatLabel', { name: itemName(item) })}
          onPress={() => onUse(item, 'eaten')}
          testID={`eat-${item.id}`}
          hitSlop={6}
          className="size-11 items-center justify-center rounded-full bg-leaf active:scale-90"
        >
          <Icon as={Check} size={22} color="enamel" strokeWidth={3} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('fridge.tossLabel', { name: itemName(item) })}
          onPress={() => onUse(item, 'tossed')}
          testID={`toss-${item.id}`}
          hitSlop={6}
          className="size-11 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={Trash2} size={19} color="muted-foreground" />
        </Pressable>
      </View>
    </View>
  )
}
