import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors, font, radius, spacing } from '../design/tokens';

type Props = {
  level: number;
  score: number;
  remainingMs: number;
  totalMs: number;
  onPause: () => void;
};

function format(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function PlayHeader({ level, score, remainingMs, totalMs, onPause }: Props) {
  const pct = Math.max(0, Math.min(1, remainingMs / totalMs));
  const danger = pct < 0.2;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.level}>레벨 {level}</Text>
        <Text style={styles.score}>{score.toLocaleString('ko-KR')}점</Text>
        <Pressable onPress={onPause} hitSlop={8} style={styles.pauseBtn}>
          <Text style={styles.pauseTxt}>⏸</Text>
        </Pressable>
      </View>
      <View style={styles.barBg}>
        <View
          style={[
            styles.barFill,
            { width: `${pct * 100}%`, backgroundColor: danger ? colors.warning : colors.toss },
          ]}
        />
      </View>
      <Text style={[styles.time, danger && { color: colors.warning }]}>{format(remainingMs)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  level: { fontSize: font.size.lg, fontWeight: '700', color: colors.text },
  score: { fontSize: font.size.lg, fontWeight: '700', color: colors.toss },
  pauseBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseTxt: { fontSize: 16 },
  barBg: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: radius.pill },
  time: {
    fontSize: font.size.sm,
    color: colors.textSecondary,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
