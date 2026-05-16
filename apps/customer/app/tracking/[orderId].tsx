import { useEffect, useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import { ordersApi } from '@/lib/api';
import { getToken } from '@/lib/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees, STATUS_LABEL } from '@/lib/utils';
import type { OrderStatus } from '@/lib/api';

declare const process: { env: Record<string, string | undefined> };
const API_URL = ((typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_API_URL : undefined) ?? 'http://localhost:4000/v1').replace('/v1', '');

const STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PICKING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const STEP_LABELS: Record<string, { emoji: string; detail: string }> = {
  PENDING:           { emoji: '📋', detail: 'Your order has been received.' },
  CONFIRMED:         { emoji: '✅', detail: 'Store confirmed and starting to prepare.' },
  PICKING:           { emoji: '🧺', detail: 'Team is picking your fresh items.' },
  OUT_FOR_DELIVERY:  { emoji: '🛵', detail: 'Rider is on the way to you.' },
  DELIVERED:         { emoji: '🎉', detail: 'Enjoy your groceries!' },
};

export default function TrackingScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [riderLocation, setRiderLocation] = useState<{ lat: number; lng: number } | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { data: order, isLoading, refetch } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.detail(orderId!),
    enabled: !!orderId,
    refetchInterval: status === 'DELIVERED' || status === 'CANCELLED' ? false : 30000,
  });

  useEffect(() => {
    if (order?.status) setStatus(order.status);
  }, [order?.status]);

  // Pulse animation for live dot
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  // Socket.io
  useEffect(() => {
    if (!orderId) return;
    let mounted = true;

    (async () => {
      const token = await getToken();
      const socket = io(`${API_URL}/orders`, {
        auth: { token },
        transports: ['websocket'],
      });

      socketRef.current = socket;

      socket.emit('join:order', orderId);

      socket.on('order:status_changed', (data: { orderId: string; status: OrderStatus }) => {
        if (data.orderId === orderId && mounted) {
          setStatus(data.status);
          refetch();
        }
      });

      socket.on('rider:location', (data: { lat: number; lng: number }) => {
        if (mounted) setRiderLocation(data);
      });
    })();

    return () => {
      mounted = false;
      socketRef.current?.disconnect();
    };
  }, [orderId]);

  const currentStatus = status ?? order?.status ?? 'PENDING';
  const currentStepIdx = STEPS.indexOf(currentStatus as OrderStatus);
  const isCancelled = currentStatus === 'CANCELLED';
  const isDelivered = currentStatus === 'DELIVERED';

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 56 : 36, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
          <Text style={{ color: '#6b7868', fontSize: 24 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#eae6da', fontSize: 18, fontWeight: '800' }}>Live tracking</Text>
          {orderId && (
            <Text style={{ color: '#6b7868', fontSize: 12 }}>#{orderId.slice(-8).toUpperCase()}</Text>
          )}
        </View>
        {/* Live indicator */}
        {!isDelivered && !isCancelled && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#47f07a', transform: [{ scale: pulseAnim }] }} />
            <Text style={{ color: '#47f07a', fontSize: 12, fontWeight: '600' }}>LIVE</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 40 }}>

        {/* ETA banner */}
        {!isDelivered && !isCancelled && (
          <View style={{ backgroundColor: 'rgba(200,240,71,0.08)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(200,240,71,0.2)', padding: 20, alignItems: 'center', gap: 8 }}>
            {isLoading ? (
              <Skeleton height={40} width={100} />
            ) : (
              <>
                <Text style={{ color: '#c8f047', fontSize: 42, fontWeight: '800' }}>
                  {order?.etaMinutes ?? '~10'}
                </Text>
                <Text style={{ color: '#eae6da', fontSize: 16, fontWeight: '600' }}>minutes away</Text>
                <Text style={{ color: '#6b7868', fontSize: 13 }}>Estimated delivery time</Text>
              </>
            )}
          </View>
        )}

        {isDelivered && (
          <View style={{ backgroundColor: 'rgba(71,240,122,0.08)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(71,240,122,0.2)', padding: 20, alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 48 }}>🎉</Text>
            <Text style={{ color: '#47f07a', fontSize: 20, fontWeight: '800' }}>Delivered!</Text>
            <Text style={{ color: '#6b7868', fontSize: 14 }}>Your order has arrived. Enjoy!</Text>
          </View>
        )}

        {isCancelled && (
          <View style={{ backgroundColor: 'rgba(240,71,71,0.08)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(240,71,71,0.2)', padding: 20, alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 40 }}>❌</Text>
            <Text style={{ color: '#f04747', fontSize: 18, fontWeight: '700' }}>Order cancelled</Text>
            <Text style={{ color: '#6b7868', fontSize: 13 }}>Refund will be processed in 3-5 days</Text>
          </View>
        )}

        {/* Progress steps */}
        {!isCancelled && (
          <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 0 }}>
            <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700', marginBottom: 16 }}>Order progress</Text>
            {STEPS.map((step, i) => {
              const done = i <= currentStepIdx;
              const active = i === currentStepIdx;
              const isLast = i === STEPS.length - 1;
              const info = STEP_LABELS[step];
              return (
                <View key={step} style={{ flexDirection: 'row', gap: 14 }}>
                  {/* Line + dot */}
                  <View style={{ alignItems: 'center', width: 24 }}>
                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: done ? '#c8f047' : '#1c2620', borderWidth: done ? 0 : 1, borderColor: '#2a3830', alignItems: 'center', justifyContent: 'center' }}>
                      {done && <Text style={{ color: '#07090a', fontSize: 12, fontWeight: '800' }}>✓</Text>}
                    </View>
                    {!isLast && (
                      <View style={{ width: 2, flex: 1, minHeight: 24, backgroundColor: i < currentStepIdx ? '#c8f047' : '#1c2620', marginVertical: 3 }} />
                    )}
                  </View>

                  {/* Content */}
                  <View style={{ flex: 1, paddingBottom: isLast ? 0 : 20 }}>
                    <Text style={{ color: done ? '#eae6da' : '#6b7868', fontSize: 14, fontWeight: active ? '700' : '500' }}>
                      {info.emoji} {STATUS_LABEL[step]}
                    </Text>
                    {active && (
                      <Text style={{ color: '#6b7868', fontSize: 12, marginTop: 3 }}>{info.detail}</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Rider info */}
        {order?.rider && currentStatus === 'OUT_FOR_DELIVERY' && (
          <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(200,240,71,0.15)', borderWidth: 1, borderColor: 'rgba(200,240,71,0.3)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22 }}>🛵</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '700' }}>{order.rider.name}</Text>
              <Text style={{ color: '#6b7868', fontSize: 12 }}>Your delivery rider</Text>
            </View>
            <TouchableOpacity style={{ backgroundColor: 'rgba(200,240,71,0.1)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,240,71,0.3)', paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ color: '#c8f047', fontSize: 13, fontWeight: '600' }}>📞 Call</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Order items */}
        {isLoading ? (
          <View style={{ gap: 8 }}>
            <Skeleton height={16} width="60%" />
            <Skeleton height={48} />
            <Skeleton height={48} />
          </View>
        ) : order && (
          <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 10 }}>
            <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Order items</Text>
            {order.items.map((item) => (
              <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
                <Text style={{ color: '#eae6da', fontSize: 13, flex: 1 }} numberOfLines={1}>
                  {item.product.name} <Text style={{ color: '#6b7868' }}>×{item.quantity}</Text>
                </Text>
                <Text style={{ color: '#eae6da', fontSize: 13, fontWeight: '600' }}>
                  {formatRupees(item.pricePaise * item.quantity)}
                </Text>
              </View>
            ))}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 }}>
              <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '700' }}>Total</Text>
              <Text style={{ color: '#c8f047', fontSize: 16, fontWeight: '800' }}>{formatRupees(order.totalPaise)}</Text>
            </View>
          </View>
        )}

        {/* Rate order */}
        {isDelivered && !order?.rating && (
          <RateOrder orderId={orderId!} onRated={refetch} />
        )}
      </ScrollView>
    </View>
  );
}

function RateOrder({ orderId, onRated }: { orderId: string; onRated: () => void }) {
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!rating) return;
    setSubmitting(true);
    try {
      await ordersApi.rate(orderId, rating, '');
      onRated();
    } catch {}
    setSubmitting(false);
  }

  return (
    <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, alignItems: 'center', gap: 12 }}>
      <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Rate your experience</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <TouchableOpacity key={s} onPress={() => setRating(s)}>
            <Text style={{ fontSize: 32, opacity: s <= rating ? 1 : 0.3 }}>⭐</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        onPress={submit}
        disabled={!rating || submitting}
        style={{ backgroundColor: rating ? '#c8f047' : '#1c2620', borderRadius: 10, paddingHorizontal: 24, paddingVertical: 10 }}
      >
        <Text style={{ color: rating ? '#07090a' : '#6b7868', fontSize: 14, fontWeight: '700' }}>
          {submitting ? 'Submitting…' : 'Submit rating'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
