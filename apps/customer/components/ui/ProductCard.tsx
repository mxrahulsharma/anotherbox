import { View, Text, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useCartStore } from '@/stores/cartStore';
import { QuantityControl } from './QuantityControl';
import { formatRupees } from '@/lib/utils';
import type { Product } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  storeId: string;
  onPress?: () => void;
}

export function ProductCard({ product, storeId, onPress }: ProductCardProps) {
  const { items, addItem, updateQty, removeItem } = useCartStore();
  const cartItem = items.find((i) => i.product.id === product.id);
  const qty = cartItem?.quantity ?? 0;
  const discount = product.originalPricePaise
    ? Math.round(((product.originalPricePaise - product.pricePaise) / product.originalPricePaise) * 100)
    : 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: '#0d1210',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: qty > 0 ? 'rgba(200,240,71,0.3)' : '#1c2620',
        padding: 10,
        flex: 1,
      }}
    >
      {/* Image */}
      <View style={{ position: 'relative', marginBottom: 8 }}>
        <View style={{ height: 100, borderRadius: 8, backgroundColor: '#111a15', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {product.imageUrl ? (
            <Image
              source={product.imageUrl}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={200}
              placeholder={{ thumbhash: '' }}
            />
          ) : (
            <Text style={{ fontSize: 36 }}>🥬</Text>
          )}
        </View>
        {discount > 0 && (
          <View style={{ position: 'absolute', top: 6, left: 6, backgroundColor: '#c8f047', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 }}>
            <Text style={{ color: '#07090a', fontSize: 10, fontWeight: '700' }}>{discount}% OFF</Text>
          </View>
        )}
        {!product.inStock && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(7,9,10,0.7)', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#6b7868', fontSize: 11, fontWeight: '600' }}>Out of stock</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <Text style={{ color: '#eae6da', fontSize: 13, fontWeight: '500', marginBottom: 2 }} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={{ color: '#6b7868', fontSize: 11, marginBottom: 8 }}>
        {product.unit}
      </Text>

      {/* Price + Add */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '700' }}>{formatRupees(product.pricePaise)}</Text>
          {product.originalPricePaise && (
            <Text style={{ color: '#6b7868', fontSize: 11, textDecorationLine: 'line-through' }}>
              {formatRupees(product.originalPricePaise)}
            </Text>
          )}
        </View>

        {product.inStock && (
          qty === 0 ? (
            <TouchableOpacity
              onPress={() => addItem(product, storeId)}
              activeOpacity={0.8}
              style={{ backgroundColor: '#c8f047', borderRadius: 8, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: '#07090a', fontSize: 20, fontWeight: '700', marginTop: -1 }}>+</Text>
            </TouchableOpacity>
          ) : (
            <QuantityControl
              quantity={qty}
              size="sm"
              onIncrease={() => updateQty(product.id, qty + 1)}
              onDecrease={() => qty === 1 ? removeItem(product.id) : updateQty(product.id, qty - 1)}
            />
          )
        )}
      </View>
    </TouchableOpacity>
  );
}
