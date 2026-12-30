// Notas. Lo usan la pestaña del panel y el panel lateral (notes.html).
// Viven en localStorage: chrome.storage avisa cada cambio, con todas las notas, a cada pestaña abierta.
const draft = document.getElementById("noteDraft");
const list = document.getElementById("noteList");
const saveNote = document.getElementById("noteSave");
const exportNotes = document.getElementById("noteExport");
const toast = document.getElementById("toast");

// El sello del encabezado destella una vez cuando algo se guardó o se recuperó de verdad.
function flash() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector("header img").animate({ opacity: [0.35, 1] }, { duration: 140, easing: "cubic-bezier(.2, 0, 0, 1)" });
}

// Aviso al pie, durante 6 segundos. Lo que se borre mientras se ve se acumula, y Deshacer lo recupera todo.
// Cada "undo" devuelve true si pudo guardar; si no, queda pendiente para reintentar.
let toastTimer;
let toastText = "";
let undos = [];
function drawToast() {
  toast.replaceChildren(tr(toastText));
  if (undos.length) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "link";
    b.textContent = tr("Deshacer") + (undos.length > 1 ? ` (${undos.length})` : "");
    b.onclick = async () => {
      clearTimeout(toastTimer);
      toast.hidden = true;
      while (undos.length) {
        if (!(await undos.at(-1)())) return;
        undos.pop();
      }
      flash();
    };
    toast.append(b);
  }
}
onLang(drawToast);
function notify(text, undo) {
  clearTimeout(toastTimer);
  if (undo) undos.push(undo);
  toastText = text;
  drawToast();
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
    undos = [];
  }, 6000);
}

function deleteButton(what, fn) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "link";
  b.textContent = tr("Borrar");
  b.ariaLabel = tr("Borrar") + " " + what;
  b.onclick = async (e) => {
    if (e.detail > 1) return; // el segundo clic de un doble clic caería en el elemento siguiente
    await fn();
    if (!e.detail) toast.querySelector("button")?.focus(); // con teclado, Deshacer queda a mano
  };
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
function save(key, text) {
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    notify("No hay espacio para guardar. Borra notas o quita la imagen de fondo.");
    return false;
  }
}
const writeNotes = (notes) => save("notes", JSON.stringify(notes));

// Hasta la 2.4.1 las notas estaban en chrome.storage. Se copian, y el original queda de respaldo hasta la próxima apertura.
async function moveOldNotes() {
  const old = chrome.storage.local;
  const { notes, notesBackup } = await old.get(["notes", "notesBackup"]);
  if (notes) {
    const mine = readNotes();
    const known = new Set(mine.map((n) => n.id));
    if (!writeNotes([...mine, ...notes.filter((n) => !known.has(n.id))])) // el original no se toca
      return notify("Tus notas anteriores siguen guardadas. Libera espacio para verlas.");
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
    text.setAttribute("aria-label", tr("Nota"));
    text.addEventListener("input", () => {
      const all = readNotes();
      const mine = all.find((x) => x.id === n.id);
      if (mine) mine.text = text.value;
      else all.unshift({ ...n, text: text.value }); // la borró otra vista mientras se escribía aquí
      writeNotes(all);
    });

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
    foot.append(date, deleteButton(tr("nota"), () => {
      const all = readNotes();
      const i = all.findIndex((x) => x.id === n.id);
      if (i < 0) return renderNotes(); // ya la borró la otra vista
      const [gone] = all.splice(i, 1);
      if (!writeNotes(all)) return;
      renderNotes();
      notify("Nota borrada", () => {
        const now = readNotes();
        if (!now.some((x) => x.id === gone.id)) now.splice(i, 0, gone);
        const ok = writeNotes(now);
        renderNotes();
        return ok;
      });
    }));
    li.append(text, foot);
    return li;
  }));
}

draft.value = localStorage.noteDraft || ""; // el panel se cierra al hacer clic fuera: el borrador no se pierde
const syncDraft = () => {
  save("noteDraft", draft.value);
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
  if (writeNotes([note, ...readNotes()])) { // si falla, el borrador se conserva
    draft.value = "";
    flash();
  }
  syncDraft();
  renderNotes();
});

exportNotes.addEventListener("click", () => {
  const text = readNotes().map((n) => [when(n.at), n.title, n.url, "", n.text].filter((l, i) => l || i === 3).join("\n"));
  download("notas-nook.txt", "text/plain;charset=utf-8", text.join("\n\n----------\n\n") + "\n");
});

// Cambio hecho en la otra vista. Si aquí se está escribiendo en una nota, no se redibuja: se perdería el cursor.
addEventListener("storage", (e) => {
  if (e.key === "noteDraft") {
    draft.value = e.newValue || "";
    saveNote.disabled = !draft.value.trim();
  }
  if (e.key === "notes" && !(document.hasFocus() && document.activeElement?.closest("#noteList textarea"))) renderNotes();
});
moveOldNotes().finally(() => onLang(renderNotes));
