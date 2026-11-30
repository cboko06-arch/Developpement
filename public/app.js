const addForm = document.querySelector("#add-form");
const editForm = document.querySelector("#edit-form");
const cancelEdit = document.querySelector("#cancel-edit");
const titleInput = document.querySelector("#new-title");
const descriptionInput = document.querySelector("#new-description");
const dueDateInput = document.querySelector("#new-due-date");
const editId = document.querySelector("#edit-id");
const editTitle = document.querySelector("#edit-title");
const editDescription = document.querySelector("#edit-description");
const editDueDate = document.querySelector("#edit-due-date");
const list = document.querySelector("#task-list");
const message = document.querySelector("#message");
const filterButtons = document.querySelectorAll(".filter");
const countAll = document.querySelector("#count-all");
const countTodo = document.querySelector("#count-todo");
const countDone = document.querySelector("#count-done");

let tasks = [];
let currentFilter = "all";

/* -------------------- Petites fonctions utiles -------------------- */

function showMessage(text, type = "info") {
  message.textContent = text;
  message.className = text ? `message ${type}` : "message";
}

function setListMessage(text) {
  const item = document.createElement("li");
  item.className = "empty";
  item.textContent = text;
  list.replaceChildren(item);
}

function formatDate(value) {
  if (!value) return "";
  const parts = value.split("-");
  if (parts.length !== 3) return value;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function todayISO() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn btn-small ${className}`;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

/* -------------------- Communication avec l’API -------------------- */

function errorMessage(data, status) {
  if (data && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.join(" ");
  }
  if (data && data.error) return data.error;
  return `Erreur ${status} : la demande n’a pas abouti.`;
}

async function apiRequest(url, options = {}) {
  const config = { ...options };

  if (config.body !== undefined) {
    config.headers = { "Content-Type": "application/json", ...(config.headers || {}) };
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch (error) {
    throw new Error("Impossible de joindre le serveur. Vérifie qu’il est démarré avec npm start.");
  }

  let data = null;
  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(errorMessage(data, response.status));
  }

  return data;
}

async function loadTasks(successText) {
  setListMessage("Chargement des tâches…");

  try {
    tasks = await apiRequest("/api/tasks");
    renderTasks();
    if (successText) showMessage(successText, "success");
  } catch (error) {
    setListMessage(error.message);
    showMessage(error.message, "error");
  }
}

/* -------------------- Affichage de la liste -------------------- */

function renderTasks() {
  const visible = tasks.filter((task) => {
    if (currentFilter === "todo") return !task.completed;
    if (currentFilter === "done") return task.completed;
    return true;
  });

  countAll.textContent = tasks.length;
  countTodo.textContent = tasks.filter((task) => !task.completed).length;
  countDone.textContent = tasks.filter((task) => task.completed).length;

  list.replaceChildren();

  if (visible.length === 0) {
    const text =
      currentFilter === "todo"
        ? "Aucune tâche à faire 🎉"
        : currentFilter === "done"
          ? "Aucune tâche terminée pour le moment."
          : "Aucune tâche pour le moment. Ajoute la première ci-dessus !";
    setListMessage(text);
    return;
  }

  const today = todayISO();

  visible.forEach((task) => {
    const item = document.createElement("li");
    item.className = task.completed ? "task done" : "task";

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;
    content.append(title);

    if (task.description) {
      const description = document.createElement("p");
      description.className = "task-description";
      description.textContent = task.description;
      content.append(description);
    }

    const meta = document.createElement("p");
    meta.className = "task-meta";
    const details = [];
    if (task.dueDate) details.push(`Échéance : ${formatDate(task.dueDate)}`);
    if (task.createdAt) details.push(`Ajoutée le ${formatDate(task.createdAt.slice(0, 10))}`);
    meta.textContent = details.join(" • ");
    content.append(meta);

    if (task.dueDate && !task.completed && task.dueDate < today) {
      const badge = document.createElement("span");
      badge.className = "badge late";
      badge.textContent = "En retard";
      content.append(badge);
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.append(
      makeButton(task.completed ? "Rouvrir" : "Terminer", "btn-success", () => toggleComplete(task)),
      makeButton("Modifier", "btn-outline", () => startEdit(task)),
      makeButton("Supprimer", "btn-danger", () => deleteTask(task))
    );

    item.append(content, actions);
    list.append(item);
  });
}

/* -------------------- Actions sur les tâches -------------------- */

function startEdit(task) {
  editId.value = task.id;
  editTitle.value = task.title;
  editDescription.value = task.description || "";
  editDueDate.value = task.dueDate || "";

  addForm.hidden = true;
  editForm.hidden = false;
  showMessage("Modifie les champs puis clique sur Enregistrer.", "info");
  editTitle.focus();
  editForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function closeEdit() {
  editForm.hidden = true;
  addForm.hidden = false;
  editForm.reset();
}

async function toggleComplete(task) {
  const body = task.completed ? { completed: false } : {};
  const confirmation = task.completed ? "Tâche rouverte ✅" : "Tâche terminée ✅";

  try {
    await apiRequest(`/api/tasks/${task.id}/complete`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    await loadTasks(confirmation);
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function deleteTask(task) {
  if (!window.confirm(`Supprimer la tâche « ${task.title} » ?`)) return;

  try {
    await apiRequest(`/api/tasks/${task.id}`, { method: "DELETE" });
    await loadTasks("Tâche supprimée ✅");
  } catch (error) {
    showMessage(error.message, "error");
  }
}

/* -------------------- Événements -------------------- */

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (!title) {
    showMessage("Le titre est obligatoire.", "error");
    titleInput.focus();
    return;
  }

  const payload = {
    title,
    description: descriptionInput.value.trim(),
    dueDate: dueDateInput.value || null,
  };

  try {
    await apiRequest("/api/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    addForm.reset();
    await loadTasks("Tâche ajoutée ✅");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = editTitle.value.trim();
  if (!title) {
    showMessage("Le titre est obligatoire.", "error");
    editTitle.focus();
    return;
  }

  const payload = {
    title,
    description: editDescription.value.trim(),
    dueDate: editDueDate.value || null,
  };

  try {
    await apiRequest(`/api/tasks/${editId.value}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    closeEdit();
    await loadTasks("Tâche modifiée ✅");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

cancelEdit.addEventListener("click", () => {
  closeEdit();
  showMessage("Modification annulée.", "info");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((other) => {
      const active = other === button;
      other.classList.toggle("active", active);
      other.setAttribute("aria-pressed", String(active));
    });

    renderTasks();
    showMessage("", "info");
  });
});

loadTasks();
