import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, Platform, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuthStore();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: userApi.me,
  });

  const updateMutation = useMutation({
    mutationFn: () => userApi.update({ name, email }),
    onSuccess: (updated) => {
      updateUser(updated);
      qc.invalidateQueries({ queryKey: ['me'] });
      setEditing(false);
    },
    onError: (e) => Alert.alert('Error', e instanceof Error ? e.message : 'Update failed'),
  });

  function confirmLogout() {
    Alert.alert('Log out?', 'You\'ll need to enter your phone number again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/phone'); } },
    ]);
  }

  function rateApp() {
    const url = Platform.OS === 'android'
      ? 'market://details?id=in.anotherbox.customer'
      : 'itms-apps://apps.apple.com/app/id0000000000';
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Linking.openURL('https://play.google.com/store/apps/details?id=in.anotherbox.customer');
      }
    });
  }

  function openSupport() {
    Alert.alert('Help & Support', 'How would you like to reach us?', [
      {
        text: 'WhatsApp',
        onPress: () => Linking.openURL('https://wa.me/919419200000?text=Hi%2C%20I%20need%20help%20with%20AnotherBox'),
      },
      {
        text: 'Email',
        onPress: () => Linking.openURL('mailto:support@anotherbox.in?subject=Help%20with%20AnotherBox'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function openPrivacyPolicy() {
    Linking.openURL('https://anotherbox.in/privacy');
  }

  function openCoupons() {
    Alert.alert('My Coupons', 'You have no active coupons right now.\n\nCoupons will appear here when you receive them.', [
      { text: 'OK' },
    ]);
  }

  const displayUser = profile ?? user;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#07090a' }} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800' }}>Profile</Text>
      </View>

      {/* Avatar + Info */}
      <View style={{ alignItems: 'center', padding: 28, gap: 12 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(200,240,71,0.15)', borderWidth: 2, borderColor: 'rgba(200,240,71,0.3)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#c8f047', fontSize: 28, fontWeight: '800' }}>
            {displayUser?.name?.charAt(0) ?? '?'}
          </Text>
        </View>
        {isLoading ? (
          <>
            <Skeleton width={120} height={18} />
            <Skeleton width={90} height={14} />
          </>
        ) : (
          <>
            <Text style={{ color: '#eae6da', fontSize: 18, fontWeight: '700' }}>{displayUser?.name}</Text>
            <Text style={{ color: '#6b7868', fontSize: 14 }}>{displayUser?.phone}</Text>
            {displayUser?.loyaltyPoints !== undefined && displayUser.loyaltyPoints > 0 && (
              <View style={{ backgroundColor: 'rgba(200,240,71,0.1)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(200,240,71,0.25)', paddingHorizontal: 14, paddingVertical: 6 }}>
                <Text style={{ color: '#c8f047', fontSize: 13, fontWeight: '600' }}>⭐ {displayUser.loyaltyPoints} loyalty points</Text>
              </View>
            )}
          </>
        )}
      </View>

      {/* Edit form */}
      <View style={{ paddingHorizontal: 20, gap: 8, marginBottom: 24 }}>
        <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 14 }}>
          <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700' }}>Personal info</Text>

          <View>
            <Text style={{ color: '#6b7868', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Full name</Text>
            {editing ? (
              <TextInput
                value={name}
                onChangeText={setName}
                style={{ color: '#eae6da', fontSize: 15, backgroundColor: '#111a15', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,240,71,0.4)', paddingHorizontal: 12, paddingVertical: 10 }}
              />
            ) : (
              <Text style={{ color: '#eae6da', fontSize: 15 }}>{displayUser?.name ?? '—'}</Text>
            )}
          </View>

          <View>
            <Text style={{ color: '#6b7868', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Email (optional)</Text>
            {editing ? (
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={{ color: '#eae6da', fontSize: 15, backgroundColor: '#111a15', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,240,71,0.4)', paddingHorizontal: 12, paddingVertical: 10 }}
              />
            ) : (
              <Text style={{ color: displayUser?.email ? '#eae6da' : '#6b7868', fontSize: 15 }}>
                {displayUser?.email ?? 'Not set'}
              </Text>
            )}
          </View>

          <View>
            <Text style={{ color: '#6b7868', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Phone</Text>
            <Text style={{ color: '#eae6da', fontSize: 15 }}>{displayUser?.phone}</Text>
          </View>

          {editing ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button onPress={() => updateMutation.mutate()} loading={updateMutation.isPending} style={{ flex: 1 }}>
                Save changes
              </Button>
              <Button onPress={() => setEditing(false)} variant="ghost" style={{ flex: 1 }}>
                Cancel
              </Button>
            </View>
          ) : (
            <Button onPress={() => setEditing(true)} variant="outline">
              Edit profile
            </Button>
          )}
        </View>
      </View>

      {/* Quick links */}
      <View style={{ paddingHorizontal: 20, gap: 8 }}>
        <MenuRow emoji="📦" label="My orders" onPress={() => router.push('/orders')} />
        <MenuRow emoji="📍" label="Saved addresses" onPress={() => router.push('/address/add')} />
        <MenuRow emoji="🎟️" label="My coupons" onPress={openCoupons} />
        <MenuRow emoji="⭐" label="Rate the app" onPress={rateApp} />
        <MenuRow emoji="💬" label="Help & support" onPress={openSupport} />
        <MenuRow emoji="📜" label="Privacy policy" onPress={openPrivacyPolicy} />
      </View>

      {/* Logout */}
      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Button onPress={confirmLogout} variant="danger">Log out</Button>
      </View>

      <Text style={{ color: '#6b7868', fontSize: 11, textAlign: 'center', marginTop: 24 }}>
        AnotherBox v1.0.0 · Udhampur, J&K
      </Text>
    </ScrollView>
  );
}

function MenuRow({ emoji, label, onPress }: { emoji: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
      <Text style={{ color: '#eae6da', fontSize: 14, flex: 1 }}>{label}</Text>
      <Text style={{ color: '#6b7868', fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}
