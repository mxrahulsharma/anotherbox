import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Platform, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';
import * as Location from 'expo-location';
import { riderApi, getToken } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useOrderStore } from '@/stores/orderStore';
import { StatusToggle } from '@/components/ui/StatusToggle';
import { IncomingOrderSheet } from '@/components/ui/IncomingOrderSheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees } from '@/lib/utils';
import type { Order, RiderStatus } from '@/lib/api';

declare const process: { env: Record<string, string | undefined> };
const WS_URL =
  ((typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_WS_URL : undefined) ?? 'ws://localhost:4000');

export default function HomeScreen() {
  const router = useRouter();
  const { rider, updateRider } = useAuthStore();
  const { incomingOrder, setIncoming, activeOrder, setActive } = useOrderStore();
  const [accepting, setAccepting] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);
  const qc = useQueryClient();

  // Profile + active order queries
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = useQuery({
    queryKey: ['riderProfile'],
    queryFn: riderApi.profile,
  });

  const { data: activeOrderData, refetch: refetchActive } = useQuery({
    queryKey: ['activeOrder'],
    queryFn: riderApi.activeOrder,
    refetchInterval: activeOrder ? 30000 : false,
  });

  useEffect(() => {
    if (activeOrderData) setActive(activeOrderData);
  }, [activeOrderData]);

  // Location tracking when online
  useEffect(() => {
    const status = profile?.status ?? rider?.status;
    if (status === 'ONLINE' || status === 'ON_DELIVERY') {
      startLocationTracking();
    } else {
      stopLocationTracking();
    }
    return () => stopLocationTracking();
  }, [profile?.status]);

  async function startLocationTracking() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    locationWatchRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 15000, distanceInterval: 20 },
      (loc) => {
        riderApi.pingLocation(loc.coords.latitude, loc.coords.longitude).catch(() => {});
        socketRef.current?.emit('rider:location', {
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
        });
      }
    );
  }

  function stopLocationTracking() {
    locationWatchRef.current?.remove();
    locationWatchRef.current = null;
  }

  // Socket.io
  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = await getToken();
      const socket = io(WS_URL, {
        auth: { token },
        transports: ['websocket'],
      });
      socketRef.current = socket;

      socket.on('rider:new_order', (order: Order) => {
        if (mounted && !activeOrder) setIncoming(order);
      });

      socket.on('order:status_changed', () => {
        if (mounted) { refetchActive(); refetchProfile(); }
      });
    })();
    return () => {
      mounted = false;
      socketRef.current?.disconnect();
    };
  }, []);

  // Status toggle
  const statusMutation = useMutation({
    mutationFn: (next: RiderStatus) => riderApi.updateStatus(next),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['riderProfile'] }); },
    onError: (e) => Alert.alert('Error', e instanceof Error ? e.message : 'Could not update status'),
  });

  async function handleStatusToggle(next: 'ONLINE' | 'OFFLINE') {
    await statusMutation.mutateAsync(next);
    if (rider) updateRider({ ...rider, status: next });
  }

  // Accept order
  async function handleAccept() {
    if (!incomingOrder) return;
    setAccepting(true);
    try {
      await riderApi.acceptOrder(incomingOrder.id);
      setActive(incomingOrder);
      setIncoming(null);
      refetchProfile();
      router.push(`/order/${incomingOrder.id}`);
    } catch (e) {
      Alert.alert('Could not accept', e instanceof Error ? e.message : 'Try again');
      setIncoming(null);
    } finally {
      setAccepting(false);
    }
  }

  const currentStatus = profile?.status ?? rider?.status ?? 'OFFLINE';
  const isOnline = currentStatus === 'ONLINE' || currentStatus === 'ON_DELIVERY';

  const todayEarnings = profile?.totalEarningsPaise ?? 0;

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { refetchProfile(); refetchActive(); }} tintColor="#c8f047" />}
      >
        {/* Header */}
        <View style={{
          paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40,
          paddingBottom: 24, backgroundColor: '#0a1410',
          borderBottomWidth: 1, borderBottomColor: '#1a2e22',
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
            <View>
              <Text style={{ color: '#5a7a65', fontSize: 13 }}>Good {getGreeting()}</Text>
              <Text style={{ color: '#e8f5e9', fontSize: 22, fontWeight: '800', marginTop: 2 }}>
                {rider?.name?.split(' ')[0] ?? 'Rider'} 👋
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Today's earnings</Text>
              {profileLoading
                ? <Skeleton width={80} height={20} style={{ marginTop: 4 }} />
                : <Text style={{ color: '#c8f047', fontSize: 22, fontWeight: '800' }}>{formatRupees(todayEarnings)}</Text>
              }
            </View>
          </View>

          {/* Status toggle centred */}
          <View style={{ alignItems: 'center' }}>
            <StatusToggle
              status={currentStatus}
              onToggle={handleStatusToggle}
              disabled={statusMutation.isPending}
            />
          </View>
        </View>

        {/* Active order banner */}
        {activeOrder && (
          <ActiveOrderBanner order={activeOrder} onPress={() => router.push(`/order/${activeOrder.id}`)} />
        )}

        {/* Stats grid */}
        <View style={{ padding: 20, gap: 12 }}>
          <Text style={{ color: '#5a7a65', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Today's stats</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <StatCard label="Orders" value={profileLoading ? '—' : String(profile?.ordersCompleted ?? 0)} />
            <StatCard label="Rating" value={profileLoading ? '—' : (profile?.rating?.toFixed(1) ?? '—')} accent />
            <StatCard label="Pending" value={profileLoading ? '—' : formatRupees(profile?.pendingPayoutPaise ?? 0)} />
          </View>
        </View>

        {/* Info when offline */}
        {!isOnline && !activeOrder && (
          <View style={{ margin: 20, backgroundColor: '#0a1410', borderRadius: 16, borderWidth: 1, borderColor: '#1a2e22', padding: 20, alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 40 }}>😴</Text>
            <Text style={{ color: '#e8f5e9', fontSize: 16, fontWeight: '700' }}>You're offline</Text>
            <Text style={{ color: '#5a7a65', fontSize: 13, textAlign: 'center', lineHeight: 18 }}>
              Go online to start receiving delivery requests from nearby customers.
            </Text>
          </View>
        )}

        {/* Online but no active order */}
        {isOnline && !activeOrder && !incomingOrder && (
          <View style={{ margin: 20, backgroundColor: 'rgba(29,185,84,0.06)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(29,185,84,0.15)', padding: 20, alignItems: 'center', gap: 10 }}>
            <WaitingAnimation />
            <Text style={{ color: '#e8f5e9', fontSize: 16, fontWeight: '700' }}>Looking for orders…</Text>
            <Text style={{ color: '#5a7a65', fontSize: 13, textAlign: 'center', lineHeight: 18 }}>
              You're online and ready. New orders will appear automatically.
            </Text>
          </View>
        )}

        {/* Store info */}
        {profile?.store && (
          <View style={{ marginHorizontal: 20, backgroundColor: '#0a1410', borderRadius: 14, borderWidth: 1, borderColor: '#1a2e22', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 22 }}>🏪</Text>
            <View>
              <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Assigned store</Text>
              <Text style={{ color: '#e8f5e9', fontSize: 14, fontWeight: '600' }}>{profile.store.name}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Incoming order sheet */}
      {incomingOrder && !activeOrder && (
        <IncomingOrderSheet
          order={incomingOrder}
          onAccept={handleAccept}
          onSkip={() => setIncoming(null)}
          accepting={accepting}
        />
      )}
    </View>
  );
}

function ActiveOrderBanner({ order, onPress }: { order: Order; onPress: () => void }) {
  return (
    <View
      style={{ margin: 20, backgroundColor: 'rgba(200,240,71,0.08)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(200,240,71,0.3)', padding: 16 }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 18 }}>🛵</Text>
          <Text style={{ color: '#e8f5e9', fontSize: 15, fontWeight: '700' }}>Active delivery</Text>
        </View>
        <View style={{ backgroundColor: 'rgba(200,240,71,0.15)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ color: '#c8f047', fontSize: 11, fontWeight: '700' }}>{order.status.replace('_', ' ')}</Text>
        </View>
      </View>
      <Text style={{ color: '#5a7a65', fontSize: 13, marginBottom: 12 }} numberOfLines={1}>
        {order.user.name} · {order.address.line1}, {order.address.city}
      </Text>
      <View
        style={{ backgroundColor: '#c8f047', borderRadius: 10, paddingVertical: 10, alignItems: 'center' }}
      >
        <Text style={{ color: '#07090a', fontSize: 14, fontWeight: '800' }}>View active order →</Text>
      </View>
    </View>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0a1410', borderRadius: 12, borderWidth: 1, borderColor: '#1a2e22', padding: 14, alignItems: 'center', gap: 4 }}>
      <Text style={{ color: accent ? '#c8f047' : '#e8f5e9', fontSize: 18, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}

function WaitingAnimation() {
  const [dots, setDots] = useState('');
  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d.length >= 3 ? '' : d + '.')), 500);
    return () => clearInterval(id);
  }, []);
  return <Text style={{ fontSize: 36 }}>📡{dots}</Text>;
}

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}
