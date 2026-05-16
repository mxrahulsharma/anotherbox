import { useState, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  ActivityIndicator, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api';
import { ProductCard } from '@/components/ui/ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';

const FALLBACK_STORE_ID = 'store-north';

const SUGGESTIONS = ['Tomato', 'Milk', 'Bread', 'Onion', 'Rice', 'Eggs', 'Potato', 'Paneer'];

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['search', submitted],
    queryFn: () => productsApi.list(`search=${encodeURIComponent(submitted)}&limit=40`),
    enabled: submitted.length > 1,
  });

  const products = data?.products ?? [];

  function handleSearch() {
    if (query.trim().length > 1) setSubmitted(query.trim());
  }

  function handleSuggestion(s: string) {
    setQuery(s);
    setSubmitted(s);
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#07090a' }}>
      {/* Search bar */}
      <View style={{ paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16, backgroundColor: '#0d1210', borderBottomWidth: 1, borderBottomColor: '#1c2620' }}>
        <Text style={{ color: '#eae6da', fontSize: 22, fontWeight: '800', marginBottom: 12 }}>Search</Text>
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: 10,
          backgroundColor: '#07090a', borderRadius: 12,
          borderWidth: 1, borderColor: '#1c2620', paddingHorizontal: 14, paddingVertical: 2,
        }}>
          <Text style={{ fontSize: 16, color: '#6b7868' }}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            placeholder="Search groceries…"
            placeholderTextColor="#6b7868"
            returnKeyType="search"
            style={{ flex: 1, color: '#eae6da', fontSize: 15, paddingVertical: 12 }}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setSubmitted(''); }}>
              <Text style={{ color: '#6b7868', fontSize: 18 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Suggestions (no query) */}
      {!submitted && (
        <View style={{ padding: 20 }}>
          <Text style={{ color: '#6b7868', fontSize: 12, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
            Popular searches
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SUGGESTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => handleSuggestion(s)}
                style={{ backgroundColor: '#0d1210', borderRadius: 20, borderWidth: 1, borderColor: '#1c2620', paddingHorizontal: 14, paddingVertical: 8 }}
              >
                <Text style={{ color: '#eae6da', fontSize: 14 }}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results */}
      {submitted && (
        <FlatList
          data={(isLoading ? Array.from({ length: 6 }) : products) as any[]}
          keyExtractor={(item, i) => (item as any)?.id ?? String(i)}
          numColumns={2}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 100 }}
          columnWrapperStyle={{ gap: 10 }}
          ListHeaderComponent={
            !isLoading ? (
              <Text style={{ color: '#6b7868', fontSize: 13, marginBottom: 4, paddingHorizontal: 4 }}>
                {products.length} results for "{submitted}"
              </Text>
            ) : null
          }
          ListEmptyComponent={
            !isLoading ? (
              <EmptyState
                emoji="🔍"
                title="Nothing found"
                description={`We couldn't find "${submitted}". Try a different keyword.`}
              />
            ) : null
          }
          renderItem={({ item, index }) =>
            isLoading ? (
              <View style={{ flex: 1 }}><SkeletonCard /></View>
            ) : (
              <View style={{ flex: 1 }}>
                <ProductCard
                  product={item}
                  storeId={FALLBACK_STORE_ID}
                  onPress={() => router.push(`/product/${(item as any).id}`)}
                />
              </View>
            )
          }
        />
      )}
    </View>
  );
}
