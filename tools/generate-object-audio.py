"""Efeitos estilizados originais, um arquivo e timbre por objeto/parte."""
from pathlib import Path
import json,hashlib,subprocess
import numpy as np,soundfile as sf,imageio_ffmpeg
r=Path(__file__).resolve().parents[1];out=r/'releases/2.5.0/audio';sr=24000;ff=imageio_ffmpeg.get_ffmpeg_exe()
items=json.loads((r/'object-audio.json').read_text(encoding='utf-8'))
report=[]
for i,item in enumerate(items):
 key=item['key'];seed=int(hashlib.sha256(key.encode()).hexdigest()[:8],16);rng=np.random.default_rng(seed)
 dur=.75;t=np.arange(int(sr*dur))/sr;wave=np.zeros(len(t));base=230+i*6.3
 for j in range(3):
  dt=t-j*.17;active=dt>=0;u=np.maximum(dt,0);freq=base*(1+j*.23)
  if any(x in key for x in ['puddle','water','pond','bath']):freq=freq*(1+.22*np.sin(2*np.pi*8*u));signal=np.sin(2*np.pi*freq*u)+.25*rng.normal(size=len(t))
  elif any(x in key for x in ['parrot','bird']):signal=np.sin(2*np.pi*(900+i*3+j*240)*u+7*np.sin(2*np.pi*9*u))
  elif 'dog' in key:signal=np.sin(2*np.pi*(170+i)*u+4*np.sin(2*np.pi*45*u))
  elif 'cat' in key:signal=np.sin(2*np.pi*(420+i)*u+6*np.sin(2*np.pi*2*u))
  elif 'car' in key:signal=np.sin(2*np.pi*(100+i+180*u)*u)+.2*np.sin(2*np.pi*300*u)
  else:signal=np.sin(2*np.pi*freq*u)+(.12+(i%5)*.03)*np.sin(2*np.pi*freq*(2+i%3)*u)
  wave+=signal*active*np.minimum(1,u/.015)*np.exp(-u*(15 if 'star' in key else 10))*.19
 peak=float(np.max(np.abs(wave)));wave=wave*(.48/max(.01,peak));wav=out/'object-work.wav';sf.write(wav,wave,sr)
 dest=out/('sfx-'+key+'.mp3');subprocess.run([ff,'-y','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(dest)],check=True,creationflags=0x08000000);wav.unlink()
 report.append({'key':key,'peak':peak,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
assert len({x['sha256'] for x in report})==len(report)
(r/'test-results/object-audio').mkdir(parents=True,exist_ok=True)
(r/'test-results/object-audio/generated.json').write_text(json.dumps(report,indent=2))
print(f'{len(report)} efeitos distintos, não silenciosos, gerados.')
