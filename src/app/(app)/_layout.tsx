import { Redirect, Tabs } from 'expo-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { BRAND } from '@/brand'
import { FunTabBar } from '@/components/navigation/fun-tab-bar'
import { appReminders, useAppStore } from '@/features/app'
import { useFridgeStore } from '@/features/fridge'
import { scheduleReminders } from '@/lib/reminders'

/** Keeps the use-by reminders in step with what is in the fridge */
function useReminderSync() {
  useEffect(
    () =>
      useFridgeStore.subscribe((state, previous) => {
        if (state.items === previous.items || !useAppStore.getState().remindersEnabled) return
        void scheduleReminders(appReminders())
      }),
    [],
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)
  useReminderSync()

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs
      tabBar={(props) => <FunTabBar {...props} emoji={BRAND.tabEmoji} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="shopping" options={{ title: t('tabs.shopping') }} />
      <Tabs.Screen name="stats" options={{ title: t('tabs.stats') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
