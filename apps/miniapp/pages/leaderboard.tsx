import { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../src/api/client';
import { colors, font, radius, spacing } from '../src/design/tokens';

export default function LeaderboardScreen() {
  const [data, setData] = useState<{ entries: { rank: number; nickname: string; score: number }[] } | null>(null);
  useEffect(() => {
    api.leaderboard().then(setData).catch(() => setData({ entries: [] }));
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>일일 랭킹</Text>
        {data?.entries.length === 0 ? (
          <Text style={styles.empty}>아직 기록이 없어요. 첫 플레이를 해보세요!</Text>
        ) : null}
        {data?.entries.map((e) => (
          <View key={e.rank} style={styles.row}>
            <Text style={styles.rank}>{e.rank}</Text>
            <Text style={styles.name}>{e.nickname}</Text>
            <Text style={styles.score}>{e.score.toLocaleString('ko-KR')}점</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.sm },
  title: { fontSize: font.size.xxl, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  empty: { fontSize: font.size.md, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  rank: { width: 32, fontSize: font.size.md, fontWeight: '700', color: colors.toss },
  name: { flex: 1, fontSize: font.size.md, color: colors.text },
  score: { fontSize: font.size.md, fontWeight: '700', color: colors.text },
});
