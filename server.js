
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

app.get('/', (req, res) => {
  res.json({
    message: 'CampusPlanner API is running'
  });
});

app.listen(PORT, () => {
  console.log(`CampusPlanner API running on http://localhost:${PORT}`);
});
