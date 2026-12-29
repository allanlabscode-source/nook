// Notas. Lo usan la pestaña del panel y el panel lateral (notes.html).
const draft = document.getElementById("noteDraft");
const list = document.getElementById("noteList");
const saveNote = document.getElementById("noteSave");
const exportNotes = document.getElementById("noteExport");

// Pide confirmación en el propio botón: un segundo clic en 3 s ejecuta la acción.
function twoStep(btn, label, fn) {
  btn.type = "button";
  btn.textContent = label;
  btn.onclick = (e) => {
    if (e.detail > 1) return; // un doble clic no confirma: borraría sin preguntar
    if (btn.dataset.sure) return fn();
    btn.dataset.sure = 1;
    btn.textContent = "¿Borrar?";
    setTimeout(() => { delete btn.dataset.sure; btn.textContent = label; }, 3000);
  };
}

function download(name, type, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// Lee y escribe en fila, también entre el panel y el panel lateral abiertos a la vez.
const editNotes = (fn) => navigator.locks.request("notes", async () => {
  const { notes } = await chrome.storage.local.get({ notes: [] });
  await chrome.storage.local.set({ notes: fn(notes) });
});

const when = (t) => new Date(t).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });

async function renderNotes() {
  const { notes } = await chrome.storage.local.get({ notes: [] });
  exportNotes.hidden = !notes.length;
  list.replaceChildren(...notes.map((n) => {
    const li = document.createElement("li");
    const text = document.createElement("textarea");
    text.value = n.text;
    text.setAttribute("aria-label", "Nota");
    text.addEventListener("input", () =>
      editNotes((all) => all.map((x) => (x.id === n.id ? { ...x, text: text.value } : x))));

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
    const del = document.createElement("button");
    twoStep(del, "Borrar", () => editNotes((all) => all.filter((x) => x.id !== n.id)));
    foot.append(date, del);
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
  await editNotes((all) => [
    { id: crypto.randomUUID(), text, at: Date.now(), url: web ? tab.url : "", title: web ? tab.title : "" },
    ...all
  ]).then(() => (draft.value = "")).finally(syncDraft); // si falla, el borrador se conserva
});

exportNotes.addEventListener("click", async () => {
  const { notes } = await chrome.storage.local.get({ notes: [] });
  const text = notes.map((n) => [when(n.at), n.title, n.url, "", n.text].filter((l, i) => l || i === 3).join("\n"));
  download("notas-nook.txt", "text/plain;charset=utf-8", text.join("\n\n----------\n\n") + "\n");
});

chrome.storage.onChanged.addListener((c, a) => {
  // Si se está escribiendo en una nota, no se redibuja: se perdería el cursor.
  // Sin foco en esta vista nadie escribe aquí: el cambio viene de otra y hay que mostrarlo.
  if (a === "local" && c.notes && !(document.hasFocus() && document.activeElement?.closest("#noteList textarea"))) renderNotes();
});
renderNotes();
