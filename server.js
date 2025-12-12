const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'tasks.json');

// --- Middleware: logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Helpers for file-based storage
async function readTasks() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

// --- Routes
app.get('/api/tasks', async (req, res) => {
  const tasks = await readTasks();
  res.json(tasks);
});

app.post('/api/tasks', async (req, res) => {
  const tasks = await readTasks();
  const { title, estimatedMinutes = 25 } = req.body;
  if (!title || typeof title !== 'string') return res.status(400).json({ error: 'Invalid title' });
  const newTask = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
    estimatedMinutes
  };
  tasks.unshift(newTask);
  await writeTasks(tasks);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const tasks = await readTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  tasks[idx] = { ...tasks[idx], ...updates };
  await writeTasks(tasks);
  res.json(tasks[idx]);
});

app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  let tasks = await readTasks();
  const before = tasks.length;
  tasks = tasks.filter(t => t.id !== id);
  if (tasks.length === before) return res.status(404).json({ error: 'Task not found' });
  await writeTasks(tasks);
  res.status(204).end();
});

// fallback
app.use((req, res) => res.status(404).send('Not found'));

app.listen(PORT, () => console.log(`FocusFlow running on http://localhost:${PORT}`));