from pathlib import Path
import json,hashlib
import numpy as np
import soundfile as sf
r=Path(__file__).resolve().parents[1]
old=json.loads((r/'releases/2.0.1/audio/catalog.json').read_text(encoding='utf-8'))
new=json.loads((r/'releases/2.1.0/audio/catalog.json').read_text(encoding='utf-8'))
files=[r/'releases/2.1.0/audio'/v['file'] for k,v in new.items() if k not in old]
files+=list((r/'releases/2.1.0/audio').glob('music-*.mp3'))
files+=[p for p in (r/'releases/2.1.0/audio').glob('sfx-*.mp3') if not (r/'releases/2.0.1/audio'/p.name).exists()]
rows=[]
for p in files:
 x,sr=sf.read(p,dtype='float32');peak=float(np.max(np.abs(x)));rms=float(np.sqrt(np.mean(x*x)));duration=len(x)/sr
 assert peak<.98 and rms>.0001 and duration>.08,(p.name,peak,rms,duration)
 rows.append(dict(file=p.name,seconds=round(duration,3),peakDb=round(20*np.log10(max(peak,1e-10)),2),rmsDb=round(20*np.log10(max(rms,1e-10)),2)))
report=dict(files=len(rows),voices=len(new),music=len(list((r/'releases/2.1.0/audio').glob('music-*.mp3'))),maxPeakDb=max(x['peakDb'] for x in rows),originalPreserved=len(old),checks=rows,limits='Análise técnica de sinal. Não equivale a escuta subjetiva ou teste de conforto com criança.')
(r/'test-results/audio-audit.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False))
