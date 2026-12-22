import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import PriorityBadge from '@/components/PriorityBadge';
import StateView from '@/components/StateView';
import { cardShadow, colors, radius, spacing } from '@/constants/theme';
import { ApiError, deleteTask, getTask, setTaskCompleted } from '@/services/api';
import type { Task } from '@/types/task';
import { deadlineLabel, formatDeadline, isOverdue } from '@/utils/tasks';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTask(await getTask(taskId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask]),
  );

  async function handleToggleCompleted() {
    if (!task || busy) return;
    setBusy(true);
    try {
      setTask(await setTaskCompleted(task.id, !task.completed));
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof ApiError ? err.message : 'Could not update the task.',
      );
    } finally {
      setBusy(false);
    }
  }

  function handleDelete() {
    if (!task || busy) return;
    Alert.alert(
      'Delete task',
      `Are you sure you want to delete "${task.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await deleteTask(task.id);
              router.back();
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof ApiError ? err.message : 'Could not delete the task.',
              );
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  const overdue = task ? isOverdue(task) : false;

  return (
    <StateView loading={loading} error={error} onRetry={loadTask}>
      {task && (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.card}>
            <View style={styles.titleRow}>
              <Ionicons
                name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                size={30}
                color={task.completed ? colors.success : colors.lightBlue}
              />
              <Text style={[styles.title, task.completed && styles.titleCompleted]}>
                {task.title}
              </Text>
            </View>

            <View style={styles.divider} />

            <DetailRow icon="book-outline" label="Module" value={task.category} />
            <DetailRow
              icon="calendar-outline"
              label="Deadline"
              value={`${formatDeadline(task.deadline)} · ${deadlineLabel(task)}`}
              valueColor={overdue ? colors.danger : undefined}
            />
            <View style={styles.row}>
              <Ionicons name="flag-outline" size={20} color={colors.textMuted} />
              <Text style={styles.rowLabel}>Priority</Text>
              <PriorityBadge priority={task.priority} />
            </View>
            <DetailRow
              icon="information-circle-outline"
              label="Status"
              value={task.completed ? 'Completed' : overdue ? 'Overdue' : 'To Do'}
              valueColor={
                task.completed ? colors.success : overdue ? colors.danger : undefined
              }
            />
          </View>

          <Pressable
            style={[styles.primaryButton, busy && styles.buttonDisabled]}
            onPress={handleToggleCompleted}
            disabled={busy}>
            <Ionicons
              name={task.completed ? 'arrow-undo-outline' : 'checkmark'}
              size={20}
              color={colors.white}
            />
            <Text style={styles.primaryButtonText}>
              {task.completed ? 'Reopen task' : 'Mark as completed'}
            </Text>
          </Pressable>

          <View style={styles.actionsRow}>
            <Pressable
              style={[styles.secondaryButton, busy && styles.buttonDisabled]}
              onPress={() =>
                router.push({ pathname: '/task/form', params: { id: task.id } })
              }
              disabled={busy}>
              <Ionicons name="create-outline" size={20} color={colors.navy} />
              <Text style={styles.secondaryButtonText}>Edit</Text>
            </Pressable>

            <Pressable
              style={[styles.deleteButton, busy && styles.buttonDisabled]}
              onPress={handleDelete}
              disabled={busy}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </StateView>
  );
}

function DetailRow({
  icon,
  label,
  value,
  valueColor,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...cardShadow,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: colors.navy,
  },
  titleCompleted: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowLabel: {
    width: 76,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  rowValue: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    ...cardShadow,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.lightBlueSoft,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
  },
  secondaryButtonText: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
  },
  deleteButtonText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
