#!/usr/bin/env python3
"""Genera los zip de las tres ediciones en dist/. Uso: python3 tools/build.py

Developer es extension/ tal cual. Pro y Lite salen de los mismos archivos: se quitan los
bloques <dev>…</dev> (y <pro>…</pro> en Lite) y lo que solo usan las ediciones mayores.
"""
import json, pathlib, re, shutil

ROOT = pathlib.Path(__file__).parent.parent
DIST = ROOT / "dist"
DEV_FILES = ["content/autoplay-ctrl.js", "content/autoplay.js", "popup/calc.js", "popup/dev.js", "popup/notes.js", "popup/notes.html", "popup/theme.js"]
PRO_FILES = [f"content/{n}.js" for n in ("youtube", "twitch", "search", "floating", "motion", "videocontrol")]
# edición: (nombre, bloques que se quitan, archivos que se quitan, descripción)
EDITIONS = {
    "nook-developer": ("Nook Developer", [], [], None),
    "nook-pro": ("Nook Pro", ["dev"], DEV_FILES,
                 "Limpieza web: anuncios, cookies, notificaciones, YouTube, Twitch, búsqueda, enlaces y control de video. Ligero, local, sin telemetría."),
    "nook-lite": ("Nook Lite", ["dev", "pro"], DEV_FILES + PRO_FILES,
                  "Bloquea anuncios y rastreadores, oculta avisos de cookies y notificaciones y limpia enlaces. Local, sin telemetría."),
}

shutil.rmtree(DIST, ignore_errors=True)
for name, (title, blocks, unused, description) in EDITIONS.items():
    out = DIST / name / name
    shutil.copytree(ROOT / "extension", out, ignore=shutil.ignore_patterns("_metadata"))
    for doc in ("LICENSE", "PRIVACIDAD.md", "AVISO-LEGAL.md"):
        shutil.copy(ROOT / doc, out)
    m = json.loads((out / "manifest.json").read_text())
    for f in unused:
        (out / f).unlink()
    for p in [p for p in out.rglob("*") if p.suffix in (".js", ".html", ".css")]:
        s = p.read_text()
        for b in blocks:
            s = re.sub(rf"[^\n]*<{b}>.*?</{b}>[^\n]*\n", "", s, flags=re.S)
        # los marcadores de bloque no se publican, ni en Developer
        s = re.sub(r"[^\n]*</?(?:dev|pro)>[^\n]*\n", "", s)
        p.write_text(s.replace(">Nook Developer<", f">{title}<").rstrip() + "\n")
    if blocks:
        shutil.copytree(ROOT / "tools" / f"{name[5:]}-icons", out / "icons", dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.svg"))
        m["name"], m["description"], m["minimum_chrome_version"] = title, description, "111"
        m["permissions"] = ["storage", "declarativeNetRequest"]
        del m["side_panel"]
        for c in m["content_scripts"]:
            c["js"] = [j for j in c["js"] if j not in unused]
        m["content_scripts"] = [c for c in m["content_scripts"] if c["js"]]
        (out / "manifest.json").write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
    assert all((out / j).exists() for c in m["content_scripts"] for j in c["js"]), "script del manifiesto sin archivo"
    z = pathlib.Path(shutil.make_archive(str(DIST / f"{name}-v{m['version']}"), "zip", DIST / name, name))
    print(z.name, z.stat().st_size // 1024, "KB", m["permissions"])
