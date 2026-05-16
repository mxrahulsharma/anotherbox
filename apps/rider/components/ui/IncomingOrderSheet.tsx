import { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity, Vibration, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { formatRupees } from '@/lib/utils';
import type { Order } from '@/lib/api';

const { height: SCREEN_H } = Dimensions.get('window');

interface IncomingOrderSheetProps {
  order: Order;
  onAccept: () => Promise<void>;
  onSkip: () => void;
  accepting: boolean;
}

export function IncomingOrderSheet({ order, onAccept, onSkip, accepting }: IncomingOrderSheetProps) {
  const slideY = useRef(new Animated.Value(SCREEN_H)).current;
  const countdown = useRef(new Animated.Value(1)).current;
  const TIMEOUT = 25; // seconds to respond

  useEffect(() => {
    // Vibrate to alert rider
    Vibration.vibrate([0, 400, 200, 400, 200, 400]);

    // Slide up
    Animated.spring(slideY, {
      toValue: 0, tension: 65, friction: 11, useNativeDriver: true,
    }).start();

    // Countdown bar
    Animated.timing(countdown, {
      toValue: 0, duration: TIMEOUT * 1000, useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) onSkip(); // auto-skip when timer expires
    });

    return () => Vibration.cancel();
  }, [order.id]);

  const barWidth = countdown.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#0a1410',
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        borderTopWidth: 1, borderColor: 'rgba(200,240,71,0.3)',
        transform: [{ translateY: slideY }],
        zIndex: 100,
        shadowColor: '#000', shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.4, shadowRadius: 20, elevation: 24,
      }}
    >
      {/* Countdown bar */}
      <View style={{ height: 3, backgroundColor: '#1a2e22', borderRadius: 999, overflow: 'hidden' }}>
        <Animated.View style={{ height: '100%', backgroundColor: '#c8f047', width: barWidth }} />
      </View>

      <View style={{ padding: 24, gap: 20 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5 }}>
              New delivery request
            </Text>
            <Text style={{ color: '#e8f5e9', fontSize: 20, fontWeight: '800', marginTop: 2 }}>
              {formatRupees(order.earningPaise)} earning
            </Text>
          </View>
          {/* Pulsing dot */}
          <PulsingDot />
        </View>

        {/* Quick stats */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { label: 'Distance', value: `${order.distanceKm.toFixed(1)} km` },
            { label: 'ETA', value: `${order.etaMinutes} min` },
            { label: 'Items', value: String(order.items.length) },
            { label: 'Order total', value: formatRupees(order.totalPaise) },
          ].map(({ label, value }) => (
            <View key={label} style={{ flex: 1, backgroundColor: '#0f1f18', borderRadius: 10, borderWidth: 1, borderColor: '#1a2e22', padding: 10, alignItems: 'center' }}>
              <Text style={{ color: '#e8f5e9', fontSize: 13, fontWeight: '700' }}>{value}</Text>
              <Text style={{ color: '#5a7a65', fontSize: 10, marginTop: 2 }}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Route */}
        <View style={{ backgroundColor: '#0f1f18', borderRadius: 14, borderWidth: 1, borderColor: '#1a2e22', padding: 14, gap: 10 }}>
          <RouteStop emoji="🏪" label="Pick up" name={order.store.name} sub={order.store.address} />
          <View style={{ flexDirection: 'row', paddingLeft: 9 }}>
            <View style={{ width: 2, height: 14, backgroundColor: '#1a2e22', marginLeft: 7 }} />
          </View>
          <RouteStop emoji="🏠" label="Drop off" name={order.user.name}
            sub={`${order.address.line1}, ${order.address.city}`} />
        </View>

        {/* Actions */}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity
            onPress={onSkip}
            style={{ flex: 1, backgroundColor: '#1a2e22', borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}
          >
            <Text style={{ color: '#5a7a65', fontSize: 16, fontWeight: '700' }}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onAccept}
            disabled={accepting}
            style={{ flex: 2, backgroundColor: '#c8f047', borderRadius: 14, paddingVertical: 16, alignItems: 'center', opacity: accepting ? 0.7 : 1 }}
          >
            <Text style={{ color: '#07090a', fontSize: 16, fontWeight: '800' }}>
              {accepting ? 'Accepting…' : '⚡ Accept order'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

function RouteStop({ emoji, label, name, sub }: { emoji: string; label: string; name: string; sub: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <Text style={{ fontSize: 18, width: 24, textAlign: 'center' }}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#5a7a65', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
        <Text style={{ color: '#e8f5e9', fontSize: 13, fontWeight: '600', marginTop: 1 }}>{name}</Text>
        <Text style={{ color: '#5a7a65', fontSize: 11, marginTop: 1 }} numberOfLines={1}>{sub}</Text>
      </View>
    </View>
  );
}

function PulsingDot() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.4, duration: 600, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <Animated.View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#c8f047', transform: [{ scale: pulse }] }} />
  );
}
