import { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View, ScrollView } from 'react-native';
import { useNavigation } from '@granite-js/react-native';
import { THEMES } from '@sammae/themes';
import type { LivesState } from '@sammae/shared';
import { Button } from '../src/components/Button';
import { api } from '../src/api/client';
import { colors, font, radius, spacing } from '../src/design/tokens';
import { useWalletStore } from '../src/stores/walletStore';
import { toss } from '../src/toss';
import { claimBonus } from '../src/hooks/useBonusPoints';

export default function HomeScreen() {
  const nav = useNavigation();
  const gems = useWalletStore((s) => s.gems);
  const [lives, setLives] = useState<LivesState | null>(null);
  const [highest, setHighest] = useState(1);

  useEffect(() => {
    api.getLives().then(setLives).catch(() => setLives({ current: 5, max: 5, nextRefillAt: null, unlimitedUntil: null }));

    // Pending IAP reconciliation on every app launch — required by Toss.
    toss.getPendingOrders().then(async (pending) => {
      for (const p of pending) {
        await api.verifyIap(p).catch(() => {});
      }
    });
    claimBonus('attendance').catch(() => {});
  }, []);

  const themesList = Object.values(THEMES);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>삼매경</Text>
        <Text style={styles.subtitle}>같은 이모지 3개를 모아 펑!</Text>

        <View style={styles.statusRow}>
          <View style={styles.statusCard}>
            <Text style={styles.statusEmoji}>❤️</Text>
            <Text style={styles.statusVal}>
              {lives?.unlimitedUntil ? '∞' : `${lives?.current ?? '-'}/${lives?.max ?? 5}`}
            </Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusEmoji}>💎</Text>
            <Text style={styles.statusVal}>{gems}</Text>
          </View>
        </View>

        <Button
          label={`레벨 ${highest} 시작`}
          onPress={() => nav.navigate('Play', { level: String(highest), themeId: 'animal' })}
        />

        <Text style={styles.h2}>일일 도전</Text>
        <DailyCard onPlay={(level, themeId, seed) => nav.navigate('Play', { level: String(level), themeId, seed })} />

        <Text style={styles.h2}>테마</Text>
        <View style={styles.themeGrid}>
          {themesList.map((th) => {
            const locked = th.unlockType === 'level' && (th.unlockValue ?? 0) > highest;
            return (
              <View key={th.id} style={[styles.themeCard, { backgroundColor: th.palette.bg }]}>
                <Text style={styles.themeName}>{th.name}</Text>
                <View style={styles.themePreview}>
                  {th.tiles.slice(0, 4).map((t, i) => (
                    <Text key={i} style={styles.themeEmoji}>{t.emoji}</Text>
                  ))}
                </View>
                <Text style={styles.themeMeta}>
                  {locked ? `🔒 레벨 ${th.unlockValue}에서 해제` : '플레이 가능'}
                </Text>
              </View>
            );
          })}
        </View>

        <Button
          label="상점"
          variant="secondary"
          onPress={() => nav.navigate('Shop', {})}
          style={{ marginTop: spacing.lg }}
        />
        <Button
          label="랭킹"
          variant="secondary"
          onPress={() => nav.navigate('Leaderboard', {})}
          style={{ marginTop: spacing.sm }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function DailyCard({
  onPlay,
}: {
  onPlay: (level: number, themeId: import('@sammae/shared').ThemeId, seed: string) => void;
}) {
  const [d, setD] = useState<{ date: string; level: number; themeId: string; seed: string } | null>(null);
  useEffect(() => {
    api.daily().then((x) => setD({ date: x.date, level: x.level, themeId: x.themeId, seed: x.seed })).catch(() => {});
  }, []);
  if (!d) return null;
  return (
    <View style={[styles.dailyCard]}>
      <Text style={styles.dailyDate}>{d.date}</Text>
      <Text style={styles.dailyTheme}>{(THEMES as Record<string, { name: string }>)[d.themeId]?.name ?? d.themeId} · 레벨 {d.level}</Text>
      <Button label="도전하기" onPress={() => onPlay(d.level, d.themeId as import('@sammae/shared').ThemeId, d.seed)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.md, paddingBottom: spacing.xxl * 2 },
  title: { fontSize: font.size.xxl, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: font.size.md, color: colors.textSecondary },
  statusRow: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
  statusCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  statusEmoji: { fontSize: font.size.xl },
  statusVal: { fontSize: font.size.lg, fontWeight: '700', color: colors.text },
  h2: { fontSize: font.size.lg, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  dailyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  dailyDate: { fontSize: font.size.sm, color: colors.textMuted },
  dailyTheme: { fontSize: font.size.md, fontWeight: '600', color: colors.text },
  themeGrid: { gap: spacing.md },
  themeCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.sm,
  },
  themeName: { fontSize: font.size.md, fontWeight: '700', color: colors.text },
  themePreview: { flexDirection: 'row', gap: spacing.sm },
  themeEmoji: { fontSize: 24 },
  themeMeta: { fontSize: font.size.xs, color: colors.textSecondary },
});
