import { memo, useEffect } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import type { Tile as TileModel } from '@sammae/game-core';
import { TILE_SIZE, radius } from '../design/tokens';

type Props = {
  tile: TileModel;
  x: number; // absolute pixel position from layout solver
  y: number;
  isInteractive: boolean;
  onTap: (id: string) => void;
};

function TileComponent({ tile, x, y, isInteractive, onTap }: Props) {
  const tx = useSharedValue(x);
  const ty = useSharedValue(y);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    tx.value = withSpring(x, { damping: 15, stiffness: 200 });
    ty.value = withSpring(y, { damping: 15, stiffness: 200 });
  }, [x, y, tx, ty]);

  useEffect(() => {
    if (tile.state === 'matched' || tile.state === 'removed') {
      scale.value = withSequence(
        withTiming(1.3, { duration: 120 }),
        withTiming(0, { duration: 180 }),
      );
      opacity.value = withTiming(0, { duration: 280 });
    }
  }, [tile.state, opacity, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.tileWrap, style, { backgroundColor: tile.bgColor }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tile.emoji}
        onPress={() => isInteractive && onTap(tile.id)}
        style={styles.press}
        hitSlop={4}
      >
        <Text style={styles.emoji}>{tile.emoji}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tileWrap: {
    position: 'absolute',
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  press: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: TILE_SIZE * 0.55 },
});

function areEqual(prev: Props, next: Props) {
  return (
    prev.tile.id === next.tile.id &&
    prev.tile.state === next.tile.state &&
    prev.tile.bgColor === next.tile.bgColor &&
    prev.x === next.x &&
    prev.y === next.y &&
    prev.isInteractive === next.isInteractive
  );
}

export const Tile = memo(TileComponent, areEqual);
