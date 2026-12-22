import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PriorityBadge from '@/components/PriorityBadge';
import { cardShadow, colors, radius, spacing } from '@/constants/theme';
import type { Task } from '@/types/task';
import { deadlineLabel, formatDeadline, isOverdue } from '@/utils/tasks';

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
}

export default function TaskCard({ task, onPress }: TaskCardProps) {
  const overdue = isOverdue(task);

  return (
    <Pressable
      onPress={() => onPress(task)}
      style={({ pressed }) => [
        styles.card,
        overdue && styles.cardOverdue,
        pressed && styles.cardPressed,
      ]}>
      <Ionicons
        name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
        size={26}
        color={task.completed ? colors.success : colors.lightBlue}
      />
      <View style={styles.body}>
        <Text
          style={[styles.title, task.completed && styles.titleCompleted]}
          numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={styles.category} numberOfLines={1}>
          {task.category}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons
            name="calendar-outline"
            size={15}
            color={overdue ? colors.danger : colors.textMuted}
          />
          <Text style={[styles.deadline, overdue && styles.deadlineOverdue]}>
            {formatDeadline(task.deadline)} · {deadlineLabel(task)}
          </Text>
        </View>
      </View>
      <PriorityBadge priority={task.priority} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.lightBlue,
    padding: spacing.md,
    ...cardShadow,
  },
  cardOverdue: {
    borderLeftColor: colors.danger,
  },
  cardPressed: {
    opacity: 0.75,
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  titleCompleted: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  category: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  deadline: {
    fontSize: 13,
    color: colors.textMuted,
    flexShrink: 1,
  },
  deadlineOverdue: {
    color: colors.danger,
    fontWeight: '700',
  },
});
