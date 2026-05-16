import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';

type Variant = 'primary' | 'danger' | 'ghost' | 'outline' | 'green';

const V: Record<Variant, { bg: string; text: string; border?: string }> = {
  primary: { bg: '#c8f047', text: '#07090a' },
  green:   { bg: '#1db954', text: '#ffffff' },
  danger:  { bg: 'rgba(240,71,71,0.15)', text: '#f04747', border: '#f04747' },
  ghost:   { bg: 'transparent', text: '#5a7a65' },
  outline: { bg: 'transparent', text: '#c8f047', border: '#c8f047' },
};

export function Button({ onPress, children, variant = 'primary', loading, disabled, style, size = 'md' }: {
  onPress: () => void; children: React.ReactNode;
  variant?: Variant; loading?: boolean; disabled?: boolean;
  style?: ViewStyle; size?: 'sm' | 'md' | 'lg';
}) {
  const v = V[variant];
  const py = size === 'sm' ? 8 : size === 'lg' ? 18 : 13;
  const fs = size === 'sm' ? 13 : size === 'lg' ? 17 : 15;

  return (
    <TouchableOpacity
      onPress={onPress} disabled={disabled || loading} activeOpacity={0.82}
      style={[{
        backgroundColor: v.bg, borderRadius: 14,
        paddingVertical: py, paddingHorizontal: 20,
        alignItems: 'center', justifyContent: 'center',
        flexDirection: 'row', gap: 8,
        borderWidth: v.border ? 1 : 0, borderColor: v.border,
        opacity: (disabled || loading) ? 0.5 : 1,
      }, style]}
    >
      {loading && <ActivityIndicator size="small" color={v.text} />}
      {typeof children === 'string'
        ? <Text style={{ color: v.text, fontSize: fs, fontWeight: '700' }}>{children}</Text>
        : children}
    </TouchableOpacity>
  );
}
