
import { StyleSheet, Text, View } from 'react-native';

type Task = {
  id: number;
  title: string;
  module: string;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
};

const tasks: Task[] = [
  { id: 1, title: 'Revise React Native', module: 'Développement mobile', deadline: '2026-12-12', priority: 'medium', completed: false },
  { id: 2, title: 'DevOps report', module: 'DevOps', deadline: '2026-12-09', priority: 'high', completed: false },
  { id: 3, title: 'JavaScript exercises', module: 'Web', deadline: '2026-12-10', priority: 'low', completed: true },
  { id: 4, title: 'Networks exam', module: 'Réseaux', deadline: '2026-12-18', priority: 'high', completed: false },
  { id: 5, title: 'ML project', module: 'Machine Learning', deadline: '2026-12-20', priority: 'high', completed: false },
  { id: 6, title: 'SQL assignment', module: 'Base de données', deadline: '2026-12-08', priority: 'medium', completed: true },
  { id: 7, title: 'English presentation', module: 'Anglais', deadline: '2026-12-22', priority: 'low', completed: false },
  { id: 8, title: 'Algorithms revision', module: 'Algorithmique', deadline: '2026-12-07', priority: 'medium', completed: true },
];

export default function App() {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  const left = total - done;

  let progress = 0;

  if (total !== 0) {
    progress = Math.round((done / total) * 100);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CampusPlanner</Text>

      <Text style={styles.subtitle}>
        Organise tes tâches et tes échéances
      </Text>

      <View style={styles.card}>
        <Text style={styles.progress}>{progress}%</Text>
        <Text style={styles.label}>Progression</Text>

        <Text style={styles.stats}>
          {total} tâches · {done} terminées · {left} restantes
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1F3A5F',
  },

  subtitle: {
    fontSize: 16,
    color: '#5A6B82',
    marginTop: 8,
    textAlign: 'center',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginTop: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },

  progress: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  label: {
    fontSize: 15,
    color: '#5A6B82',
    marginTop: 4,
  },

  stats: {
    fontSize: 15,
    color: '#1F3A5F',
    marginTop: 12,
  },
});
