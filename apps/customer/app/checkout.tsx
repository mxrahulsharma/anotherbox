import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userApi, ordersApi } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { formatRupees } from '@/lib/utils';
import type { Address } from '@/lib/api';

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, total, storeId, clear } = useCartStore();
  const { user } = useAuthStore();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState<{ discount: number; finalAmount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'UPI'>('CASH_ON_DELIVERY');

  const { data: profile } = useQuery({ queryKey: ['me'], queryFn: userApi.me });
  const addresses = profile?.addresses ?? [];
  const activeAddressId = selectedAddressId ?? addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id;

  const subtotal = total();
  const discount = couponResult?.discount ?? 0;
  const grandTotal = couponResult?.finalAmount ?? subtotal;

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await ordersApi.validateCoupon(couponCode.toUpperCase(), subtotal);
      setCouponResult(res);
    } catch (e) {
      setCouponError(e instanceof Error ? e.message : 'Invalid coupon');
      setCouponResult(null);
    } finally {
      setCouponLoading(false);
    }
  }

  const placeMutation = useMutation({
    mutationFn: () =>
      ordersApi.place({
        addressId: activeAddressId!,
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        couponCode: couponResult ? couponCode.toUpperCase() : undefined,
        paymentMethod,
      }),
    onSuccess: (res) => {
      clear();
      router.replace(`/tracking/${res.id}`);
    },
    onError: (e) => Alert.alert('Order failed', e instanceof Error ? e.message : 'Please try again'),
  });

  function handlePlaceOrder() {
    if (!activeAddressId) {
      Alert.alert('Address required', 'Please add a delivery address first.');
      return;
    }
    placeMutation.mutate();
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#6b7868', fontSize: 24 }}>←</Text>
        </TouchableOpacity>
        <Text style={{ color: '#eae6da', fontSize: 20, fontWeight: '800' }}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 160 }}>

        {/* Delivery address */}
        <Section title="Delivery address">
          {addresses.length === 0 ? (
            <TouchableOpacity onPress={() => router.push('/address/add')} style={{ backgroundColor: '#111a15', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', borderStyle: 'dashed', padding: 16, alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 24 }}>📍</Text>
              <Text style={{ color: '#c8f047', fontSize: 14, fontWeight: '600' }}>Add delivery address</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ gap: 8 }}>
              {addresses.map((addr) => (
                <TouchableOpacity
                  key={addr.id}
                  onPress={() => setSelectedAddressId(addr.id)}
                  style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1.5, borderColor: activeAddressId === addr.id ? 'rgba(200,240,71,0.5)' : '#1c2620', padding: 14, flexDirection: 'row', gap: 10 }}
                >
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: activeAddressId === addr.id ? '#c8f047' : '#1c2620', backgroundColor: activeAddressId === addr.id ? '#c8f047' : 'transparent', marginTop: 1 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '600' }}>{addr.label}</Text>
                    <Text style={{ color: '#6b7868', fontSize: 13, marginTop: 2, lineHeight: 18 }}>
                      {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity onPress={() => router.push('/address/add')} style={{ borderRadius: 10, borderWidth: 1, borderColor: '#1c2620', borderStyle: 'dashed', padding: 12, alignItems: 'center' }}>
                <Text style={{ color: '#6b7868', fontSize: 13 }}>+ Add another address</Text>
              </TouchableOpacity>
            </View>
          )}
        </Section>

        {/* Order summary */}
        <Section title="Order summary">
          {items.map((item) => (
            <View key={item.product.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
              <Text style={{ color: '#eae6da', fontSize: 14, flex: 1 }} numberOfLines={1}>
                {item.product.name} <Text style={{ color: '#6b7868' }}>×{item.quantity}</Text>
              </Text>
              <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '600' }}>
                {formatRupees(item.product.pricePaise * item.quantity)}
              </Text>
            </View>
          ))}
        </Section>

        {/* Coupon */}
        <Section title="Coupon code">
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={couponCode}
              onChangeText={(t) => { setCouponCode(t.toUpperCase()); setCouponResult(null); setCouponError(''); }}
              placeholder="HAAZIR20, FRESH50…"
              placeholderTextColor="#6b7868"
              autoCapitalize="characters"
              style={{ flex: 1, backgroundColor: '#111a15', borderRadius: 10, borderWidth: 1, borderColor: couponResult ? 'rgba(71,240,122,0.4)' : couponError ? 'rgba(240,71,71,0.4)' : '#1c2620', paddingHorizontal: 12, paddingVertical: 10, color: '#eae6da', fontSize: 15 }}
            />
            <TouchableOpacity
              onPress={applyCoupon}
              disabled={couponLoading || !couponCode}
              style={{ backgroundColor: '#1c2620', borderRadius: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' }}
            >
              {couponLoading ? <ActivityIndicator size="small" color="#c8f047" /> : (
                <Text style={{ color: '#c8f047', fontSize: 14, fontWeight: '600' }}>Apply</Text>
              )}
            </TouchableOpacity>
          </View>
          {couponResult && (
            <Text style={{ color: '#47f07a', fontSize: 13, marginTop: 6 }}>
              ✓ {formatRupees(couponResult.discount)} saved!
            </Text>
          )}
          {couponError && (
            <Text style={{ color: '#f04747', fontSize: 13, marginTop: 6 }}>{couponError}</Text>
          )}
        </Section>

        {/* Payment method */}
        <Section title="Payment method">
          {(['CASH_ON_DELIVERY', 'UPI'] as const).map((method) => (
            <TouchableOpacity
              key={method}
              onPress={() => setPaymentMethod(method)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: method === 'CASH_ON_DELIVERY' ? 1 : 0, borderBottomColor: '#1c2620' }}
            >
              <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: paymentMethod === method ? '#c8f047' : '#1c2620', backgroundColor: paymentMethod === method ? '#c8f047' : 'transparent' }} />
              <View>
                <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '600' }}>
                  {method === 'CASH_ON_DELIVERY' ? '💵 Cash on delivery' : '📱 Pay online (UPI)'}
                </Text>
                <Text style={{ color: '#6b7868', fontSize: 12 }}>
                  {method === 'CASH_ON_DELIVERY' ? 'Pay when your order arrives' : 'UPI, cards, net banking'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </Section>

        {/* Price breakdown */}
        <Section title="Price breakdown">
          <PriceRow label="Subtotal" value={formatRupees(subtotal)} />
          {discount > 0 && <PriceRow label="Coupon discount" value={`-${formatRupees(discount)}`} color="#47f07a" />}
          <PriceRow label="Delivery fee" value="FREE 🎉" color="#47f07a" />
          <View style={{ height: 1, backgroundColor: '#1c2620', marginVertical: 8 }} />
          <PriceRow label="Total to pay" value={formatRupees(grandTotal)} bold />
        </Section>
      </ScrollView>

      {/* Place order */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#07090a', borderTopWidth: 1, borderTopColor: '#1c2620', padding: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 20 }}>
        <Button
          onPress={handlePlaceOrder}
          loading={placeMutation.isPending}
          size="lg"
          style={{ width: '100%' }}
        >
          {`Place order · ${formatRupees(grandTotal)}`}
        </Button>
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: '#0d1210', borderRadius: 16, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 10 }}>
      <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700', marginBottom: 4 }}>{title}</Text>
      {children}
    </View>
  );
}

function PriceRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ color: '#6b7868', fontSize: 13 }}>{label}</Text>
      <Text style={{ color: color ?? '#eae6da', fontSize: 13, fontWeight: bold ? '700' : '500' }}>{value}</Text>
    </View>
  );
}
