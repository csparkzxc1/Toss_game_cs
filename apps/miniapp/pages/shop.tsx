import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IAP_PRODUCTS } from '@sammae/shared';
import { Button } from '../src/components/Button';
import { api } from '../src/api/client';
import { useWalletStore } from '../src/stores/walletStore';
import { toss } from '../src/toss';
import { colors, font, radius, spacing } from '../src/design/tokens';

export default function Shop() {
  const add = useWalletStore((s) => s.add);

  const handleBuy = async (productId: string) => {
    const r = await toss.pay(productId);
    if (!r) return;
    const verify = await api.verifyIap({ productId, ...r }).catch(() => null);
    if (verify?.gems) add(verify.gems);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>상점</Text>
        {Object.values(IAP_PRODUCTS).map((p) => (
          <View key={p.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{p.label}</Text>
              <Text style={styles.price}>₩{p.priceKrw.toLocaleString('ko-KR')}</Text>
            </View>
            <Button label="구매" onPress={() => handleBuy(p.id)} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.md },
  title: { fontSize: font.size.xxl, fontWeight: '700', color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  label: { fontSize: font.size.md, fontWeight: '600', color: colors.text },
  price: { fontSize: font.size.sm, color: colors.textSecondary, marginTop: 2 },
});
