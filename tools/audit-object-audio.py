from pathlib import Path
import json
import numpy as np,soundfile as sf
r=Path(__file__).resolve().parents[1];audio=r/'releases/2.5.0/audio';rows=[]
for p in audio.glob('*.mp3'):
 x,sr=sf.read(p,dtype='float32');peak=float(np.max(np.abs(x)));rms=float(np.sqrt(np.mean(x*x)));seconds=len(x)/sr
 assert peak<.999 and rms>.0001 and seconds>.05,(p.name,peak,rms,seconds)
 rows.append({'file':p.name,'seconds':round(seconds,3),'peak':round(peak,5),'rms':round(rms,6)})
catalog=json.loads((audio/'catalog.json').read_text(encoding='utf-8'))
assert all((audio/v['file']).exists() for v in catalog.values())
result={'files':len(rows),'voices':len(catalog),'failed':[],'checks':rows,'limits':'Análise de sinal e decodificação. Não equivale a escuta subjetiva ou validação em iPhone físico.'}
(r/'test-results/object-audio/audit.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in result.items() if k not in ['checks','limits']}))
