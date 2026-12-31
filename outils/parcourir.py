# Parcourt tout le site dans un navigateur et signale les erreurs, les débordements et les textes cassés.
# Usage : python3 outils/parcourir.py [fichier.html]     (demande : pip install playwright, puis playwright install chromium)
import sys, pathlib, re
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
U = 'file://' + str(pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else R / 'index.html')
soucis = []
with sync_playwright() as p:
    nav = p.chromium.launch()
    def ouvrir(l, h=800, sombre=False):
        g = nav.new_context(viewport={'width': l, 'height': h}, color_scheme='dark' if sombre else 'light', is_mobile=l < 500, has_touch=l < 500).new_page()
        g.on('pageerror', lambda e: soucis.append(f'{l}px erreur : {e}'))
        g.on('console', lambda m: soucis.append(f'{l}px console : {m.text}') if m.type == 'error' else None)
        g.goto(U); g.wait_for_timeout(200)
        return g
    def controle(g, nom):
        d = g.evaluate('document.documentElement.scrollWidth - innerWidth')
        if d > 0: soucis.append(f'{nom} : dépasse de {d} px')
        t = g.inner_text('main')
        for m in re.finditer(r'undefined|NaN|\[object|—|\{[^}]*\|', t): soucis.append(f'{nom} : « {t[max(0, m.start() - 30):m.end() + 20]!r} »')
        if len(t) < 40: soucis.append(f'{nom} : page vide')
    pages = None
    for l in (360, 390, 720, 1366):
        g = ouvrir(l, sombre=l == 720)
        pages = g.evaluate("[...Object.keys(PAGES), ...BRANCHES.map(b => 'b-' + b.id), ...NIVEAUX.map((_, i) => 'niveau-' + (i + 1)), ...METH.map((_, i) => 'poutre-' + (i + 1)), ...LECONS.map((_, i) => 'lecon-' + (i + 1)), ...COURS.map(c => 'cours-' + c[0]), ...O.map((_, i) => 'oral-' + (i + 1)), ...ETUDES.map((_, i) => 'etude-' + (i + 1))]")
        for h in pages:
            g.evaluate('h => { location.hash = h }', h); g.wait_for_timeout(45); controle(g, f'{l}px #{h}')
        # tous les liens internes mènent quelque part
        if l == 1366:
            liens = set()
            for h in pages: g.evaluate('h => { location.hash = h }', h); g.wait_for_timeout(20); liens |= set(g.evaluate("[...document.querySelectorAll('main a[href^=\"#\"]')].map(a => a.hash.slice(1)).filter(Boolean)"))
            for x in sorted(liens - set(pages) - {'quiz'}): soucis.append(f'lien mort : #{x}')
        print(l, 'px :', len(pages), 'pages')
    def serie(g, nom, pas=4):
        n = 0
        while True:
            while g.query_selector('#quiz [data-c=go]'):
                g.click('#quiz [data-c=go]')
                if g.query_selector('#wx'): g.fill('#wx', 'Dear Mr Ellis, please stop.'); g.click('#quiz [data-c=end]')
            if not g.query_selector('#quiz .o:not([disabled])') or g.query_selector('.big'): break
            multi = g.query_selector('#quiz .o.mul')
            g.click('#quiz [data-r="%d"]' % (0 if n % pas else 1)); n += 1
            if multi: g.click('#quiz [data-r="%d"]' % (2 if n % 2 else 4))
            if g.query_selector('#quiz [data-c=val]'): g.click('#quiz [data-c=val]')
            if n % 9 == 0: controle(g, f'{nom} question {n}')
            x = g.query_selector('#quiz [data-c=next]')
            x.click() if x else g.click('#quiz [data-c=end]')
        controle(g, nom + ' bilan'); s = g.inner_text('.big'); g.click('#quiz [data-c=quit]'); g.wait_for_timeout(30)
        return f'{nom} {n}q {s}'
    g = ouvrir(390); fait = []
    for i in g.evaluate("Object.values(PAS).filter(p => !p.h).map(p => p.id)"):
        g.evaluate('i => lancer(PAS[i])', i); g.wait_for_timeout(60); fait.append(serie(g, i))
    print(' | '.join(fait)); fait = []
    d = ouvrir(1366)
    for x in d.evaluate('Object.keys(EX)'):
        d.evaluate('x => examen(x)', x); d.wait_for_timeout(60); fait.append(serie(d, x))
    print(' | '.join(fait))
    print('arbre après les séries :', g.evaluate('pc(deCote().p)'), '| journal :', g.evaluate('S.j.length'), 'lignes')
print('\n'.join(soucis[:40]) or 'aucun souci')
sys.exit(1 if soucis else 0)
