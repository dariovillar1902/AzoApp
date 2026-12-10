import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { View, type ColorValue } from 'react-native';
import { colors, font } from '../../components/ui';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tab = (title: string, icon: IconName, activeIcon: IconName) => ({
  title,
  tabBarIcon: ({ color, size, focused }: { color: ColorValue | null; size: number; focused: boolean }) => (
    <View style={{ borderTopWidth: 2, borderTopColor: focused ? colors.ink : 'transparent', paddingTop: 4, width: size + 24, alignItems: 'center' }}>
      <Ionicons name={focused ? activeIcon : icon} size={size} color={(color ?? undefined) as string | undefined} />
    </View>
  ),
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line, borderTopWidth: 1, height: 66, paddingTop: 0, paddingBottom: 10 },
        tabBarLabelStyle: { ...font.medium, fontSize: 12, lineHeight: 16 },
      }}
    >
      <Tabs.Screen name="index" options={tab('Mi lista', 'cart-outline', 'cart')} />
      <Tabs.Screen name="semana" options={tab('Semana', 'calendar-outline', 'calendar')} />
      <Tabs.Screen name="explorar" options={tab('Explorar', 'pricetags-outline', 'pricetags')} />
      <Tabs.Screen name="perfil" options={tab('Mis medios', 'card-outline', 'card')} />
    </Tabs>
  );
}
