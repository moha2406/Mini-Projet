import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import { PRIORITY_LABELS, type Priority } from '@/types/task';

const BADGE_STYLES: Record<Priority, { backgroundColor: string; color: string }> = {
  low: { backgroundColor: colors.lightBlueSoft, color: colors.navyLight },
  medium: { backgroundColor: colors.warningSoft, color: '#9A6414' },
  high: { backgroundColor: colors.dangerSoft, color: colors.danger },
};

export default function PriorityBadge({ priority }: { priority: Priority }) {
  const style = BADGE_STYLES[priority];
  return (
    <View style={[styles.badge, { backgroundColor: style.backgroundColor }]}>
      <Text style={[styles.text, { color: style.color }]}>{PRIORITY_LABELS[priority]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
