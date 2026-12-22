import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import FilterChips, { type FilterOption } from '@/components/FilterChips';
import SearchBar from '@/components/SearchBar';
import StateView from '@/components/StateView';
import TaskCard from '@/components/TaskCard';
import { cardShadow, colors, radius, spacing } from '@/constants/theme';
import { ApiError, getTasks } from '@/services/api';
import type { Priority, Task } from '@/types/task';

type StatusFilter = 'all' | 'todo' | 'completed';
type PriorityFilter = 'all' | Priority;

const STATUS_OPTIONS: FilterOption<StatusFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS: FilterOption<PriorityFilter>[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');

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

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = query === '' || task.title.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' ? task.completed : !task.completed);
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  return (
    <StateView loading={loading} error={error} onRetry={loadTasks}>
      <View style={styles.container}>
        <Text style={styles.count}>
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} in total
        </Text>

        <SearchBar value={search} onChangeText={setSearch} placeholder="Search a task" />

        <FilterChips options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
        <FilterChips
          options={PRIORITY_OPTIONS}
          value={priorityFilter}
          onChange={setPriorityFilter}
        />

        <FlatList
          data={visibleTasks}
          keyExtractor={(task) => String(task.id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={(t) => router.push({ pathname: '/task/[id]', params: { id: t.id } })}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No task found"
              message="Try a different search or change the filters."
            />
          }
        />

        <Pressable style={styles.addButton} onPress={() => router.push('/task/form')}>
          <Ionicons name="add" size={22} color={colors.white} />
          <Text style={styles.addButtonText}>New task</Text>
        </Pressable>
      </View>
    </StateView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  count: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMuted,
  },
  listContent: {
    paddingBottom: spacing.sm,
    flexGrow: 1,
  },
  separator: {
    height: spacing.md,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    ...cardShadow,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
