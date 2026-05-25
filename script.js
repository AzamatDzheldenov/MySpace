const links = document.querySelectorAll("[data-page]");
const pages = document.querySelectorAll(".page-view");

function showPage(id) {
  pages.forEach(page => {
    if (page.id === "home") {
      page.style.display = id === "home" ? "block" : "none";
    } else {
      page.classList.toggle("active", page.id === id);
    }
  });
}

links.forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const page = link.dataset.page;
    history.replaceState(null, "", "#" + page);
    showPage(page);
  });
});

showPage(location.hash.replace("#", "") || "home");

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const audio = document.getElementById("audio");
const vinyl = document.getElementById("vinyl");

audio.addEventListener("play", () => {
  vinyl.classList.add("playing");
});

audio.addEventListener("pause", () => {
  vinyl.classList.remove("playing");
});

audio.addEventListener("ended", () => {
  vinyl.classList.remove("playing");
});

const notebookForm = document.getElementById("notebookForm");
const noteName = document.getElementById("noteName");
const noteText = document.getElementById("noteText");
const entriesBox = document.getElementById("notebookEntries");

const canvas = document.getElementById("drawCanvas");
const ctx = canvas.getContext("2d");
const clearCanvasBtn = document.getElementById("clearCanvas");

let drawing = false;
let hasDrawing = false;

ctx.lineWidth = 3;
ctx.lineCap = "round";
ctx.strokeStyle = "#111";

function getCanvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;

  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}

function startDrawing(event) {
  drawing = true;
  hasDrawing = true;

  const pos = getCanvasPos(event);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
}

function draw(event) {
  if (!drawing) return;
  event.preventDefault();

  const pos = getCanvasPos(event);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
}

function stopDrawing() {
  drawing = false;
}

canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mouseleave", stopDrawing);

canvas.addEventListener("touchstart", startDrawing);
canvas.addEventListener("touchmove", draw);
canvas.addEventListener("touchend", stopDrawing);

clearCanvasBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hasDrawing = false;
});

function getNotebookEntries() {
  const saved = localStorage.getItem("aza-notebook");
  return saved ? JSON.parse(saved) : [];
}

function saveNotebookEntries(entries) {
  localStorage.setItem("aza-notebook", JSON.stringify(entries));
}

function renderNotebookEntries() {
  const entries = getNotebookEntries();
  entriesBox.innerHTML = "";

  entries.forEach(entry => {
    const item = document.createElement("div");
    item.className = "note-entry";

    item.innerHTML = `
      <div class="note-meta">
        <b>${escapeHtml(entry.name)}</b> · ${escapeHtml(entry.date)}
      </div>
      ${entry.text ? `<div class="note-text">${escapeHtml(entry.text)}</div>` : ""}
      ${entry.drawing ? `<img class="note-drawing" src="${entry.drawing}" alt="рисунок от ${escapeHtml(entry.name)}">` : ""}
    `;

    entriesBox.appendChild(item);
  });
}

notebookForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = noteName.value.trim();
  const text = noteText.value.trim();

  if (!name) return;

  if (!text && !hasDrawing) {
    alert("Напиши текст или нарисуй что-нибудь.");
    return;
  }

  const drawingImage = hasDrawing ? canvas.toDataURL("image/png") : "";
  const entries = getNotebookEntries();

  entries.unshift({
    name,
    text,
    drawing: drawingImage,
    date: new Date().toLocaleDateString("ru-RU")
  });

  saveNotebookEntries(entries.slice(0, 20));

  notebookForm.reset();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hasDrawing = false;

  renderNotebookEntries();
});

renderNotebookEntries();