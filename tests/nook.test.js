// Carga cada edición construida en Chromium y comprueba lo esencial contra un servidor local.
// Uso: python3 tools/build.py && node --test   (requiere playwright y openssl)
// shortcut: YouTube, Google y Twitch son réplicas mínimas; no detectan cambios en los sitios reales, eso se revisa a mano.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), https = require("node:https");

const ROOT = path.join(__dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nook-"));
const hits = []; // host + ruta de cada petición que llegó a salir del navegador
const HTML = {
  "sitio.test": `<html class="cookie-consent advertisement"><body class="has-cookie-consent no-advertisement cookie-banner consent-backdrop">
    <p id="texto">Mira https://tienda.test/a?id=1&amp;utm_source=x&amp;ttclid=2 ya</p>
    <div id="anuncio" class="ad-slot">x</div><div id="aviso" class="x-cookie-consent">x</div>
    <div id="intercom-container">x</div>
    <video id="video" style="width:300px;height:200px"></video><input id="campo">
    <table><caption>Datos</caption><tr><th>Nombre</th><th>Valor</th></tr><tr><td>=1+1</td><td>a;b</td></tr></table>
    <script src="https://doubleclick.net/ad.js"></script><script src="https://cdn.test/ok.js"></script>
    <script>document.getElementById("video").play().catch((e) => (document.body.dataset.play = e.message))</script></body></html>`,
  // Google sugiere pegar AdSense dentro del texto: el contenedor es el artículo, no un envoltorio.
  "blog.test": `<div id="articulo"><p>Texto</p><ins class="adsbygoogle">x</ins><p>Más texto</p></div>
    <div id="suelto">Texto suelto <ins class="adsbygoogle">x</ins></div>
    <div id="envoltorio" style="min-height:250px;padding:9px"><script></script><ins class="adsbygoogle">x</ins><script></script></div>
    <div id="app" class="has-cookie-consent no-advertisement"><main>Contenido</main></div>`,
  "video.test": `<video src="/a.wav" autoplay muted onpause="console.log('frenado ' + this.autoplay)"></video>`,
  "www.youtube.com": `<ytd-rich-item-renderer id="normal">x</ytd-rich-item-renderer>
    <ytd-rich-item-renderer id="ad"><ytd-ad-slot-renderer>x</ytd-ad-slot-renderer></ytd-rich-item-renderer>
    <ytd-rich-item-renderer id="short"><a href="/shorts/1">x</a></ytd-rich-item-renderer>
    <ytd-guide-entry-renderer id="menu"><a title="Shorts">x</a></ytd-guide-entry-renderer>`,
  "www.google.com": `<div id="tads">x</div><div id="res">x</div>`,
  "www.twitch.tv": `<div class="top-nav__prime" id="prime">x</div><div id="chat">x</div>`
};
// Un segundo de silencio: PCM mono de 8 bits a 8 kHz.
const WAV = Buffer.concat([Buffer.from("52494646641f000057415645666d74201000000001000100401f0000401f00000100080064617461401f0000", "hex"), Buffer.alloc(8000, 128)]);
let server, port;

before(async () => {
  const key = path.join(tmp, "k.pem"), cert = path.join(tmp, "c.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "2", "-subj", "/CN=nook"], { stdio: "ignore" });
  server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (q, r) => {
    hits.push(q.headers.host + q.url);
    if (q.url === "/a.wav") return r.writeHead(200, { "content-type": "audio/wav" }).end(WAV);
    const js = q.url.endsWith(".js");
    r.writeHead(200, { "content-type": js ? "text/javascript" : "text/html;charset=utf-8", "cache-control": "no-store",
      ...(q.headers.host === "blog.test" && { "content-security-policy": "default-src 'none'" }) });
    r.end(js ? "" : "<!doctype html>" + (HTML[q.headers.host] || "vacío"));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  port = server.address().port;
});
after(() => { server.closeAllConnections(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

async function open(edition) {
  const ext = path.join(ROOT, "dist", edition, edition);
  const ctx = await chromium.launchPersistentContext(path.join(tmp, edition + Date.now()), {
    channel: "chromium", ignoreHTTPSErrors: true,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, "--no-proxy-server",
      "--ignore-certificate-errors", `--host-resolver-rules=MAP * 127.0.0.1:${port}`]
  });
  const sw = ctx.serviceWorkers()[0] || (await ctx.waitForEvent("serviceworker"));
  const errors = [];
  // La primera lectura espera a que onInstalled guarde los ajustes.
  await until(() => sw.evaluate(async () => (await chrome.storage.local.get("adblock")).adblock === true));
  const page = await ctx.newPage();
  // El panel actúa sobre la pestaña activa: se recarga detrás de la página, como si se abriera encima.
  const openPanel = async () => {
    const panel = await ctx.newPage();
    panel.on("pageerror", (e) => errors.push(e.message));
    await panel.goto(sw.url().replace("background.js", "popup/popup.html"));
    await page.bringToFront();
    await panel.reload();
    return panel;
  };
  // Pulsa un botón del panel que recarga la página y cierra el panel.
  const press = async (id) => {
    const panel = await openPanel();
    await panel.locator(id).waitFor();
    hits.length = 0;
    await Promise.all([page.waitForEvent("load"), panel.waitForEvent("close"), panel.evaluate((id) => document.querySelector(id).click(), id)]);
  };
  const set = (v) => sw.evaluate((v) => chrome.storage.local.set(v), v);
  return { ctx, sw, page, errors, openPanel, press, set };
}

async function until(fn, what = "condición") {
  for (let i = 0; i < 50; i++) { if (await fn()) return; await new Promise((r) => setTimeout(r, 100)); }
  assert.fail("no se cumplió: " + what);
}
const shown = (page, sel) => page.$eval(sel, (e) => getComputedStyle(e).display !== "none");
const hidden = (page, sel) => until(async () => !(await shown(page, sel)), sel + " oculto");
const visible = (page, sel) => until(() => shown(page, sel), sel + " visible");
const went = (url) => hits.some((h) => h.startsWith(url));

const TWEAKS = { "nook-lite": 4, "nook-pro": 10, "nook-developer": 12 };
for (const [edition, count] of Object.entries(TWEAKS)) {
  test(edition, async (t) => {
    const n = await open(edition);
    const { page, sw, set } = n;
    t.after(() => n.ctx.close());

    await t.test("panel: abre sin errores y guarda los interruptores", async () => {
      const panel = await n.openPanel();
      assert.equal(await panel.locator(".tiles input[id]:not(#contrast)").count(), count);
      await panel.locator("#cookies").uncheck({ force: true });
      await until(() => sw.evaluate(async () => (await chrome.storage.local.get("cookies")).cookies === false));
      await panel.locator("#cookies").check({ force: true });
      await panel.close();
    });

    await t.test("anuncios y cookies: ocultan lo suyo, nunca la página", async () => {
      hits.length = 0;
      await page.goto("https://sitio.test/");
      for (const s of ["#anuncio", "#aviso"]) await hidden(page, s);
      for (const s of ["html", "body", "#texto"]) assert(await shown(page, s), s);
      assert(went("cdn.test/ok.js"));
      assert(!went("doubleclick.net"), "la red no bloqueó doubleclick.net");
    });

    await t.test("anuncio dentro del texto: el artículo sigue visible y el envoltorio vacío no deja hueco", async () => {
      await page.goto("https://blog.test/");
      await hidden(page, "ins");
      for (const s of ["#articulo", "#suelto", "#app"]) assert(await shown(page, s), s);
      assert.equal(await page.$eval("#envoltorio", (e) => e.offsetHeight), 0);
      await page.goto("https://sitio.test/");
    });

    await t.test("un interruptor se aplica al instante en la pestaña abierta", async () => {
      await set({ adblock: false });
      await visible(page, "#anuncio");
      await set({ adblock: true });
      await hidden(page, "#anuncio");
      await until(() => sw.evaluate(async () => (await chrome.declarativeNetRequest.getEnabledRulesets()).includes("ads")));
    });

    await t.test("enlaces: limpia al abrir y al copiar, con la misma lista", async () => {
      await page.goto("https://sitio.test/?utm_source=a&id=1");
      assert.equal(page.url(), "https://sitio.test/?id=1");
      const copy = (text) => page.evaluate((text) => {
        const p = document.getElementById("texto");
        if (text) p.textContent = text;
        getSelection().selectAllChildren(p);
        let got;
        addEventListener("copy", (e) => (got = e.clipboardData.getData("text/plain")), { once: true });
        document.execCommand("copy");
        return got;
      }, text);
      assert.match(await copy(), /https:\/\/tienda\.test\/a\?id=1 ya/);
      const rules = JSON.parse(fs.readFileSync(path.join(ROOT, "extension/rules-urls.json")));
      for (const p of rules[0].action.redirect.transform.queryTransform.removeParams)
        assert.equal(await copy(`https://a.test/?${p}=1&id=2`), "https://a.test/?id=2", p);
      assert.equal(await copy("https://a.test/?q=a%20b&x&utm_id=1&f=1~2#z"), "https://a.test/?q=a%20b&x&f=1~2#z", "el resto queda igual");
      assert.equal(await copy("https://youtu.be/x?si=1"), "https://youtu.be/x");
      for (const [from, to] of [
        ["https://a.test/?utm_campaign=(x)&id=2", "https://a.test/?id=2"],
        ["https://a.test/?id=1&utm_term=[x]&k=2", "https://a.test/?id=1&k=2"],
        ["Mira https://a.test/?utm_source=x. Fin", "Mira https://a.test/. Fin"],
        ["(https://a.test/?utm_source=x), ya", "(https://a.test/), ya"],
        ["[a](https://a.test/?utm_id=1)[b](https://b.test/?utm_id=1&z=1)", "[a](https://a.test/)[b](https://b.test/?z=1)"]
      ]) assert.equal(await copy(from), to);
      assert.equal(await copy("https://a.test/?campaign_id=42"), "", "campaign_id suele identificar la página");
      assert.equal(await copy("https://a.test/?si=1"), "", "sin rastreo no se toca el portapapeles");

      const rich = await page.evaluate(() => {
        const p = document.getElementById("texto");
        p.innerHTML = `<b>Oferta</b> <span class="n">clase</span> <a href="/x?utm_id=1">https://a.test/?utm_id=1&id=2</a>
          <i hidden>oculto</i><script>1</scr` + `ipt><table><tr><td>celda</td></tr></table>`;
        document.head.insertAdjacentHTML("beforeend", "<style>.n{font-weight:700}</style>");
        getSelection().selectAllChildren(p);
        let got;
        addEventListener("copy", (e) => (got = e.clipboardData.getData("text/html")), { once: true });
        document.execCommand("copy");
        return got;
      });
      for (const part of ["<b", "Oferta</b>", 'style="font-weight: 700;">clase', 'href="https://sitio.test/x"', ">https://a.test/?id=2</a>", "<td>celda</td>"])
        assert(rich.replaceAll("&amp;", "&").includes(part), part + " en " + rich);
      assert.doesNotMatch(rich, /oculto|script|utm_/);

      const field = await page.evaluate(() => {
        const c = document.getElementById("campo");
        c.value = "https://a.test/?utm_id=1&id=2";
        c.select();
        let got;
        addEventListener("copy", (e) => (got = [e.clipboardData.getData("text/plain"), e.clipboardData.getData("text/html")]), { once: true });
        document.execCommand("copy");
        return got;
      });
      assert.deepEqual(field, ["https://a.test/?id=2", ""], "desde un campo de texto");
    });

    await t.test("enlaces: los botones «Copiar enlace» también, y apagado no toca nada", async () => {
      await n.ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "https://sitio.test" });
      await page.bringToFront();
      const button = (text) => page.evaluate(async (t) => { await navigator.clipboard.writeText(t); return navigator.clipboard.readText(); }, text);
      assert.equal(await button("https://youtu.be/x?si=1&t=5"), "https://youtu.be/x?t=5");
      const code = "curl https://a.test/?utm_id=1";
      assert.equal(await button(code), code, "solo enlaces sueltos");
      await set({ cleanurls: false });
      await until(async () => (await button("https://a.test/?utm_id=1")).includes("utm_id"));
      await set({ cleanurls: true });
      await until(async () => !(await button("https://a.test/?utm_id=1")).includes("utm_id"));
    });

    await t.test("notificaciones: no aparece el diálogo", async () => {
      assert.match(await page.evaluate(() => Notification.requestPermission.toString()), /Notification\.permission/);
      const push = page.evaluate(() => PushManager.prototype.subscribe.toString());
      assert.doesNotMatch(await push, /native code/, "suscribirse a push también abre el diálogo");
    });

    await t.test("pausar un sitio apaga todo ahí, y reactivar lo devuelve", async () => {
      await n.press("#pause");
      for (const s of ["#anuncio", "#aviso"]) await visible(page, s);
      for (let i = 0; i < 40; i++) { // fallaba en cerca del 10 % de las cargas
        assert(went("doubleclick.net"), "en pausa la red deja pasar");
        hits.length = 0;
        await page.reload();
      }
      await n.press("#pause");
      await hidden(page, "#anuncio");
      assert(!went("doubleclick.net"));
    });

    if (edition !== "nook-lite") {
      await t.test("YouTube, Búsqueda, Twitch y Flotantes", async () => {
        await page.goto("https://www.youtube.com/");
        for (const s of ["#ad", "#short", "#menu"]) await hidden(page, s);
        assert(await shown(page, "#normal"));
        await page.goto("https://www.google.com/");
        await hidden(page, "#tads");
        assert(await shown(page, "#res"));
        await page.goto("https://www.twitch.tv/");
        await hidden(page, "#prime");
        assert(await shown(page, "#chat"));
        await page.goto("https://sitio.test/");
        assert(await shown(page, "#intercom-container"), "Flotantes viene apagado");
        await set({ floating: true });
        await hidden(page, "#intercom-container");
      });

      await t.test("Video: atajos, salvo al escribir", async () => {
        await set({ videocontrol: true });
        await page.bringToFront();
        const rate = () => page.$eval("#video", (v) => v.playbackRate);
        await until(async () => { await page.keyboard.press("Alt+Digit4"); return (await rate()) === 2; }, "Alt+4 = 2×");
        await page.focus("#campo");
        await page.keyboard.press("Alt+Digit1");
        assert.equal(await rate(), 2);
      });
    }

    if (edition === "nook-developer") await developer(t, n);
    assert.deepEqual(n.errors, [], "errores en el panel");
  });
}

async function developer(t, { page, sw, set, openPanel, press }) {
  await t.test("permitir anuncios en un sitio no apaga lo demás", async () => {
    await press("#adsSite");
    await visible(page, "#anuncio");
    await hidden(page, "#aviso");
    assert(went("doubleclick.net"));
    await press("#adsSite");
    await hidden(page, "#anuncio");
  });

  await t.test("permitir anuncios llega a las demás pestañas del sitio", async () => {
    await set({ adsOff: ["sitio.test"] });
    await visible(page, "#anuncio");
    await set({ adsOff: [] });
    await hidden(page, "#anuncio");
  });

  await t.test("Autoplay: sin clic no arranca", async () => {
    // Lo intenta la página al cargar: page.evaluate cuenta como clic de la persona.
    await page.goto("https://sitio.test/");
    await until(() => page.evaluate(() => document.body.dataset.play === "play() requires a user gesture."));
  });

  await t.test("Autoplay: el atributo autoplay tampoco arranca", async () => {
    // Avisa la propia página: consultarla desde aquí cuenta como clic de la persona.
    await Promise.all([page.waitForEvent("console", { predicate: (m) => m.text() === "frenado false", timeout: 5000 }), page.goto("https://video.test/")]);
    await page.goto("https://sitio.test/");
  });

  const panel = await openPanel();
  const tab = (name) => panel.evaluate((n) => document.querySelector(`[data-tab=${n}]`).click(), name);

  await t.test("Calculadora", async () => {
    const calc = (s) => panel.evaluate((s) => { try { return calc(s); } catch (e) { return e.message; } }, s);
    for (const [op, res] of [["100.000 + 19%", 119000], ["0,1+0,2", 0.3], ["2(3+4)", 14], ["-2^2", -4], ["1.500,5*2", 3001],
      ["1/0", "No se puede dividir por cero"], ["2+", "Revisa la operación"], ["(2", "Falta cerrar un paréntesis"]])
      assert.equal(await calc(op), res, op);
  });

  await t.test("Notas: guarda, edita y se recupera de un error al guardar", async () => {
    const notes = () => sw.evaluate(async () => (await chrome.storage.local.get({ notes: [] })).notes.map((n) => n.text));
    await tab("notes");
    await panel.fill("#noteDraft", "uno");
    await panel.evaluate(() => document.getElementById("noteSave").click());
    await until(async () => (await notes()).join() === "uno");
    await panel.evaluate(() => editNotes(() => { throw new Error("falla simulada"); }).catch(() => {}));
    await panel.locator("#noteList textarea").fill("dos");
    await until(async () => (await notes()).join() === "dos", "la nota editada se guardó");
  });

  await t.test("Notas: un doble clic en Guardar no la duplica", async () => {
    const count = () => sw.evaluate(async () => (await chrome.storage.local.get({ notes: [] })).notes.length);
    const before = await count();
    await panel.fill("#noteDraft", "doble");
    await panel.evaluate(() => { const b = document.getElementById("noteSave"); b.click(); b.click(); });
    await until(async () => (await count()) > before);
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(await count(), before + 1);
  });

  await t.test("Notas: panel y panel lateral a la vez no se pisan", async () => {
    const stored = () => sw.evaluate(async () => (await chrome.storage.local.get({ notes: [] })).notes.length);
    const side = await page.context().newPage();
    await side.goto(sw.url().replace("background.js", "popup/notes.html"));
    const before = await stored();
    const add = (view) => view.evaluate(() => Promise.all(Array.from({ length: 10 }, () =>
      editNotes((all) => [{ id: crypto.randomUUID(), text: "x", at: 1, url: "", title: "" }, ...all]))).then(() => {}));
    await Promise.all([add(panel), add(side)]);
    assert.equal(await stored(), before + 20);

    // El cursor quedó en una nota del panel lateral, pero se escribe en el panel.
    const seen = () => side.locator("#noteList li").count();
    await until(async () => (await seen()) === before + 20);
    await side.locator("#noteList textarea").first().focus();
    await side.evaluate(() => (document.hasFocus = () => false)); // Playwright simula foco en todas las pestañas
    await add(panel);
    await until(async () => (await seen()) === before + 30, "el panel lateral muestra lo nuevo");

    await side.locator("#noteList li button").first().dblclick();
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(await stored(), before + 30, "un doble clic en Borrar no borra");
    await side.locator("#noteList li button").first().click({ delay: 600 });
    await until(async () => (await stored()) === before + 29, "un segundo clic confirma");
    await side.close();
    await page.bringToFront(); // el panel actúa sobre la pestaña activa
  });

  await t.test("Perfiles: guardar y aplicar", async () => {
    await tab("profiles");
    await panel.fill("#profileName", "Casa");
    await panel.evaluate(() => document.getElementById("profileForm").requestSubmit());
    await panel.locator("#profileList .pick").waitFor();
    await set({ cookies: false });
    await panel.evaluate(() => document.querySelector("#profileList .pick").click());
    await until(() => sw.evaluate(async () => (await chrome.storage.local.get("cookies")).cookies === true));
  });

  await t.test("Tablas a CSV: tildes, separador y fórmulas", async () => {
    await tab("tools");
    await panel.locator("#tableList button").waitFor({ state: "attached" });
    const [file] = await Promise.all([panel.waitForEvent("download"), panel.evaluate(() => document.querySelector("#tableList button").click())]);
    assert.equal(fs.readFileSync(await file.path(), "utf8"), "\ufeffNombre;Valor\r\n'=1+1;\"a;b\"\r\n");
  });

  await t.test("Imagen de fondo: se guarda reducida; un archivo inválido avisa", async () => {
    await panel.setInputFiles("#bgFile", path.join(ROOT, "extension/icons/128.png"));
    await until(() => panel.evaluate(() => (localStorage.bg || "").startsWith("data:image/webp")));
    await panel.setInputFiles("#bgFile", path.join(ROOT, "README.md"));
    await until(() => panel.evaluate(() => /No se pudo/.test(document.getElementById("bgNote").textContent)));
  });
}
