import * as Haptics from 'expo-haptics'
import { X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated'

import { toast } from '@/components/feedback'
import { Button, Checkbox, Chip, Icon, Input, Screen, Text } from '@/components/ui'
import { CUSTOM_EMOJI, FOODS, itemName, matchFood, useFridgeStore } from '@/features/fridge'
import { analytics } from '@/lib/analytics'
import { playEffect } from '@/lib/sound'

/** Foods offered for "buy again": the latest ones used up or thrown away */
const AGAIN_SHOWN = 8

export default function ShoppingScreen() {
  const { t } = useTranslation()
  const shopping = useFridgeStore((state) => state.shopping)
  const log = useFridgeStore((state) => state.log)
  const items = useFridgeStore((state) => state.items)
  const [text, setText] = useState('')
  const bought = shopping.filter((item) => item.done).length

  const listed = new Set(shopping.map((item) => item.name.toLowerCase()))
  const stocked = new Set(items.map((item) => item.name.toLowerCase()))
  const again: { name: string; emoji: string; food?: (typeof log)[number]['food'] }[] = []
  for (const entry of [...log].reverse()) {
    const key = entry.name.toLowerCase()
    if (
      listed.has(key) ||
      stocked.has(key) ||
      again.some((other) => other.name.toLowerCase() === key)
    )
      continue
    again.push({ name: entry.name, emoji: entry.emoji, food: entry.food })
    if (again.length === AGAIN_SHOWN) break
  }

  const add = (name: string, emoji?: string, food?: (typeof again)[number]['food']) => {
    const match = food ?? matchFood(name)
    useFridgeStore.getState().addShopping({
      name,
      emoji: emoji ?? (match ? FOODS[match].emoji : CUSTOM_EMOJI[0]),
      food: match,
    })
    void Haptics.selectionAsync()
    playEffect('tap')
  }

  const submit = () => {
    if (!text.trim()) return
    add(text)
    setText('')
  }

  const stock = () => {
    const count = useFridgeStore.getState().stockBought()
    if (!count) return
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('win')
    analytics.track({ name: 'shopping_stocked', count })
    toast.success(t('shopping.stocked', { count }))
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('shopping.title')}</Text>

      <View className="flex-row items-end gap-2">
        <Input
          placeholder={t('shopping.placeholder')}
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="done"
          submitBehavior="submit"
          maxLength={40}
          className="flex-1"
          testID="shopping-input"
        />
        <Button label={t('shopping.add')} onPress={submit} disabled={!text.trim()} />
      </View>

      {again.length > 0 && (
        <View className="gap-2">
          <Text variant="label" tone="muted">
            {t('shopping.again')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {again.map((item) => (
              <Chip
                key={item.name}
                emoji={item.emoji}
                label={itemName(item)}
                onPress={() => add(item.name, item.emoji, item.food)}
              />
            ))}
          </View>
        </View>
      )}

      <View className="gap-1 rounded-3xl border border-border bg-card p-4">
        {shopping.length ? (
          shopping.map((item, index) => (
            <Animated.View
              key={item.id}
              entering={FadeInDown.delay(Math.min(index, 6) * 40)}
              layout={LinearTransition}
            >
              <View
                className={
                  index === shopping.length - 1
                    ? 'flex-row items-center gap-3 py-2'
                    : 'flex-row items-center gap-3 border-b border-border py-2'
                }
              >
                <Checkbox
                  checked={item.done}
                  onChange={() => useFridgeStore.getState().toggleShopping(item.id)}
                />
                <Text className="text-xl">{item.emoji}</Text>
                <Text
                  className={item.done ? 'flex-1 text-muted-foreground line-through' : 'flex-1'}
                  numberOfLines={1}
                >
                  {itemName(item)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('shopping.remove')}
                  hitSlop={10}
                  onPress={() => useFridgeStore.getState().removeShopping(item.id)}
                >
                  <Icon as={X} size={18} color="muted-foreground" />
                </Pressable>
              </View>
            </Animated.View>
          ))
        ) : (
          <View className="items-center gap-2 py-6">
            <Text className="text-4xl">🛒</Text>
            <Text tone="muted" className="text-center">
              {t('shopping.empty')}
            </Text>
          </View>
        )}
      </View>

      {bought > 0 && (
        <View className="gap-2">
          <Button label={t('shopping.stock', { count: bought })} onPress={stock} testID="stock" />
          <Button
            label={t('shopping.clear')}
            variant="ghost"
            onPress={() => useFridgeStore.getState().clearBought()}
          />
        </View>
      )}
      <Text variant="caption" tone="muted">
        {t('shopping.hint')}
      </Text>
    </Screen>
  )
}
