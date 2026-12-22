import os as _os
_AQUI = _os.path.dirname(_os.path.abspath(__file__))
SRC = _os.environ.get('REMATE_SRC', _os.path.abspath(_os.path.join(_AQUI, '..', '..')))   # raíz del repositorio
MAN = _os.path.join(SRC, 'herramientas', 'manual')
"""Arma el HTML (portada y cuerpo) de los dos manuales de Remate para convertirlos a PDF (v3.44: reconstruido)."""
import html, json, sys, re as _re, datetime
sys.path.insert(0, MAN)
from content import JUGADOR, ENTRENADOR, SOURCES

FONTS = 'file://' + SRC + '/fonts/'
IMG = 'file://' + MAN + '/jpg/'
OUT = MAN + '/'
VERSION = _re.search(r"VERSION = '([^']+)'", open(SRC + '/js/version.js').read()).group(1)
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
_t = datetime.date.today(); FECHA = f'{_t.day} de {MESES[_t.month - 1]} de {_t.year}'

CSS = f"""
@font-face {{ font-family: 'BS'; font-weight: 800; src: url('{FONTS}big-shoulders-display-latin-800-normal.woff2') format('woff2'); }}
@font-face {{ font-family: 'BS'; font-weight: 900; src: url('{FONTS}big-shoulders-display-latin-900-normal.woff2') format('woff2'); }}
@font-face {{ font-family: 'AH'; font-weight: 400; src: url('{FONTS}atkinson-hyperlegible-latin-400-normal.woff2') format('woff2'); }}
@font-face {{ font-family: 'AH'; font-weight: 700; src: url('{FONTS}atkinson-hyperlegible-latin-700-normal.woff2') format('woff2'); }}
:root {{ --ink:#0C2340; --ink2:#4A5D77; --court:#1B4FA8; --deep:#12356F; --ball:#F7C600; --line:#CBD5E1; --soft:#EEF2F6; --info:#DCE7F8; --warn:#FBEFC8; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; padding: 0; }}
body {{ font-family: 'AH', system-ui, sans-serif; color: var(--ink); font-size: 10.5pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
h1, h2, h3 {{ font-family: 'BS', 'Arial Narrow', sans-serif; font-weight: 900; margin: 0; line-height: 1.05; }}
"""

COVER_CSS = CSS + """
@page { size: Letter; margin: 0; }
.cover { width: 8.5in; height: 11in; background: var(--deep); color: #fff; position: relative; overflow: hidden; padding: 0.9in 0.8in; }
.cover::before { content: ""; position: absolute; right: -1.6in; top: -1.6in; width: 5.2in; height: 5.2in; border-radius: 50%; border: 6px solid rgba(255,255,255,.12); }
.cover::after { content: ""; position: absolute; left: -1in; bottom: -1.4in; width: 4in; height: 4in; border-radius: 50%; border: 6px solid rgba(255,255,255,.08); }
.logo { width: 1.55in; height: 1.55in; border-radius: 22%; display: block; margin-bottom: 14pt; }
.brand { font-family: 'BS'; font-weight: 900; font-size: 92pt; color: var(--ball); letter-spacing: .5px; line-height: .9; }
.kind { font-family: 'BS'; font-weight: 800; font-size: 34pt; margin-top: 14pt; }
.sub { font-size: 14pt; opacity: .9; margin-top: 8pt; max-width: 4.1in; }
.meta { position: absolute; left: 0.8in; bottom: 0.8in; font-size: 11pt; opacity: .85; line-height: 1.6; }
.phones { position: absolute; right: 0.6in; bottom: 0.9in; display: flex; gap: 14pt; align-items: flex-end; }
.phones img { width: 2.05in; border-radius: 18pt; border: 5pt solid #0A1B3A; box-shadow: 0 10pt 30pt rgba(0,0,0,.4); }
.phones img:first-child { margin-bottom: .6in; }
.pill { display: inline-block; background: var(--ball); color: var(--ink); font-weight: 700; border-radius: 99px; padding: 3pt 12pt; font-size: 11pt; margin-top: 18pt; }
"""

BODY_CSS = CSS + """
@page { size: Letter; margin: 0.6in 0.65in 0.75in; }
.toc { page-break-after: always; }
.toc h1 { font-size: 34pt; color: var(--deep); }
.toc p.lead { font-size: 12pt; color: var(--ink2); max-width: 5.6in; }
.toc ol { list-style: none; padding: 0; margin: 18pt 0 0; display: grid; gap: 8pt; }
.toc li { background: var(--soft); border-radius: 10pt; padding: 10pt 14pt; display: grid; grid-template-columns: 34pt 1fr; gap: 10pt; align-items: center; }
.toc .n { font-family: 'BS'; font-weight: 900; font-size: 26pt; color: var(--court); text-align: center; }
.toc strong { font-family: 'BS'; font-weight: 800; font-size: 15pt; display: block; }
.toc span.d { color: var(--ink2); font-size: 10pt; }
.howto { margin-top: 18pt; border: 2pt solid var(--ball); border-radius: 12pt; padding: 10pt 14pt; font-size: 10pt; }
section.sec { page-break-before: always; }
section.sec:first-of-type { page-break-before: auto; }
.sechead { background: var(--court); color: #fff; border-radius: 14pt; padding: 14pt 18pt; margin-bottom: 14pt; position: relative; overflow: hidden; }
.sechead::after { content: ""; position: absolute; right: -40pt; top: -40pt; width: 140pt; height: 140pt; border-radius: 50%; border: 3pt solid rgba(255,255,255,.15); }
.sechead h2 { font-size: 26pt; color: #fff; }
.sechead p { margin: 6pt 0 0; font-size: 11pt; max-width: 5.6in; }
.step { display: grid; grid-template-columns: 1.95in 1fr; gap: 16pt; align-items: start; margin: 0 0 14pt; page-break-inside: avoid; break-inside: avoid; }
.step.noimg { grid-template-columns: 1fr; }
.step figure { margin: 0; }
.step figure img { width: 100%; border-radius: 12pt; border: 1pt solid var(--line); display: block; }
.step figcaption { font-size: 8.5pt; color: var(--ink2); margin-top: 4pt; text-align: center; }
.step .txt { padding-top: 2pt; }
.step h3 { font-size: 17pt; color: var(--deep); margin-bottom: 6pt; }
.step.noimg { background: var(--soft); border-radius: 12pt; padding: 12pt 14pt; }
.txt p { margin: 0 0 6pt; }
.txt ul, .txt ol { margin: 0 0 6pt; padding-left: 16pt; }
.txt li { margin: 0 0 4pt; }
.tip { background: var(--warn); border-radius: 8pt; padding: 7pt 10pt; font-size: 9.8pt; margin: 6pt 0 0; }
.srcs { font-size: 9.5pt; }
.srcs li { margin-bottom: 5pt; }
.srcs a { color: var(--court); word-break: break-all; }
.final { margin-top: 10pt; font-size: 9.5pt; color: var(--ink2); border-top: 1pt solid var(--line); padding-top: 8pt; }
"""

esc = html.escape

def body_html(lines):
    """Líneas → HTML: '- ' viñeta, '1. ' numerada, '! ' consejo, lo demás párrafo."""
    out, kind, buf = [], None, []
    def flush():
        nonlocal kind, buf
        if kind: out.append(f"<{kind}>" + ''.join(f"<li>{esc(x)}</li>" for x in buf) + f"</{kind}>")
        kind, buf = None, []
    for ln in lines:
        if ln.startswith('- '):
            if kind != 'ul': flush(); kind = 'ul'
            buf.append(ln[2:])
        elif ln.startswith('1. '):
            if kind != 'ol': flush(); kind = 'ol'
            buf.append(ln[3:])
        else:
            flush()
            out.append(f"<div class='tip'><strong>Ojo:</strong> {esc(ln[2:])}</div>" if ln.startswith('! ') else f"<p>{esc(ln)}</p>")
    flush()
    return ''.join(out)

def build(m, slug, who, phones):
    cover = f"""<!doctype html><html lang='es-MX'><head><meta charset='utf-8'><style>{COVER_CSS}</style></head><body>
<div class='cover'><img class='logo' src='file://{SRC}/icons/icon-512.png'><div class='brand'>Remate</div><div class='kind'>{esc(m['title'].split(': ')[1].capitalize())}</div>
<div class='sub'>{esc(m['sub'])}</div><div class='pill'>Versión {VERSION}</div>
<div class='phones'>{''.join(f"<img src='{IMG}{p}.jpg'>" for p in phones)}</div>
<div class='meta'>Voleibol de sala · {esc(who)}<br>{FECHA}</div></div></body></html>"""
    toc = ''.join(f"<li><span class='n'>{i+1}</span><span><strong>{esc(s['title'].split('. ',1)[1])}</strong><span class='d'>{esc(s['lead'])}</span></span></li>" for i, s in enumerate(m['sections']))
    secs = []
    for s in m['sections']:
        steps = []
        for st in s['steps']:
            txt = f"<div class='txt'><h3>{esc(st['t'])}</h3>{body_html(st['b'])}</div>"
            if st.get('img'):
                steps.append(f"<div class='step'><figure><img src='{IMG}{st['img']}.jpg' alt='{esc(st['cap'])}'><figcaption>{esc(st['cap'])}</figcaption></figure>{txt}</div>")
            else:
                steps.append(f"<div class='step noimg'>{txt}</div>")
        extra = ''
        if s is m['sections'][-1]:
            extra = ("<div class='step noimg'><div class='txt'><h3>De dónde sale la información</h3><ul class='srcs'>" +
                     ''.join(f"<li>{esc(t)}: <a href='{u}'>{esc(u)}</a></li>" for t, u in SOURCES) +
                     "</ul><p class='final'>Los ejercicios, plantillas, exámenes, rutinas de gym y la forma de medir con video son propuestas de Remate basadas en estas fuentes. Remate no sustituye a un médico ni a un entrenador titulado. En la app, Ayuda tiene la lista completa de fuentes.</p></div></div>")
        secs.append(f"<section class='sec'><div class='sechead'><h2>{esc(s['title'])}</h2><p>{esc(s['lead'])}</p></div>{''.join(steps)}{extra}</section>")
    howto = ('Las imágenes son de Remate en modo demo, con jugadores de ejemplo. En tu celular se ve igual, con tus datos.')
    body = f"""<!doctype html><html lang='es-MX'><head><meta charset='utf-8'><style>{BODY_CSS}</style></head><body>
<div class='toc'><h1>Contenido</h1><p class='lead'>{esc(m['sub'])}.</p><ol>{toc}</ol><div class='howto'>{esc(howto)}</div></div>
{''.join(secs)}</body></html>"""
    open(f"{OUT}{slug}-cover.html", 'w').write(cover)
    open(f"{OUT}{slug}-body.html", 'w').write(body)

build(JUGADOR, 'manual-jugador', 'Para jugadores', ['cover-j-2', 'cover-j-3'])
build(ENTRENADOR, 'manual-entrenador', 'Para el entrenador', ['cover-c-2', 'cover-c-3'])
print('ok')
