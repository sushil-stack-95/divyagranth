import { Tabs } from 'expo-router';
import { useLanguage } from '../../src/i18n';
import { COLORS } from '../../src/theme/colors';

export default function TabsLayout() {
  const { t } = useLanguage();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.saffron,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.cream,
          borderTopColor: COLORS.border,
        },
        headerStyle: {
          backgroundColor: COLORS.maroon,
        },
        headerTintColor: COLORS.cream,
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabHome, tabBarLabel: t.tabHome }} />
      <Tabs.Screen name="granth" options={{ title: t.tabGranth, tabBarLabel: t.tabGranth }} />
      <Tabs.Screen name="create" options={{ title: t.tabCreate, tabBarLabel: t.tabCreate }} />
      <Tabs.Screen name="bhajan" options={{ title: t.tabBhajan, tabBarLabel: t.tabBhajan }} />
      <Tabs.Screen name="profile" options={{ title: t.tabProfile, tabBarLabel: t.tabProfile }} />
    </Tabs>
  );
}
