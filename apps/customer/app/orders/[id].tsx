import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees, formatDate, formatTime } from '@/lib/utils';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.detail(id!),
    enabled: !!id,
  });

  const active = order && !['DELIVERED', 'CANCELLED'].includes(order.status);

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 56 : 36, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#6b7868', fontSize: 24 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#eae6da', fontSize: 18, fontWeight: '800' }}>Order details</Text>
          {id && <Text style={{ color: '#6b7868', fontSize: 12 }}>#{id.slice(-8).toUpperCase()}</Text>}
        </View>
        {active && (
          <TouchableOpacity
            onPress={() => router.push(`/tracking/${id}`)}
            style={{ backgroundColor: 'rgba(200,240,71,0.1)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(200,240,71,0.3)', paddingHorizontal: 12, paddingVertical: 6 }}
          >
            <Text style={{ color: '#c8f047', fontSize: 12, fontWeight: '600' }}>Track →</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        {isLoading ? (
          <>
            <Skeleton height={60} />
            <Skeleton height={120} />
            <Skeleton height={100} />
          </>
        ) : order && (
          <>
            {/* Status + time */}
            <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <StatusBadge status={order.status} />
                <Text style={{ color: '#6b7868', fontSize: 12 }}>{formatDate(order.createdAt)} · {formatTime(order.createdAt)}</Text>
              </View>
              {order.store && (
                <Text style={{ color: '#6b7868', fontSize: 13 }}>Dispatched from {order.store.name}</Text>
              )}
            </View>

            {/* Items */}
            <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 10 }}>
              <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Items ordered</Text>
              {order.items.map((item) => (
                <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#eae6da', fontSize: 13 }} numberOfLines={1}>{item.product.name}</Text>
                    <Text style={{ color: '#6b7868', fontSize: 11 }}>{formatRupees(item.pricePaise)} × {item.quantity}</Text>
                  </View>
                  <Text style={{ color: '#eae6da', fontSize: 13, fontWeight: '600' }}>
                    {formatRupees(item.pricePaise * item.quantity)}
                  </Text>
                </View>
              ))}
              {order.discountPaise > 0 && (
                <Row label="Discount" value={`-${formatRupees(order.discountPaise)}`} color="#47f07a" />
              )}
              <Row label="Delivery" value="FREE" color="#47f07a" />
              <View style={{ height: 1, backgroundColor: '#1c2620' }} />
              <Row label="Total paid" value={formatRupees(order.totalPaise)} bold />
            </View>

            {/* Delivery address */}
            {order.address && (
              <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 8 }}>
                <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Delivered to</Text>
                <Text style={{ color: '#6b7868', fontSize: 13 }}>{order.address.label}</Text>
                <Text style={{ color: '#eae6da', fontSize: 14 }}>
                  {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}, {order.address.city}
                </Text>
              </View>
            )}

            {/* Rider */}
            {order.rider && (
              <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 8 }}>
                <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Delivered by</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ fontSize: 24 }}>🛵</Text>
                  <View>
                    <Text style={{ color: '#eae6da', fontSize: 14 }}>{order.rider.name}</Text>
                    <Text style={{ color: '#6b7868', fontSize: 12 }}>{order.rider.phone}</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Rating */}
            {order.rating && (
              <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 6 }}>
                <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Your rating</Text>
                <Text style={{ fontSize: 24 }}>{'⭐'.repeat(order.rating)}</Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Row({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ color: '#6b7868', fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color ?? '#eae6da', fontSize: 13, fontWeight: bold ? '700' : '500' }}>{value}</Text>
    </View>
  );
}
