/* ===============================
   Configuration
================================ */
const STD_ID = "12505755";
const API_KEY = "nYs43u5f1oGK9";
const API_BASE = "https://portal.almasar101.com/assignment/api";

/* ===============================
   DOM Elements
================================ */
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const statusDiv = document.getElementById("status");

/* ===============================
   Status Helper
================================ */
function setStatus(message, isError = false) {
  statusDiv.textContent = message || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666";
}

/* ===============================
   Load Tasks on Page Load
================================ */
document.addEventListener("DOMContentLoaded", loadTasks);

async function loadTasks() {
  setStatus("Loading tasks...");
  try {
    const url = `${API_BASE}/get.php?stdid=${encodeURIComponent(
      STD_ID
    )}&key=${encodeURIComponent(API_KEY)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load tasks");

    const data = await res.json();
    taskList.innerHTML = "";

    if (Array.isArray(data.tasks)) {
      data.tasks.forEach(task => appendTaskToList(task));
    }

    setStatus("");
  } catch (err) {
    console.error(err);
    setStatus(err.message, true);
  }
}

/* ===============================
   Add New Task
================================ */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  setStatus("Adding task...");

  try {
    const url = `${API_BASE}/add.php?stdid=${encodeURIComponent(
      STD_ID
    )}&key=${encodeURIComponent(API_KEY)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });

    if (!res.ok) throw new Error("Failed to add task");

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.message || "Error adding task");
    }

    appendTaskToList(data.task);
    input.value = "";
    setStatus("Task added");
  } catch (err) {
    console.error(err);
    setStatus(err.message, true);
  }
});

/* ===============================
   Render Task Item
================================ */
function appendTaskToList(task) {
  const li = document.createElement("li");
  li.className = "task-item";

  const titleSpan = document.createElement("span");
  titleSpan.className = "task-title";
  titleSpan.textContent = task.title;

  const actionsDiv = document.createElement("div");
  actionsDiv.className = "task-actions";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "task-delete";
  deleteBtn.textContent = "Delete";

  deleteBtn.addEventListener("click", () => {
    deleteTask(task.id, li);
  });

  actionsDiv.appendChild(deleteBtn);
  li.appendChild(titleSpan);
  li.appendChild(actionsDiv);

  taskList.appendChild(li);
}

/* ===============================
   Delete Task
================================ */
async function deleteTask(id, liElement) {
  if (!confirm("Delete this task?")) return;

  setStatus("Deleting task...");

  try {
    const url = `${API_BASE}/delete.php?id=${encodeURIComponent(
      id
    )}&stdid=${encodeURIComponent(STD_ID)}&key=${encodeURIComponent(
      API_KEY
    )}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to delete task");

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.message || "Error deleting task");
    }

    liElement.remove();
    setStatus("Task deleted");
  } catch (err) {
    console.error(err);
    setStatus(err.message, true);
  }
}
