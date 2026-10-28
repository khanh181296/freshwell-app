import { useEffect } from 'react'
import { View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

const INK = '#4A2E22'
const BODY = '#F3FBF9'
const EDGE = '#BFE6DE'
const HANDLE = '#13A38F'

export type Mood = 'happy' | 'worried' | 'sad'

/** The Freshwell fridge: smiles when everything is fresh, frets when food needs using, frowns when something went off */
export function FridgeBuddy({ mood, size = 140 }: { mood: Mood; size?: number }) {
  const bob = useSharedValue(0)
  const shake = useSharedValue(0)
  useEffect(() => {
    bob.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    )
  }, [bob])
  useEffect(() => {
    shake.value =
      mood === 'happy'
        ? withTiming(0)
        : withRepeat(
            withSequence(
              withTiming(1, { duration: 90 }),
              withTiming(-1, { duration: 90 }),
              withTiming(0, { duration: 90 }),
              withTiming(0, { duration: mood === 'sad' ? 1400 : 2400 }),
            ),
            -1,
          )
  }, [mood, shake])
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * bob.value }, { rotate: `${shake.value * 4}deg` }],
  }))

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={style}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Rect x={30} y={90} width={8} height={6} rx={2} fill={INK} opacity={0.5} />
          <Rect x={62} y={90} width={8} height={6} rx={2} fill={INK} opacity={0.5} />
          <Rect
            x={22}
            y={6}
            width={56}
            height={86}
            rx={14}
            fill={BODY}
            stroke={EDGE}
            strokeWidth={2.5}
          />
          <Path d="M22 34 H78" stroke={EDGE} strokeWidth={2.5} />
          <Rect x={68} y={14} width={4} height={14} rx={2} fill={HANDLE} />
          <Rect x={68} y={40} width={4} height={20} rx={2} fill={HANDLE} />
          {mood === 'happy' ? (
            <>
              <Circle cx={40} cy={54} r={4.2} fill={INK} />
              <Circle cx={58} cy={54} r={4.2} fill={INK} />
              <Circle cx={41.4} cy={52.4} r={1.4} fill="#fff" />
              <Circle cx={59.4} cy={52.4} r={1.4} fill="#fff" />
              <Path
                d="M42 64 Q49 71 56 64"
                stroke={INK}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <Path
                d={mood === 'sad' ? 'M35 46 L44 49' : 'M35 48 L44 47'}
                stroke={INK}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <Path
                d={mood === 'sad' ? 'M63 46 L54 49' : 'M63 48 L54 47'}
                stroke={INK}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <Circle cx={40} cy={55} r={4} fill={INK} />
              <Circle cx={58} cy={55} r={4} fill={INK} />
              <Path
                d={
                  mood === 'sad'
                    ? 'M42 69 Q49 62 56 69'
                    : 'M42 67 Q45.5 64.5 49 67 Q52.5 69.5 56 67'
                }
                stroke={INK}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
          <Circle cx={33} cy={62} r={4} fill="#FFB3A7" />
          <Circle cx={65} cy={62} r={4} fill="#FFB3A7" />
          {mood === 'sad' && <Path d="M73 40 Q76 46 73 48 Q70 46 73 40 Z" fill="#7CC8F5" />}
          {mood === 'happy' && (
            <>
              <Path d="M86 14 L88 19 L93 21 L88 23 L86 28 L84 23 L79 21 L84 19 Z" fill="#FFFFFF" />
              <Path
                d="M12 40 L13.4 43.6 L17 45 L13.4 46.4 L12 50 L10.6 46.4 L7 45 L10.6 43.6 Z"
                fill="#FFFFFF"
              />
            </>
          )}
        </Svg>
      </Animated.View>
    </View>
  )
}
