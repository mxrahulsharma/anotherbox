import { View, Text, ScrollView, Image, TouchableOpacity, Platform, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { QuantityControl } from '@/components/ui/QuantityControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatRupees } from '@/lib/utils';

const FALLBACK_STORE_ID = 'store-north';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { items, addItem, updateQty, removeItem } = useCartStore();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.detail(id!),
    enabled: !!id,
  });

  const cartItem = items.find((i) => i.product.id === id);
  const qty = cartItem?.quantity ?? 0;
  const discount = product?.originalPricePaise
    ? Math.round(((product.originalPricePaise - product.pricePaise) / product.originalPricePaise) * 100)
    : 0;

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Back button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ position: 'absolute', top: Platform.OS === 'ios' ? 56 : 36, left: 20, zIndex: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(13,18,16,0.9)', borderWidth: 1, borderColor: '#1c2620', alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#eae6da', fontSize: 20 }}>←</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Product image */}
        <View style={{ height: 280, backgroundColor: '#0d1210', alignItems: 'center', justifyContent: 'center' }}>
          {isLoading ? (
            <Skeleton height={280} radius={0} />
          ) : product?.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 72 }}>🥬</Text>
          )}
          {discount > 0 && (
            <View style={{ position: 'absolute', bottom: 16, right: 16, backgroundColor: '#c8f047', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ color: '#07090a', fontSize: 14, fontWeight: '800' }}>{discount}% OFF</Text>
            </View>
          )}
        </View>

        <View style={{ padding: 20, gap: 16 }}>
          {isLoading ? (
            <>
              <Skeleton height={24} width="80%" />
              <Skeleton height={16} width="40%" />
              <Skeleton height={60} />
            </>
          ) : product && (
            <>
              {/* Name + category */}
              <View>
                <Text style={{ color: '#6b7868', fontSize: 12, marginBottom: 4 }}>{product.category?.name}</Text>
                <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800' }}>{product.name}</Text>
                <Text style={{ color: '#6b7868', fontSize: 13, marginTop: 4 }}>
                  {product.weightGrams >= 1000 ? `${product.weightGrams / 1000} kg` : `${product.weightGrams} g`}
                </Text>
              </View>

              {/* Price */}
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                <Text style={{ color: '#c8f047', fontSize: 28, fontWeight: '800' }}>
                  {formatRupees(product.pricePaise)}
                </Text>
                {product.originalPricePaise && (
                  <Text style={{ color: '#6b7868', fontSize: 16, textDecorationLine: 'line-through' }}>
                    {formatRupees(product.originalPricePaise)}
                  </Text>
                )}
              </View>

              {/* Description */}
              {product.description && (
                <View style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', padding: 14 }}>
                  <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '600', marginBottom: 6 }}>About this product</Text>
                  <Text style={{ color: '#6b7868', fontSize: 14, lineHeight: 20 }}>{product.description}</Text>
                </View>
              )}

              {/* Freshness badge */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {['🌿 Farm fresh', '⚡ 10 min delivery', '✅ Quality checked'].map((tag) => (
                  <View key={tag} style={{ backgroundColor: '#0d1210', borderRadius: 8, borderWidth: 1, borderColor: '#1c2620', paddingHorizontal: 10, paddingVertical: 6 }}>
                    <Text style={{ color: '#6b7868', fontSize: 11 }}>{tag}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* Bottom bar */}
      {product && (
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          backgroundColor: '#07090a', borderTopWidth: 1, borderTopColor: '#1c2620',
          padding: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 20,
          flexDirection: 'row', alignItems: 'center', gap: 12,
        }}>
          {!product.inStock ? (
            <View style={{ flex: 1, backgroundColor: '#1c2620', borderRadius: 12, padding: 16, alignItems: 'center' }}>
              <Text style={{ color: '#6b7868', fontSize: 15, fontWeight: '600' }}>Out of stock</Text>
            </View>
          ) : qty === 0 ? (
            <TouchableOpacity
              onPress={() => addItem(product, FALLBACK_STORE_ID)}
              activeOpacity={0.85}
              style={{ flex: 1, backgroundColor: '#c8f047', borderRadius: 14, padding: 18, alignItems: 'center' }}
            >
              <Text style={{ color: '#07090a', fontSize: 16, fontWeight: '700' }}>Add to cart</Text>
            </TouchableOpacity>
          ) : (
            <>
              <QuantityControl
                quantity={qty}
                onIncrease={() => updateQty(product.id, qty + 1)}
                onDecrease={() => qty === 1 ? removeItem(product.id) : updateQty(product.id, qty - 1)}
              />
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/cart')}
                activeOpacity={0.85}
                style={{ flex: 1, backgroundColor: '#c8f047', borderRadius: 14, padding: 18, alignItems: 'center' }}
              >
                <Text style={{ color: '#07090a', fontSize: 16, fontWeight: '700' }}>Go to cart →</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}
