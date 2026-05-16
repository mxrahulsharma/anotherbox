import { View, Text, FlatList, TouchableOpacity, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '@/stores/cartStore';
import { QuantityControl } from '@/components/ui/QuantityControl';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { formatRupees } from '@/lib/utils';

const DELIVERY_FEE = 0; // free
const MIN_FREE_DELIVERY = 0;

export default function CartScreen() {
  const router = useRouter();
  const { items, updateQty, removeItem, clear, total, count } = useCartStore();
  const subtotal = total();
  const deliveryFee = subtotal > 0 && subtotal < MIN_FREE_DELIVERY ? 1500 : 0;
  const grandTotal = subtotal + deliveryFee;

  function confirmClear() {
    Alert.alert('Clear cart?', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clear() },
    ]);
  }

  if (items.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#07090a', paddingTop: Platform.OS === 'ios' ? 60 : 40 }}>
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800' }}>Your cart</Text>
        </View>
        <EmptyState
          emoji="🛒"
          title="Your cart is empty"
          description="Add some fresh produce and we'll deliver in 10 minutes."
          actionLabel="Browse products"
          onAction={() => router.push('/(tabs)')}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <View>
          <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800' }}>Your cart</Text>
          <Text style={{ color: '#6b7868', fontSize: 13 }}>{count()} items</Text>
        </View>
        <TouchableOpacity onPress={confirmClear}>
          <Text style={{ color: '#f04747', fontSize: 13 }}>Clear all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 200 }}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: '#0d1210', borderRadius: 14,
            borderWidth: 1, borderColor: '#1c2620',
            padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center',
          }}>
            {/* Emoji placeholder */}
            <View style={{ width: 56, height: 56, borderRadius: 10, backgroundColor: '#111a15', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 28 }}>🥬</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '600' }} numberOfLines={1}>
                {item.product.name}
              </Text>
              <Text style={{ color: '#6b7868', fontSize: 11, marginTop: 2 }}>
                {item.product.weightGrams >= 1000 ? `${item.product.weightGrams / 1000}kg` : `${item.product.weightGrams}g`}
              </Text>
              <Text style={{ color: '#c8f047', fontSize: 14, fontWeight: '700', marginTop: 4 }}>
                {formatRupees(item.product.pricePaise * item.quantity)}
              </Text>
            </View>

            <QuantityControl
              quantity={item.quantity}
              onIncrease={() => updateQty(item.product.id, item.quantity + 1)}
              onDecrease={() => item.quantity === 1 ? removeItem(item.product.id) : updateQty(item.product.id, item.quantity - 1)}
              size="sm"
            />
          </View>
        )}
        ListFooterComponent={
          <View style={{ marginTop: 8, backgroundColor: '#0d1210', borderRadius: 14, borderWidth: 1, borderColor: '#1c2620', padding: 16, gap: 10 }}>
            <Text style={{ color: '#eae6da', fontSize: 15, fontWeight: '700', marginBottom: 4 }}>Price details</Text>
            <Row label="Subtotal" value={formatRupees(subtotal)} />
            <Row label="Delivery fee" value={deliveryFee === 0 ? 'FREE 🎉' : formatRupees(deliveryFee)} valueColor={deliveryFee === 0 ? '#47f07a' : undefined} />
            <View style={{ height: 1, backgroundColor: '#1c2620', marginVertical: 4 }} />
            <Row label="Total" value={formatRupees(grandTotal)} bold />
          </View>
        }
      />

      {/* Checkout CTA */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#07090a', borderTopWidth: 1, borderTopColor: '#1c2620',
        padding: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 20,
      }}>
        <Button
          onPress={() => router.push('/checkout')}
          size="lg"
          style={{ width: '100%' }}
        >
          {`Proceed to checkout · ${formatRupees(grandTotal)}`}
        </Button>
      </View>
    </View>
  );
}

function Row({ label, value, bold, valueColor }: { label: string; value: string; bold?: boolean; valueColor?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ color: '#6b7868', fontSize: 13, fontWeight: bold ? '600' : '400' }}>{label}</Text>
      <Text style={{ color: valueColor ?? (bold ? '#eae6da' : '#eae6da'), fontSize: 13, fontWeight: bold ? '700' : '500' }}>
        {value}
      </Text>
    </View>
  );
}
