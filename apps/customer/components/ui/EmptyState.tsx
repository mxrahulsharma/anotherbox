import { View, Text } from 'react-native';
import { Button } from './Button';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ emoji = '📦', title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 }}>
      <Text style={{ fontSize: 48 }}>{emoji}</Text>
      <Text style={{ color: '#eae6da', fontSize: 18, fontWeight: '700', textAlign: 'center' }}>{title}</Text>
      {description && (
        <Text style={{ color: '#6b7868', fontSize: 14, textAlign: 'center', lineHeight: 20 }}>{description}</Text>
      )}
      {actionLabel && onAction && (
        <Button onPress={onAction} style={{ marginTop: 8, minWidth: 160 }}>{actionLabel}</Button>
      )}
    </View>
  );
}
