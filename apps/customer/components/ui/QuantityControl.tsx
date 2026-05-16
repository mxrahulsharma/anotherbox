import { View, Text, TouchableOpacity } from 'react-native';

interface QuantityControlProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  size?: 'sm' | 'md';
}

export function QuantityControl({ quantity, onIncrease, onDecrease, size = 'md' }: QuantityControlProps) {
  const btnSize = size === 'sm' ? 24 : 30;
  const fontSize = size === 'sm' ? 13 : 15;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size === 'sm' ? 8 : 12 }}>
      <TouchableOpacity
        onPress={onDecrease}
        activeOpacity={0.7}
        style={{
          width: btnSize, height: btnSize, borderRadius: btnSize / 2,
          backgroundColor: quantity === 1 ? 'rgba(240,71,71,0.15)' : '#1c2620',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Text style={{ color: quantity === 1 ? '#f04747' : '#eae6da', fontSize: 18, lineHeight: 20, marginTop: -1 }}>−</Text>
      </TouchableOpacity>
      <Text style={{ color: '#eae6da', fontSize, fontWeight: '600', minWidth: 20, textAlign: 'center' }}>{quantity}</Text>
      <TouchableOpacity
        onPress={onIncrease}
        activeOpacity={0.7}
        style={{
          width: btnSize, height: btnSize, borderRadius: btnSize / 2,
          backgroundColor: '#c8f047',
          alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#07090a', fontSize: 18, lineHeight: 20, marginTop: -1, fontWeight: '700' }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}
