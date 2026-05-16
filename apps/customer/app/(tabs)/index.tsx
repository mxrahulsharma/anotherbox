import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, FlatList,
  RefreshControl, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { productsApi, storesApi, Category, Product, Store } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { ProductCard } from '@/components/ui/ProductCard';
import { SkeletonCard, Skeleton } from '@/components/ui/Skeleton';
import { CartBar } from '@/components/ui/CartBar';
import { formatRupees } from '@/lib/utils';

const FALLBACK_STORE_ID = 'store-north';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [locationGranted, setLocationGranted] = useState(false);

  // Request location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      setLocationGranted(true);
      const loc = await Location.getCurrentPositionAsync({});
      try {
        const nearest = await storesApi.nearest(loc.coords.latitude, loc.coords.longitude);
        setStore(nearest);
      } catch {}
    })();
  }, []);

  const storeId = store?.id ?? FALLBACK_STORE_ID;

  const { data: categories, isLoading: catsLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: productsApi.categories,
  });

  const params = selectedCategory ? `categoryId=${selectedCategory}&limit=20` : 'limit=20';
  const { data: productsData, isLoading: prodsLoading, refetch } = useQuery({
    queryKey: ['products', selectedCategory],
    queryFn: () => productsApi.list(params),
  });

  const products = productsData?.products ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 160 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor="#c8f047" />}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={{ color: '#6b7868', fontSize: 13 }}>
                Good {getGreeting()}, {user?.name?.split(' ')[0] || 'there'} 👋
              </Text>
              <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800', marginTop: 2 }}>
                What's fresh today?
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/orders')}
              style={{ backgroundColor: '#0d1210', borderRadius: 10, borderWidth: 1, borderColor: '#1c2620', padding: 10 }}
            >
              <Text style={{ fontSize: 20 }}>📦</Text>
            </TouchableOpacity>
          </View>

          {/* ETA banner */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{
              marginTop: 16, backgroundColor: '#0d1210', borderRadius: 14,
              borderWidth: 1, borderColor: '#1c2620', padding: 14,
              flexDirection: 'row', alignItems: 'center', gap: 12,
            }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(200,240,71,0.1)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 20 }}>⚡</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#eae6da', fontSize: 14, fontWeight: '700' }}>
                Delivery in {store?.etaMinutes ?? 10} minutes
              </Text>
              <Text style={{ color: '#6b7868', fontSize: 12 }}>
                {store?.name ?? 'Nearest store'} · {store?.distanceKm ? `${store.distanceKm.toFixed(1)} km` : 'Finding your location…'}
              </Text>
            </View>
            <Text style={{ color: '#c8f047', fontSize: 16 }}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={{ marginBottom: 20 }}>
          <View style={{ paddingHorizontal: 20, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#eae6da', fontSize: 16, fontWeight: '700' }}>Categories</Text>
          </View>
          {catsLoading ? (
            <FlatList
              horizontal data={Array.from({ length: 6 })} keyExtractor={(_, i) => String(i)}
              showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
              renderItem={() => <Skeleton width={70} height={80} radius={12} />}
            />
          ) : (
            <FlatList
              horizontal
              data={[{ id: null, name: 'All', emoji: '🛒', slug: 'all' } as unknown as Category, ...(categories ?? [])]}
              keyExtractor={(item) => item.id ?? 'all'}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
              renderItem={({ item }) => (
                <CategoryChip
                  item={item}
                  selected={selectedCategory === item.id}
                  onPress={() => setSelectedCategory(item.id)}
                />
              )}
            />
          )}
        </View>

        {/* Products grid */}
        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ color: '#eae6da', fontSize: 16, fontWeight: '700' }}>
              {selectedCategory ? categories?.find((c) => c.id === selectedCategory)?.name : 'All products'}
            </Text>
            <Text style={{ color: '#6b7868', fontSize: 12 }}>{products.length} items</Text>
          </View>

          {prodsLoading ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <View key={i} style={{ width: '48%' }}>
                  <SkeletonCard />
                </View>
              ))}
            </View>
          ) : (
            <ProductGrid products={products} storeId={storeId} onPress={(p) => router.push(`/product/${p.id}`)} />
          )}
        </View>
      </ScrollView>

      <CartBar />
    </View>
  );
}

function CategoryChip({ item, selected, onPress }: { item: Category & { id: string | null }; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        alignItems: 'center', gap: 6,
        backgroundColor: selected ? 'rgba(200,240,71,0.12)' : '#0d1210',
        borderRadius: 12, borderWidth: 1,
        borderColor: selected ? 'rgba(200,240,71,0.4)' : '#1c2620',
        paddingVertical: 10, paddingHorizontal: 14, width: 72,
      }}
    >
      <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
      <Text style={{ color: selected ? '#c8f047' : '#6b7868', fontSize: 10, fontWeight: '600', textAlign: 'center' }} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );
}

function ProductGrid({ products, storeId, onPress }: { products: Product[]; storeId: string; onPress: (p: Product) => void }) {
  const rows: Product[][] = [];
  for (let i = 0; i < products.length; i += 2) {
    rows.push(products.slice(i, i + 2));
  }
  return (
    <View style={{ gap: 10 }}>
      {rows.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
          {row.map((p) => (
            <View key={p.id} style={{ flex: 1 }}>
              <ProductCard product={p} storeId={storeId} onPress={() => onPress(p)} />
            </View>
          ))}
          {row.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
