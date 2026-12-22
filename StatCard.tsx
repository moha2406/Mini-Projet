import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, radius, spacing } from '@/constants/theme';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: keyof typeof Ionicons.glyphMap;
  accent?: string;
  accentSoft?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  accent = colors.lightBlue,
  accentSoft = colors.lightBlueSoft,
}: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconBubble, { backgroundColor: accentSoft }]}>
        <Ionicons name={icon} size={20} color={accent} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    ...cardShadow,
  },
  iconBubble: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  value: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.navy,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
});
