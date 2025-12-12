const api = '/api/tasks';
let tasks = [];
let filter = 'all';
let selectedTaskId = null;

// Timer state
let mode = 'focus';
let durations = { focus: 25 * 60, break: 5 * 60 };
let secondsLeft = durations[mode];
let timerInterval = null;

// DOM
const taskInput = document.getElementById('taskInput');
const estimateInput = document.getElementById('estimate');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const timeDisplay = document.getElementById('timeDisplay');
const timerLabel = document.getElementById('timerLabel');

// Fetch tasks
async function fetchTasks(){
  const res = await fetch(api);
  tasks = await res.json();
  renderTasks();
}

function renderTasks(){
  tasksList.innerHTML = '';
  const filtered = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !t.completed;
    return t.completed;
  });
  filtered.forEach(t => {
    const li = document.createElement('li');
    li.className = t.completed ? 'completed' : '';
    li.innerHTML = `
      <div class="left">
        <input type="checkbox" data-id="${t.id}" ${t.completed ? 'checked' : ''} />
        <div>
          <div class="title">${escapeHtml(t.title)}</div>
          <div class="meta">${t.estimatedMinutes} min • ${new Date(t.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div>
        <button data-act="focus" data-id="${t.id}">Focus</button>
        <button data-act="del" data-id="${t.id}">Delete</button>
      </div>
    `;
    tasksList.appendChild(li);
  });
}

// Escape helper
function escapeHtml(s){
  return s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// Add task
addBtn.addEventListener('click', async () => {
  const title = taskInput.value.trim();
  const estimatedMinutes = Number(estimateInput.value) || 25;
  if (!title) return alert('Enter a task');
  const res = await fetch(api, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ title, estimatedMinutes }) });
  if (res.ok){ taskInput.value=''; estimateInput.value=25; await fetchTasks(); }
});

// Task interactions
tasksList.addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  const act = e.target.dataset.act;
  if (act === 'del'){
    await fetch(`${api}/${id}`, { method: 'DELETE' });
    await fetchTasks();
    return;
  }
  if (act === 'focus'){
    selectedTaskId = id;
    const t = tasks.find(x => x.id === id);
    durations.focus = (t?.estimatedMinutes || 25) * 60;
    secondsLeft = durations.focus;
    mode = 'focus';
    updateTimerDisplay();
    alert('Selected task: ' + t.title);
    return;
  }
});

// Checkbox toggle (complete)
tasksList.addEventListener('change', async (e) => {
  if (e.target.type === 'checkbox'){
    const id = e.target.dataset.id;
    const completed = e.target.checked;
    await fetch(`${api}/${id}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ completed }) });
    await fetchTasks();
  }
});

// Filters
document.querySelectorAll('.filters button').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filter = btn.dataset.filter;
  renderTasks();
}));

// Timer controls
startBtn.addEventListener('click', () => {
  if (timerInterval) return; // already running
  timerInterval = setInterval(() => {
    secondsLeft--;
    if (secondsLeft <= 0){
      clearInterval(timerInterval); timerInterval = null;
      // switch mode
      if (mode === 'focus'){
        mode = 'break';
        secondsLeft = durations.break;
        timerLabel.textContent = 'Break';
        alert('Focus session completed! Take a short break.');
      } else {
        mode = 'focus';
        secondsLeft = durations.focus;
        timerLabel.textContent = 'Focus';
        alert('Break over. Back to focus!');
      }
    }
    updateTimerDisplay();
  }, 1000);
});

pauseBtn.addEventListener('click', () => {
  if (timerInterval){ clearInterval(timerInterval); timerInterval = null; }
});

resetBtn.addEventListener('click', () => {
  if (timerInterval){ clearInterval(timerInterval); timerInterval = null; }
  secondsLeft = durations[mode];
  updateTimerDisplay();
});

// Mode buttons
document.querySelectorAll('.mode').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.mode').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  mode = btn.dataset.mode;
  secondsLeft = durations[mode];
  timerLabel.textContent = mode === 'focus' ? 'Focus' : 'Break';
  updateTimerDisplay();
}));

function updateTimerDisplay(){
  const m = Math.floor(secondsLeft / 60).toString().padStart(2,'0');
  const s = (secondsLeft % 60).toString().padStart(2,'0');
  timeDisplay.textContent = `${m}:${s}`;
}

// initialize
fetchTasks();
updateTimerDisplay();

// --- Dark Mode ---
const darkToggleBtn = document.createElement('button');
darkToggleBtn.textContent = '🌙 Dark Mode';
darkToggleBtn.id = 'darkToggle';
darkToggleBtn.style.marginLeft = '10px';
darkToggleBtn.style.cursor = 'pointer';
document.querySelector('header')?.appendChild(darkToggleBtn);

// Load dark mode preference from localStorage
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark');
}

// Toggle dark mode on button click
darkToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('darkMode', isDark);
});
