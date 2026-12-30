# Assemble le site en un seul fichier HTML, avec les styles, les scripts, les polices et les sons dedans.
# Usage : python3 outils/construire.py sortie.html
import re, base64, json, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p, t: f'data:{t};base64,' + base64.b64encode((R / p).read_bytes()).decode()
html = (R / 'index.html').read_text()
css = re.sub(r'url\(\.\./(polices/[^)]+)\)', lambda m: 'url(' + b64(m[1], 'font/woff2') + ')', (R / 'css/site.css').read_text())
html = re.sub(r'<(link rel="(artifact-thumbnail|apple-touch-icon|icon|manifest)"|meta name="(robots|apple-)[^"]*")[^>]*>\n', '', html)
html = html.replace('<link rel="stylesheet" href="css/site.css">', '<style>\n' + css + '</style>')
son = 'window.SON=' + json.dumps({p.stem: b64(f'audio/{p.name}', 'audio/mpeg') for p in sorted((R / 'audio').glob('*.mp3'))}) + ';'
def js(m):
    c = (R / m[1]).read_text()
    assert '</script' not in c, m[1]
    return '<script>\n' + (son + '\n' if m[1].endswith('questions.js') else '') + c + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
assert 'src="js/' not in html
sortie = pathlib.Path(sys.argv[1]); sortie.parent.mkdir(parents=True, exist_ok=True); sortie.write_text(html)
print(len(html) // 1024, 'Ko')
