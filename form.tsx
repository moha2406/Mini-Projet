import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import FilterChips, { type FilterOption } from '@/components/FilterChips';
import StateView from '@/components/StateView';
import { cardShadow, colors, radius, spacing } from '@/constants/theme';
import { ApiError, createTask, getTask, updateTask } from '@/services/api';
import { PRIORITY_LABELS, type Priority } from '@/types/task';
import { parseDeadlineInput, toDeadlineInput } from '@/utils/tasks';

const PRIORITY_OPTIONS: FilterOption<Priority>[] = (
  Object.keys(PRIORITY_LABELS) as Priority[]
).map((priority) => ({ value: priority, label: PRIORITY_LABELS[priority] }));

interface FormErrors {
  title?: string;
  category?: string;
  deadline?: string;
}

export default function TaskFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editingId = id ? Number(id) : null;
  const isEditing = editingId !== null && !Number.isNaN(editingId);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [deadlineInput, setDeadlineInput] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [completed, setCompleted] = useState(false);

  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const loadTask = useCallback(async () => {
    if (!isEditing || editingId === null) return;
    setLoading(true);
    setLoadError(null);
    try {
      const task = await getTask(editingId);
      setTitle(task.title);
      setCategory(task.category);
      setDeadlineInput(toDeadlineInput(task.deadline));
      setPriority(task.priority);
      setCompleted(task.completed);
    } catch (err) {
      setLoadError(err instanceof ApiError ? err.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }, [isEditing, editingId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  function validate(): { errors: FormErrors; deadline: string | null } {
    const nextErrors: FormErrors = {};
    if (title.trim() === '') nextErrors.title = 'Title is required.';
    if (category.trim() === '') nextErrors.category = 'Module is required.';
    const deadline = parseDeadlineInput(deadlineInput);
    if (!deadline) {
      nextErrors.deadline = 'Enter a valid date as DD/MM/YYYY.';
    }
    return { errors: nextErrors, deadline };
  }

  async function handleSave() {
    if (saving) return;
    const { errors: nextErrors, deadline } = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !deadline) return;

    setSaving(true);
    try {
      const input = {
        title: title.trim(),
        category: category.trim(),
        deadline,
        priority,
        completed,
      };
      if (isEditing && editingId !== null) {
        await updateTask(editingId, input);
      } else {
        await createTask(input);
      }
      router.back();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof ApiError ? err.message : 'Could not save the task.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <StateView loading={loading} error={loadError} onRetry={loadTask}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{isEditing ? 'Edit task' : 'New task'}</Text>
        <Text style={styles.subtitle}>All fields are required.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Revise React Native"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
          />
          {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}

          <Text style={styles.label}>Module</Text>
          <TextInput
            style={[styles.input, errors.category && styles.inputError]}
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. Mobile Development"
            placeholderTextColor={colors.textMuted}
            returnKeyType="next"
          />
          {errors.category ? <Text style={styles.errorText}>{errors.category}</Text> : null}

          <Text style={styles.label}>Deadline (DD/MM/YYYY)</Text>
          <TextInput
            style={[styles.input, errors.deadline && styles.inputError]}
            value={deadlineInput}
            onChangeText={setDeadlineInput}
            placeholder="e.g. 20/12/2026"
            placeholderTextColor={colors.textMuted}
            keyboardType="numbers-and-punctuation"
            returnKeyType="done"
          />
          {errors.deadline ? <Text style={styles.errorText}>{errors.deadline}</Text> : null}

          <Text style={styles.label}>Priority</Text>
          <FilterChips options={PRIORITY_OPTIONS} value={priority} onChange={setPriority} />
        </View>

        <Pressable
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark" size={20} color={colors.white} />
              <Text style={styles.saveButtonText}>Save</Text>
            </>
          )}
        </Pressable>

        <Pressable
          style={[styles.cancelButton, saving && styles.buttonDisabled]}
          onPress={() => router.back()}
          disabled={saving}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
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
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: -spacing.sm,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...cardShadow,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    marginTop: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    fontSize: 13,
    color: colors.danger,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    minHeight: 52,
    ...cardShadow,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingVertical: spacing.md,
  },
  cancelButtonText: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
