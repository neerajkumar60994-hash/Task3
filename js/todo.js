const storageKey = "api-lab-todo-tasks";

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

export function initTodoApp() {
  const form = document.querySelector("[data-todo-form]");
  const input = document.querySelector("[data-todo-input]");
  const list = document.querySelector("[data-todo-list]");
  const count = document.querySelector("[data-todo-count]");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));

  if (!form || !input || !list || !count || !filterButtons.length) return;

  let tasks = loadTasks();
  let filter = "all";
  let editingId = null;

  function getFilteredTasks() {
    if (filter === "active") return tasks.filter((task) => !task.completed);
    if (filter === "completed") return tasks.filter((task) => task.completed);
    return tasks;
  }

  function updateCount() {
    const activeCount = tasks.filter((task) => !task.completed).length;
    count.textContent = `${activeCount} active ${activeCount === 1 ? "task" : "tasks"} out of ${tasks.length}`;
  }

  function render() {
    const filtered = getFilteredTasks();
    updateCount();

    if (!filtered.length) {
      list.innerHTML = `
        <li class="todo-empty">
          ${filter === "all" ? "No tasks yet. Add your first item above." : `No ${filter} tasks found.`}
        </li>
      `;
      return;
    }

    list.innerHTML = filtered.map((task) => {
      const dateLabel = new Date(task.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      if (editingId === task.id) {
        return `
          <li class="todo-item ${task.completed ? "is-completed" : ""}">
            <form class="todo-edit-form" data-edit-form data-task-id="${task.id}">
              <div class="todo-edit-row">
                <input type="text" name="task" value="${escapeHtml(task.text)}" aria-label="Edit task">
                <button class="todo-save" type="submit">Save</button>
                <button class="todo-cancel" type="button" data-action="cancel-edit">Cancel</button>
              </div>
            </form>
          </li>
        `;
      }

      return `
        <li class="todo-item ${task.completed ? "is-completed" : ""}" data-task-id="${task.id}">
          <div class="todo-item__row">
            <input class="todo-check" type="checkbox" data-action="toggle" ${task.completed ? "checked" : ""} aria-label="Mark task complete">
            <div>
              <div class="todo-text">${escapeHtml(task.text)}</div>
              <div class="todo-meta">
                <span>${dateLabel}</span>
                <span>-</span>
                <span>${task.completed ? "Completed" : "Active"}</span>
              </div>
            </div>
            <div class="todo-actions">
              <button class="todo-action" type="button" data-action="edit">Edit</button>
              <button class="todo-action todo-action--danger" type="button" data-action="delete">Delete</button>
            </div>
          </div>
        </li>
      `;
    }).join("");
  }

  function setFilter(nextFilter) {
    filter = nextFilter;
    filterButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === nextFilter);
    });
    render();
  }

  function addTask(text) {
    tasks.unshift({
      id: uid(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    saveTasks(tasks);
    render();
  }

  function toggleTask(id) {
    tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
    saveTasks(tasks);
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    if (editingId === id) {
      editingId = null;
    }
    saveTasks(tasks);
    render();
  }

  function startEditing(id) {
    editingId = id;
    render();
    const editInput = list.querySelector(`form[data-task-id="${id}"] input[name="task"]`);
    editInput?.focus();
    editInput?.select();
  }

  function cancelEditing() {
    editingId = null;
    render();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) {
      input.focus();
      return;
    }

    addTask(value);
    input.value = "";
    input.focus();
  });

  list.addEventListener("click", (event) => {
    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;

    const row = event.target.closest("[data-task-id]");
    const taskId = row?.dataset.taskId;
    if (!taskId) return;

    const action = actionTarget.dataset.action;
    if (action === "toggle") toggleTask(taskId);
    if (action === "delete") deleteTask(taskId);
    if (action === "edit") startEditing(taskId);
    if (action === "cancel-edit") cancelEditing();
  });

  list.addEventListener("submit", (event) => {
    const editForm = event.target.closest("[data-edit-form]");
    if (!editForm) return;

    event.preventDefault();
    const id = editForm.dataset.taskId;
    const value = new FormData(editForm).get("task")?.toString().trim() ?? "";
    if (!value) return;

    tasks = tasks.map((task) => task.id === id ? { ...task, text: value } : task);
    editingId = null;
    saveTasks(tasks);
    render();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter || "all"));
  });

  render();
}
