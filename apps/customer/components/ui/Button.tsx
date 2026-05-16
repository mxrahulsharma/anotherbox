import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';

interface ButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANTS = {
  primary: { bg: '#c8f047', text: '#07090a', border: 'transparent' },
  ghost:   { bg: 'transparent', text: '#6b7868', border: 'transparent' },
  danger:  { bg: 'rgba(240,71,71,0.1)', text: '#f04747', border: '#f04747' },
  outline: { bg: 'transparent', text: '#c8f047', border: '#c8f047' },
};

const SIZES = {
  sm: { px: 12, py: 6, fontSize: 13, radius: 8 },
  md: { px: 16, py: 12, fontSize: 15, radius: 12 },
  lg: { px: 20, py: 16, fontSize: 16, radius: 14 },
};

export function Button({ onPress, children, variant = 'primary', loading, disabled, style, size = 'md' }: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[{
        backgroundColor: v.bg,
        borderRadius: s.radius,
        paddingHorizontal: s.px,
        paddingVertical: s.py,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        borderWidth: v.border !== 'transparent' ? 1 : 0,
        borderColor: v.border,
        opacity: (disabled || loading) ? 0.5 : 1,
      }, style]}
    >
      {loading && <ActivityIndicator size="small" color={v.text} />}
      {typeof children === 'string' ? (
        <Text style={{ color: v.text, fontSize: s.fontSize, fontWeight: '600' }}>{children}</Text>
      ) : children}
    </TouchableOpacity>
  );
}
