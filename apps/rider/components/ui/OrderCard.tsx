import { View, Text } from 'react-native';
import { formatRupees } from '@/lib/utils';
import type { Order } from '@/lib/api';

export function OrderCard({ order }: { order: Order }) {
  return (
    <View style={{ gap: 14 }}>
      {/* Earning + distance row */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat label="Earning" value={formatRupees(order.earningPaise)} accent />
        <Stat label="Distance" value={`${order.distanceKm.toFixed(1)} km`} />
        <Stat label="ETA" value={`${order.etaMinutes} min`} />
        <Stat label="Items" value={String(order.items.length)} />
      </View>

      <Divider />

      {/* Store */}
      <LocationRow
        emoji="🏪"
        title="Pick up from"
        line1={order.store.name}
        line2={order.store.address}
      />

      <Divider />

      {/* Customer */}
      <LocationRow
        emoji="📍"
        title="Deliver to"
        line1={order.user.name}
        line2={`${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ''}, ${order.address.city}`}
        phone={order.user.phone}
      />

      <Divider />

      {/* Items */}
      <View style={{ gap: 6 }}>
        <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>Items</Text>
        {order.items.map((item) => (
          <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: '#e8f5e9', fontSize: 13 }}>
              {item.product.name} <Text style={{ color: '#5a7a65' }}>×{item.quantity}</Text>
            </Text>
            <Text style={{ color: '#5a7a65', fontSize: 12 }}>{formatRupees(item.pricePaise * item.quantity)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0f1f18', borderRadius: 10, borderWidth: 1, borderColor: accent ? 'rgba(200,240,71,0.2)' : '#1a2e22', padding: 10, alignItems: 'center', gap: 3 }}>
      <Text style={{ color: accent ? '#c8f047' : '#e8f5e9', fontSize: 15, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: '#5a7a65', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}

function LocationRow({ emoji, title, line1, line2, phone }: { emoji: string; title: string; line1: string; line2: string; phone?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#0f1f18', borderWidth: 1, borderColor: '#1a2e22', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#5a7a65', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>{title}</Text>
        <Text style={{ color: '#e8f5e9', fontSize: 14, fontWeight: '600' }}>{line1}</Text>
        <Text style={{ color: '#5a7a65', fontSize: 12, marginTop: 2, lineHeight: 16 }}>{line2}</Text>
        {phone && <Text style={{ color: '#c8f047', fontSize: 12, marginTop: 4 }}>📞 {phone}</Text>}
      </View>
    </View>
  );
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: '#1a2e22' }} />;
}
