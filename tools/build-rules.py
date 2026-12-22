#!/usr/bin/env python3
"""Genera extension/rules.json. Uso: python3 tools/build-rules.py CARPETA_CON_LISTAS

Archivos que espera (repos easylist/easylist y uBlockOrigin/uAssets):
  easylist_adservers.txt, easylist_allowlist.txt, easyprivacy_allowlist.txt,
  easyprivacy_trackingservers_general.txt, easyprivacy_trackingservers_thirdparty.txt,
  serverlist (Peter Lowe; solo se usa para elegir qué dominios de EasyList entran)
"""
import json, pathlib, re, sys

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).parent.parent / "extension" / "rules.json"
HOST = re.compile(r"^\|\|([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*)\^(?:\$third-party)?$")
TYPES = {"script": "script", "image": "image", "stylesheet": "stylesheet", "xmlhttprequest": "xmlhttprequest",
         "subdocument": "sub_frame", "media": "media", "font": "font", "ping": "ping", "websocket": "websocket",
         "object": "object", "other": "other"}
# Dominios base de Nook que las listas no traen como dominio completo.
BASE = """doubleclick.net googlesyndication.com googleadservices.com googletagservices.com adservice.google.com 2mdn.net
adnxs.com criteo.com criteo.net amazon-adsystem.com adsrvr.org rubiconproject.com pubmatic.com openx.net casalemedia.com
33across.com bidswitch.net adform.net serving-sys.com zedo.com yieldmo.com sharethrough.com teads.tv smartadserver.com
media.net mgid.com revcontent.com taboola.com outbrain.com adroll.com sonobi.com gumgum.com indexww.com triplelift.com
districtm.io google-analytics.com googletagmanager.com scorecardresearch.com moatads.com quantserve.com bluekai.com
demdex.net hotjar.com mixpanel.com fullstory.com segment.com segment.io analytics.tiktok.com ads-twitter.com branch.io
amplitude.com heap.io clarity.ms mouseflow.com luckyorange.com crazyegg.com chartbeat.com parsely.com""".split()


def lines(name):
    return (SRC / name).read_text(encoding="utf-8").splitlines()


def hosts(ls):
    return {m[1] for l in ls if (m := HOST.match(l))}


def covered(host, pool):
    """host o alguno de sus dominios padre está en pool."""
    parts = host.split(".")
    return any(".".join(parts[i:]) in pool for i in range(len(parts) - 1))


def allow(line):
    """Traduce una excepción @@ a una condición DNR, o None si usa algo que DNR no expresa."""
    pat, _, opts = line[2:].partition("$")
    if not pat.isascii() or pat.startswith("/"):
        return None
    c, inc, exc = {"urlFilter": pat}, [], []
    for o in filter(None, opts.split(",")):
        neg, name = o.startswith("~"), o.lstrip("~")
        if name in TYPES:
            (exc if neg else inc).append(TYPES[name])
        elif name == "third-party":
            c["domainType"] = "firstParty" if neg else "thirdParty"
        elif name.startswith("domain="):
            ds = [d for d in name[7:].split("|") if d.isascii() and "*" not in d]
            yes, no = [d for d in ds if d[0] != "~"], [d[1:] for d in ds if d[0] == "~"]
            if not ds:
                return None
            if yes: c["initiatorDomains"] = yes
            if no: c["excludedInitiatorDomains"] = no
        else:
            return None
    if inc: c["resourceTypes"] = inc
    elif exc: c["excludedResourceTypes"] = exc + ["main_frame"]
    return c


ads = lines("easylist_adservers.txt")
third = ads.index("!! Third-party")
popular = {l.split()[1] for l in lines("serverlist") if l.startswith("127.0.0.1")}
adhosts = hosts(ads[third:]) | {h for h in hosts(ads[:third]) if covered(h, popular)}
trackers = hosts(lines("easyprivacy_trackingservers_general.txt")) | hosts(lines("easyprivacy_trackingservers_thirdparty.txt"))
pool = adhosts | trackers | set(BASE)
domains = sorted(h for h in pool if not covered(h.split(".", 1)[1], pool))  # sin subdominios redundantes

rules = [
    {"id": 1, "priority": 1, "action": {"type": "block"}, "condition": {"requestDomains": domains, "domainType": "thirdParty"}},
    {"id": 2, "priority": 1, "action": {"type": "block"}, "condition": {"urlFilter": "||connect.facebook.net/*/fbevents.js"}},
]
for l in lines("easylist_allowlist.txt") + lines("easyprivacy_allowlist.txt"):
    m = re.match(r"^@@\|\|([a-z0-9.-]+)", l)
    if m and covered(m[1], pool) and (c := allow(l)):
        rules.append({"id": len(rules) + 1, "priority": 2, "action": {"type": "allow"}, "condition": c})

assert len(domains) > 3000 and all("." in d for d in domains)
OUT.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in rules) + "\n]\n")
print(f"{len(domains)} dominios, {len(rules) - 2} excepciones, {OUT.stat().st_size // 1024} KB")
