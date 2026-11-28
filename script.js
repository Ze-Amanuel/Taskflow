const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const list = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const message = document.querySelector("#message");
let tasks = JSON.parse(localStorage.getItem("taskflow-tasks") || "[]");
let currentFilter = "all";

document.querySelector("#today").textContent = new Intl.DateTimeFormat("en", { weekday:"long", month:"long", day:"numeric" }).format(new Date());

function save(){ localStorage.setItem("taskflow-tasks", JSON.stringify(tasks)); }
function render(){
  list.innerHTML = "";
  const visible = tasks.filter(task => currentFilter === "all" || (currentFilter === "active" ? !task.done : task.done));
  visible.forEach(task => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " completed" : ""}`;
    const check = document.createElement("input");
    check.type = "checkbox"; check.className = "task-check"; check.checked = task.done;
    check.setAttribute("aria-label", `Mark ${task.text} as ${task.done ? "active" : "completed"}`);
    check.addEventListener("change", () => { task.done = check.checked; save(); render(); });
    const name = document.createElement("span"); name.className = "task-name"; name.textContent = task.text;
    const remove = document.createElement("button"); remove.className = "delete-button"; remove.type = "button"; remove.textContent = "×"; remove.setAttribute("aria-label", `Delete ${task.text}`);
    remove.addEventListener("click", () => { tasks = tasks.filter(item => item.id !== task.id); save(); render(); });
    li.append(check,name,remove); list.append(li);
  });
  const done = tasks.filter(t=>t.done).length, total = tasks.length, percent = total ? Math.round(done/total*100) : 0;
  document.querySelector("#totalCount").textContent = total;
  document.querySelector("#doneCount").textContent = done;
  document.querySelector("#progressText").textContent = `${percent}%`;
  document.querySelector("#progressBar").style.width = `${percent}%`;
  emptyState.hidden = visible.length > 0;
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if(!text){ message.textContent = "Please enter a task."; return; }
  tasks.unshift({id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), text, done:false});
  input.value = ""; message.textContent = ""; save(); render(); input.focus();
});
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===button)); render();
}));
document.querySelector("#clearDone").addEventListener("click", () => { tasks = tasks.filter(t=>!t.done); save(); render(); });
render();
