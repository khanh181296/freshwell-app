import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Text } from '@/components/ui'

import { freshness } from '../calc'

const STYLE = {
  expired: { box: 'bg-destructive', text: 'text-destructive-foreground' },
  today: { box: 'bg-warning', text: 'text-white' },
  soon: { box: 'bg-warning/20', text: 'text-warning' },
  week: { box: 'bg-secondary', text: 'text-secondary-foreground' },
  later: { box: 'bg-muted', text: 'text-muted-foreground' },
} as const

/** "2 days left", "Tomorrow", "Expired 1 day ago" */
export function useDaysLabel() {
  const { t } = useTranslation()
  return (days: number) =>
    days < 0
      ? t('fridge.expiredDays', { count: -days })
      : days === 0
        ? t('fridge.today')
        : days === 1
          ? t('fridge.tomorrow')
          : t('fridge.leftDays', { count: days })
}

export function DaysBadge({ days }: { days: number }) {
  const label = useDaysLabel()
  const style = STYLE[freshness(days)]
  return (
    <View className={`rounded-full px-2.5 py-1 ${style.box}`}>
      <Text variant="caption" className={style.text}>
        {label(days)}
      </Text>
    </View>
  )
}
