"""Riempie in automatico la sezione "Lavori realizzati a <comune>" nelle pagine dei paesi.

In ogni pagina c'e' un segnaposto:
    <!-- LAVORI-ZONA comune="Massa Lombarda" -->
    <!-- /LAVORI-ZONA -->
Lo script legge lavori.json + lavori-info.json e ci mette le foto dei lavori
il cui "luogo" contiene il nome del comune. Se non ci sono lavori, la sezione resta vuota.
Lo lancia da solo il workflow "Aggiorna portfolio lavori"; si puo' lanciare anche a mano.
"""
import html, json, re, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MASSIMO = 3   # foto mostrate per pagina: le piu' recenti (ordine di lavori-info.json)
MARK = re.compile(r'(<!-- LAVORI-ZONA comune="([^"]+)" -->)(.*?)(<!-- /LAVORI-ZONA -->)', re.S)

def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def carica():
    lavori = json.loads((ROOT / "lavori.json").read_text(encoding="utf-8"))
    try:
        info = json.loads((ROOT / "lavori-info.json").read_text(encoding="utf-8"))
    except Exception:
        info = {}
    ordine = {k: i for i, k in enumerate(info.keys())}
    out = []
    for cat, elenco in lavori.items():
        for l in elenco:
            foto = l.get("dopo") or l.get("prima")
            if not foto:
                continue
            i = info.get(l["id"], {})
            out.append({
                "titolo": i.get("titolo") or l.get("titolo") or "",
                "luogo": i.get("luogo") or "",
                "descrizione": i.get("descrizione") or "",
                "foto": "/" + foto.lstrip("/"),
                "ordine": ordine.get(l["id"], -1),
            })
    return out

def blocco(comune, lavori):
    c = norm(comune)
    trovati = [l for l in lavori if c and c in norm(l["luogo"])]
    trovati.sort(key=lambda l: l["ordine"], reverse=True)   # prima i piu' recenti
    trovati = trovati[:MASSIMO]
    if not trovati:
        return "\n"
    e = html.escape
    righe = []
    for l in trovati:
        alt = l["titolo"] + (" - " + l["luogo"] if l["luogo"] else "")
        righe.append(
            '      <li><figure>'
            f'<div class="zonaFoto"><img src="{e(l["foto"])}" alt="{e(alt)}" loading="lazy" decoding="async"></div>'
            f'<figcaption><strong>{e(l["titolo"])}</strong>'
            + (f'<span>{e(l["descrizione"])}</span>' if l["descrizione"] else "")
            + '</figcaption></figure></li>'
        )
    return (
        '\n    <div class="aboutValues zonaLavoriWrap">\n'
        f'      <h2>Lavori realizzati a {e(comune)}</h2>\n'
        '      <ul class="zonaLavori">\n' + "\n".join(righe) + '\n      </ul>\n'
        '      <p class="zonaLavoriLink"><a href="/">Guarda tutti i lavori realizzati</a></p>\n'
        '    </div>\n    '
    )

def main():
    lavori = carica()
    cambiate = 0
    for f in sorted(ROOT.glob("*/index.html")):
        t = f.read_text(encoding="utf-8")
        nuovo = MARK.sub(lambda m: m.group(1) + blocco(m.group(2), lavori) + m.group(4), t)
        if nuovo != t:
            f.write_text(nuovo, encoding="utf-8")
            cambiate += 1
            print("Aggiornata:", f.parent.name)
    print(f"Pagine aggiornate: {cambiate}")

if __name__ == "__main__":
    main()
