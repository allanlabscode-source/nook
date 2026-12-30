// Calculadora. Sin eval: lo prohíben las extensiones y no hace falta.
// Formato chileno: coma decimal, punto de miles (1.500 = mil quinientos). 1.5 también vale como uno y medio.
function calc(text) {
  const src = text.replace(/[\s$]/g, "").replace(/[x×·]/gi, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-");
  const toks = src.match(/[\d.,]+|[-+*/^%()]|./g) || [];
  let i = 0;
  const bad = (m = "Revisa la operación") => { throw new Error(m); };

  function number(t = "") {
    if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(t)) return +t.replaceAll(".", "").replace(",", ".");
    if (/^(\d+[.,]?\d*|[.,]\d+)$/.test(t)) return +t.replace(",", ".");
    bad();
  }
  function primary() {
    let v;
    if (toks[i] === "(") {
      i++;
      v = sum();
      if (toks[i++] !== ")") bad("Falta cerrar un paréntesis");
    } else v = number(toks[i++]);
    return v;
  }
  // Devuelve [valor, esPorcentaje]: 100+19% suma el 19 % de 100, como en una calculadora de mesa.
  function signed() {
    if (toks[i] === "-") { i++; const [v, p] = signed(); return [-v, p]; }
    if (toks[i] === "+") { i++; return signed(); }
    let v = primary(), pct = false;
    while (toks[i] === "%") { i++; v /= 100; pct = true; }
    if (toks[i] === "^") { i++; v **= signed()[0]; pct = false; }
    return [v, pct];
  }
  function product() {
    let [v, pct] = signed();
    while (toks[i] === "*" || toks[i] === "/" || toks[i] === "(") {
      const op = toks[i] === "(" ? "*" : toks[i++]; // 2(3+4)
      const [r] = signed();
      if (op === "/" && r === 0) bad("No se puede dividir por cero");
      v = op === "*" ? v * r : v / r;
      pct = false;
    }
    return [v, pct];
  }
  function sum() {
    let [v] = product();
    while (toks[i] === "+" || toks[i] === "-") {
      const sign = toks[i++] === "+" ? 1 : -1;
      const [r, pct] = product();
      v += sign * (pct ? v * r : r);
    }
    return v;
  }

  const v = sum();
  if (i < toks.length) bad();
  if (!Number.isFinite(v)) bad("Resultado fuera de rango");
  return +v.toPrecision(15); // 0,1+0,2 = 0,3
}

const pretty = (v) => v.toLocaleString("es-CL", { maximumFractionDigits: 10, useGrouping: "always" });
const plain = (v) => v.toLocaleString("es-CL", { maximumFractionDigits: 10, useGrouping: false }); // para pegar en Excel

(() => {
  const input = document.getElementById("calcIn");
  const out = document.getElementById("calcOut");
  const hist = document.getElementById("calcHist");
  const clear = document.getElementById("calcClear");
  const history = () => JSON.parse(localStorage.calcHist || "[]");
  let error = "";
  let done = false; // recién calculado: un número empieza otra cuenta, un operador sigue con el resultado

  function live() {
    save("calc", input.value);
    out.classList.remove("err");
    try { out.textContent = input.value.trim() ? "= " + pretty(calc(input.value)) : ""; }
    catch { out.textContent = ""; } // a medio escribir no es un error
  }

  function type(s) {
    if (done && /[\d,(]/.test(s)) input.value = "";
    done = false;
    input.setRangeText(s, input.selectionStart, input.selectionEnd, "end");
    live();
  }

  function renderHist() {
    clear.hidden = !history().length;
    hist.replaceChildren(...history().map(([op, res]) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick";
      b.title = tr("Usar este resultado");
      b.textContent = pretty(res);
      const s = document.createElement("small");
      s.textContent = op;
      b.append(s);
      b.onclick = () => { input.focus(); type(plain(res)); };
      li.append(b);
      return li;
    }));
  }

  document.getElementById("calcForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    try {
      const op = input.value.trim(), v = calc(op);
      save("calcHist", JSON.stringify([[op, v], ...history()].slice(0, 10)));
      input.value = plain(v);
      live();
      out.textContent = op + " =";
      done = true;
      renderHist();
    } catch (err) {
      out.textContent = tr((error = err.message));
      out.classList.add("err");
    }
  });

  input.addEventListener("beforeinput", (e) => {
    if (done && e.data && /^[\d,(]/.test(e.data)) input.value = "";
    done = false;
  });
  input.addEventListener("input", live);

  const keys = document.getElementById("calcKeys");
  keys.addEventListener("mousedown", (e) => e.preventDefault()); // el cursor sigue en el campo
  keys.addEventListener("click", (e) => {
    const k = e.target.closest("button")?.dataset.k;
    if (!k) return;
    if (k === "C") { input.value = ""; done = false; live(); }
    else if (k === "⌫") {
      done = false;
      if (input.selectionStart === input.selectionEnd && input.selectionStart) input.selectionStart--;
      input.setRangeText("");
      live();
    } else type(k);
  });

  document.getElementById("calcCopy").addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText(plain(calc(input.value)));
      e.target.firstChild.data = tr("Copiado");
      setTimeout(() => (e.target.firstChild.data = tr("Copiar")), 1200);
    } catch {}
  });
  clear.addEventListener("click", () => { localStorage.removeItem("calcHist"); renderHist(); });

  input.value = localStorage.calc || "";
  live();
  onLang(renderHist);
  onLang(() => { if (out.classList.contains("err")) out.textContent = tr(error); });
})();
