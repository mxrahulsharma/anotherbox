import React from 'react';
import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { BRAND } from '../lib/utils';

interface PressableCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  accent?: boolean;
}

export function PressableCard({ children, onPress, style, accent }: PressableCardProps) {
  const card = (
    <View style={[{
      backgroundColor: BRAND.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: accent ? 'rgba(200,240,71,0.25)' : BRAND.border,
      padding: 14,
    }, style]}>
      {children}
    </View>
  );

  if (!onPress) return card;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      {card}
    </TouchableOpacity>
  );
}
