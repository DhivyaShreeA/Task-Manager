const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const emptyMessage = document.getElementById("empty-message");
const formMessage = document.getElementById("form-message");

let tasks = JSON.parse(localStorage.getItem("taskManagerItems") || "[]");
let activeFilter = "All";
let editingId = null;

document.getElementById("today-date").textContent =
  new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

function saveTasks() {
  localStorage.setItem("taskManagerItems", JSON.stringify(tasks));
}

function updateSummary() {
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  document.getElementById("total-count").textContent = tasks.length;
  document.getElementById("pending-count").textContent = pending;
  document.getElementById("completed-count").textContent = completed;
  document.getElementById("progress-text").textContent = percent + "%";
  document.getElementById("progress-bar").style.width = percent + "%";
}

function renderTasks() {
  taskList.innerHTML = "";
  const searchText = searchInput.value.trim().toLowerCase();

  const shownTasks = tasks.filter(task => {
    const matchesFilter = activeFilter === "All" ||
      (activeFilter === "Pending" && !task.completed) ||
      (activeFilter === "Completed" && task.completed);
    return matchesFilter && task.title.toLowerCase().includes(searchText);
  });

  shownTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = task.completed ? "task-item completed" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task completed");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = task.priority + " priority";
    meta.appendChild(priority);

    if (task.dueDate) {
      const due = document.createElement("span");
      due.textContent = "Due: " + task.dueDate;
      meta.appendChild(due);
    }

    info.append(name, meta);

    const actions = document.createElement("div");
    actions.className = "actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "small-btn";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEdit(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "small-btn delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(editButton, deleteButton);
    item.append(checkbox, info, actions);
    taskList.appendChild(item);
  });

  emptyMessage.hidden = shownTasks.length > 0;
  updateSummary();
}

function startEdit(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  taskTitle.value = task.title;
  taskPriority.value = task.priority;
  taskDate.value = task.dueDate || "";
  editingId = id;
  document.getElementById("submit-button").textContent = "Save changes";
  taskTitle.focus();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskTitle.value.trim();

  if (!title) {
    formMessage.textContent = "Please enter a task name.";
    return;
  }

  if (editingId !== null) {
    const task = tasks.find(item => item.id === editingId);
    if (task) {
      task.title = title;
      task.priority = taskPriority.value;
      task.dueDate = taskDate.value;
    }
    editingId = null;
    document.getElementById("submit-button").textContent = "Add task";
  } else {
    tasks.push({
      id: Date.now(),
      title,
      priority: taskPriority.value,
      dueDate: taskDate.value,
      completed: false
    });
  }

  formMessage.textContent = "";
  taskForm.reset();
  saveTasks();
  renderTasks();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

searchInput.addEventListener("input", renderTasks);
renderTasks();
