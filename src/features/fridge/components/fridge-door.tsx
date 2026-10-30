import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg'

import { Text } from '@/components/ui'
import { useThemeColors } from '@/lib/theme'

import { byExpiry, daysLeft, freshness, type Item } from '../calc'
import { FridgeBuddy, type Mood } from './fridge-buddy'

const HEIGHT = 232
const PER_SHELF = 4

/** Colour of the little tag under a food, by how soon it needs eating */
export function useFreshColor() {
  const { colors } = useThemeColors()
  return (days: number) => {
    switch (freshness(days)) {
      case 'expired':
        return colors.tomato
      case 'today':
        return colors.carrot
      case 'soon':
        return colors.lemon
      case 'week':
        return colors.leaf
      default:
        return colors.primary
    }
  }
}

function Shelf({ items, now, delay }: { items: Item[]; now: Date; delay: number }) {
  const { colors } = useThemeColors()
  const color = useFreshColor()
  const rise = useSharedValue(14)
  const fade = useSharedValue(0)
  useEffect(() => {
    rise.value = withDelay(
      delay,
      withTiming(0, { duration: 420, easing: Easing.out(Easing.back(1.6)) }),
    )
    fade.value = withDelay(delay, withTiming(1, { duration: 300 }))
  }, [rise, fade, delay])
  const style = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: rise.value }],
  }))
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Animated.View
        style={[
          { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 4 },
          style,
        ]}
      >
        {items.map((item) => (
          <View key={item.id} style={{ alignItems: 'center', minWidth: 34 }}>
            <Text style={{ fontSize: 26, lineHeight: 34 }}>{item.emoji}</Text>
            <View
              style={{
                width: 16,
                height: 5,
                borderRadius: 3,
                backgroundColor: color(daysLeft(item.expires, now)),
              }}
            />
          </View>
        ))}
      </Animated.View>
      <View style={{ height: 5, marginTop: 4, borderRadius: 3, backgroundColor: colors.border }} />
    </View>
  )
}

/**
 * The fridge on the home screen: its door swings open when the screen appears, the light
 * comes on and the foods that need eating first sit on the shelves, each with a freshness tag.
 */
export function FridgeDoor({ items, mood }: { items: Item[]; mood: Mood }) {
  const { colors } = useThemeColors()
  const [width, setWidth] = useState(0)
  const door = useSharedValue(1)
  const light = useSharedValue(0)
  const now = new Date()
  const shelves = [...items].sort(byExpiry).slice(0, PER_SHELF * 2)

  useEffect(() => {
    if (!width) return
    door.value = withDelay(
      150,
      withTiming(0, { duration: 750, easing: Easing.out(Easing.back(1.1)) }),
    )
    light.value = withDelay(350, withTiming(1, { duration: 500 }))
  }, [width, door, light])

  const closedWidth = width - 20
  const openWidth = width * 0.34
  const doorStyle = useAnimatedStyle(() => ({
    width: openWidth + (closedWidth - openWidth) * door.value,
  }))
  const glow = useAnimatedStyle(() => ({ opacity: light.value }))

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        height: HEIGHT,
        borderRadius: 30,
        backgroundColor: colors.enamel,
        borderWidth: 2,
        borderColor: colors.border,
        padding: 10,
      }}
    >
      <View
        style={{
          flex: 1,
          marginLeft: width ? openWidth - 4 : 0,
          borderRadius: 20,
          backgroundColor: colors.frost,
          overflow: 'hidden',
          paddingHorizontal: 8,
          paddingBottom: 10,
        }}
      >
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, glow]}>
          <Svg width="100%" height="100%">
            <Defs>
              <RadialGradient id="lamp" cx="50%" cy="0%" r="75%">
                <Stop offset="0" stopColor="#FFFBE6" stopOpacity={0.95} />
                <Stop offset="1" stopColor="#FFFBE6" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx="50%" cy="0" rx="70%" ry="60%" fill="url(#lamp)" />
          </Svg>
        </Animated.View>
        <Shelf items={shelves.slice(0, PER_SHELF)} now={now} delay={500} />
        <Shelf items={shelves.slice(PER_SHELF)} now={now} delay={650} />
      </View>

      <Animated.View
        style={[
          {
            position: 'absolute',
            left: 10,
            top: 10,
            bottom: 10,
            borderRadius: 20,
            backgroundColor: colors.enamel,
            borderWidth: 2,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 4, height: 0 },
            elevation: 4,
          },
          doorStyle,
        ]}
      >
        <FridgeBuddy mood={mood} size={96} />
        <View
          style={{
            position: 'absolute',
            right: 10,
            top: '30%',
            width: 7,
            height: 64,
            borderRadius: 4,
            backgroundColor: colors.primary,
          }}
        />
      </Animated.View>
    </View>
  )
}
