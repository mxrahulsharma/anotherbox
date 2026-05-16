import { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle } from 'react-native';

export function Skeleton({ width = '100%', height = 16, radius = 6, style }: {
  width?: number | string; height?: number; radius?: number; style?: ViewStyle;
}) {
  const opacity = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 0.8, duration: 700, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0.3, duration: 700, useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [opacity]);
  return (
    <Animated.View style={[{ width: width as number, height, borderRadius: radius, backgroundColor: '#1a2e22', opacity }, style]} />
  );
}
