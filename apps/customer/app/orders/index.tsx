import { View, Text, FlatList, TouchableOpacity, Platform, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatRupees, formatDate } from '@/lib/utils';
import type { Order } from '@/lib/api';

export default function OrdersScreen() {
  const router = useRouter();
  const { data: orders, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['orders'],
    queryFn: ordersApi.list,
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#6b7868', fontSize: 24 }}>←</Text>
        </TouchableOpacity>
        <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800' }}>My orders</Text>
      </View>

      {isLoading ? (
        <View style={{ padding: 20, gap: 12 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={{ backgroundColor: '#0d1210', borderRadius: 14, borderWidth: 1, borderColor: '#1c2620', padding: 14, gap: 10 }}>
              <Skeleton height={16} width="60%" />
              <Skeleton height={12} width="40%" />
              <Skeleton height={12} width="80%" />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={orders ?? []}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#c8f047" />}
          ListEmptyComponent={
            <EmptyState
              emoji="📦"
              title="No orders yet"
              description="Your past and active orders will appear here."
              actionLabel="Start shopping"
              onAction={() => router.replace('/(tabs)')}
            />
          }
          renderItem={({ item }) => <OrderCard order={item} onPress={() => router.push(`/orders/${item.id}`)} />}
        />
      )}
    </View>
  );
}

function OrderCard({ order, onPress }: { order: Order; onPress: () => void }) {
  const active = !['DELIVERED', 'CANCELLED'].includes(order.status);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        backgroundColor: '#0d1210', borderRadius: 14,
        borderWidth: 1,
        borderColor: active ? 'rgba(200,240,71,0.2)' : '#1c2620',
        padding: 14,
      }}
    >
      {/* Top row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <View>
          <Text style={{ color: '#6b7868', fontSize: 11, fontFamily: 'monospace' }}>
            #{order.id.slice(-8).toUpperCase()}
          </Text>
          <Text style={{ color: '#6b7868', fontSize: 12, marginTop: 2 }}>{formatDate(order.createdAt)}</Text>
        </View>
        <StatusBadge status={order.status} size="sm" />
      </View>

      {/* Items summary */}
      <Text style={{ color: '#eae6da', fontSize: 14, marginBottom: 4 }} numberOfLines={1}>
        {order.items.map((i) => `${i.product.name} ×${i.quantity}`).join(', ')}
      </Text>

      {/* Store + total */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1c2620' }}>
        <Text style={{ color: '#6b7868', fontSize: 12 }}>{order.store?.name}</Text>
        <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '700' }}>{formatRupees(order.totalPaise)}</Text>
      </View>

      {/* Active order CTA */}
      {active && (
        <View style={{ marginTop: 10, backgroundColor: 'rgba(200,240,71,0.08)', borderRadius: 8, padding: 8, alignItems: 'center' }}>
          <Text style={{ color: '#c8f047', fontSize: 13, fontWeight: '600' }}>⚡ Track live →</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
