import { View, Text, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { useQuery, useMutation } from '@tanstack/react-query';
import { riderApi } from '@/lib/api';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { formatRupees, formatDate } from '@/lib/utils';

const MIN_PAYOUT = 50000; // ₹500 in paise

export default function EarningsScreen() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['earnings'],
    queryFn: riderApi.earnings,
  });

  const payoutMutation = useMutation({
    mutationFn: riderApi.requestPayout,
    onSuccess: () => { Alert.alert('✅ Payout requested', 'Your payout will be processed in 1–2 business days.'); refetch(); },
    onError: (e) => Alert.alert('Error', e instanceof Error ? e.message : 'Could not request payout'),
  });

  function confirmPayout() {
    Alert.alert(
      'Request payout?',
      `${formatRupees(data?.pendingPayoutPaise ?? 0)} will be transferred to your registered bank account.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Request', onPress: () => payoutMutation.mutate() },
      ]
    );
  }

  const canPayout = (data?.pendingPayoutPaise ?? 0) >= MIN_PAYOUT;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#07090a' }} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#1a2e22' }}>
        <Text style={{ color: '#e8f5e9', fontSize: 22, fontWeight: '800' }}>Earnings</Text>
      </View>

      {/* Summary cards */}
      <View style={{ padding: 20, gap: 12 }}>
        {isLoading ? (
          <View style={{ gap: 10 }}>
            <Skeleton height={80} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Skeleton height={70} style={{ flex: 1 }} />
              <Skeleton height={70} style={{ flex: 1 }} />
              <Skeleton height={70} style={{ flex: 1 }} />
            </View>
          </View>
        ) : data && (
          <>
            {/* Pending payout hero */}
            <View style={{ backgroundColor: 'rgba(200,240,71,0.07)', borderRadius: 18, borderWidth: 1, borderColor: 'rgba(200,240,71,0.2)', padding: 20, gap: 8 }}>
              <Text style={{ color: '#5a7a65', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Available for payout</Text>
              <Text style={{ color: '#c8f047', fontSize: 36, fontWeight: '800' }}>{formatRupees(data.pendingPayoutPaise)}</Text>
              <Button
                onPress={confirmPayout}
                loading={payoutMutation.isPending}
                disabled={!canPayout}
                style={{ marginTop: 6 }}
              >
                {canPayout ? 'Request payout' : `Min ₹500 required`}
              </Button>
              {!canPayout && (
                <Text style={{ color: '#5a7a65', fontSize: 12, textAlign: 'center' }}>
                  {formatRupees(MIN_PAYOUT - data.pendingPayoutPaise)} more to reach minimum
                </Text>
              )}
            </View>

            {/* Period stats */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PeriodCard label="Today" value={formatRupees(data.todayPaise)} />
              <PeriodCard label="This week" value={formatRupees(data.weekPaise)} />
              <PeriodCard label="This month" value={formatRupees(data.monthPaise)} />
            </View>

            {/* Orders + avg */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PeriodCard label="Total orders" value={String(data.totalOrders)} />
              <PeriodCard label="Avg per order" value={formatRupees(data.avgPerOrderPaise)} accent />
            </View>
          </>
        )}

        {/* Daily breakdown */}
        {data?.dailyBreakdown && data.dailyBreakdown.length > 0 && (
          <View style={{ backgroundColor: '#0a1410', borderRadius: 16, borderWidth: 1, borderColor: '#1a2e22', padding: 16, gap: 12 }}>
            <Text style={{ color: '#e8f5e9', fontSize: 15, fontWeight: '700' }}>Daily breakdown</Text>

            {/* Mini bar chart */}
            <BarChart data={data.dailyBreakdown} />

            {/* Table */}
            <View style={{ gap: 0 }}>
              <View style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1a2e22' }}>
                <Text style={{ color: '#5a7a65', fontSize: 11, flex: 1, textTransform: 'uppercase' }}>Date</Text>
                <Text style={{ color: '#5a7a65', fontSize: 11, width: 60, textAlign: 'center', textTransform: 'uppercase' }}>Orders</Text>
                <Text style={{ color: '#5a7a65', fontSize: 11, width: 80, textAlign: 'right', textTransform: 'uppercase' }}>Earned</Text>
              </View>
              {data.dailyBreakdown.map((day) => (
                <View key={day.date} style={{ flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#0f1f18' }}>
                  <Text style={{ color: '#e8f5e9', fontSize: 13, flex: 1 }}>{formatDate(day.date)}</Text>
                  <Text style={{ color: '#5a7a65', fontSize: 13, width: 60, textAlign: 'center' }}>{day.orders}</Text>
                  <Text style={{ color: day.earningPaise > 0 ? '#c8f047' : '#5a7a65', fontSize: 13, fontWeight: '600', width: 80, textAlign: 'right' }}>
                    {formatRupees(day.earningPaise)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function PeriodCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0a1410', borderRadius: 12, borderWidth: 1, borderColor: '#1a2e22', padding: 12, gap: 4 }}>
      <Text style={{ color: accent ? '#c8f047' : '#e8f5e9', fontSize: 16, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: '#5a7a65', fontSize: 11 }}>{label}</Text>
    </View>
  );
}

function BarChart({ data }: { data: { date: string; earningPaise: number }[] }) {
  const max = Math.max(...data.map((d) => d.earningPaise), 1);
  const slice = data.slice(-7); // last 7 days

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 72 }}>
      {slice.map((day) => {
        const pct = day.earningPaise / max;
        const barH = Math.max(4, Math.round(pct * 64));
        return (
          <View key={day.date} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View style={{ width: '100%', height: barH, backgroundColor: day.earningPaise > 0 ? '#c8f047' : '#1a2e22', borderRadius: 4, opacity: day.earningPaise > 0 ? 0.85 : 1 }} />
            <Text style={{ color: '#5a7a65', fontSize: 9 }}>
              {new Date(day.date).toLocaleDateString('en-IN', { weekday: 'narrow' })}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
