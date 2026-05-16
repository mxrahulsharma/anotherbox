import { View, Text } from 'react-native';
import { STATUS_LABEL, STATUS_COLOR } from '@/lib/utils';
import type { OrderStatus } from '@/lib/api';

const BG: Record<string, string> = {
  PENDING:          '#1a1600',
  CONFIRMED:        '#111f00',
  PICKING:          '#111f00',
  OUT_FOR_DELIVERY: '#001a0d',
  DELIVERED:        '#0d1210',
  CANCELLED:        '#1a0000',
};
const DOT: Record<string, string> = {
  PENDING:          '#f0a047',
  CONFIRMED:        '#c8f047',
  PICKING:          '#c8f047',
  OUT_FOR_DELIVERY: '#47f07a',
  DELIVERED:        '#6b7868',
  CANCELLED:        '#f04747',
};

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const label = STATUS_LABEL[status] || status;
  const textColor = STATUS_COLOR[status]?.replace('text-', '') || '#6b7868';
  const bg = BG[status] || '#0d1210';
  const dot = DOT[status] || '#6b7868';
  const fontSize = size === 'sm' ? 10 : 12;
  const px = size === 'sm' ? 6 : 8;
  const py = size === 'sm' ? 2 : 4;

  // Map tailwind color tokens to hex
  const colorMap: Record<string, string> = {
    'text-warning': '#f0a047',
    'text-accent':  '#c8f047',
    'text-success': '#47f07a',
    'text-muted':   '#6b7868',
    'text-danger':  '#f04747',
  };

  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 4,
      backgroundColor: bg, borderRadius: 999,
      paddingHorizontal: px, paddingVertical: py,
      alignSelf: 'flex-start',
    }}>
      <View style={{ width: 5, height: 5, borderRadius: 99, backgroundColor: dot }} />
      <Text style={{ fontSize, color: colorMap[STATUS_COLOR[status]] || '#6b7868', fontWeight: '500' }}>
        {label}
      </Text>
    </View>
  );
}
