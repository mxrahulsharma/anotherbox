import { View, Text, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { riderApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { formatRupees } from '@/lib/utils';

export default function ProfileScreen() {
  const router = useRouter();
  const { rider, logout } = useAuthStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['riderProfile'],
    queryFn: riderApi.profile,
  });

  const display = profile ?? rider;

  function confirmLogout() {
    Alert.alert('Log out?', 'You will need to sign in again to receive deliveries.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/login'); } },
    ]);
  }

  const statusColor = display?.status === 'ONLINE' ? '#1db954' : display?.status === 'ON_DELIVERY' ? '#c8f047' : '#5a7a65';
  const statusLabel = display?.status === 'ON_DELIVERY' ? 'On delivery' : display?.status === 'ONLINE' ? 'Online' : 'Offline';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#07090a' }} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#1a2e22' }}>
        <Text style={{ color: '#e8f5e9', fontSize: 22, fontWeight: '800' }}>Profile</Text>
      </View>

      {/* Avatar section */}
      <View style={{ alignItems: 'center', padding: 28, gap: 10, backgroundColor: '#0a1410', borderBottomWidth: 1, borderBottomColor: '#1a2e22' }}>
        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(200,240,71,0.12)', borderWidth: 2, borderColor: 'rgba(200,240,71,0.3)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 36 }}>🛵</Text>
        </View>

        {isLoading ? (
          <>
            <Skeleton width={130} height={20} />
            <Skeleton width={100} height={14} />
          </>
        ) : (
          <>
            <Text style={{ color: '#e8f5e9', fontSize: 20, fontWeight: '800' }}>{display?.name}</Text>
            <Text style={{ color: '#5a7a65', fontSize: 14 }}>{display?.phone}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: statusColor }} />
              <Text style={{ color: statusColor, fontSize: 13, fontWeight: '700' }}>{statusLabel}</Text>
            </View>
          </>
        )}
      </View>

      {/* Stats */}
      <View style={{ padding: 20, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatTile label="Orders done" value={isLoading ? '—' : String(display?.ordersCompleted ?? 0)} />
          <StatTile label="Rating" value={isLoading ? '—' : (display?.rating?.toFixed(1) ?? '—')} emoji="⭐" />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatTile label="Total earned" value={isLoading ? '—' : formatRupees(display?.totalEarningsPaise ?? 0)} accent />
          <StatTile label="Vehicle" value={display?.vehicleType ?? '—'} emoji="🏍️" />
        </View>
      </View>

      {/* Store */}
      {display?.store && (
        <View style={{ marginHorizontal: 20, backgroundColor: '#0a1410', borderRadius: 14, borderWidth: 1, borderColor: '#1a2e22', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Text style={{ fontSize: 24 }}>🏪</Text>
          <View>
            <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Assigned store</Text>
            <Text style={{ color: '#e8f5e9', fontSize: 14, fontWeight: '600', marginTop: 2 }}>{display.store.name}</Text>
          </View>
        </View>
      )}

      {/* Links */}
      <View style={{ paddingHorizontal: 20, gap: 8, marginBottom: 20 }}>
        <MenuRow emoji="📦" label="Order history" onPress={() => router.push('/(tabs)/history')} />
        <MenuRow emoji="💰" label="Earnings"      onPress={() => router.push('/(tabs)/earnings')} />
        <MenuRow emoji="❓" label="Help & support" onPress={() => {}} />
        <MenuRow emoji="📜" label="Terms of service" onPress={() => {}} />
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Button onPress={confirmLogout} variant="danger">Log out</Button>
      </View>

      <Text style={{ color: '#5a7a65', fontSize: 11, textAlign: 'center', marginTop: 24 }}>
        AnotherBox Rider v1.0.0 · Udhampur, J&K
      </Text>
    </ScrollView>
  );
}

function StatTile({ label, value, accent, emoji }: { label: string; value: string; accent?: boolean; emoji?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0a1410', borderRadius: 14, borderWidth: 1, borderColor: '#1a2e22', padding: 16, gap: 4 }}>
      <Text style={{ color: accent ? '#c8f047' : '#e8f5e9', fontSize: 20, fontWeight: '800' }}>
        {emoji ? `${emoji} ` : ''}{value}
      </Text>
      <Text style={{ color: '#5a7a65', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function MenuRow({ emoji, label, onPress }: { emoji: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress} activeOpacity={0.7}
      style={{ backgroundColor: '#0a1410', borderRadius: 12, borderWidth: 1, borderColor: '#1a2e22', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
      <Text style={{ color: '#e8f5e9', fontSize: 14, flex: 1 }}>{label}</Text>
      <Text style={{ color: '#5a7a65', fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}
