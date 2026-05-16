import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { authApi } from '@/lib/api';

export default function PhoneScreen() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const formatted = phone.replace(/\D/g, '');
  const valid = formatted.length === 10;

  async function handleSend() {
    if (!valid) return;
    setLoading(true);
    try {
      await authApi.sendOtp(`+91${formatted}`);
      router.push({ pathname: '/(auth)/otp', params: { phone: `+91${formatted}` } });
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: '#07090a' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 80, paddingBottom: 40 }}>

          {/* Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 56 }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#c8f047', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: '#07090a' }}>A</Text>
            </View>
            <View>
              <Text style={{ color: '#eae6da', fontSize: 20, fontWeight: '700' }}>AnotherBox</Text>
              <Text style={{ color: '#6b7868', fontSize: 12 }}>Fresh groceries in 10 minutes.</Text>
            </View>
          </View>

          {/* Heading */}
          <Text style={{ color: '#eae6da', fontSize: 28, fontWeight: '800', marginBottom: 8 }}>
            Enter your{'\n'}mobile number
          </Text>
          <Text style={{ color: '#6b7868', fontSize: 14, marginBottom: 40, lineHeight: 20 }}>
            We'll send you a 6-digit OTP to verify your number.
          </Text>

          {/* Phone input */}
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            backgroundColor: '#0d1210', borderRadius: 14,
            borderWidth: 1, borderColor: valid ? 'rgba(200,240,71,0.4)' : '#1c2620',
            marginBottom: 24, overflow: 'hidden',
          }}>
            <View style={{ paddingHorizontal: 16, paddingVertical: 16, borderRightWidth: 1, borderRightColor: '#1c2620' }}>
              <Text style={{ color: '#eae6da', fontSize: 16, fontWeight: '600' }}>+91</Text>
            </View>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="98765 43210"
              placeholderTextColor="#6b7868"
              keyboardType="phone-pad"
              maxLength={10}
              style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 16, color: '#eae6da', fontSize: 18, letterSpacing: 1 }}
            />
          </View>

          {/* CTA */}
          <TouchableOpacity
            onPress={handleSend}
            disabled={!valid || loading}
            activeOpacity={0.85}
            style={{
              backgroundColor: valid ? '#c8f047' : '#1c2620',
              borderRadius: 14, padding: 18,
              alignItems: 'center',
              opacity: loading ? 0.7 : 1,
            }}
          >
            <Text style={{ color: valid ? '#07090a' : '#6b7868', fontSize: 16, fontWeight: '700' }}>
              {loading ? 'Sending OTP…' : 'Get OTP'}
            </Text>
          </TouchableOpacity>

          <Text style={{ color: '#6b7868', fontSize: 12, textAlign: 'center', marginTop: 24, lineHeight: 18 }}>
            By continuing you agree to our Terms of Service and Privacy Policy.
          </Text>

          {/* Dev hint */}
          <View style={{ marginTop: 40, padding: 12, backgroundColor: '#0d1210', borderRadius: 10, borderWidth: 1, borderColor: '#1c2620' }}>
            <Text style={{ color: '#6b7868', fontSize: 11, textAlign: 'center' }}>
              Dev: any 10-digit number → OTP: 123456
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
