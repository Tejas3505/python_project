// Address of the backend API. We will make this configurable in the Docker/K8s parts.
const API_URL = window.APP_CONFIG.API_URL;

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const message = document.getElementById("message");

async function loadTasks() {
  try {
    const res = await fetch(`${API_URL}/tasks`);
    const tasks = await res.json();
    render(tasks);
    message.textContent = "";
  } catch (err) {
    message.textContent = "Cannot reach the API. Is the backend running?";
  }
}

function render(tasks) {
  list.innerHTML = "";
  for (const task of tasks) {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const span = document.createElement("span");
    span.textContent = task.title;           // textContent is safe against HTML injection
    span.onclick = () => toggleTask(task.id);

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete";
    del.onclick = () => deleteTask(task.id);

    li.append(span, del);
    list.appendChild(li);
  }
}

async function toggleTask(id) {
  await fetch(`${API_URL}/tasks/${id}/toggle`, { method: "PUT" });
  loadTasks();
}

async function deleteTask(id) {
  await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });
  loadTasks();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();                    // stop the page from reloading
  const title = input.value.trim();
  if (!title) return;

  await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  input.value = "";
  loadTasks();
});

loadTasks();