#!/usr/bin/env python3
"""
Réduit les photos des créateurs et les aperçus Instagram / TikTok, à chaque mise en ligne.

Pourquoi : Supabase sait réduire une image à la volée (« /render/image/ »), mais 100 images
différentes par mois seulement sont comprises. Les aperçus des media kits changent tous les
jours : 204 en trois semaines, alerte de Supabase le 1er janvier 2027. Le site le fait donc
lui même, et ne demande plus que les originaux.

Lit les pages construites (dist/index.html, dist/mediakit/**), télécharge chaque image et écrit
  dist/images/560/<dossier>/<fichier>.webp   (media kits, photo d'un créateur)
  dist/images/200/<dossier>/<fichier>.webp   (petites photos de l'accueil)
Une image déjà réduite vient du cache (.images-reduites). Une image illisible est passée :
la page montre alors l'originale. Une adresse du stockage ne change jamais de contenu.

Usage (après la construction) : python3 scripts/images_reduites.py
"""
import glob
import html
import io
import json
import os
import re
import shutil
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
CACHE = os.path.join(ROOT, ".images-reduites")
STOCKAGE = "https://zizvggziggswhrbuyhuo.supabase.co/storage/v1/object/public/"
CHEMIN = re.compile(r"^[A-Za-z0-9_./%-]+$")
APERCU = re.compile(r"\b(?:feed|tt)/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\.jpg\b")
DATA = re.compile(r'<script id="ttp-data" type="application/json">(.*?)</script>', re.S)


def lire(f):
    with open(f, encoding="utf-8") as x:
        return x.read()


def photos_accueil(page):
    """Chemins des photos du roster, avec leur dossier (« avatars/ivana/1.jpg »)."""
    m = DATA.search(page)
    out = set()
    for c in (json.loads(m.group(1)).get("createurs") or []) if m else []:
        p = str((c or {}).get("photo") or "")
        p = p[len(STOCKAGE):] if p.startswith(STOCKAGE) else "avatars/" + p if p else ""
        if p and CHEMIN.match(p) and ".." not in p:
            out.add(p)
    return out


def apercus(pages):
    return {"avatars/" + a for p in pages for a in APERCU.findall(html.unescape(p))}


def reduire(octets, largeur):
    from PIL import Image, ImageOps
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(octets)))
    icc = im.info.get("icc_profile")
    im = im.convert("RGBA" if "A" in im.getbands() or "transparency" in im.info else "RGB")
    if im.width > largeur:
        im = im.resize((largeur, max(1, round(im.height * largeur / im.width))), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, "WEBP", quality=80, method=5, **({"icc_profile": icc} if icc else {}))
    return b.getvalue()


def traiter(chemin, largeurs):
    """Nombre de fichiers prêts ; une image en échec ne gêne pas les autres."""
    octets, n = None, 0
    for w in largeurs:
        rel = os.path.join(str(w), chemin + ".webp")
        garde = os.path.join(CACHE, rel)
        try:
            if not os.path.exists(garde):
                if octets is None:
                    with urllib.request.urlopen(STOCKAGE + chemin, timeout=30) as r:
                        octets = r.read()
                os.makedirs(os.path.dirname(garde), exist_ok=True)
                petit = reduire(octets, w)
                with open(garde + ".tmp", "wb") as f:
                    f.write(petit)
                os.replace(garde + ".tmp", garde)
            sortie = os.path.join(DIST, "images", rel)
            os.makedirs(os.path.dirname(sortie), exist_ok=True)
            shutil.copyfile(garde, sortie)
            n += 1
        except Exception as e:  # noqa: BLE001
            print("image passée : %s (%s)" % (chemin, e))
    return n


def main():
    kits = [lire(f) for f in glob.glob(os.path.join(DIST, "mediakit", "**", "index.html"), recursive=True)]
    voulues = {c: (560, 200) for c in photos_accueil(lire(os.path.join(DIST, "index.html")))}
    for c in apercus(kits):
        voulues.setdefault(c, (560,))
    with ThreadPoolExecutor(6) as ex:
        faits = sum(ex.map(lambda x: traiter(*x), voulues.items()))
    # Le cache ne garde que ce qui sert encore.
    for f in glob.glob(os.path.join(CACHE, "**", "*.webp"), recursive=True):
        if not os.path.exists(os.path.join(DIST, "images", os.path.relpath(f, CACHE))):
            os.remove(f)
    print("%d images demandées, %d fichiers prêts" % (len(voulues), faits))


if __name__ == "__main__":
    main()
