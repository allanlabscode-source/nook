#!/usr/bin/env python3
"""Genera los zip de las dos ediciones en dist/. Uso: python3 tools/build.py

Pro es extension/ tal cual. Lite sale de los mismos archivos: se quitan los
bloques <pro>…</pro>, los scripts sin uso, y se cambia el icono.
"""
import json, pathlib, re, shutil

ROOT = pathlib.Path(__file__).parent.parent
DIST = ROOT / "dist"
LITE_SCRIPTS = {"_toggle.js", "cosmetic.js", "cookies.js", "cleanurls.js", "notif-ctrl.js", "notif.js"}
BLOCK = re.compile(r"[^\n]*<pro>.*?</pro>[^\n]*\n", re.S)

shutil.rmtree(DIST, ignore_errors=True)
for name in ("nook-pro", "nook-lite"):
    out = DIST / name / name
    shutil.copytree(ROOT / "extension", out, ignore=shutil.ignore_patterns("_metadata"))
    for doc in ("LICENSE", "PRIVACIDAD.md", "AVISO-LEGAL.md"):
        shutil.copy(ROOT / doc, out)
    m = json.loads((out / "manifest.json").read_text())
    if name == "nook-lite":
        shutil.copytree(ROOT / "tools/lite-icons", out / "icons", dirs_exist_ok=True)
        for f in (out / "content").iterdir():
            if f.name not in LITE_SCRIPTS:
                f.unlink()
        for f in ("defaults.js", "popup/popup.html"):
            p = out / f
            p.write_text(BLOCK.sub("", p.read_text()))
        html = out / "popup/popup.html"
        html.write_text(html.read_text().replace('class="brand">Nook Pro<', 'class="brand">Nook Lite<'))
        m["name"] = "Nook Lite"
        m["description"] = "Bloquea anuncios y rastreadores, oculta avisos de cookies y notificaciones y limpia enlaces. Local, sin telemetría."
        for c in m["content_scripts"]:
            c["js"] = [j for j in c["js"] if j.split("/")[-1] in LITE_SCRIPTS]
        m["content_scripts"] = [c for c in m["content_scripts"] if c["matches"] == ["<all_urls>"]]
        (out / "manifest.json").write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
    files = [j for c in m["content_scripts"] for j in c["js"]]
    assert all((out / j).exists() for j in files), "script del manifiesto sin archivo"
    z = shutil.make_archive(str(DIST / f"{name}-v{m['version']}"), "zip", DIST / name, name)
    print(pathlib.Path(z).name, pathlib.Path(z).stat().st_size // 1024, "KB", m["permissions"])
