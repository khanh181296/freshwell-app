import { X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { Icon, Screen, SegmentedControl, Text } from '@/components/ui'
import { daysWithoutWaste, itemName, useFridgeStore, wasteStats } from '@/features/fridge'

type Range = '7' | '30'

export default function StatsScreen() {
  const { t, i18n } = useTranslation()
  const log = useFridgeStore((state) => state.log)
  const items = useFridgeStore((state) => state.items)
  const [range, setRange] = useState<Range>('30')
  const stats = wasteStats(log, Number(range))
  const total = stats.eaten + stats.tossed
  const recent = [...log].reverse().slice(0, 15)

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('stats.title')}</Text>
      <SegmentedControl<Range>
        options={[
          { value: '7', label: t('stats.days', { count: 7 }) },
          { value: '30', label: t('stats.days', { count: 30 }) },
        ]}
        value={range}
        onChange={setRange}
      />

      <View className="flex-row flex-wrap gap-3">
        <Tile emoji="✅" label={t('stats.eaten')} value={String(stats.eaten)} />
        <Tile emoji="🗑️" label={t('stats.tossed')} value={String(stats.tossed)} />
        <Tile emoji="🦸" label={t('stats.rescued')} value={String(stats.rescued)} />
        <Tile
          emoji="♻️"
          label={t('stats.wasteRate')}
          value={total ? `${Math.round(stats.wasteRate * 100)}%` : '–'}
        />
        <Tile emoji="🔥" label={t('stats.streak')} value={String(daysWithoutWaste(log))} />
        <Tile emoji="🧊" label={t('stats.inFridge')} value={String(items.length)} />
      </View>

      <View className="gap-3 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('stats.ratio')}</Text>
        <View className="h-5 flex-row overflow-hidden rounded-full bg-muted">
          {total > 0 && (
            <>
              <View className="bg-primary" style={{ flex: stats.eaten }} />
              <View className="bg-destructive" style={{ flex: stats.tossed }} />
            </>
          )}
        </View>
        <View className="flex-row justify-between">
          <Text variant="caption" tone="primary">
            ✅ {stats.eaten}
          </Text>
          <Text variant="caption" tone="destructive">
            🗑️ {stats.tossed}
          </Text>
        </View>
      </View>

      <View className="gap-2 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('stats.mostTossed')}</Text>
        {stats.mostTossed.length ? (
          stats.mostTossed.map((entry) => (
            <View key={entry.name} className="flex-row items-center gap-3">
              <Text className="text-xl">{entry.emoji}</Text>
              <Text className="flex-1">{itemName(entry)}</Text>
              <Text variant="label" tone="destructive">
                {t('stats.times', { count: entry.count })}
              </Text>
            </View>
          ))
        ) : (
          <Text tone="muted">{total ? t('stats.none') : t('stats.empty')}</Text>
        )}
      </View>

      <View className="gap-2 rounded-3xl border border-border bg-card p-4">
        <Text variant="h3">{t('stats.history')}</Text>
        {recent.length ? (
          recent.map((entry, index) => (
            <Animated.View key={entry.id} entering={FadeInDown.delay(Math.min(index, 6) * 40)}>
              <View
                className={
                  index === recent.length - 1
                    ? 'flex-row items-center gap-3 py-2'
                    : 'flex-row items-center gap-3 border-b border-border py-2'
                }
              >
                <Text className="text-xl">{entry.emoji}</Text>
                <View className="flex-1">
                  <Text variant="label" numberOfLines={1}>
                    {itemName(entry)}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {entry.outcome === 'eaten' ? t('stats.eaten') : t('stats.tossed')}
                    {' · '}
                    {new Intl.DateTimeFormat(i18n.language, {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    }).format(entry.at)}
                  </Text>
                </View>
                <Text>{entry.outcome === 'eaten' ? '✅' : '🗑️'}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('stats.remove')}
                  hitSlop={10}
                  onPress={() => useFridgeStore.getState().removeLog(entry.id)}
                >
                  <Icon as={X} size={18} color="muted-foreground" />
                </Pressable>
              </View>
            </Animated.View>
          ))
        ) : (
          <Text tone="muted">{t('stats.empty')}</Text>
        )}
      </View>
    </Screen>
  )
}

function Tile({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View className="min-w-[45%] flex-1 gap-1 rounded-2xl border border-border bg-card p-4">
      <Text className="text-2xl">{emoji}</Text>
      <Text className="font-nunito-black text-xl">{value}</Text>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
    </View>
  )
}
