import { useEffect, useMemo, useState, useCallback } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { generateLevel, computeScore } from '@sammae/game-core';
import { useNavigation, useRoute } from '@granite-js/react-native';
import { THEMES } from '@sammae/themes';
import type { ThemeId } from '@sammae/shared';
import { Board } from '../../src/render/Board';
import { Hand } from '../../src/render/Hand';
import { PowerupBar } from '../../src/render/PowerupBar';
import { PlayHeader } from '../../src/render/PlayHeader';
import { ConfettiBurst } from '../../src/render/ConfettiBurst';
import { Modal } from '../../src/components/Modal';
import { Button } from '../../src/components/Button';
import { useGameStore } from '../../src/stores/gameStore';
import { useGameLoop } from '../../src/hooks/useGameLoop';
import { toss } from '../../src/toss';
import { api } from '../../src/api/client';
import { claimBonus } from '../../src/hooks/useBonusPoints';
import { colors, spacing } from '../../src/design/tokens';

const MILESTONE_LEVELS = new Set([10, 30, 60, 100]);

export default function PlayScreen() {
  const route = useRoute();
  const nav = useNavigation();
  const params = (route as { params?: { level?: string; themeId?: ThemeId; seed?: string } }).params ?? {};
  const level = Number(params.level ?? '1');
  const themeId: ThemeId = (params.themeId as ThemeId) ?? 'animal';
  const seed = params.seed ?? `local-${level}-${Date.now()}`;

  const { state, dispatch, start, log } = useGameStore();
  const [paused, setPaused] = useState(false);
  const [confetti, setConfetti] = useState({ x: 0, y: 0, n: 0 });

  useEffect(() => {
    const initial = generateLevel({ level, theme: THEMES[themeId], seed });
    start(initial);
    toss.keepAwake(true);
    return () => toss.keepAwake(false);
  }, [level, themeId, seed, start]);

  useGameLoop(!paused && state?.status === 'playing', (dt) => {
    dispatch({ type: 'TICK', deltaMs: dt });
  });

  // Submit on terminal state (cleared OR over with revive consumed).
  useEffect(() => {
    if (!state) return;
    if (state.status === 'cleared') {
      const score = computeScore(state);
      api
        .syncProgress({
          level: state.level,
          themeId: state.themeId,
          cleared: true,
          score: score.total,
          stars: score.stars,
          durationMs: state.elapsedMs,
          seed: state.seed,
          actions: log,
        })
        .catch(() => {
          /* offline — store will retry from a queue (TODO) */
        });
      claimBonus('first_clear').catch(() => {});
      if (MILESTONE_LEVELS.has(state.level)) claimBonus('milestone', state.level).catch(() => {});
    }
  }, [state?.status]);

  const handleTap = useCallback(
    (tileId: string) => {
      toss.haptic('light');
      const before = state?.matchedCount ?? 0;
      dispatch({ type: 'TAP_TILE', tileId });
      const after = useGameStore.getState().state?.matchedCount ?? 0;
      if (after > before) {
        toss.haptic('medium');
        setConfetti((c) => ({ x: 180, y: 320, n: c.n + 1 }));
      }
    },
    [dispatch, state?.matchedCount],
  );

  const handCount = useMemo(
    () => (state ? state.hand.filter(Boolean).length : 0),
    [state],
  );

  if (!state) {
    return <SafeAreaView style={styles.root} />;
  }

  const remainingMs = Math.max(0, state.timeLimitMs - state.elapsedMs);
  const score = computeScore(state).total;

  return (
    <SafeAreaView style={styles.root}>
      <PlayHeader
        level={state.level}
        score={score}
        remainingMs={remainingMs}
        totalMs={state.timeLimitMs}
        onPause={() => setPaused(true)}
      />
      <View style={styles.boardArea}>
        <Board tiles={state.tiles} onTap={handleTap} />
        <ConfettiBurst x={confetti.x} y={confetti.y} trigger={confetti.n} />
      </View>
      <Hand hand={state.hand} capacity={state.handCapacity} count={handCount} />
      <PowerupBar
        canUndo={state.history.length > 0}
        onUndo={() => dispatch({ type: 'USE_POWERUP_UNDO' })}
        onDraw={() => dispatch({ type: 'USE_POWERUP_DRAW' })}
        onShuffle={() => dispatch({ type: 'USE_POWERUP_SHUFFLE' })}
      />

      <Modal visible={paused} onRequestClose={() => setPaused(false)} title="일시정지">
        <Button label="이어하기" onPress={() => setPaused(false)} />
        <Button
          label="홈으로"
          variant="secondary"
          onPress={() => {
            setPaused(false);
            nav.navigate('Home', {});
          }}
        />
      </Modal>

      <Modal
        visible={state.status === 'over' && !state.reviveUsed}
        onRequestClose={() => nav.navigate('Home', {})}
        title="아쉬워요…"
      >
        <Button
          label="광고 보고 부활 (1회)"
          onPress={async () => {
            const ok = await toss.showRewardedAd('revive');
            if (ok) dispatch({ type: 'REVIVE' });
          }}
        />
        <Button label="홈으로" variant="secondary" onPress={() => nav.navigate('Home', {})} />
      </Modal>

      <Modal
        visible={state.status === 'cleared'}
        onRequestClose={() => nav.navigate('Home', {})}
        title="클리어! 🎉"
      >
        <Button
          label="다음 레벨"
          onPress={() =>
            nav.replace('Play', { level: String(level + 1), themeId, seed: `${seed}-next` })
          }
        />
        <Button label="홈으로" variant="secondary" onPress={() => nav.navigate('Home', {})} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  boardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
});
