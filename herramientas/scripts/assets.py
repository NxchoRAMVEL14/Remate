# Regenera la lista ASSETS de sw.js: todos los archivos de la app menos LEEME, manuales, sql, supabase, herramientas y el propio sw.js.
import os as _os
_AQUI = _os.path.dirname(_os.path.abspath(__file__))
SRC = _os.environ.get('REMATE_SRC', _os.path.abspath(_os.path.join(_AQUI, '..', '..')))   # raíz del repositorio
MAN = _os.path.join(SRC, 'herramientas', 'manual')
import os, re
ROOT = SRC
SKIP_DIRS = {'manuales', 'sql', 'supabase', 'herramientas'}
SKIP = {'LEEME.md', 'sw.js'}
files = []
for dp, dns, fns in os.walk(ROOT):
    rel = os.path.relpath(dp, ROOT)
    if rel.split(os.sep)[0] in SKIP_DIRS: continue
    for f in fns:
        p = f if rel == '.' else f"{rel}/{f}"
        if p in SKIP or f.startswith('_') or f.startswith('.'): continue
        files.append(p)
root = sorted(f for f in files if '/' not in f); sub = sorted((f for f in files if '/' in f), key=lambda f: (os.path.dirname(f), os.path.basename(f)))
lst = ['./'] + [f'./{f}' for f in root + sub]
s = open(f'{ROOT}/sw.js').read()
body = 'const ASSETS = [\n' + ''.join(f'  "{x}",\n' for x in lst) + '];\n'
s2 = re.sub(r'(// ASSETS:BEGIN\n)(.*?)(// ASSETS:END)', lambda m: m.group(1) + body + m.group(3), s, flags=re.S)
open(f'{ROOT}/sw.js', 'w').write(s2)
print(len(lst), 'assets')
