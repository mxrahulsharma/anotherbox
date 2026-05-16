import { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const inputs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();
  const { setAuth } = useAuthStore();

  useEffect(() => {
    if (resendTimer > 0) {
      const id = setTimeout(() => setResendTimer((t) => t - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [resendTimer]);

  function handleChange(val: string, idx: number) {
    const digits = val.replace(/\D/g, '');
    if (!digits) {
      const next = [...otp];
      next[idx] = '';
      setOtp(next);
      return;
    }
    // Handle paste
    if (digits.length > 1) {
      const arr = digits.slice(0, 6).split('');
      const next = [...otp];
      arr.forEach((d, i) => { if (i < 6) next[i] = d; });
      setOtp(next);
      inputs.current[Math.min(5, arr.length - 1)]?.focus();
      return;
    }
    const next = [...otp];
    next[idx] = digits;
    setOtp(next);
    if (idx < 5) inputs.current[idx + 1]?.focus();
  }

  function handleBackspace(idx: number) {
    if (otp[idx]) {
      const next = [...otp];
      next[idx] = '';
      setOtp(next);
    } else if (idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  }

  const code = otp.join('');
  const valid = code.length === 6;

  async function handleVerify() {
    if (!valid || !phone) return;
    setLoading(true);
    try {
      const res = await authApi.verifyOtp(phone, code);
      await setAuth(res.user, res.token);
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Invalid OTP', e instanceof Error ? e.message : 'Please try again');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendTimer > 0 || !phone) return;
    try {
      await authApi.sendOtp(phone);
      setResendTimer(30);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch (e) {
      Alert.alert('Error', 'Could not resend OTP');
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: '#07090a' }}>
      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 80 }}>

        {/* Back */}
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 40 }}>
          <Text style={{ color: '#6b7868', fontSize: 24 }}>←</Text>
        </TouchableOpacity>

        <Text style={{ color: '#eae6da', fontSize: 28, fontWeight: '800', marginBottom: 8 }}>Enter OTP</Text>
        <Text style={{ color: '#6b7868', fontSize: 14, marginBottom: 40, lineHeight: 20 }}>
          Sent to {phone}
        </Text>

        {/* OTP boxes */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 32 }}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={(r) => { inputs.current[i] = r; }}
              value={digit}
              onChangeText={(v) => handleChange(v, i)}
              onKeyPress={({ nativeEvent }) => nativeEvent.key === 'Backspace' && handleBackspace(i)}
              keyboardType="number-pad"
              maxLength={6}
              selectTextOnFocus
              style={{
                flex: 1, aspectRatio: 1, borderRadius: 12,
                backgroundColor: '#0d1210',
                borderWidth: 1.5,
                borderColor: digit ? '#c8f047' : '#1c2620',
                color: '#eae6da', fontSize: 22, fontWeight: '700',
                textAlign: 'center',
              }}
            />
          ))}
        </View>

        {/* Verify */}
        <TouchableOpacity
          onPress={handleVerify}
          disabled={!valid || loading}
          activeOpacity={0.85}
          style={{
            backgroundColor: valid ? '#c8f047' : '#1c2620',
            borderRadius: 14, padding: 18,
            alignItems: 'center',
            opacity: loading ? 0.7 : 1,
            marginBottom: 20,
          }}
        >
          <Text style={{ color: valid ? '#07090a' : '#6b7868', fontSize: 16, fontWeight: '700' }}>
            {loading ? 'Verifying…' : 'Verify OTP'}
          </Text>
        </TouchableOpacity>

        {/* Resend */}
        <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
          <Text style={{ color: resendTimer > 0 ? '#6b7868' : '#c8f047', fontSize: 14, textAlign: 'center' }}>
            {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
