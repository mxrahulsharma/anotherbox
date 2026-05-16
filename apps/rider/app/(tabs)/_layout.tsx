import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';
import { useAuthStore } from '@/stores/authStore';

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{emoji}</Text>
      <Text style={{ fontSize: 10, color: focused ? '#c8f047' : '#5a7a65', fontWeight: focused ? '700' : '400' }}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0a1410',
          borderTopColor: '#1a2e22',
          borderTopWidth: 1,
          height: 70, paddingBottom: 10, paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen name="index"    options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home"     focused={focused} /> }} />
      <Tabs.Screen name="earnings" options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="💰" label="Earnings"  focused={focused} /> }} />
      <Tabs.Screen name="history"  options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="📦" label="History"   focused={focused} /> }} />
      <Tabs.Screen name="profile"  options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile"   focused={focused} /> }} />
    </Tabs>
  );
}
