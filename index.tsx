import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import StatCard from '@/components/StatCard';
import StateView from '@/components/StateView';
import TaskCard from '@/components/TaskCard';
import { cardShadow, colors, radius, spacing } from '@/constants/theme';
import { ApiError, getTasks } from '@/services/api';
import type { Task } from '@/types/task';
import { computeStats, formatProgress, upcomingDeadlines } from '@/utils/tasks';

export default function HomeScreen() {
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

  const stats = computeStats(tasks);
  const upcoming = upcomingDeadlines(tasks, 3);

  return (
    <StateView loading={loading} error={error} onRetry={loadTasks}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.welcome}>Welcome back 👋</Text>
        <Text style={styles.subtitle}>Your university organisation at a glance.</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Overall progress</Text>
            <Text style={styles.progressValue}>{formatProgress(stats.progress)}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${stats.progress}%` }]} />
          </View>
          <Text style={styles.progressCaption}>
            {stats.completed} of {stats.total} tasks completed
          </Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Total" value={stats.total} icon="list-outline" />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon="checkmark-circle-outline"
            accent={colors.success}
            accentSoft={colors.successSoft}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Remaining"
            value={stats.remaining}
            icon="hourglass-outline"
            accent={colors.warning}
            accentSoft={colors.warningSoft}
          />
          <StatCard
            label="Overdue"
            value={stats.overdue}
            icon="alert-circle-outline"
            accent={colors.danger}
            accentSoft={colors.dangerSoft}
          />
        </View>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming deadlines</Text>
          <Pressable onPress={() => router.push('/deadlines')} hitSlop={8}>
            <Text style={styles.sectionLink}>See all</Text>
          </Pressable>
        </View>

        {upcoming.length === 0 ? (
          <EmptyState
            icon="checkmark-done-outline"
            title="Nothing due"
            message="All your tasks are completed. Well done!"
          />
        ) : (
          upcoming.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onPress={(t) => router.push({ pathname: '/task/[id]', params: { id: t.id } })}
            />
          ))
        )}
        <Pressable style={styles.addButton} onPress={() => router.push('/task/form')}>
          <Ionicons name="add" size={22} color={colors.white} />
          <Text style={styles.addButtonText}>New task</Text>
        </Pressable>
      </ScrollView>
    </StateView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  welcome: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    marginTop: -spacing.sm,
  },
  progressCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...cardShadow,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
  },
  progressValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
  },
  progressTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.lightBlue,
  },
  progressCaption: {
    fontSize: 13,
    color: colors.lightBlueSoft,
    marginTop: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
  },
  sectionLink: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.lightBlue,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    ...cardShadow,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
