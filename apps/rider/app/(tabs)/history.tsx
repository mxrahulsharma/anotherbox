import { View, Text, FlatList, Platform, TouchableOpacity, RefreshControl } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { riderApi } from '@/lib/api';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees, formatDate, formatTime } from '@/lib/utils';
import type { Order } from '@/lib/api';

const STATUS_COLOR: Record<string, string> = {
  DELIVERED: '#47f07a',
  CANCELLED: '#f04747',
};

export default function HistoryScreen() {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isRefetching } =
    useInfiniteQuery({
      queryKey: ['orderHistory'],
      queryFn: ({ pageParam = 1 }) => riderApi.orderHistory(pageParam as number),
      getNextPageParam: (last, all) => {
        const loaded = all.flatMap((p) => p.orders).length;
        return loaded < last.total ? all.length + 1 : undefined;
      },
      initialPageParam: 1,
    });

  const orders = data?.pages.flatMap((p) => p.orders) ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#1a2e22' }}>
        <Text style={{ color: '#e8f5e9', fontSize: 22, fontWeight: '800' }}>Order history</Text>
        {data && (
          <Text style={{ color: '#5a7a65', fontSize: 13, marginTop: 2 }}>
            {data.pages[0]?.total ?? 0} deliveries total
          </Text>
        )}
      </View>

      {isLoading ? (
        <View style={{ padding: 20, gap: 10 }}>
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} height={80} />)}
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#c8f047" />}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <View style={{ padding: 40, alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 40 }}>📭</Text>
              <Text style={{ color: '#e8f5e9', fontSize: 16, fontWeight: '700' }}>No deliveries yet</Text>
              <Text style={{ color: '#5a7a65', fontSize: 13, textAlign: 'center' }}>
                Your completed and cancelled orders will appear here.
              </Text>
            </View>
          }
          ListFooterComponent={
            isFetchingNextPage ? <Skeleton height={60} style={{ marginTop: 10 }} /> : null
          }
          renderItem={({ item }) => <HistoryRow order={item} />}
        />
      )}
    </View>
  );
}

function HistoryRow({ order }: { order: Order }) {
  const earning = order.earningPaise;
  const statusColor = STATUS_COLOR[order.status] ?? '#5a7a65';

  return (
    <View style={{ backgroundColor: '#0a1410', borderRadius: 14, borderWidth: 1, borderColor: '#1a2e22', padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Text style={{ color: '#5a7a65', fontSize: 11, fontFamily: 'monospace' }}>#{order.id.slice(-8).toUpperCase()}</Text>
          <Text style={{ color: '#e8f5e9', fontSize: 14, fontWeight: '600', marginTop: 3 }}>
            {order.user.name}
          </Text>
          <Text style={{ color: '#5a7a65', fontSize: 12, marginTop: 2 }}>
            {order.address.line1}, {order.address.city}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={{ color: statusColor, fontSize: 11, fontWeight: '700' }}>
            {order.status.replace('_', ' ')}
          </Text>
          <Text style={{ color: earning > 0 ? '#c8f047' : '#5a7a65', fontSize: 16, fontWeight: '800' }}>
            {earning > 0 ? formatRupees(earning) : '—'}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: '#1a2e22' }}>
        <Text style={{ color: '#5a7a65', fontSize: 12 }}>{formatDate(order.createdAt)} · {formatTime(order.createdAt)}</Text>
        <Text style={{ color: '#5a7a65', fontSize: 12 }}>
          {order.distanceKm?.toFixed(1)} km · {order.items.length} items
        </Text>
      </View>
    </View>
  );
}
