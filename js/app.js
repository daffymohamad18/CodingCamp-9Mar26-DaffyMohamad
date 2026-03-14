// Application State
const state = {
  userName: "",
  theme: "light",
  timerDuration: 25,
  timer: {
    remaining: 1500,
    running: false,
    intervalId: null
  },
  tasks: [],
  links: []
};

// Entry point
function initApp() {
  let theme = "light";
  let userName = "";
  let timerDuration = 25;
  let tasks = [];
  let links = [];

  try {
    const storedTheme = localStorage.getItem("pd_theme");
    if (storedTheme !== null) theme = storedTheme;
  } catch (e) { /* storage unavailable, use default */ }

  try {
    const storedUserName = localStorage.getItem("pd_userName");
    if (storedUserName !== null) userName = storedUserName;
  } catch (e) { /* storage unavailable, use default */ }

  try {
    const storedDuration = localStorage.getItem("pd_timerDuration");
    if (storedDuration !== null) timerDuration = JSON.parse(storedDuration);
  } catch (e) { /* storage unavailable or unparseable, use default */ }

  try {
    const storedTasks = localStorage.getItem("pd_tasks");
    if (storedTasks !== null) tasks = JSON.parse(storedTasks);
  } catch (e) { /* storage unavailable or unparseable, use default */ }

  try {
    const storedLinks = localStorage.getItem("pd_links");
    if (storedLinks !== null) links = JSON.parse(storedLinks);
  } catch (e) { /* storage unavailable or unparseable, use default */ }

  state.theme = theme;
  state.userName = userName;
  state.timerDuration = timerDuration;
  state.tasks = tasks;
  state.links = links;
  state.timer.remaining = timerDuration * 60;
  state.timer.running = false;
  state.timer.intervalId = null;

  renderGreeting();
  renderTimer();
  renderTasks();
  startClockTick();

  const nameInput = document.getElementById("name-input");
  const nameSaveBtn = document.getElementById("name-save");
  if (nameSaveBtn && nameInput) {
    nameSaveBtn.addEventListener("click", function () {
      handleNameSave(nameInput.value);
    });
  }
}

// --- Greeting Widget ---

function getGreetingPhrase(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function renderGreeting() {
  const section = document.getElementById("greeting");
  if (!section) return;

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const phrase = getGreetingPhrase(now.getHours());

  let timeEl = section.querySelector(".time");
  let dateEl = section.querySelector(".date");
  let phraseEl = section.querySelector(".phrase");

  if (!timeEl) {
    timeEl = document.createElement("p");
    timeEl.className = "time";
    section.appendChild(timeEl);
  }
  if (!dateEl) {
    dateEl = document.createElement("p");
    dateEl.className = "date";
    section.appendChild(dateEl);
  }
  if (!phraseEl) {
    phraseEl = document.createElement("p");
    phraseEl.className = "phrase";
    section.appendChild(phraseEl);
  }

  timeEl.textContent = timeStr;
  dateEl.textContent = dateStr;

  if (state.userName) {
    phraseEl.textContent = phrase + ", " + state.userName + "!";
  } else {
    phraseEl.textContent = phrase + "!";
  }
}

function handleNameSave(name) {
  const trimmed = name.trim();
  if (trimmed) {
    state.userName = trimmed;
    try { localStorage.setItem("pd_userName", trimmed); } catch (e) { /* storage unavailable */ }
  } else {
    state.userName = "";
    try { localStorage.removeItem("pd_userName"); } catch (e) { /* storage unavailable */ }
  }
  renderGreeting();
}

function startClockTick() {
  setInterval(renderGreeting, 1000);
}

// --- Timer Widget ---

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function startTimer() {
  if (state.timer.running) return; // guard: already running
  state.timer.running = true;
  state.timer.intervalId = setInterval(handleTimerTick, 1000);
}

function stopTimer() {
  clearInterval(state.timer.intervalId);
  state.timer.intervalId = null;
  state.timer.running = false;
}

function resetTimer() {
  stopTimer();
  state.timer.remaining = state.timerDuration * 60;
  const displayEl = document.querySelector("#timer .display");
  if (displayEl) displayEl.textContent = formatTime(state.timer.remaining);
  const msgEl = document.querySelector("#timer .timer-complete-msg");
  if (msgEl) msgEl.textContent = "";
}

function handleTimerTick() {
  if (state.timer.remaining > 0) {
    state.timer.remaining -= 1;
    const displayEl = document.querySelector("#timer .display");
    if (displayEl) displayEl.textContent = formatTime(state.timer.remaining);
  } else {
    stopTimer();
    // Show a visible completion message in the timer section
    const section = document.getElementById("timer");
    if (section) {
      let msgEl = section.querySelector(".timer-complete-msg");
      if (!msgEl) {
        msgEl = document.createElement("p");
        msgEl.className = "timer-complete-msg";
        section.appendChild(msgEl);
      }
      msgEl.textContent = "Time's up! Great work.";
    }
  }
}

function handleDurationChange(minutes) {
  const parsed = parseInt(minutes, 10);
  const errorEl = document.querySelector("#timer .duration-error");

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) {
    if (errorEl) errorEl.textContent = "Please enter a whole number between 1 and 99.";
    return; // no state change
  }

  // Valid input: update state, persist, reset timer
  state.timerDuration = parsed;
  try { localStorage.setItem("pd_timerDuration", parsed); } catch (e) { /* storage unavailable */ }
  if (errorEl) errorEl.textContent = "";
  resetTimer();
}

function renderTimer() {
  const section = document.getElementById("timer");
  if (!section) return;

  // Create display element if not present
  let displayEl = section.querySelector(".display");
  if (!displayEl) {
    displayEl = document.createElement("div");
    displayEl.className = "display";
    section.appendChild(displayEl);
  }
  displayEl.textContent = formatTime(state.timer.remaining);

  // Create controls if not present
  let controlsEl = section.querySelector(".controls");
  if (!controlsEl) {
    controlsEl = document.createElement("div");
    controlsEl.className = "controls";

    const startBtn = document.createElement("button");
    startBtn.id = "timer-start";
    startBtn.textContent = "Start";
    startBtn.addEventListener("click", startTimer);

    const stopBtn = document.createElement("button");
    stopBtn.id = "timer-stop";
    stopBtn.textContent = "Stop";
    stopBtn.addEventListener("click", stopTimer);

    const resetBtn = document.createElement("button");
    resetBtn.id = "timer-reset";
    resetBtn.textContent = "Reset";
    resetBtn.addEventListener("click", resetTimer);

    controlsEl.appendChild(startBtn);
    controlsEl.appendChild(stopBtn);
    controlsEl.appendChild(resetBtn);
    section.appendChild(controlsEl);
  }

  // Create duration input group if not present
  let durationGroup = section.querySelector(".duration-group");
  if (!durationGroup) {
    durationGroup = document.createElement("div");
    durationGroup.className = "duration-group";

    const label = document.createElement("label");
    label.setAttribute("for", "timer-duration-input");
    label.textContent = "Duration (min):";

    const input = document.createElement("input");
    input.type = "number";
    input.id = "timer-duration-input";
    input.min = "1";
    input.max = "99";
    input.value = state.timerDuration;

    const setBtn = document.createElement("button");
    setBtn.id = "timer-duration-set";
    setBtn.textContent = "Set";
    setBtn.addEventListener("click", function () {
      handleDurationChange(input.value);
    });

    const errorEl = document.createElement("span");
    errorEl.className = "duration-error";
    errorEl.setAttribute("aria-live", "polite");

    durationGroup.appendChild(label);
    durationGroup.appendChild(input);
    durationGroup.appendChild(setBtn);
    durationGroup.appendChild(errorEl);
    section.appendChild(durationGroup);
  }
}

// --- To-Do List Widget ---

function createTask(text) {
  const id = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now().toString();
  return { id, text, done: false, createdAt: Date.now() };
}

function saveTasks() {
  try {
    localStorage.setItem("pd_tasks", JSON.stringify(state.tasks));
  } catch (e) { /* storage unavailable */ }
}

function renderTasks() {
  const section = document.getElementById("todo");
  if (!section) return;

  // Remove existing task list if present
  const existing = section.querySelector(".task-list");
  if (existing) existing.remove();

  // Build or reuse the add-task input group
  if (!section.querySelector(".add-task-group")) {
    const addGroup = document.createElement("div");
    addGroup.className = "add-task-group";

    const input = document.createElement("input");
    input.type = "text";
    input.id = "add-task-input";
    input.placeholder = "New task…";
    input.setAttribute("aria-label", "New task description");
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") handleAddTask(input.value);
    });

    const addBtn = document.createElement("button");
    addBtn.id = "add-task-btn";
    addBtn.textContent = "Add";
    addBtn.addEventListener("click", function () {
      handleAddTask(input.value);
    });

    const errorEl = document.createElement("span");
    errorEl.className = "add-task-error";
    errorEl.setAttribute("aria-live", "polite");

    addGroup.appendChild(input);
    addGroup.appendChild(addBtn);
    addGroup.appendChild(errorEl);
    section.appendChild(addGroup);
  }

  const ul = document.createElement("ul");
  ul.className = "task-list";

  state.tasks.forEach(function (task) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    // Toggle checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Toggle task");
    checkbox.addEventListener("change", function () {
      handleToggleTask(task.id);
    });

    // Task text
    const span = document.createElement("span");
    span.textContent = task.text;

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", "Delete task");
    deleteBtn.addEventListener("click", function () {
      handleDeleteTask(task.id);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    ul.appendChild(li);
  });

  section.appendChild(ul);
}

function handleToggleTask(id) {
  const task = state.tasks.find(function (t) { return t.id === id; });
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  renderTasks();
}

function handleDeleteTask(id) {
  state.tasks = state.tasks.filter(function (t) { return t.id !== id; });
  saveTasks();
  renderTasks();
}

function isDuplicate(text, excludeId) {
  const normalizedText = text.trim().toLowerCase();
  for (let i = 0; i < state.tasks.length; i++) {
    const task = state.tasks[i];
    if (task.id === excludeId) continue;
    if (task.text.trim().toLowerCase() === normalizedText) return true;
  }
  return false;
}

function handleAddTask(text) {
  const trimmed = text.trim();
  if (trimmed === "") return;

  const section = document.getElementById("todo");
  const errorEl = section ? section.querySelector(".add-task-error") : null;

  if (isDuplicate(trimmed, null)) {
    if (errorEl) errorEl.textContent = "Task already exists";
    return;
  }

  if (errorEl) errorEl.textContent = "";

  const task = createTask(trimmed);
  state.tasks.push(task);
  saveTasks();
  renderTasks();

  // Clear the input after re-render
  const input = document.getElementById("add-task-input");
  if (input) input.value = "";
}

document.addEventListener("DOMContentLoaded", initApp);
