import * as Haptics from 'expo-haptics'
import type { LucideIcon } from 'lucide-react-native'
import { PieChart, Refrigerator, Settings, ShoppingBasket } from 'lucide-react-native'
import { useEffect } from 'react'
import { Platform, Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { playEffect } from '@/lib/sound'
import { type ColorToken, useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

const TABS: Record<string, { icon: LucideIcon; color: ColorToken }> = {
  index: { icon: Refrigerator, color: 'primary' },
  shopping: { icon: ShoppingBasket, color: 'carrot' },
  stats: { icon: PieChart, color: 'berry' },
  settings: { icon: Settings, color: 'leaf' },
}

/** One fridge magnet: flat and pale until chosen, then it pops out in its own colour */
function Magnet({
  focused,
  icon,
  color,
}: {
  focused: boolean
  icon: LucideIcon
  color: ColorToken
}) {
  const { colors } = useThemeColors()
  const scale = useSharedValue(focused ? 1 : 0.82)
  const tilt = useSharedValue(0)
  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.82, { damping: 9, stiffness: 220 })
    if (focused)
      tilt.value = withSequence(
        withTiming(-10, { duration: 90 }),
        withTiming(8, { duration: 110 }),
        withSpring(0, { damping: 6 }),
      )
  }, [focused, scale, tilt])
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${tilt.value}deg` }],
  }))
  return (
    <Animated.View
      style={[
        {
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: focused ? colors[color] : colors.muted,
          borderWidth: focused ? 0 : 1.5,
          borderColor: colors.border,
          shadowColor: colors[color],
          shadowOpacity: focused ? 0.45 : 0,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: focused ? 5 : 0,
        },
        style,
      ]}
    >
      {focused && (
        <View
          style={{
            position: 'absolute',
            top: 7,
            left: 11,
            width: 10,
            height: 6,
            borderRadius: 5,
            backgroundColor: 'rgba(255,255,255,0.55)',
          }}
        />
      )}
      <Icon
        as={icon}
        size={22}
        color={focused ? 'primary-foreground' : 'muted-foreground'}
        strokeWidth={focused ? 2.4 : 2}
      />
    </Animated.View>
  )
}

/** The fridge-door tab bar: white enamel with a fruit magnet for each tab */
export function MagnetTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  return (
    <View
      style={{
        backgroundColor: colors.enamel,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 8),
      }}
    >
      <View className="flex-row">
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const { options } = descriptors[route.key]!
          const label = typeof options.title === 'string' ? options.title : route.name
          const tab = TABS[route.name] ?? TABS.index!
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (Platform.OS !== 'web') void Haptics.selectionAsync()
            if (!focused) playEffect('magnet')
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name)
          }
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              testID={options.tabBarButtonTestID ?? `tab-${route.name}`}
              onPress={onPress}
              className="flex-1 items-center gap-1"
            >
              <Magnet focused={focused} icon={tab.icon} color={tab.color} />
              <Text
                numberOfLines={1}
                className={`text-[11px] ${focused ? 'font-nunito-black text-foreground' : 'font-nunito-semibold text-muted-foreground'}`}
              >
                {label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
