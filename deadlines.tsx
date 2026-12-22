import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import StateView from '@/components/StateView';
import TaskCard from '@/components/TaskCard';
import { colors, spacing } from '@/constants/theme';
import { ApiError, getTasks } from '@/services/api';
import type { Task } from '@/types/task';
import { formatDeadline, isOverdue, sortByDeadline } from '@/utils/tasks';

interface DeadlineSection {
  title: string;
  data: Task[];
  overdue: boolean;
}

export default function DeadlinesScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTasks(await getTasks());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [loadTasks]),
  );

  const sections = useMemo<DeadlineSection[]>(() => {
    const sorted = sortByDeadline(tasks);
    const result: DeadlineSection[] = [];

    const overdueTasks = sorted.filter((task) => isOverdue(task));
    if (overdueTasks.length > 0) {
      result.push({ title: 'Overdue', data: overdueTasks, overdue: true });
    }

    const byDate = new Map<string, Task[]>();
    for (const task of sorted) {
      if (isOverdue(task)) continue;
      const group = byDate.get(task.deadline) ?? [];
      group.push(task);
      byDate.set(task.deadline, group);
    }
    for (const [deadline, group] of byDate) {
      result.push({ title: formatDeadline(deadline), data: group, overdue: false });
    }

    return result;
  }, [tasks]);

  return (
    <StateView loading={loading} error={error} onRetry={loadTasks}>
      <SectionList
        sections={sections}
        keyExtractor={(task) => String(task.id)}
        contentContainerStyle={styles.container}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionTitle, section.overdue && styles.sectionTitleOverdue]}>
            {section.title}
            {section.overdue ? ` (${section.data.length})` : ''}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemWrapper}>
            <TaskCard
              task={item}
              onPress={(t) => router.push({ pathname: '/task/[id]', params: { id: t.id } })}
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No deadlines"
            message="Create your first task from the Tasks tab."
          />
        }
      />
    </StateView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitleOverdue: {
    color: colors.danger,
  },
  itemWrapper: {
    marginBottom: spacing.md,
  },
});
