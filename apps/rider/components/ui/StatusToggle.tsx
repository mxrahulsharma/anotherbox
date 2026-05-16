import { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import type { RiderStatus } from '@/lib/api';

interface StatusToggleProps {
  status: RiderStatus;
  onToggle: (next: 'ONLINE' | 'OFFLINE') => Promise<void>;
  disabled?: boolean;
}

export function StatusToggle({ status, onToggle, disabled }: StatusToggleProps) {
  const [loading, setLoading] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  const isOnline = status === 'ONLINE' || status === 'ON_DELIVERY';
  const isOnDelivery = status === 'ON_DELIVERY';

  async function press() {
    if (isOnDelivery || disabled) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.93, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    setLoading(true);
    await onToggle(isOnline ? 'OFFLINE' : 'ONLINE');
    setLoading(false);
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={press}
        disabled={isOnDelivery || loading || disabled}
        activeOpacity={0.85}
        style={{
          width: 120, height: 120, borderRadius: 60,
          alignItems: 'center', justifyContent: 'center',
          backgroundColor: isOnline ? 'rgba(29,185,84,0.12)' : 'rgba(90,122,101,0.1)',
          borderWidth: 3,
          borderColor: isOnline ? '#1db954' : '#2a3e32',
        }}
      >
        {/* Inner circle */}
        <View style={{
          width: 88, height: 88, borderRadius: 44,
          backgroundColor: isOnline ? '#1db954' : '#1a2e22',
          alignItems: 'center', justifyContent: 'center',
          shadowColor: isOnline ? '#1db954' : 'transparent',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.6,
          shadowRadius: 12,
          elevation: isOnline ? 8 : 0,
        }}>
          {isOnDelivery
            ? <Text style={{ fontSize: 28 }}>🛵</Text>
            : <Text style={{ color: isOnline ? '#07090a' : '#5a7a65', fontSize: 13, fontWeight: '800', textAlign: 'center' }}>
                {loading ? '…' : isOnline ? 'GO\nOFFLINE' : 'GO\nONLINE'}
              </Text>
          }
        </View>
      </TouchableOpacity>
      <Text style={{ color: isOnDelivery ? '#c8f047' : isOnline ? '#1db954' : '#5a7a65', fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 10, letterSpacing: 1.5, textTransform: 'uppercase' }}>
        {isOnDelivery ? 'On delivery' : isOnline ? 'Online' : 'Offline'}
      </Text>
    </Animated.View>
  );
}
