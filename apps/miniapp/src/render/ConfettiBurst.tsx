import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const COLORS = ['#FF6B6B', '#FFD23F', '#3182F6', '#0FBA81', '#7B61FF', '#FF7ABF'];
const PARTICLES = 12;

export function ConfettiBurst({ x, y, trigger }: { x: number; y: number; trigger: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill]}>
      {Array.from({ length: PARTICLES }).map((_, i) => (
        <Particle key={`${trigger}-${i}`} index={i} x={x} y={y} />
      ))}
    </View>
  );
}

function Particle({ index, x, y }: { index: number; x: number; y: number }) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const angle = (index / PARTICLES) * Math.PI * 2;
    const dist = 50 + (index % 3) * 14;
    tx.value = withTiming(Math.cos(angle) * dist, { duration: 600 });
    ty.value = withTiming(Math.sin(angle) * dist + 20, { duration: 600 });
    opacity.value = withTiming(0, { duration: 600 });
  }, [index, opacity, tx, ty]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }],
    opacity: opacity.value,
  }));

  const color = COLORS[index % COLORS.length];

  return (
    <Animated.View
      style={[
        styles.particle,
        { left: x, top: y, backgroundColor: color },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  particle: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
});
