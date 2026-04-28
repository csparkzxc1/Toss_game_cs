import { useEffect, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Tile as TileModel } from '@sammae/game-core';
import { TILE_GAP, TILE_SIZE, colors, radius, spacing } from '../design/tokens';
import { Tile } from './Tile';
import { placeHandSlot } from './layout';

type Props = {
  hand: (TileModel | null)[];
  capacity: number;
  count: number;
};

export function Hand({ hand, capacity, count }: Props) {
  const { width } = useWindowDimensions();
  const containerWidth = width - spacing.lg * 2;
  const danger = count >= capacity - 1;

  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withTiming(danger ? 1 : 0, { duration: 250 });
  }, [danger, pulse]);
  const overlay = useAnimatedStyle(() => ({
    opacity: pulse.value * 0.35,
  }));

  return (
    <View style={[styles.container, { width: containerWidth }]}>
      {/* Slot underlay */}
      <View style={styles.slotsRow}>
        {Array.from({ length: capacity }).map((_, i) => (
          <View
            key={`slot-${i}`}
            style={[styles.slot, danger && i >= capacity - 2 ? styles.slotDanger : null]}
          />
        ))}
      </View>
      {/* Tiles overlay */}
      {hand.map((t, i) => {
        if (!t) return null;
        const pos = placeHandSlot(i, capacity, containerWidth);
        return <Tile key={t.id} tile={t} x={pos.x} y={pos.y} isInteractive={false} onTap={() => {}} />;
      })}
      <Animated.View pointerEvents="none" style={[styles.warning, overlay]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: TILE_SIZE + spacing.lg,
    paddingVertical: spacing.sm,
    alignSelf: 'center',
    position: 'relative',
  },
  slotsRow: {
    flexDirection: 'row',
    gap: TILE_GAP,
    justifyContent: 'center',
  },
  slot: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  slotDanger: {
    borderColor: colors.warning,
  },
  warning: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.warning,
    borderRadius: radius.md,
  },
});
