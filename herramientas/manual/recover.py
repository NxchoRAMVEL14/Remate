import os as _os
_AQUI = _os.path.dirname(_os.path.abspath(__file__))
SRC = _os.environ.get('REMATE_SRC', _os.path.abspath(_os.path.join(_AQUI, '..', '..')))   # raíz del repositorio
MAN = _os.path.join(SRC, 'herramientas', 'manual')
"""Reconstruye content.py (texto e imágenes de los manuales) a partir de los PDF de la 3.43."""
import pdfplumber, re, json, os, sys, logging
logging.disable(logging.WARNING)
OUTIMG = MAN + '/jpg/'
def lines_of(pg):
    ws = pg.extract_words(x_tolerance=1.5, y_tolerance=3, keep_blank_chars=False, use_text_flow=False, extra_attrs=['fontname', 'size'])
    ws = [w for w in ws if w['size'] > 6.5]   # sin pie de página
    sym = lambda w: not any(k in w['fontname'] for k in ('Atkinson', 'Shoulders'))
    arrows = [w for w in ws if sym(w)]; ws = [w for w in ws if not sym(w)]
    ws.sort(key=lambda w: (round(w['bottom']), w['x0']))
    out = []
    for w in ws:
        for L in out:
            if abs(L['bottom'] - w['bottom']) <= 3.2 and (L['x1'] < w['x0'] + 2 or w['x1'] < L['x0'] + 2) and ((L['x0'] < 195) == (w['x0'] < 195) or L['big']):
                L['ws'].append(w); L['x0'] = min(L['x0'], w['x0']); L['x1'] = max(L['x1'], w['x1']); break
        else:
            out.append({'ws': [w], 'bottom': w['bottom'], 'x0': w['x0'], 'x1': w['x1'], 'big': w['size'] >= 10.4 and w['x0'] < 195})
    for a in arrows:   # flechas (otra fuente): a la línea más cercana de su columna
        cy = (a['top'] + a['bottom']) / 2
        cand = [L for L in out if (L['x0'] < 195) == (a['x0'] < 195) or L['big']]
        if not cand: continue
        L = min(cand, key=lambda L: abs((L['bottom'] - 4) - cy)); L['ws'].append(a)
    for L in out:
        L['ws'].sort(key=lambda w: w['x0'])
        main = max([w for w in L['ws'] if not sym(w)] or L['ws'], key=lambda w: len(w['text']))
        txt = L['ws'][0]['text']
        for a, z in zip(L['ws'], L['ws'][1:]): txt += ('' if z['x0'] - a['x1'] < 1.0 else ' ') + z['text']
        txt = txt.replace('✏', '✏️').replace('✏️️', '✏️')
        L.update(text=txt, size=round(main['size'], 1), font=main['fontname'], top=min(w['top'] for w in L['ws']))
        L['bold'] = 'Bold' in L['ws'][0]['fontname']
    out.sort(key=lambda L: (L['top'], L['x0']))
    return out

def parse(path, tag):
    pdf = pdfplumber.open(path)
    secs, cur, step, nimg = [], None, None, 0
    sources = []
    for pn, pg in enumerate(pdf.pages):
        if pn < 2: continue   # portada y contenido
        Ls = lines_of(pg)
        imgs = sorted(pg.images, key=lambda i: i['top'])
        used_cap = set()
        for i, L in enumerate(Ls):
            if L['size'] == 26.0:   # título de sección
                cur = {'title': L['text'], 'lead': '', 'steps': []}; secs.append(cur); step = None; continue
            if L['size'] == 11.0 and cur is not None and not cur['steps'] and step is None:
                cur['lead'] = (cur['lead'] + ' ' + L['text']).strip(); continue
            if L['size'] == 17.0:   # título de paso
                img = next((im for im in imgs if abs(im['top'] - L['top']) < 16 and im['x0'] < 120 and L['x0'] > 190), None)
                step = {'t': L['text'], 'b': [], 'base': L['x0'], 'last': None, 'lb': L['bottom']}
                if img:
                    nimg += 1; name = f'{tag}-{nimg:03d}'
                    data = img['stream'].get_rawdata()
                    open(OUTIMG + name + '.jpg', 'wb').write(data)
                    caps = [c for c in Ls if c['size'] == 8.5 and c['top'] > img['bottom'] and c['top'] < img['bottom'] + 45 and c['x0'] < 195]
                    step['img'] = name; step['cap'] = ' '.join(c['text'] for c in caps)
                cur['steps'].append(step); continue
            if step is None or L['size'] == 8.5: continue
            x = L['x0'] - step['base']; gap = L['bottom'] - step['lb']; step['lb'] = L['bottom']
            t = L['text']; b = step['b']; last = step['last']
            if L['size'] == 9.5:   # fuentes
                step['srcs'] = step.get('srcs', [])
                if last == 'src' and gap < 16: step['srcs'][-1] += ('' if step['srcs'][-1].endswith(('/', '-', '=', '_', '.')) or re.search(r'https?://\S*$', step['srcs'][-1]) else ' ') + t
                else: step['srcs'].append(t)
                step['last'] = 'src'; continue
            if L['size'] == 9.8:   # consejo
                if t.startswith('Ojo:'): b.append('! ' + t[4:].strip()); step['last'] = 'tip'
                else: b[-1] += ' ' + t
                continue
            if 2 <= x <= 12 and re.match(r'^\d+\.\s', t):
                b.append('1. ' + re.sub(r'^\d+\.\s', '', t)); step['last'] = 'ol'; continue
            if x >= 12:
                if last in ('ol', 'ul') and gap < 17.6: b[-1] += ' ' + t
                else: b.append('- ' + t); step['last'] = 'ul'
                continue
            if last == 'p' and gap < 17.6: b[-1] += ' ' + t
            else: b.append(t); step['last'] = 'p'
    out = []
    for s in secs:
        steps = []
        for st in s['steps']:
            if st['t'] == 'De dónde sale la información':
                sources = [x for x in st.get('srcs', []) if ': http' in x]; continue
            d = {'t': st['t']}
            if st.get('img'): d['img'] = st['img']; d['cap'] = st['cap']
            d['b'] = st['b']; steps.append(d)
        out.append({'title': s['title'], 'lead': s['lead'], 'steps': steps})
    return out, sources

if __name__ == '__main__':
    J, sj = parse(SRC + '/manuales/manual-jugador.pdf', 'rj')
    C, sc = parse(SRC + '/manuales/manual-entrenador.pdf', 'rc')
    json.dump({'J': J, 'C': C, 'sj': sj, 'sc': sc}, open(MAN + '/rec/parsed.json', 'w'), ensure_ascii=False, indent=1)
    print(len(J), sum(len(s['steps']) for s in J), len(C), sum(len(s['steps']) for s in C), len(sj), len(sc))
