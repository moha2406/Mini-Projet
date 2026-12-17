
const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

let nextId = 9;

let tasks = [
  {
    id: 1,
    title: 'Revise React Native',
    category: 'Mobile Development',
    deadline: '2026-12-12',
    priority: 'medium',
    completed: false
  },
  {
    id: 2,
    title: 'DevOps report',
    category: 'DevOps',
    deadline: '2026-12-09',
    priority: 'high',
    completed: false
  },
  {
    id: 3,
    title: 'JavaScript exercises',
    category: 'Web Development',
    deadline: '2026-12-08',
    priority: 'medium',
    completed: true
  },
  {
    id: 4,
    title: 'Prepare Networks exam',
    category: 'Networks',
    deadline: '2026-12-14',
    priority: 'high',
    completed: false
  },
  {
    id: 5,
    title: 'Machine Learning project',
    category: 'Machine Learning',
    deadline: '2026-12-16',
    priority: 'medium',
    completed: false
  },
  {
    id: 6,
    title: 'SQL assignment',
    category: 'Databases',
    deadline: '2026-12-05',
    priority: 'low',
    completed: true
  },
  {
    id: 7,
    title: 'English presentation',
    category: 'English',
    deadline: '2026-12-18',
    priority: 'low',
    completed: false
  },
  {
    id: 8,
    title: 'Algorithms revision',
    category: 'Algorithms',
    deadline: '2026-12-06',
    priority: 'high',
    completed: true
  }
];

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

const validateTask = (data) => {
  const { title, category, deadline, priority } = data;

  if (
    typeof title !== 'string' || !title.trim() ||
    typeof category !== 'string' || !category.trim() ||
    typeof deadline !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
    !['low', 'medium', 'high'].includes(priority)
  ) {
    return false;
  }

  return true;
};

app.get('/', (req, res) => {
  res.json({
    message: 'CampusPlanner API is running'
  });
});

app.get('/tasks', (req, res) => {
  res.json(tasks);
});

app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: 'Invalid task ID'
    });
  }

  const task = tasks.find(task => task.id === id);

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  res.json(task);
});

app.post('/tasks', (req, res) => {
  if (!validateTask(req.body)) {
    return res.status(400).json({
      message: 'Invalid task data'
    });
  }

  const newTask = {
    id: nextId++,
    title: req.body.title.trim(),
    category: req.body.category.trim(),
    deadline: req.body.deadline,
    priority: req.body.priority,
    completed: false
  };

  tasks.push(newTask);

  res.status(201).json(newTask);
});

app.put('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  if (
    !validateTask(req.body) ||
    typeof req.body.completed !== 'boolean'
  ) {
    return res.status(400).json({
      message: 'Invalid task data'
    });
  }

  tasks[taskIndex] = {
    id,
    title: req.body.title.trim(),
    category: req.body.category.trim(),
    deadline: req.body.deadline,
    priority: req.body.priority,
    completed: req.body.completed
  };

  res.json(tasks[taskIndex]);
});

app.patch('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(task => task.id === id);

  if (!task) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  const allowedFields = ['title', 'category', 'deadline', 'priority', 'completed'];
  const fields = Object.keys(req.body);

  if (
    fields.length === 0 ||
    fields.some(field => !allowedFields.includes(field))
  ) {
    return res.status(400).json({
      message: 'Invalid task data'
    });
  }

  const updatedTask = {
    ...task,
    ...req.body
  };

  if (
    (updatedTask.title !== undefined &&
      (typeof updatedTask.title !== 'string' || !updatedTask.title.trim())) ||
    (updatedTask.category !== undefined &&
      (typeof updatedTask.category !== 'string' || !updatedTask.category.trim())) ||
    (updatedTask.deadline !== undefined &&
      (typeof updatedTask.deadline !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(updatedTask.deadline))) ||
    (updatedTask.priority !== undefined &&
      !['low', 'medium', 'high'].includes(updatedTask.priority)) ||
    (updatedTask.completed !== undefined &&
      typeof updatedTask.completed !== 'boolean')
  ) {
    return res.status(400).json({
      message: 'Invalid task data'
    });
  }

  Object.assign(task, req.body);

  if (task.title) task.title = task.title.trim();
  if (task.category) task.category = task.category.trim();

  res.json(task);
});

app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({
      message: 'Task not found'
    });
  }

  const deletedTask = tasks.splice(taskIndex, 1);

  res.json({
    message: 'Task deleted successfully',
    task: deletedTask[0]
  });
});

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

app.listen(PORT, () => {
  console.log(`CampusPlanner API running on http://localhost:${PORT}`);
});
