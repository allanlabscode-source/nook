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
    <div id="anuncio" class="ad-slot">x</div><div id="aviso" class="cookie-consent">x</div>
    <div id="intercom-container">x</div>
    <video id="video" style="width:300px;height:200px"></video><input id="campo">
    <table><caption>Datos</caption><tr><th>Nombre</th><th>Valor</th></tr><tr><td>=1+1</td><td>a;b</td></tr></table>
    <script src="https://doubleclick.net/ad.js"></script><script src="https://cdn.test/ok.js"></script>
    <script>document.getElementById("video").play().catch((e) => (document.body.dataset.play = e.message))</script></body></html>`,
  // Google sugiere pegar AdSense dentro del texto: el contenedor es el artículo, no un envoltorio.
  "blog.test": `<div id="articulo"><p>Texto</p><ins class="adsbygoogle">x</ins><p>Más texto</p></div>
    <div id="suelto">Texto suelto <ins class="adsbygoogle">x</ins></div>
    <div id="envoltorio" style="min-height:250px;padding:9px"><script></script><ins class="adsbygoogle">x</ins><script></script></div>
    <div id="app" class="has-cookie-consent no-advertisement"><main>Contenido</main></div>
    <div id="con-h1" class="cookie-consent ad-wrapper"><div><h1>Título</h1></div></div>
    <div id="con-h2" class="ad-wrapper"><article><h2>Título</h2></article></div>
    <div id="lista" class="ad-wrapper"><article>1</article><article>2</article></div>
    <div id="politica" class="advertisement-policy-content">Política</div>
    <div id="receta" role="dialog" aria-label="Receta de cookies de avena">Harina</div>
    <div id="un-articulo" class="page advertisement"><article><p>Texto</p></article></div>
    <main id="main-propio" class="advertisement cookie-consent">x</main>
    <h1 id="h1-propio" class="advertisement cookie-consent">x</h1>
    <article id="articulo-propio" class="advertisement cookie-consent"><h2>x</h2></article>
    <form id="form-propio" class="advertisement"><input></form>
    <div id="ficha" class="advertisement-detail"><h2>Vendo bicicleta</h2><p>Usada</p></div>
    <ul id="avisos" class="advertisement-list"><li>Mesa</li></ul>
    <a id="publicar" class="btn create-advertisement">Publicar</a>
    <section id="info-cookies" class="cookie-consent-info"><h2>Tus cookies</h2></section>
    <article id="anuncio-article" class="ad-slot">x</article>
    <div id="nativo" class="ad-container"><article><h3>Oferta</h3></article></div>
    <div id="dialogo" role="dialog" aria-label="Uso de cookies">x</div>`,
  "reescrita.test": `<div id="anuncio" class="ad-slot">x</div><div id="aviso" class="cookie-banner">x</div>`,
  "www.marca.test": `<div id="anuncio" class="ad-slot">x</div>`,
  "otro.marca.test": `<div id="anuncio" class="ad-slot">x</div>`,
  "atras.test": `<div id="anuncio" class="ad-slot">x</div><script>onpageshow = (e) => (document.body.dataset.cache = e.persisted)</script>`,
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
  const newest = (dir) => Math.max(...fs.readdirSync(dir, { recursive: true }).filter((f) => !f.startsWith("_metadata")).map((f) => fs.statSync(path.join(dir, f)).mtimeMs));
  assert(fs.statSync(path.join(ROOT, "dist")).mtimeMs >= Math.max(newest(path.join(ROOT, "extension")), newest(path.join(ROOT, "tools"))), "dist/ es antiguo: ejecuta python3 tools/build.py");
  const key = path.join(tmp, "k.pem"), cert = path.join(tmp, "c.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "2", "-subj", "/CN=nook"], { stdio: "ignore" });
  server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (q, r) => {
    hits.push(q.headers.host + q.url);
    if (q.headers.host === "caida.test") return q.socket.destroy(); // el navegador muestra su página de error
    if (q.url === "/a.wav") return r.writeHead(200, { "content-type": "audio/wav" }).end(WAV);
    const js = q.url.endsWith(".js");
    r.writeHead(200, { "content-type": js ? "text/javascript" : "text/html;charset=utf-8", ...(q.headers.host !== "atras.test" && { "cache-control": "no-store" }), // no-store impide volver desde la caché de Atrás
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
    ignoreDefaultArgs: ["--disable-back-forward-cache"], // Playwright la apaga; las personas la tienen encendida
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

test("README: la versión y las descargas son las del manifiesto", () => {
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, "extension/manifest.json")));
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.deepEqual([...new Set(readme.match(/\d+\.\d+\.\d+(?=-10b981|\/nook-|\.zip|\*\*)/g))], [version]);
});

test("zip: cada edición lleva solo lo que usa", () => {
  const DEV = ["content/autoplay-ctrl.js", "content/autoplay.js", "popup/calc.js", "popup/dev.js", "popup/notes.js", "popup/theme.js"];
  const PRO = ["youtube", "twitch", "search", "floating", "motion", "videocontrol"].map((n) => `content/${n}.js`);
  const LITE = ["background.js", "defaults.js", "popup/i18n.js", "popup/popup.js", ...["_toggle", "cosmetic", "cookies", "notif", "cleanurls", "page-ctrl"].map((n) => `content/${n}.js`)];
  for (const [edition, js] of Object.entries({ "nook-lite": LITE, "nook-pro": [...LITE, ...PRO], "nook-developer": [...LITE, ...PRO, ...DEV] })) {
    const dir = path.join(ROOT, "dist", edition, edition);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => !f.startsWith("_metadata") && fs.statSync(path.join(dir, f)).isFile()); // _metadata lo crea Chromium al cargarla
    const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json")));
    assert.deepEqual(files.filter((f) => f.endsWith(".js")).sort(), [...js].sort(), edition);
    assert.deepEqual(files.filter((f) => !f.endsWith(".js")).sort(), ["AVISO-LEGAL.md", "LICENSE", "PRIVACIDAD.md", "icons/128.png", "icons/16.png", "icons/48.png", "manifest.json",
      ...(edition === "nook-developer" ? ["popup/notes.html"] : []), "popup/popup.css", "popup/popup.html", "rules-urls.json", "rules.json"].sort(), edition);
    assert.deepEqual(m.content_scripts.flatMap((c) => c.js).filter((f) => !files.includes(f)), [], edition);
    if (edition !== "nook-developer") assert.deepEqual(m.permissions, ["storage", "declarativeNetRequest"], edition);
    for (const f of ["rules.json", "rules-urls.json"]) assert(fs.readFileSync(path.join(dir, f)).equals(fs.readFileSync(path.join(ROOT, "extension", f))), f);
  }
});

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

    await t.test("panel: el interruptor se anima solo al usarlo, y respeta la reducción de movimiento", async () => {
      const panel = await n.openPanel();
      const knob = () => panel.$eval("#cookies", (e) => { const s = getComputedStyle(e, "::after"); return [new DOMMatrix(s.transform).e, s.transitionDuration].join(); });
      await until(async () => (await knob()) === "10,0s", "al abrir ya está a la derecha, sin animar");
      await panel.focus("#cookies");
      assert.equal(await knob(), "10,0.14s");
      await panel.evaluate(() => document.getElementById("cookies").click());
      await until(async () => (await knob()) === "0,0.14s", "vuelve a la izquierda");
      const look = await panel.$$eval("#adblock, #cookies", (a) => a.map((e) => [e, e.closest("label")].map((x) => getComputedStyle(x).backgroundColor)));
      assert.notEqual(look[0][0], look[1][0], "la pista cambia de color");
      assert.equal(look[0][1], look[1][1], "la ficha no");
      await panel.emulateMedia({ reducedMotion: "reduce" });
      await panel.evaluate(() => document.getElementById("cookies").click());
      assert.equal(await knob(), "10,0s", "de inmediato");
      assert.equal(await panel.evaluate(() => document.getAnimations().length), 0);
      await panel.close();
    });

    await t.test("Personalizar: quita la ficha del panel sin apagar el tweak", async () => {
      let panel = await n.openPanel();
      const dev = edition === "nook-developer"; // texto en Lite y Pro; icono en Developer
      const button = () => panel.$eval("#customBtn", (e) => [e.innerText, getComputedStyle(e).fontSize, e.ariaLabel, e.title]);
      assert.deepEqual(await button(), dev ? ["Personalizar", "0px", "Personalizar", "Personalizar"] : ["Personalizar", "13px", null, ""]);
      for (const on of [true, false]) { // el mismo icono abre y cierra
        await panel.click("#customBtn");
        assert.deepEqual([await panel.getAttribute("#customBtn", "aria-expanded"), await panel.isVisible("#customize")], [String(on), on]);
        assert.equal((await button())[0], on ? "Listo" : "Personalizar");
      }
      const box = () => panel.evaluateHandle(() => [...document.querySelectorAll("#customList label")].find((l) => l.textContent === "Cookies").firstChild);
      const tile = () => panel.$eval("#cookies", (e) => e.closest("li").classList.contains("off"));
      await (await box()).evaluate((e) => e.click());
      await panel.reload();
      assert(await tile());
      assert.equal(await sw.evaluate(async () => (await chrome.storage.local.get("cookies")).cookies), true);
      await (await box()).evaluate((e) => e.click());
      assert(!(await tile()));
      await panel.close();
    });

    await t.test("idioma: es → en → es al instante, se recuerda y no toca los ajustes", async () => {
      await page.goto("https://sitio.test/");
      const panel = await n.openPanel();
      await panel.locator("#site").waitFor();
      const texts = () => panel.evaluate(() => [...document.querySelectorAll("title, body, body *:not(script)")]
        .flatMap((e) => [e.title, e.ariaLabel, e.placeholder, ...[...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.data.trim())]).filter(Boolean));
      const data = () => panel.evaluate(async () => [await chrome.storage.local.get(), { ...localStorage, lang: 0 }]);
      const pick = (l) => panel.click(`[name=lang][value=${l}]`);
      const lang = () => panel.evaluate(() => [document.documentElement.lang, document.querySelector("[name=lang]:checked").value].join());
      const [es, before] = [await texts(), await data()];
      assert.equal(await lang(), "es,es", "español por defecto");
      await panel.evaluate(() => (window.sinRecargar = true));
      await panel.click("#customBtn");
      await pick("en");
      await panel.click("#customBtn");
      const en = await texts();
      assert.equal(await lang(), "en,en");
      assert.equal(await panel.textContent("#pause"), "Pause here");
      // Lo que queda igual tiene que ser un nombre propio o una palabra común a los dos idiomas.
      const same = new Set(["Cookies", "YouTube", "Twitch", "Video", "Autoplay", "Tweaks", "Color", "Zoom", "Normal", "Español", "English", "Ctrl+Enter", "sitio.test"]);
      assert.deepEqual(en.filter((x) => es.includes(x) && /[a-z]{2}/i.test(x) && !same.has(x) && !x.startsWith("Nook ")), []);
      await panel.reload();
      await panel.locator("#site").waitFor();
      assert.deepEqual([await lang(), (await texts()).sort()], ["en,en", en.sort()], "se recuerda al reabrir");
      await panel.evaluate(() => (window.sinRecargar = true));
      await panel.click("#customBtn");
      await pick("es");
      await panel.click("#customBtn");
      assert.deepEqual([await lang(), (await texts()).sort()], ["es,es", es.sort()], "vuelve igual");
      assert(await panel.evaluate(() => window.sinRecargar), "sin recargar");
      assert.deepEqual(await data(), before, "ajustes intactos");
      // El diccionario lleva todos los textos de esta edición y ninguno de otra.
      const dir = path.join(ROOT, "dist", edition, edition, "popup");
      const src = fs.readdirSync(dir).filter((f) => /\.(js|html)$/.test(f) && f !== "i18n.js").map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
      const keys = await panel.evaluate(() => Object.keys(EN));
      assert.deepEqual(keys.filter((k) => ![`"${k}"`, `>${k}`].some((x) => src.includes(x))), [], "textos sin uso");
      assert.deepEqual([...src.matchAll(/\b(?:tr|notify|bad)\("([^"]+)"/g)].map((m) => m[1]).filter((k) => !keys.includes(k)), [], "textos sin traducir");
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
      for (const s of ["#nativo", "#dialogo", "#anuncio-article"]) await hidden(page, s);
      for (const s of ["#articulo", "#suelto", "#app", "#con-h1", "#con-h2", "#lista", "#politica", "#receta", "#un-articulo", "#main-propio", "#h1-propio", "#articulo-propio", "#form-propio", "#ficha", "#avisos", "#publicar", "#info-cookies"]) assert(await shown(page, s), s);
      assert.equal(await page.$eval("#envoltorio", (e) => e.offsetHeight), 0);
      await page.goto("https://sitio.test/");
    });

    await t.test("una página que se reescribe entera sigue limpia, y no se pelea con la que quita los estilos", async () => {
      const body = '<div id="anuncio" class="ad-slot">x</div><div id="aviso" class="cookie-banner">x</div>';
      for (const how of [
        (b) => { document.open(); document.write(b); document.close(); },
        (b) => { document.documentElement.innerHTML = b; },
        (b) => { const h = document.createElement("html"); h.innerHTML = b; document.documentElement.replaceWith(h); }
      ]) {
        await page.goto("https://reescrita.test/");
        for (const s of ["#anuncio", "#aviso"]) await hidden(page, s);
        await page.evaluate(how, body);
        for (const s of ["#anuncio", "#aviso"]) await hidden(page, s);
        assert.equal(await page.locator("#nook-cosmetic").count(), 1);
        await set({ adblock: false });
        await visible(page, "#anuncio");
        await set({ adblock: true });
        await hidden(page, "#anuncio");
      }
      for (let i = 0; i < 30; i++) { // más veces que el límite, a un ritmo de página real
        await page.evaluate((b) => { document.documentElement.innerHTML = b; }, body);
        await new Promise((r) => setTimeout(r, 60));
      }
      for (const s of ["#anuncio", "#aviso"]) await hidden(page, s);
      await page.evaluate(() => new MutationObserver(() => document.getElementById("nook-cosmetic")?.remove()).observe(document.documentElement, { childList: true }));
      await page.evaluate(() => document.getElementById("nook-cosmetic").remove());
      await visible(page, "#anuncio");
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
        ["https://a.test/?utm_campaign=((x))&id=2", "https://a.test/?id=2"],
        ["https://a.test/?utm_content=it's&id=2", "https://a.test/?id=2"],
        ["fetch('https://a.test/?utm_id=1')", "fetch('https://a.test/')"],
        ["https://a.test/?ga_source=1&pk_campaign=2&at_medium=3&mc_cid=4&_hsenc=5&id=6", "https://a.test/?id=6"],
        ["Mira https://a.test/?utm_source=x. Fin", "Mira https://a.test/. Fin"],
        ["https://a.test/?utm_source=x,https://b.test/?id=1", "https://a.test/,https://b.test/?id=1"],
        ["https://a.test/?id=1&utm_source=x;https://b.test/?utm_id=2&k=3|https://c.test/", "https://a.test/?id=1;https://b.test/?k=3|https://c.test/"],
        ["https://a.test/?utm_campaign=a|b,c&id=1", "https://a.test/?id=1"],
        ["«https://a.test/?utm_source=x» “https://b.test/?utm_source=x” https://c.test/?utm_source=x…", "«https://a.test/» “https://b.test/” https://c.test/…"],
        ["https://a.test/?gclid=1&utm_source=x;Juan Pérez;300", "https://a.test/?utm_source=x;Juan Pérez;300"],
        ["https://a.test/?utm_source=x&ids=1,2", "https://a.test/?ids=1,2"],
        ["**https://a.test/?utm_source=x** |https://b.test/?utm_source=x|", "**https://a.test/** |https://b.test/|"],
        ["https://a.test/?trkCampaign=1&id=2", "https://a.test/?id=2"],
        ["(https://a.test/?utm_source=x), ya", "(https://a.test/), ya"],
        ["[a](https://a.test/?utm_id=1)[b](https://b.test/?utm_id=1&z=1)", "[a](https://a.test/)[b](https://b.test/?z=1)"]
      ]) assert.equal(await copy(from), to);
      for (const p of ["campaign_id", "ga_id", "pk_id", "at_date", "mc_page"])
        assert.equal(await copy(`https://a.test/?${p}=42`), "", p + " puede ser del sitio");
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

      await page.goto("https://www.marca.test/");
      await n.press("#pause");
      await visible(page, "#anuncio");
      await page.goto("https://otro.marca.test/");
      await hidden(page, "#anuncio");
      await page.goto("https://www.marca.test/");
      await n.press("#pause");
      await hidden(page, "#anuncio");
      await page.goto("https://sitio.test/");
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

async function developer(t, { page, sw, set, errors, openPanel, press }) {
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

  await t.test("Atrás: la página vuelve con los ajustes de ahora", async () => {
    const back = async () => { await page.goto("https://atras.test/2"); return () => page.goBack({ waitUntil: "commit" }); };
    await page.goto("https://atras.test/1");
    await hidden(page, "#anuncio");
    await (await back())();
    await until(() => page.evaluate(() => document.body?.dataset.cache === "true"), "vuelve desde la caché");
    assert(!(await shown(page, "#anuncio")));
    const go = await back();
    await set({ adblock: false });
    await go();
    await until(() => page.evaluate(() => location.pathname === "/1" && !!document.getElementById("anuncio")));
    await visible(page, "#anuncio");
    await set({ adblock: true });
    await hidden(page, "#anuncio");
    await page.goto("https://sitio.test/");
  });

  // El selector del navegador se sustituye: elegir con el ratón en pantalla no se puede automatizar aquí.
  await t.test("Cuentagotas: guarda, copia y avisa; cancelar no hace nada", async () => {
    const pick = async (result) => {
      await sw.evaluate(async (result) => {
        const [tab] = await chrome.tabs.query({ url: "https://sitio.test/*" });
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, args: [result], func: (result) => {
          globalThis.EyeDropper = class { open() { return result ? Promise.resolve({ sRGBHex: result }) : Promise.reject(new Error("Esc")); } };
        } });
      }, result);
      const panel = await openPanel();
      await Promise.all([panel.waitForEvent("close"), panel.evaluate(() => document.getElementById("pick").click())]);
    };
    const colors = () => sw.evaluate(async () => (await chrome.storage.local.get({ colors: [] })).colors.join());
    await pick("#12ab34");
    await until(async () => (await colors()) === "#12AB34");
    await until(() => page.evaluate(() => /#12AB34 copiado/.test(document.documentElement.lastElementChild.textContent)));
    await pick("#ffffff");
    await until(async () => (await colors()) === "#FFFFFF,#12AB34");
    await pick("#12ab34");
    await until(async () => (await colors()) === "#12AB34,#FFFFFF", "sin repetir");
    await pick(null);
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(await colors(), "#12AB34,#FFFFFF");
  });

  await t.test("Cuentagotas: donde el navegador no lo permite, avisa y no se cierra", async () => {
    await page.goto("https://caida.test/").catch(() => {}); // página de error: sigue siendo https
    const panel = await openPanel();
    await panel.click("[data-tab=tools]");
    await panel.click("#pick");
    await panel.locator("#pickNote").waitFor();
    await panel.close();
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

  const notes = () => panel.evaluate(() => readNotes().map((n) => n.text));

  await t.test("Notas: las de la 2.4.1 se conservan al actualizar", async () => {
    const note = (id) => ({ id, text: id, at: 1, url: "https://sitio.test/", title: "Sitio" });
    const old = () => sw.evaluate(async () => Object.keys(await chrome.storage.local.get(["notes", "notesBackup"])));
    await set({ notes: [note("vieja"), note("otra")] });
    await panel.reload();
    await until(async () => (await notes()).join() === "vieja,otra");
    await until(async () => (await old()).join() === "notesBackup", "queda el respaldo");
    await panel.evaluate(() => localStorage.removeItem("notes")); // el navegador se cerró antes de escribir en disco
    await panel.reload();
    await until(async () => (await notes()).join() === "vieja,otra", "vuelven desde el respaldo");
    await until(async () => (await old()).length === 0, "el respaldo se borra después");
    await panel.evaluate(() => { writeNotes([]); renderNotes(); });
    await panel.reload();
    assert.deepEqual(await notes(), [], "lo borrado no vuelve");

    await set({ notes: [note("vieja")] });
    await panel.addInitScript(() => { if (sessionStorage.lleno) Storage.prototype.setItem = () => { throw new Error("lleno"); }; });
    await panel.evaluate(() => (sessionStorage.lleno = "1"));
    await panel.reload();
    await until(() => panel.$eval("#toast", (e) => /notas anteriores siguen guardadas/.test(e.textContent)));
    assert.equal((await old()).join(), "notes", "sin espacio, el original no se toca");
    await panel.evaluate(() => delete sessionStorage.lleno);
    await panel.reload();
    await until(async () => (await notes()).join() === "vieja");
    await panel.evaluate(() => { writeNotes([]); renderNotes(); });
  });

  await t.test("Notas: guarda, edita, y si no hay espacio conserva el borrador", async () => {
    await tab("notes");
    await panel.fill("#noteDraft", "uno");
    await panel.evaluate(() => { const b = document.getElementById("noteSave"); b.click(); b.click(); });
    await until(async () => (await notes()).join() === "uno", "un doble clic no la duplica");
    await panel.locator("#noteList textarea").fill("dos");
    assert.equal((await notes()).join(), "dos");
    await panel.evaluate(() => { window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error("lleno"); }; });
    await panel.fill("#noteDraft", "tres");
    await panel.evaluate(() => document.getElementById("noteSave").click());
    await until(() => panel.$eval("#toast", (e) => !e.hidden && /No hay espacio/.test(e.textContent)));
    assert.equal(await panel.inputValue("#noteDraft"), "tres");
    await panel.evaluate(() => (Storage.prototype.setItem = window.real));
    await panel.fill("#noteDraft", "");
  });

  await t.test("Notas: no pasan por chrome.storage, que avisa a todas las pestañas", async () => {
    await sw.evaluate(() => { self.seen = 0; chrome.storage.onChanged.addListener(() => self.seen++); });
    await panel.locator("#noteList textarea").pressSequentially(" más texto");
    await new Promise((r) => setTimeout(r, 300));
    assert.equal(await sw.evaluate(() => self.seen), 0);
  });

  await t.test("Notas: borrar se puede deshacer, y las dos vistas quedan al día", async () => {
    const side = await page.context().newPage();
    await side.goto(sw.url().replace("background.js", "popup/notes.html"));
    const seen = () => side.locator("#noteList li").count();
    await until(async () => (await seen()) === 1);
    const before = await notes();
    await panel.evaluate(() => document.querySelector("#noteList .foot button").click());
    assert.deepEqual(await notes(), []);
    await until(async () => (await seen()) === 0);
    await panel.evaluate(() => document.querySelector("#toast button").click());
    assert.deepEqual(await notes(), before);
    await until(async () => (await seen()) === 1);

    // El cursor quedó en una nota del panel lateral, pero se escribe en el panel.
    await side.locator("#noteList textarea").focus();
    await side.evaluate(() => (document.hasFocus = () => false)); // Playwright simula foco en todas las pestañas
    await panel.fill("#noteDraft", "nueva");
    await panel.evaluate(() => document.getElementById("noteSave").click());
    await until(async () => (await seen()) === 2, "el panel lateral muestra lo nuevo");
    await side.close();
    await page.bringToFront(); // el panel actúa sobre la pestaña activa
  });

  // Llena el almacenamiento de verdad, hasta el último carácter.
  const fill = () => panel.evaluate(() => {
    for (let k = 1 << 20, s = ""; k >= 1; ) try { localStorage.fill = s + "y".repeat(k); s = localStorage.fill; } catch { k >>= 1; }
  });

  // Los destellos se cuentan: duran 140 ms y mirarlos a tiempo sería azar.
  const countFlashes = (p) => p.evaluate(() => {
    window.flashes = 0;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...a) { if (this.matches("header img")) window.flashes++; return animate.apply(this, a); };
  });
  const raw = () => panel.evaluate(() => JSON.parse(localStorage.notes || "[]"));
  const flashes = (p) => p.evaluate(() => window.flashes);

  await t.test("Borrar: un doble clic borra una sola, y Deshacer recupera todo lo borrado seguido", async () => {
    await tab("notes");
    const original = await raw();
    const four = [1, 2, 3, 4].map((i) => ({ id: "b" + i, text: "nota " + i, at: i, url: "", title: "" }));
    const seed = async () => { await panel.evaluate((n) => (localStorage.notes = JSON.stringify(n)), four); await panel.reload(); };
    const middle = async (sel) => { const b = await panel.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const ids = async () => (await raw()).map((n) => n.id).join();
    const first = "#noteList li:first-child .foot button";

    await seed();
    await panel.mouse.dblclick(...(await middle(first)));
    assert.equal(await ids(), "b2,b3,b4", "doble clic");
    await panel.click("#toast button");
    assert.deepEqual(await raw(), four);

    const at = await middle(first); // clics separados en el mismo punto: cada uno borra, y nada se pierde
    for (let i = 0; i < 3; i++) await panel.mouse.click(...at);
    assert.equal(await ids(), "b4");
    assert.equal(await panel.textContent("#toast button"), "Deshacer (3)");
    await panel.click("#toast button");
    await until(async () => (await raw()).length === 4);
    assert.deepEqual(await raw(), four, "vuelven en su orden");

    // Sin espacio, Deshacer no pierde la nota: sigue disponible para reintentar.
    await countFlashes(panel);
    await panel.click(first);
    await fill();
    await panel.click("#toast button");
    assert.match(await panel.textContent("#toast"), /No hay espacio.*Deshacer/);
    assert.equal(await flashes(panel), 0, "sin destello si falla");
    await panel.evaluate(() => localStorage.removeItem("fill"));
    await panel.click("#toast button");
    await until(async () => (await flashes(panel)) === 1);
    assert.deepEqual(await raw(), four);

    // Guardar sin espacio: avisa, conserva el borrador y no destella.
    await fill();
    await panel.fill("#noteDraft", "no cabe");
    await panel.press("#noteDraft", "Control+Enter");
    await until(() => panel.evaluate(() => /No hay espacio/.test(document.getElementById("toast").textContent) && !document.getElementById("toast").hidden));
    assert.equal(await panel.inputValue("#noteDraft"), "no cabe");
    assert.deepEqual([await flashes(panel), (await raw()).length], [1, 4]);
    await panel.evaluate(() => localStorage.removeItem("noteDraft"));
    await fill();
    await panel.reload();
    await until(async () => (await panel.locator("#noteList li").count()) === 4, "sin espacio, las notas se siguen viendo");
    await panel.evaluate((n) => { localStorage.removeItem("fill"); localStorage.notes = JSON.stringify(n); localStorage.noteDraft = ""; }, original);
    await panel.reload();

    // Con teclado, el foco pasa a Deshacer: Enter borra y Enter recupera.
    const list = await raw();
    await panel.focus(first);
    await panel.keyboard.press("Enter");
    await until(async () => (await raw()).length === list.length - 1);
    await panel.keyboard.press("Enter");
    await until(async () => (await raw()).length === list.length);
    assert.deepEqual(await raw(), list);

    // Perfiles: mismo contrato.
    const names = () => sw.evaluate(async () => (await chrome.storage.local.get({ profiles: [] })).profiles.map((p) => p.name).sort().join());
    await set({ profiles: ["A", "B", "C"].map((name) => ({ name, set: {} })) });
    await tab("profiles");
    const del = "#profileList li:first-child .link";
    await panel.locator("#profileList li").nth(2).waitFor();
    await panel.mouse.dblclick(...(await middle(del)));
    await until(async () => (await names()) === "B,C");
    await until(async () => (await panel.locator("#profileList li").count()) === 2);
    await panel.click(del);
    await until(async () => (await names()) === "C");
    await panel.click("#toast button");
    await until(async () => (await names()) === "A,B,C", "Deshacer recupera los dos");
    await set({ profiles: [] });
    await until(async () => (await panel.locator("#profileList li").count()) === 0);
  });

  await t.test("El sello destella solo si se guardó: botón, Ctrl+Enter, Enter y notas al lado", async () => {
    const side = await page.context().newPage();
    await side.goto(sw.url().replace("background.js", "popup/notes.html"));
    const before = await raw();
    for (const p of [panel, side]) {
      if (p === panel) await tab("notes");
      await countFlashes(p);
      await p.fill("#noteDraft", "con botón");
      await p.click("#noteSave");
      await until(async () => (await flashes(p)) === 1);
      await p.fill("#noteDraft", "con teclado");
      await p.press("#noteDraft", "Control+Enter");
      await until(async () => (await flashes(p)) === 2);
      await p.press("#noteDraft", "Control+Enter"); // vacío: no guarda
      await until(() => p.evaluate(() => !document.getAnimations().length), "nada en marcha en reposo");
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.fill("#noteDraft", "sin movimiento");
      await p.click("#noteSave");
      await until(async () => (await p.inputValue("#noteDraft")) === "");
      assert.equal(await flashes(p), 2);
      await p.emulateMedia({ reducedMotion: null });
    }
    assert.equal((await raw()).length, before.length + 6);
    await side.close();
    await page.bringToFront();
    await tab("profiles");
    await panel.fill("#profileName", "Enter");
    await panel.press("#profileName", "Enter");
    await until(async () => (await flashes(panel)) === 3);
    await set({ profiles: [] });
    await panel.evaluate((n) => (localStorage.notes = JSON.stringify(n)), before);
    await panel.reload();
  });

  await t.test("Perfiles: guardar y aplicar", async () => {
    await tab("profiles");
    await panel.fill("#profileName", "Casa");
    await panel.evaluate(() => document.getElementById("profileForm").requestSubmit());
    await panel.locator("#profileList .pick").waitFor();
    await set({ cookies: false });
    await panel.evaluate(() => document.querySelector("#profileList .pick").click());
    await until(() => sw.evaluate(async () => (await chrome.storage.local.get("cookies")).cookies === true));
    const names = () => panel.locator("#profileList .pick").count();
    await panel.locator("#profileList .link").click({ force: true });
    await until(async () => (await names()) === 0);
    await panel.locator("#toast button").click({ force: true });
    await until(async () => (await names()) === 1, "deshacer lo devuelve");
  });

  await t.test("Perfiles: si no se puede guardar avisa y conserva Deshacer; un nombre ocupado no pierde el borrado", async () => {
    const store = () => sw.evaluate(async () => (await chrome.storage.local.get("profiles")).profiles.map((p) => p.name).join());
    const fail = (on) => panel.evaluate((on) => {
      window.realSet ??= chrome.storage.local.set;
      chrome.storage.local.set = on ? () => Promise.reject(new Error("QUOTA")) : window.realSet;
    }, on);
    const notice = () => panel.evaluate(() => (toast.hidden ? "" : toast.textContent));
    await panel.reload();
    await countFlashes(panel);
    await set({ profiles: [{ name: "Casa", set: {} }] });
    await panel.locator("#profileList li").waitFor();
    await fail(true);
    await panel.fill("#profileName", "Otro");
    await panel.press("#profileName", "Enter");
    await until(async () => (await notice()) === "No se pudo guardar el perfil. Intenta de nuevo.");
    await panel.click("#profileList .link");
    assert.equal(await store(), "Casa");
    await fail(false);
    await panel.click("#profileList .link");
    await until(async () => (await store()) === "");
    await fail(true);
    await panel.click("#toast button");
    await until(async () => /No se pudo.*Deshacer$/.test(await notice()), "Deshacer sigue disponible");
    assert.equal(await flashes(panel), 0);
    await fail(false);
    await set({ profiles: [{ name: "casa", set: {} }] });
    await panel.click("#toast button");
    await until(async () => (await store()) === "casa,Casa (2)");
    await until(async () => (await flashes(panel)) === 1);
    await set({ profiles: [] });
  });

  await t.test("Notas: dos vistas a la vez no pierden el borrador ni lo que se escribe", async () => {
    const side = await page.context().newPage();
    side.on("pageerror", (e) => errors.push(e.message));
    await side.goto(sw.url().replace("background.js", "popup/notes.html"));
    const before = await raw();
    await tab("notes");
    await panel.fill("#noteDraft", "borrador");
    await until(async () => (await side.inputValue("#noteDraft")) === "borrador", "el lateral lo muestra");
    await side.locator("#noteDraft").pressSequentially("!");
    await until(async () => /^!?borrador!?$/.test(await panel.inputValue("#noteDraft")) && (await panel.inputValue("#noteDraft")).includes("!"));
    await side.click("#noteSave");
    await until(async () => (await panel.inputValue("#noteDraft")) === "", "guardado en una, vacío en la otra");
    assert(await panel.isDisabled("#noteSave"));
    assert.equal((await raw()).length, before.length + 1);

    // Se borra en el panel mientras se escribe en el lateral: lo escrito se conserva, y Deshacer no la duplica.
    const { id } = (await raw())[0];
    await side.locator("#noteList textarea").first().focus();
    await panel.click("#noteList li:first-child .foot button");
    await side.locator("#noteList textarea").first().fill("sigo escribiendo");
    await panel.click("#toast button");
    assert.deepEqual((await raw()).filter((n) => n.id === id).map((n) => n.text), ["sigo escribiendo"]);

    // Sobre una imagen de fondo, las notas llevan la misma capa que el panel.
    await side.evaluate(() => { localStorage.bg = "data:image/gif;base64,R0lGODlhAQABAAAAACw="; });
    await side.reload();
    const veil = await side.$eval("#noteList", (e) => getComputedStyle(e.closest("section")).backgroundColor);
    assert.match(veil, /0\.78\)$/);
    await side.evaluate((n) => { localStorage.removeItem("bg"); localStorage.notes = JSON.stringify(n); }, before);
    await side.close();
    await page.bringToFront();
    await panel.reload();
  });

  await t.test("Idioma: no traduce lo que escribe la persona, y cambia avisos, errores y notas al lado", async () => {
    await panel.evaluate(async () => {
      sessionStorage.antes = localStorage.notes || "[]";
      localStorage.notes = JSON.stringify([{ id: "i1", text: "Anuncios", at: 1, url: "", title: "" }, { id: "i2", text: "Notas", at: 1, url: "", title: "" }]);
      const { profiles } = await chrome.storage.local.get({ profiles: [] });
      await chrome.storage.local.set({ profiles: [...profiles, { name: "Notas", set: {} }] });
    });
    await panel.reload();
    const side = await panel.context().newPage();
    await side.goto(panel.url().replace("popup.html", "notes.html"));
    await page.bringToFront();
    const pick = (l) => panel.evaluate((l) => document.querySelector(`[name=lang][value=${l}]`).click(), l);
    await tab("calc");
    await panel.fill("#calcIn", "2+");
    await panel.press("#calcIn", "Enter");
    await panel.evaluate(() => document.querySelector("#noteList .foot button").click());
    await pick("en");
    assert.equal(await panel.textContent("#calcOut"), "Check the calculation");
    assert.equal(await panel.textContent("#toast"), "Note deletedUndo");
    await panel.fill("#calcIn", "1.500,5*2");
    assert.equal(await panel.textContent("#calcOut"), "= 3.001", "mismo formato de números");
    await until(async () => (await side.textContent("#noteSave")) === "Save note", "las notas al lado cambian solas");
    assert.equal(await side.title(), "Nook notes");
    await panel.click("#toast button");
    assert.deepEqual(await panel.$$eval("#noteList textarea", (a) => a.map((e) => e.value)), ["Anuncios", "Notas"]);
    await until(() => panel.$$eval("#profileList .pick", (a) => a.some((e) => e.firstChild.data === "Notas" && / on$/.test(e.textContent))));
    await pick("es");
    assert.equal(await side.evaluate(() => new Promise((ok) => setTimeout(() => ok(document.getElementById("noteSave").textContent), 300))), "Guardar nota");
    await side.close();
    await panel.fill("#calcIn", "");
    await panel.evaluate(async () => {
      localStorage.notes = sessionStorage.antes;
      const { profiles } = await chrome.storage.local.get("profiles");
      await chrome.storage.local.set({ profiles: profiles.filter((p) => p.name !== "Notas") });
    });
    await panel.reload();
  });

  await t.test("Interruptores: Arco, Luz y Tecla se recuerdan, caben y se leen con cualquier color", async () => {
    const pick = (v) => panel.evaluate((v) => document.querySelector(`[name=switch][value=${v}]`).click(), v);
    assert.equal(await panel.evaluate(() => document.querySelector("[name=switch]:checked").value), "arco");
    await tab("tweaks");
    for (const v of ["luz", "tecla", "arco"]) {
      await pick(v);
      await panel.reload();
      assert.deepEqual(await panel.evaluate(() => [document.documentElement.dataset.switch, document.querySelector("[name=switch]:checked").value]), [v, v]);
      assert.deepEqual(await panel.$$eval("#tab-tweaks .tiles label", (a) => a.filter((e) => e.scrollWidth > e.clientWidth || e.offsetHeight !== 33).map((e) => e.textContent)), [], v);
      const before = await panel.isChecked("#adblock");
      await panel.click("label:has(#adblock)");
      assert.equal(await panel.isChecked("#adblock"), !before, v);
      await panel.click("label:has(#adblock)");
    }
    await pick("tecla");
    for (const color of ["", "#ffffff", "#000000", "#ffe100", "#3355ff", "#777777"]) {
      const ratio = await panel.evaluate((color) => {
        color ? (localStorage.accent = color) : localStorage.removeItem("accent");
        applyTheme();
        const s = getComputedStyle(document.getElementById("adblock").closest("label"));
        const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).map((x) => x / 255).map((x) => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)).reduce((n, x, i) => n + x * [.2126, .7152, .0722][i], 0);
        const [a, b] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x);
        return (a + .05) / (b + .05);
      }, color);
      assert(ratio >= 4.5, `texto de Tecla sobre ${color || "el verde"}: ${ratio}`);
    }
    await panel.evaluate(() => localStorage.removeItem("accent"));
    await pick("arco");
    await panel.reload();
  });

  await t.test("Sin espacio: la calculadora funciona, y Personalizar y la imagen avisan", async () => {
    const notice = () => panel.evaluate(() => (toast.checkVisibility() ? toast.textContent : ""));
    const dismiss = () => panel.evaluate(() => (toast.hidden = true));
    await panel.evaluate(() => { localStorage.calc = ""; });
    await panel.reload();
    await fill();
    await tab("calc");
    await panel.fill("#calcIn", "2+3");
    assert.equal(await panel.textContent("#calcOut"), "= 5");
    await panel.press("#calcIn", "Enter");
    assert.deepEqual([await panel.inputValue("#calcIn"), await panel.textContent("#calcOut")], ["5", "2+3 ="]);
    await dismiss();
    await panel.click("#customBtn");
    assert(!(await panel.isVisible("#customList")), "la lista viene plegada");
    assert(await panel.evaluate(() => document.body.offsetHeight) < 450, "Personalizar cabe sin desplazarse");
    await panel.click("#shown summary");
    assert.equal(await panel.textContent("#shownCount"), "17 de 17");
    await panel.click("#customList input >> nth=0");
    assert.equal(await panel.textContent("#shownCount"), "16 de 17");
    assert.match(await notice(), /No hay espacio/);
    await panel.click("#customBtn");
    await dismiss();
    await panel.setInputFiles("#bgFile", path.join(ROOT, "extension/icons/128.png"));
    await until(async () => /No hay espacio/.test(await notice()));
    assert.equal(await panel.textContent("#bgNote"), "", "no culpa a la imagen");
    await panel.evaluate(() => localStorage.removeItem("fill"));
    await panel.reload();
    assert.equal(await panel.evaluate(() => document.querySelectorAll("nav .off").length), 0, "lo no guardado no queda a medias");
  });

  await t.test("Tablas a CSV: tildes, separador y fórmulas", async () => {
    await tab("tools");
    await panel.locator("#tableList button").waitFor({ state: "attached" });
    assert.equal(await panel.textContent("#tableCount"), "1 tabla");
    assert(!(await panel.isVisible("#tableList button")), "plegada al abrir");
    for (const s of ["#csvSep", "#pick"]) assert(await panel.isVisible(s), s);
    assert.deepEqual(await panel.$$eval(".swatch", (a) => a.map((e) => [e.offsetWidth, e.offsetHeight, getComputedStyle(e).borderRadius].join())), ["24,24,50%", "24,24,50%"], "muestras redondas");
    await panel.click("#tables summary");
    assert(await panel.isVisible("#tableList button"));
    const [file] = await Promise.all([panel.waitForEvent("download"), panel.evaluate(() => document.querySelector("#tableList button").click())]);
    assert.equal(fs.readFileSync(await file.path(), "utf8"), "\ufeffNombre;Valor\r\n'=1+1;\"a;b\"\r\n");
  });

  await t.test("Imagen de fondo: se guarda reducida; un archivo inválido avisa", async () => {
    await panel.setInputFiles("#bgFile", path.join(ROOT, "extension/icons/128.png"));
    await until(() => panel.evaluate(() => (localStorage.bg || "").startsWith("data:image/webp")));
    await panel.setInputFiles("#bgFile", path.join(ROOT, "README.md"));
    await until(() => panel.evaluate(() => /No se pudo/.test(document.getElementById("bgNote").textContent)));
  });

  await t.test("Imagen de fondo: se mueve, se acerca, se recuerda, y alto contraste avisa que la oculta", async () => {
    const fit = () => panel.evaluate(() => localStorage.bgFit.split(" ").map(Number));
    const note = () => panel.textContent("#bgNote");
    await panel.evaluate(() => { localStorage.removeItem("contrast"); localStorage.tab = "tweaks"; });
    await panel.reload();
    await panel.bringToFront();
    await panel.click("#customBtn");
    await panel.setInputFiles("#bgFile", path.join(ROOT, "assets/popup-light.png"));
    await panel.locator("#adjustArea").waitFor(); // al elegirla se abre Ajustar
    const [ratio, ...start] = await fit();
    assert.deepEqual([ratio, start], [1.0135, [0.5, 0.5, 1]]);
    const covers = () => panel.evaluate(() => {
      const [a, b] = [bgImg, bgImg.firstElementChild].map((e) => e.getBoundingClientRect());
      return b.left <= a.left + 1 && b.top <= a.top + 1 && b.right >= a.right - 1 && b.bottom >= a.bottom - 1;
    });
    assert(await covers(), "de entrada cubre el panel");
    const tall = () => panel.evaluate(() => document.body.offsetHeight * 1.5);
    assert((await tall()) <= 600, "Ajustar cabe a 1,5×");
    await panel.click("#zoomIn");
    await panel.click("#zoomIn");
    assert.equal((await fit())[3], 1.21);
    const box = await panel.locator("#adjustArea").boundingBox();
    const at = () => panel.evaluate(() => { const r = bgImg.firstElementChild.getBoundingClientRect(); return [r.left, r.top]; });
    const [x, y] = [box.x + 100, box.y + 100];
    const p0 = await at();
    await panel.mouse.move(x, y);
    await panel.mouse.down();
    await panel.mouse.move(x + 20, y + 15, { steps: 4 });
    await panel.mouse.up();
    const p1 = await at();
    assert.deepEqual([p1[0] - p0[0], p1[1] - p0[1]].map(Math.round), [20, 15], "sigue al cursor");
    await panel.mouse.down();
    await panel.mouse.move(x + 2000, y + 2000);
    await panel.mouse.up();
    assert(await covers(), "no se sale del borde");
    await panel.mouse.move(x, y);
    await panel.mouse.wheel(0, 2000);
    await until(async () => (await fit())[3] === 0.3, "la rueda aleja, con tope");
    const kept = await fit();
    await panel.click("#adjustDone");
    assert(await panel.isVisible("#customize"), "vuelve a Personalizar");
    assert((await tall()) <= 600, "Personalizar con imagen cabe a 1,5×");
    await panel.reload();
    assert.deepEqual([await fit(), await panel.evaluate(() => document.documentElement.style.getPropertyValue("--img-zoom"))], [kept, "0.3"]);
    await panel.click("#customBtn");
    await panel.click("#bgAdjust");
    await panel.click("#adjustReset");
    assert.deepEqual((await fit()).slice(1), [0.5, 0.5, 1]);
    await panel.click("#adjustDone");
    await panel.click("#contrast");
    assert.match(await note(), /Alto contraste oculta la imagen/);
    assert(!(await panel.isVisible("#bgAdjust")));
    await panel.click("#contrast");
    assert.equal(await note(), "");
  });

  await t.test("Imagen de fondo: un GIF se anima, y queda fijo si el sistema reduce el movimiento", async () => {
    const buffer = Buffer.from("R0lGODlhCAAEAIcAAP8AAAAA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACgAAACwAAAAACAAEAAAIDAABCBxIsKDBgwQDAgAh+QQACgAAACwAAAAACAAEAIf/AAAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDAADCBxIsKDBgwQDAgA7", "base64");
    const moving = () => panel.evaluate(() => getComputedStyle(bgImg.firstElementChild).backgroundImage.startsWith('url("blob:'));
    await panel.setInputFiles("#bgFile", { name: "a.gif", mimeType: "image/gif", buffer });
    await until(moving, "se ve animado");
    await panel.reload();
    await until(moving, "también al reabrir");
    await panel.emulateMedia({ reducedMotion: "reduce" });
    await panel.reload();
    await new Promise((r) => setTimeout(r, 300));
    assert(!(await moving()));
    await panel.click("#customBtn");
    assert.match(await panel.textContent("#bgNote"), /animaciones reducidas/);
    await panel.emulateMedia({ reducedMotion: null });
    await panel.click("#bgClear");
    await until(() => panel.evaluate(async () => !(await caches.has("nook")) && !localStorage.bg && !localStorage.bgAnim && !localStorage.bgFit), "Quitar borra todo");
    // Dos elecciones seguidas: queda la última. Con espacio de sobra en el archivo, pasa los 10 MB.
    await panel.setInputFiles("#bgFile", { name: "a.gif", mimeType: "image/gif", buffer: Buffer.concat([buffer, Buffer.alloc(11 << 20)]) });
    await until(() => panel.isVisible("#adjustNote"), "el aviso de los 10 MB se ve en Ajustar");
    assert.match(await panel.textContent("#adjustNote"), /más de 10 MB/);
    await panel.setInputFiles("#bgFile", { name: "a.gif", mimeType: "image/gif", buffer });
    await panel.setInputFiles("#bgFile", path.join(ROOT, "extension/icons/128.png"));
    await until(() => panel.evaluate(() => localStorage.bgFit.startsWith("1 ")), "queda la última");
    await new Promise((r) => setTimeout(r, 300));
    assert(!(await panel.isVisible("#adjustNote")));
    assert(!(await panel.evaluate(() => localStorage.bgAnim)), "una foto no queda como animación");
    await panel.reload();
  });

  await t.test("Pestañas: las visibles quedan juntas desde la izquierda", async () => {
    const gaps = () => panel.evaluate(() => {
      const nav = document.querySelector("nav");
      const start = nav.getBoundingClientRect().left + parseFloat(getComputedStyle(nav).paddingLeft); // con imagen de fondo hay margen
      const b = [...document.querySelectorAll("nav button:not(.off)")].map((e) => e.getBoundingClientRect());
      return b.map((r, i) => Math.round(r.left - (i ? b[i - 1].right : start)));
    });
    assert.deepEqual(await gaps(), [0, 4, 4, 4, 4]);
    const steady = await panel.evaluate(() => ["0.75", "1", "1.25", "1.5"].map((z) => {
      document.documentElement.style.zoom = z;
      const nav = document.querySelector("nav"), b = [...nav.children], lefts = new Set();
      let gap = 0;
      for (const x of b) {
        x.click();
        lefts.add(b.map((e) => e.getBoundingClientRect().left).join());
        gap = Math.max(gap, Math.abs(x.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom));
      }
      return [lefts.size, gap < 0.05, b.at(-1).getBoundingClientRect().right <= nav.getBoundingClientRect().right + 0.5];
    }));
    assert.deepEqual(steady, Array(4).fill([1, true, true]), "no se corren al cambiar, el borde cierra y Útiles cabe");
    await panel.evaluate(() => (localStorage.hiddenRows = '["tab-profiles","tab-notes","tab-calc"]'));
    await panel.reload();
    assert.deepEqual(await gaps(), [0, 4]);
    await panel.evaluate(() => localStorage.removeItem("hiddenRows"));
    await panel.reload();
  });

  await t.test("Apariencia: con fondo, alto contraste y cada tamaño, nada se corta", async () => {
    const bg = await panel.evaluate(() => localStorage.bg);
    for (const scale of ["0.75", "1", "1.25", "1.5"])
      for (const look of [{}, { bg }, { contrast: "1" }, { bg, contrast: "1" }]) {
        await panel.evaluate((v) => { localStorage.clear(); Object.assign(localStorage, v); }, { ...look, scale });
        await panel.reload();
        const r = await panel.evaluate(() => {
          const body = document.body.getBoundingClientRect();
          const out = [...document.querySelectorAll("body *")].filter((e) => !e.closest("#bgImg") && e.checkVisibility() && (e.getBoundingClientRect().right > body.right + 1 || (e.matches("label, nav button") && e.scrollWidth > e.clientWidth)));
          return { width: body.width, out: out.map((e) => e.id || e.textContent.trim()), room: document.querySelector("#tab-tweaks .tiles").getBoundingClientRect().width };
        });
        assert.deepEqual(r, { width: 300 * scale, out: [], room: 276 * scale }, JSON.stringify({ scale, bg: !!look.bg, contrast: look.contrast }));
      }
  });
}
