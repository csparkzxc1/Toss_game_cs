import { Pressable, Text, View, StyleSheet } from 'react-native';
import { POWERUP_COSTS } from '@sammae/shared';
import { colors, radius, spacing, font } from '../design/tokens';
import { useWalletStore } from '../stores/walletStore';
import { toss } from '../toss';

type Props = {
  onUndo: () => void;
  onDraw: () => void;
  onShuffle: () => void;
  canUndo: boolean;
};

type Btn = { id: 'undo' | 'draw' | 'shuffle'; label: string; emoji: string; cost: number };

const BTNS: Btn[] = [
  { id: 'undo', label: '되돌리기', emoji: '↩️', cost: POWERUP_COSTS.undo },
  { id: 'draw', label: '뽑기', emoji: '🪄', cost: POWERUP_COSTS.draw },
  { id: 'shuffle', label: '섞기', emoji: '🔀', cost: POWERUP_COSTS.shuffle },
];

export function PowerupBar({ onUndo, onDraw, onShuffle, canUndo }: Props) {
  const gems = useWalletStore((s) => s.gems);
  const spend = useWalletStore((s) => s.spend);

  const handle = async (btn: Btn) => {
    const enough = spend(btn.cost);
    if (!enough) {
      const adOk = await toss.showRewardedAd('powerup');
      if (!adOk) return;
    }
    toss.haptic('light');
    if (btn.id === 'undo') onUndo();
    else if (btn.id === 'draw') onDraw();
    else onShuffle();
  };

  return (
    <View style={styles.row}>
      {BTNS.map((btn) => {
        const disabled = btn.id === 'undo' && !canUndo;
        const showAd = gems < btn.cost;
        return (
          <Pressable
            key={btn.id}
            disabled={disabled}
            onPress={() => handle(btn)}
            style={[styles.btn, disabled && styles.btnDisabled]}
          >
            <Text style={styles.emoji}>{btn.emoji}</Text>
            <Text style={styles.label}>{btn.label}</Text>
            <Text style={styles.cost}>{showAd ? '광고 보기' : `💎 ${btn.cost}`}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  btn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  emoji: { fontSize: 26, marginBottom: 2 },
  label: { fontSize: font.size.sm, color: colors.text, fontWeight: '600' },
  cost: { fontSize: font.size.xs, color: colors.textSecondary, marginTop: 2 },
});
