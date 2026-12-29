// Notas. Lo usan la pestaña del panel y el panel lateral (notes.html).
// Viven en localStorage: chrome.storage avisa cada cambio, con todas las notas, a cada pestaña abierta.
const draft = document.getElementById("noteDraft");
const list = document.getElementById("noteList");
const saveNote = document.getElementById("noteSave");
const exportNotes = document.getElementById("noteExport");
const toast = document.getElementById("toast");

// Aviso al pie. Con "undo", ofrece deshacer durante 6 segundos.
let toastTimer;
function notify(text, undo) {
  clearTimeout(toastTimer);
  toast.replaceChildren(text);
  if (undo) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "link";
    b.textContent = "Deshacer";
    b.onclick = () => { toast.hidden = true; undo(); };
    toast.append(b);
  }
  toast.hidden = false;
  toastTimer = setTimeout(() => (toast.hidden = true), 6000);
}

function deleteButton(what, fn) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "link";
  b.textContent = "Borrar";
  b.ariaLabel = "Borrar " + what;
  b.onclick = fn;
  return b;
}

function download(name, type, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

const readNotes = () => JSON.parse(localStorage.getItem("notes") || "[]");
// Devuelve false si no hay espacio; en ese caso no cambia nada.
function writeNotes(notes) {
  try {
    localStorage.setItem("notes", JSON.stringify(notes));
    return true;
  } catch {
    notify("No hay espacio para guardar. Borra notas o quita la imagen de fondo.");
    return false;
  }
}

// Hasta la 2.4.1 las notas estaban en chrome.storage. Se copian, y el original queda de respaldo hasta la próxima apertura.
async function moveOldNotes() {
  const old = chrome.storage.local;
  const { notes, notesBackup } = await old.get(["notes", "notesBackup"]);
  if (notes) {
    const mine = readNotes();
    const known = new Set(mine.map((n) => n.id));
    if (!writeNotes([...mine, ...notes.filter((n) => !known.has(n.id))])) return; // el original no se toca
    await old.set({ notesBackup: notes });
    await old.remove("notes");
  } else if (notesBackup) {
    if (localStorage.getItem("notes") === null && !writeNotes(notesBackup)) return;
    await old.remove("notesBackup");
  }
}

const when = (t) => new Date(t).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });

function renderNotes() {
  const notes = readNotes();
  exportNotes.hidden = !notes.length;
  list.replaceChildren(...notes.map((n) => {
    const li = document.createElement("li");
    const text = document.createElement("textarea");
    text.value = n.text;
    text.setAttribute("aria-label", "Nota");
    text.addEventListener("input", () =>
      writeNotes(readNotes().map((x) => (x.id === n.id ? { ...x, text: text.value } : x))));

    const foot = document.createElement("div");
    foot.className = "foot";
    if (n.url) {
      const a = document.createElement("a");
      a.href = n.url;
      a.target = "_blank";
      a.title = n.title;
      a.textContent = new URL(n.url).hostname.replace(/^www\./, "");
      foot.append(a);
    }
    const date = document.createElement("small");
    date.textContent = when(n.at);
    foot.append(date, deleteButton("nota", () => {
      const all = readNotes();
      const i = all.findIndex((x) => x.id === n.id);
      if (i < 0) return renderNotes(); // ya la borró la otra vista
      const [gone] = all.splice(i, 1);
      if (!writeNotes(all)) return;
      renderNotes();
      notify("Nota borrada", () => {
        const now = readNotes();
        now.splice(i, 0, gone);
        writeNotes(now);
        renderNotes();
      });
    }));
    li.append(text, foot);
    return li;
  }));
}

draft.value = localStorage.noteDraft || ""; // el panel se cierra al hacer clic fuera: el borrador no se pierde
const syncDraft = () => {
  localStorage.noteDraft = draft.value;
  saveNote.disabled = !draft.value.trim();
};
syncDraft();
draft.addEventListener("input", syncDraft);
draft.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) saveNote.click();
});

saveNote.addEventListener("click", async () => {
  const text = draft.value.trim();
  if (!text || saveNote.disabled) return;
  saveNote.disabled = true; // un segundo clic la guardaría dos veces
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const web = /^https?:/.test(tab?.url || "");
  const note = { id: crypto.randomUUID(), text, at: Date.now(), url: web ? tab.url : "", title: web ? tab.title : "" };
  if (writeNotes([note, ...readNotes()])) draft.value = ""; // si falla, el borrador se conserva
  syncDraft();
  renderNotes();
});

exportNotes.addEventListener("click", () => {
  const text = readNotes().map((n) => [when(n.at), n.title, n.url, "", n.text].filter((l, i) => l || i === 3).join("\n"));
  download("notas-nook.txt", "text/plain;charset=utf-8", text.join("\n\n----------\n\n") + "\n");
});

// Cambio hecho en la otra vista. Si aquí se está escribiendo en una nota, no se redibuja: se perdería el cursor.
addEventListener("storage", (e) => {
  if (e.key === "notes" && !(document.hasFocus() && document.activeElement?.closest("#noteList textarea"))) renderNotes();
});
moveOldNotes().finally(renderNotes);
