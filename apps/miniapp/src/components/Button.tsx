import { Pressable, Text, StyleSheet, type ViewStyle } from 'react-native';
import { colors, font, radius, spacing } from '../design/tokens';

type Variant = 'primary' | 'secondary' | 'ghost';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const palette = styles[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        palette,
        disabled && styles.disabled,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={[styles.txt, variant === 'primary' && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.toss },
  secondary: { backgroundColor: colors.surface },
  ghost: { backgroundColor: 'transparent' },
  disabled: { opacity: 0.4 },
  txt: { fontSize: font.size.md, fontWeight: '700', color: colors.text },
});
