import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform, Alert, TextInput, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { riderApi } from '@/lib/api';
import { useOrderStore } from '@/stores/orderStore';
import { OrderCard } from '@/components/ui/OrderCard';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees } from '@/lib/utils';
import type { OrderStatus } from '@/lib/api';

const STEP_CONFIG: Record<string, { emoji: string; heading: string; sub: string; action: string; next: OrderStatus }> = {
  CONFIRMED: {
    emoji: '🏪', heading: 'Go to store', action: 'Mark items picked',
    sub: 'Head to the store and pick all items for this order.',
    next: 'PICKING',
  },
  PICKING: {
    emoji: '🧺', heading: 'Picking items', action: 'Items packed — start delivery',
    sub: 'Scan & pack all items. Tap when everything is ready to go.',
    next: 'OUT_FOR_DELIVERY',
  },
  OUT_FOR_DELIVERY: {
    emoji: '🛵', heading: 'Out for delivery', action: 'Enter OTP to confirm delivery',
    sub: 'Ride to the customer. Enter the OTP they provide on arrival.',
    next: 'DELIVERED',
  },
};

export default function ActiveOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { setActive, updateActiveStatus } = useOrderStore();
  const [otpModal, setOtpModal] = useState(false);
  const [otp, setOtp] = useState('');

  const { data: order, isLoading, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => riderApi.activeOrder(),
    enabled: !!id,
    refetchInterval: 20000,
  });

  const pickedMutation = useMutation({
    mutationFn: () => riderApi.markPicked(id!),
    onSuccess: () => { updateActiveStatus('OUT_FOR_DELIVERY'); refetch(); qc.invalidateQueries({ queryKey: ['riderProfile'] }); },
    onError: (e) => Alert.alert('Error', e instanceof Error ? e.message : 'Try again'),
  });

  const deliveredMutation = useMutation({
    mutationFn: () => riderApi.markDelivered(id!, otp),
    onSuccess: () => {
      setActive(null);
      qc.invalidateQueries({ queryKey: ['riderProfile'] });
      qc.invalidateQueries({ queryKey: ['orderHistory'] });
      setOtpModal(false);
      router.replace('/(tabs)');
      Alert.alert('🎉 Delivered!', 'Order completed. Great work!');
    },
    onError: (e) => Alert.alert('Invalid OTP', e instanceof Error ? e.message : 'Check the code and try again'),
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#07090a', padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, gap: 16 }}>
        <Skeleton height={24} width="50%" />
        <Skeleton height={120} />
        <Skeleton height={80} />
        <Skeleton height={80} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: '#07090a', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Text style={{ fontSize: 48 }}>📭</Text>
        <Text style={{ color: '#e8f5e9', fontSize: 18, fontWeight: '700' }}>No active order</Text>
        <Button onPress={() => router.replace('/(tabs)')} variant="ghost">Go home</Button>
      </View>
    );
  }

  const status = order.status as OrderStatus;
  const step = STEP_CONFIG[status];
  const isDelivered = status === 'DELIVERED';

  function handleAction() {
    if (status === 'CONFIRMED') pickedMutation.mutate();
    else if (status === 'PICKING') pickedMutation.mutate();
    else if (status === 'OUT_FOR_DELIVERY') setOtpModal(true);
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{
        paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 56 : 36,
        paddingBottom: 16, backgroundColor: '#0a1410',
        borderBottomWidth: 1, borderBottomColor: '#1a2e22',
        flexDirection: 'row', alignItems: 'center', gap: 12,
      }}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
          <Text style={{ color: '#5a7a65', fontSize: 24 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#e8f5e9', fontSize: 18, fontWeight: '800' }}>Active order</Text>
          <Text style={{ color: '#5a7a65', fontSize: 12 }}>#{order.id.slice(-8).toUpperCase()}</Text>
        </View>
        <View style={{ backgroundColor: 'rgba(200,240,71,0.1)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(200,240,71,0.3)' }}>
          <Text style={{ color: '#c8f047', fontSize: 11, fontWeight: '700' }}>{formatRupees(order.earningPaise)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 140 }}>
        {/* Current step banner */}
        {step && (
          <View style={{
            backgroundColor: 'rgba(200,240,71,0.06)', borderRadius: 16,
            borderWidth: 1, borderColor: 'rgba(200,240,71,0.2)',
            padding: 18, flexDirection: 'row', gap: 14, alignItems: 'center',
          }}>
            <Text style={{ fontSize: 32 }}>{step.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#e8f5e9', fontSize: 16, fontWeight: '800' }}>{step.heading}</Text>
              <Text style={{ color: '#5a7a65', fontSize: 13, marginTop: 3, lineHeight: 18 }}>{step.sub}</Text>
            </View>
          </View>
        )}

        {/* Progress steps */}
        <StepProgress status={status} />

        {/* Order details */}
        <View style={{ backgroundColor: '#0a1410', borderRadius: 16, borderWidth: 1, borderColor: '#1a2e22', padding: 16 }}>
          <OrderCard order={order} />
        </View>
      </ScrollView>

      {/* Action bar */}
      {step && !isDelivered && (
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          backgroundColor: '#07090a', borderTopWidth: 1, borderTopColor: '#1a2e22',
          padding: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        }}>
          <Button
            onPress={handleAction}
            loading={pickedMutation.isPending}
            size="lg"
            style={{ width: '100%' }}
          >
            {step.action}
          </Button>
        </View>
      )}

      {/* OTP Modal */}
      <Modal visible={otpModal} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#0a1410', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: '#1a2e22', padding: 28, gap: 20 }}>
            <Text style={{ color: '#e8f5e9', fontSize: 20, fontWeight: '800' }}>Confirm delivery</Text>
            <Text style={{ color: '#5a7a65', fontSize: 14, lineHeight: 20 }}>
              Ask the customer for their OTP (last 4 characters of the order ID) and enter it below.
            </Text>
            <View style={{ backgroundColor: '#0f1f18', borderRadius: 14, borderWidth: 1, borderColor: otp.length === 4 ? 'rgba(200,240,71,0.4)' : '#1a2e22' }}>
              <TextInput
                value={otp} onChangeText={(t) => setOtp(t.toUpperCase().slice(0, 4))}
                placeholder="e.g. A3F2" placeholderTextColor="#5a7a65"
                autoCapitalize="characters"
                style={{ paddingHorizontal: 20, paddingVertical: 16, color: '#e8f5e9', fontSize: 28, fontWeight: '800', letterSpacing: 8, textAlign: 'center' }}
                autoFocus
              />
            </View>
            <Text style={{ color: '#5a7a65', fontSize: 12, textAlign: 'center' }}>
              Dev hint: last 4 chars of order ID = {order.id.slice(-4).toUpperCase()}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Button onPress={() => { setOtpModal(false); setOtp(''); }} variant="ghost" style={{ flex: 1 }}>Cancel</Button>
              <Button
                onPress={() => deliveredMutation.mutate()}
                loading={deliveredMutation.isPending}
                disabled={otp.length !== 4}
                style={{ flex: 2 }}
              >
                Confirm delivery
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const STEPS: Array<{ key: OrderStatus; label: string; emoji: string }> = [
  { key: 'CONFIRMED',        label: 'Confirmed',      emoji: '✅' },
  { key: 'PICKING',          label: 'Picking',        emoji: '🧺' },
  { key: 'OUT_FOR_DELIVERY', label: 'On the way',     emoji: '🛵' },
  { key: 'DELIVERED',        label: 'Delivered',      emoji: '🎉' },
];

function StepProgress({ status }: { status: OrderStatus }) {
  const currentIdx = STEPS.findIndex((s) => s.key === status);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const isLast = i === STEPS.length - 1;
        return (
          <View key={step.key} style={{ flex: isLast ? 0 : 1, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <View style={{
                width: 36, height: 36, borderRadius: 18,
                backgroundColor: done ? (active ? '#c8f047' : '#1a4a2e') : '#1a2e22',
                alignItems: 'center', justifyContent: 'center',
                borderWidth: active ? 2 : 0, borderColor: '#c8f047',
              }}>
                <Text style={{ fontSize: 16 }}>{done ? step.emoji : '○'}</Text>
              </View>
              <Text style={{ color: done ? (active ? '#c8f047' : '#e8f5e9') : '#5a7a65', fontSize: 10, fontWeight: done ? '600' : '400' }}>
                {step.label}
              </Text>
            </View>
            {!isLast && (
              <View style={{ flex: 1, height: 2, backgroundColor: i < currentIdx ? '#1db954' : '#1a2e22', marginBottom: 18, marginHorizontal: 4 }} />
            )}
          </View>
        );
      })}
    </View>
  );
}
