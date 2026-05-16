import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';
import { useCartStore } from '@/stores/cartStore';

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
      <Text style={{ fontSize: 10, color: focused ? '#c8f047' : '#6b7868', fontWeight: focused ? '600' : '400' }}>
        {label}
      </Text>
    </View>
  );
}

function CartTabIcon({ focused }: { focused: boolean }) {
  const count = useCartStore((s) => s.count());
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View>
        <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>🛒</Text>
        {count > 0 && (
          <View style={{
            position: 'absolute', top: -4, right: -8,
            backgroundColor: '#c8f047', borderRadius: 999,
            minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
            paddingHorizontal: 3,
          }}>
            <Text style={{ color: '#07090a', fontSize: 9, fontWeight: '800' }}>{count > 9 ? '9+' : count}</Text>
          </View>
        )}
      </View>
      <Text style={{ fontSize: 10, color: focused ? '#c8f047' : '#6b7868', fontWeight: focused ? '600' : '400' }}>
        Cart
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
          backgroundColor: '#0d1210',
          borderTopColor: '#1c2620',
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} /> }}
      />
      <Tabs.Screen
        name="search"
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="🔍" label="Search" focused={focused} /> }}
      />
      <Tabs.Screen
        name="cart"
        options={{ tabBarIcon: ({ focused }) => <CartTabIcon focused={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ tabBarIcon: ({ focused }) => <TabIcon emoji="👤" label="Profile" focused={focused} /> }}
      />
    </Tabs>
  );
}
