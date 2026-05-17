import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { userApi } from '@/lib/api';

const LABELS = ['Home', 'Work', 'Other'] as const;
type Label = typeof LABELS[number];

export default function AddAddressScreen() {
  const router = useRouter();
  const qc = useQueryClient();

  const [label, setLabel] = useState<Label>('Home');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [area, setArea] = useState('');
  const [pincode, setPincode] = useState('');
  const [isDefault, setIsDefault] = useState(true);
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const mutation = useMutation({
    mutationFn: () => userApi.addAddress({
      label,
      line1,
      line2: line2 || undefined,
      area,
      city: 'Udhampur',
      pincode,
      lat: coords?.lat ?? 32.9272,
      lng: coords?.lng ?? 75.1378,
      isDefault,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me'] });
      router.back();
    },
    onError: (e) => Alert.alert('Error', e instanceof Error ? e.message : 'Could not save address'),
  });

  async function detectLocation() {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location permission denied', 'Go to Settings → AnotherBox → Location and allow access.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });

      const [place] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (place) {
        // Line 1: street number + street name, or landmark name
        const streetLine = [place.streetNumber, place.street].filter(Boolean).join(' ');
        if (streetLine) setLine1(streetLine);
        else if (place.name) setLine1(place.name);

        // Line 2: sublocality / neighborhood
        const sub = (place as any).subLocality ?? (place as any).neighborhood ?? '';
        if (sub) setLine2(sub);

        // Area: district → subregion → city
        const areaVal = place.district ?? place.subregion ?? place.city ?? '';
        if (areaVal) setArea(areaVal);

        // Pincode
        if (place.postalCode) setPincode(place.postalCode);
      }
    } catch {
      Alert.alert('Error', 'Could not detect location. Please fill the address manually.');
    } finally {
      setLocating(false);
    }
  }

  const canSave = line1.trim().length >= 3 && area.trim().length >= 2 && pincode.length === 6;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: '#07090a' }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28, paddingTop: Platform.OS === 'ios' ? 40 : 16 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#0d1210', borderWidth: 1, borderColor: '#1c2620', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#eae6da', fontSize: 18 }}>‹</Text>
          </TouchableOpacity>
          <Text style={{ color: '#eae6da', fontSize: 20, fontWeight: '800' }}>Add address</Text>
        </View>

        {/* Label selector */}
        <Text style={styles.fieldLabel}>Type</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          {LABELS.map((l) => (
            <TouchableOpacity
              key={l}
              onPress={() => setLabel(l)}
              style={{
                flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center',
                backgroundColor: label === l ? 'rgba(200,240,71,0.12)' : '#0d1210',
                borderWidth: 1,
                borderColor: label === l ? 'rgba(200,240,71,0.4)' : '#1c2620',
              }}
            >
              <Text style={{ color: label === l ? '#c8f047' : '#6b7868', fontWeight: '600', fontSize: 14 }}>
                {l === 'Home' ? '🏠' : l === 'Work' ? '💼' : '📍'} {l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Auto-detect */}
        <TouchableOpacity
          onPress={detectLocation}
          style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 }}
        >
          {locating ? <ActivityIndicator size="small" color="#c8f047" /> : <Text style={{ fontSize: 18 }}>📡</Text>}
          <View style={{ flex: 1 }}>
            <Text style={{ color: coords ? '#c8f047' : '#eae6da', fontSize: 14, fontWeight: '600' }}>
              {locating ? 'Detecting location…' : coords ? '✓ Location detected' : 'Use current location'}
            </Text>
            <Text style={{ color: '#6b7868', fontSize: 12 }}>
              {coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} · Tap to refresh` : 'Auto-fills address fields from GPS'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Form fields */}
        <Field label="House / Flat / Building *" value={line1} onChangeText={setLine1} placeholder="e.g. H.No. 42, Near SBI Bank" />
        <Field label="Floor / Landmark (optional)" value={line2} onChangeText={setLine2} placeholder="e.g. 2nd floor, Blue gate" />
        <Field label="Area / Colony *" value={area} onChangeText={setArea} placeholder="e.g. Railway Colony, Gandhi Nagar" />

        <View style={{ marginBottom: 16 }}>
          <Text style={styles.fieldLabel}>City</Text>
          <View style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', paddingHorizontal: 14, paddingVertical: 14 }}>
            <Text style={{ color: '#6b7868', fontSize: 15 }}>Udhampur, J&K</Text>
          </View>
        </View>

        <Field
          label="Pincode *"
          value={pincode}
          onChangeText={(t) => setPincode(t.replace(/\D/g, '').slice(0, 6))}
          placeholder="182101"
          keyboardType="number-pad"
          maxLength={6}
        />

        {/* Set as default */}
        <TouchableOpacity
          onPress={() => setIsDefault(!isDefault)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 }}
        >
          <View style={{
            width: 22, height: 22, borderRadius: 6, borderWidth: 2,
            borderColor: isDefault ? '#c8f047' : '#1c2620',
            backgroundColor: isDefault ? '#c8f047' : 'transparent',
            alignItems: 'center', justifyContent: 'center',
          }}>
            {isDefault && <Text style={{ color: '#07090a', fontSize: 12, fontWeight: '800' }}>✓</Text>}
          </View>
          <Text style={{ color: '#eae6da', fontSize: 14 }}>Set as default address</Text>
        </TouchableOpacity>

        {/* Save button */}
        <TouchableOpacity
          onPress={() => mutation.mutate()}
          disabled={!canSave || mutation.isPending}
          activeOpacity={0.85}
          style={{
            backgroundColor: canSave ? '#c8f047' : '#1c2620',
            borderRadius: 14, padding: 18, alignItems: 'center',
            opacity: mutation.isPending ? 0.7 : 1,
          }}
        >
          {mutation.isPending
            ? <ActivityIndicator color="#07090a" />
            : <Text style={{ color: canSave ? '#07090a' : '#6b7868', fontSize: 16, fontWeight: '700' }}>Save address</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChangeText, placeholder, keyboardType, maxLength }: {
  label: string; value: string; onChangeText: (t: string) => void;
  placeholder?: string; keyboardType?: 'default' | 'number-pad' | 'email-address'; maxLength?: number;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6b7868"
        keyboardType={keyboardType ?? 'default'}
        maxLength={maxLength}
        style={{ backgroundColor: '#0d1210', borderRadius: 12, borderWidth: 1, borderColor: '#1c2620', paddingHorizontal: 14, paddingVertical: 14, color: '#eae6da', fontSize: 15 }}
      />
    </View>
  );
}

const styles = {
  fieldLabel: { color: '#6b7868', fontSize: 11, marginBottom: 6, textTransform: 'uppercase' as const, letterSpacing: 0.5 },
};
