import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import type { Tile as TileModel } from '@sammae/game-core';
import { isTappable } from '@sammae/game-core';
import { Tile } from './Tile';
import { geometryFor, placeTile } from './layout';

type Props = {
  tiles: TileModel[];
  onTap: (id: string) => void;
};

export function Board({ tiles, onTap }: Props) {
  const geom = useMemo(() => geometryFor(tiles), [tiles]);

  // Render board tiles bottom-to-top so higher layers paint last.
  const sorted = useMemo(
    () => tiles.slice().sort((a, b) => a.pos.layer - b.pos.layer),
    [tiles],
  );

  return (
    <View style={[styles.container, { width: geom.width, height: geom.height }]}>
      {sorted.map((t) => {
        if (t.state !== 'board' && t.state !== 'matched') return null;
        const { x, y } = placeTile(t);
        return (
          <Tile
            key={t.id}
            tile={t}
            x={x}
            y={y}
            isInteractive={t.state === 'board' && isTappable(t, tiles)}
            onTap={onTap}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', alignSelf: 'center' },
});
