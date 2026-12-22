import os as _os
_AQUI = _os.path.dirname(_os.path.abspath(__file__))
SRC = _os.environ.get('REMATE_SRC', _os.path.abspath(_os.path.join(_AQUI, '..', '..')))   # raíz del repositorio
MAN = _os.path.join(SRC, 'herramientas', 'manual')
import json, re
d=json.load(open(MAN + '/rec/parsed.json'))
src=[]
for x in d['sj']:
    src.extend(p for p in re.split(r'(?<=\d)(?=[A-ZÁÉÍÓÚ][a-záéíóú])|(?<=/)(?=[A-ZÁÉÍÓÚ][a-záéíóú]+ )', x) if p)
pairs=[]
for x in src:
    m=re.match(r'^(.*?): (https?://\S+)$', x.strip()); assert m, x
    pairs.append((m.group(1), m.group(2)))
sec=lambda M, pre: [{'id': f'{pre}{i+1}', 'title': s['title'], 'lead': s['lead'], 'steps': s['steps']} for i, s in enumerate(M)]
J={'title':'Remate: manual del jugador','sub':'Todo lo que necesitas para usar la app del equipo de voleibol','sections':sec(d['J'],'s')}
C={'title':'Remate: manual del entrenador','sub':'Cómo usar Remate con tu equipo, de la primera lista al torneo','sections':sec(d['C'],'c')}
py=lambda o: json.dumps(o, ensure_ascii=False, indent=1)
open(MAN + '/content.py','w').write("# Contenido de los dos manuales de Remate. Reconstruido de los PDF de la 3.43 (v3.44) y actualizado desde ahí.\n"
  "# Cada sección: id, título, entrada y pasos. Un paso: título (t), cuerpo (b: líneas; \"- \" viñeta, \"1. \" numerada,\n"
  "# \"! \" consejo, lo demás párrafo) e imagen opcional (img, en manual/jpg) con su pie (cap).\n"
  f"JUGADOR = {py(J)}\n\nENTRENADOR = {py(C)}\n\nSOURCES = {py(pairs)}\n")
print(len(pairs))
