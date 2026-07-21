// ---- STATE ----
// Every todo is an object: { id, text, completed }
// This array is the single source of truth. The UI is always
// just a reflection of whatever is in here.
let todos = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

// ---- DOM REFERENCES ----
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const countEl = document.getElementById('count');
const emptyState = document.getElementById('empty-state');
const filterButtons = document.querySelectorAll('.filter');

// ---- ADD ----
form.addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading
  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: Date.now(),      // simple unique id
    text,
    completed: false,
  });

  input.value = '';
  render();
});

// ---- TOGGLE + DELETE ----
// One listener on the list (event delegation) instead of one
// per item — works even for items added after the page loads.
list.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.classList.contains('check')) {
    todos = todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    render();
  }

  if (e.target.classList.contains('delete')) {
    todos = todos.filter(todo => todo.id !== id);
    render();
  }
});

// ---- FILTER ----
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

function getVisibleTodos() {
  if (currentFilter === 'active') return todos.filter(t => !t.completed);
  if (currentFilter === 'completed') return todos.filter(t => t.completed);
  return todos;
}

// ---- RENDER ----
// Wipes the list and rebuilds it from `todos` every time
// something changes. This keeps the UI and the data in sync
// without having to track individual DOM edits by hand.
function render() {
  const visible = getVisibleTodos();
  list.innerHTML = '';

  visible.forEach(todo => {
    const li = document.createElement('li');
    li.dataset.id = todo.id;
    if (todo.completed) li.classList.add('completed');

    li.innerHTML = `
      <span class="check">${todo.completed ? '✓' : ''}</span>
      <span class="text">${escapeHTML(todo.text)}</span>
      <button class="delete" aria-label="Delete task">Delete</button>
    `;

    list.appendChild(li);
  });

  const remaining = todos.filter(t => !t.completed).length;
  countEl.textContent = `${remaining} item${remaining === 1 ? '' : 's'} left`;

  emptyState.classList.toggle('visible', visible.length === 0);
}

// Prevents typed HTML/script from being injected into the page
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Initial paint
render();

// ---- WANT TASKS TO SURVIVE A REFRESH? ----
// Swap the in-memory array for localStorage when you run this
// file on your own machine (outside Claude's preview):
//
//   todos = JSON.parse(localStorage.getItem('todos')) || [];
//   // then call localStorage.setItem('todos', JSON.stringify(todos))
//   // at the end of render(), so every change gets saved.