import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '@/stores/cartStore';
import { formatRupees, pluralize } from '@/lib/utils';

export function CartBar() {
  const router = useRouter();
  const { items, count, total } = useCartStore();
  const itemCount = count();

  if (itemCount === 0) return null;

  return (
    <View style={{
      position: 'absolute', bottom: 90, left: 16, right: 16,
      backgroundColor: '#c8f047', borderRadius: 16, padding: 16,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      shadowColor: '#c8f047', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12,
      elevation: 8,
    }}>
      <View>
        <Text style={{ color: '#07090a', fontSize: 13, fontWeight: '600' }}>
          {pluralize(itemCount, 'item')} · {formatRupees(total())}
        </Text>
        <Text style={{ color: 'rgba(7,9,10,0.6)', fontSize: 11 }}>View cart</Text>
      </View>
      <TouchableOpacity onPress={() => router.push('/(tabs)/cart')} activeOpacity={0.8}>
        <Text style={{ color: '#07090a', fontSize: 14, fontWeight: '700' }}>Cart →</Text>
      </TouchableOpacity>
    </View>
  );
}
