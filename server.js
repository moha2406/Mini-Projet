const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});
function dateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
let nextId = 9;
let tasks = [
  {
    id: 1,
    title: 'Revise React Native',
    category: 'Mobile Development',
    deadline: dateFromToday(0),
    priority: 'medium',
    completed: false,
  },
  {
    id: 2,
    title: 'DevOps report',
    category: 'DevOps',
    deadline: dateFromToday(-3),
    priority: 'high',
    completed: false,
  },
  {
    id: 3,
    title: 'JavaScript exercises',
    category: 'Web Development',
    deadline: dateFromToday(-4),
    priority: 'medium',
    completed: true,
  },
  {
    id: 4,
    title: 'Prepare Networks exam',
    category: 'Networks',
    deadline: dateFromToday(2),
    priority: 'high',
    completed: false,
  },
  {
    id: 5,
    title: 'Machine Learning project',
    category: 'Machine Learning',
    deadline: dateFromToday(4),
    priority: 'medium',
    completed: false,
  },
  {
    id: 6,
    title: 'SQL assignment',
    category: 'Databases',
    deadline: dateFromToday(-7),
    priority: 'low',
    completed: true,
  },
  {
    id: 7,
    title: 'English presentation',
    category: 'English',
    deadline: dateFromToday(6),
    priority: 'low',
    completed: false,
  },
  {
    id: 8,
    title: 'Algorithms revision',
    category: 'Algorithms',
    deadline: dateFromToday(-6),
    priority: 'high',
    completed: true,
  },
];
const PRIORITIES = ['low', 'medium', 'high'];
function isValidDate(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateTask(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object.';
  }

  const checkRequiredText = (field, label) => {
    if (body[field] === undefined) {
      return partial ? null : `${label} is required.`;
    }
    if (typeof body[field] !== 'string' || body[field].trim() === '') {
      return `${label} is required.`;
    }
    return null;
  };

  let error = checkRequiredText('title', 'Title');
  if (error) return error;

  error = checkRequiredText('category', 'Category');
  if (error) return error;

  if (body.deadline === undefined) {
    if (!partial) return 'Deadline is required.';
  } else if (!isValidDate(body.deadline)) {
    return 'Deadline must be a valid date (YYYY-MM-DD).';
  }

  if (body.priority === undefined) {
    if (!partial) return 'Priority is required.';
  } else if (!PRIORITIES.includes(body.priority)) {
    return 'Priority must be "low", "medium" or "high".';
  }

  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    return 'Completed must be a boolean.';
  }

  return null;
}

function findTask(id) {
  return tasks.find((task) => task.id === Number(id));
}
app.get('/', (req, res) => {
  res.json({
    name: 'CampusPlanner API',
    endpoints: [
      'GET /tasks',
      'GET /tasks/:id',
      'POST /tasks',
      'PUT /tasks/:id',
      'PATCH /tasks/:id',
      'DELETE /tasks/:id',
    ],
  });
});

app.get('/tasks', (req, res) => {
  res.json(tasks);
});

app.get('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  res.json(task);
});

app.post('/tasks', (req, res) => {
  const error = validateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const task = {
    id: nextId++,
    title: req.body.title.trim(),
    category: req.body.category.trim(),
    deadline: req.body.deadline,
    priority: req.body.priority,
    completed: req.body.completed === true,
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.put('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  const error = validateTask(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  task.title = req.body.title.trim();
  task.category = req.body.category.trim();
  task.deadline = req.body.deadline;
  task.priority = req.body.priority;
  task.completed = req.body.completed === true;
  res.json(task);
});

app.patch('/tasks/:id', (req, res) => {
  const task = findTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  const error = validateTask(req.body, { partial: true });
  if (error) {
    return res.status(400).json({ error });
  }
  if (req.body.title !== undefined) task.title = req.body.title.trim();
  if (req.body.category !== undefined) task.category = req.body.category.trim();
  if (req.body.deadline !== undefined) task.deadline = req.body.deadline;
  if (req.body.priority !== undefined) task.priority = req.body.priority;
  if (req.body.completed !== undefined) task.completed = req.body.completed;
  res.json(task);
});

app.delete('/tasks/:id', (req, res) => {
  const index = tasks.findIndex((task) => task.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  const [removed] = tasks.splice(index, 1);
  res.json({ message: 'Task deleted.', task: removed });
});
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  next(err);
});

app.listen(PORT, () => {
  console.log(`CampusPlanner API listening on http://localhost:${PORT}`);
  console.log('Try: GET http://localhost:' + PORT + '/tasks');
});
