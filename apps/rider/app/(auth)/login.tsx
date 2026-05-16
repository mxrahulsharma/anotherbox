import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const canSubmit = phone.replace(/\D/g, '').length === 10 && pin.length === 4;

  async function handleLogin() {
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await authApi.login(`+91${phone.replace(/\D/g, '')}`, pin);
      await setAuth(res.rider, res.token);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Login failed', e instanceof Error ? e.message : 'Check your phone number and PIN');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: '#07090a' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ flex: 1, paddingHorizontal: 28, paddingTop: 80, paddingBottom: 40 }}>

          {/* Logo */}
          <View style={{ alignItems: 'center', marginBottom: 56 }}>
            <View style={{ width: 72, height: 72, borderRadius: 20, backgroundColor: '#c8f047', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Text style={{ fontSize: 36 }}>🛵</Text>
            </View>
            <Text style={{ color: '#e8f5e9', fontSize: 24, fontWeight: '800' }}>AnotherBox</Text>
            <Text style={{ color: '#5a7a65', fontSize: 14, marginTop: 4 }}>Rider Partner App</Text>
          </View>

          <Text style={{ color: '#e8f5e9', fontSize: 26, fontWeight: '800', marginBottom: 6 }}>Welcome back</Text>
          <Text style={{ color: '#5a7a65', fontSize: 14, marginBottom: 36, lineHeight: 20 }}>
            Enter your registered phone number and 4-digit PIN to continue.
          </Text>

          {/* Phone */}
          <Text style={{ color: '#5a7a65', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Mobile number</Text>
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: '#0a1410', borderRadius: 14,
            borderWidth: 1, borderColor: phone.length === 10 ? 'rgba(200,240,71,0.4)' : '#1a2e22',
            marginBottom: 20, overflow: 'hidden',
          }}>
            <View style={{ paddingHorizontal: 16, paddingVertical: 16, borderRightWidth: 1, borderRightColor: '#1a2e22' }}>
              <Text style={{ color: '#e8f5e9', fontSize: 16, fontWeight: '600' }}>+91</Text>
            </View>
            <TextInput
              value={phone} onChangeText={setPhone}
              placeholder="98765 43210" placeholderTextColor="#5a7a65"
              keyboardType="phone-pad" maxLength={10}
              style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 16, color: '#e8f5e9', fontSize: 18, letterSpacing: 1 }}
            />
          </View>

          {/* PIN */}
          <Text style={{ color: '#5a7a65', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>4-digit PIN</Text>
          <View style={{
            backgroundColor: '#0a1410', borderRadius: 14,
            borderWidth: 1, borderColor: pin.length === 4 ? 'rgba(200,240,71,0.4)' : '#1a2e22',
            marginBottom: 32,
          }}>
            <TextInput
              value={pin} onChangeText={(t) => setPin(t.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••" placeholderTextColor="#5a7a65"
              keyboardType="number-pad" maxLength={4} secureTextEntry
              style={{ paddingHorizontal: 20, paddingVertical: 16, color: '#e8f5e9', fontSize: 22, letterSpacing: 6 }}
            />
          </View>

          <TouchableOpacity
            onPress={handleLogin} disabled={!canSubmit || loading} activeOpacity={0.85}
            style={{
              backgroundColor: canSubmit ? '#c8f047' : '#1a2e22',
              borderRadius: 14, paddingVertical: 18, alignItems: 'center',
              opacity: loading ? 0.7 : 1,
            }}
          >
            <Text style={{ color: canSubmit ? '#07090a' : '#5a7a65', fontSize: 17, fontWeight: '800' }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </Text>
          </TouchableOpacity>

          {/* Dev hint */}
          <View style={{ marginTop: 32, padding: 14, backgroundColor: '#0a1410', borderRadius: 12, borderWidth: 1, borderColor: '#1a2e22' }}>
            <Text style={{ color: '#5a7a65', fontSize: 12, textAlign: 'center', lineHeight: 18 }}>
              Dev: +91 9876543210 / +91 9876543211 / +91 9876543212{'\n'}PIN: 1234
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
