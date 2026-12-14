"""Músicas e efeitos originais, reproduzíveis, sem bibliotecas pagas."""
from pathlib import Path
import numpy as np, soundfile as sf, imageio_ffmpeg, subprocess,json,hashlib
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'releases/2.1.0/audio';OUT.mkdir(parents=True,exist_ok=True)
SR=24000;FF=imageio_ffmpeg.get_ffmpeg_exe();rng=np.random.default_rng(210)
def note(freq,duration,kind='bell',gain=.28):
 t=np.arange(round(duration*SR))/SR
 harmonics={'bell':[(1,1),(2,.16),(3,.05)],'wood':[(1,1),(3,.14),(5,.04)],'flute':[(1,1),(2,.1)],'pluck':[(1,1),(2,.22),(4,.08)]}[kind]
 wave=sum(a*np.sin(2*np.pi*freq*k*t) for k,a in harmonics)
 attack=np.minimum(1,t/.018);envelope=attack*np.exp(-t*(4.3 if kind in ['wood','pluck'] else 2.5)/duration)
 return wave*envelope*gain
def mix(events,duration=None):
 length=round((duration or max(at+len(w)/SR for at,w in events)+.08)*SR);out=np.zeros(length)
 for at,w in events:
  start=round(at*SR);size=min(len(w),length-start)
  if size>0:out[start:start+size]+=w[:size]
 return out
def write(name,wave,music=False):
 peak=max(.01,float(np.max(np.abs(wave))));wave=wave*(.55/peak)
 wav=OUT/'music-work.wav';sf.write(wav,wave,SR)
 filt='loudnorm=I=-25:TP=-6:LRA=7' if music else 'loudnorm=I=-22:TP=-5:LRA=7'
 subprocess.run([FF,'-y','-loglevel','error','-i',str(wav),'-af',filt,'-codec:a','libmp3lame','-b:a','64k',str(OUT/(name+'.mp3'))],check=True,creationflags=0x08000000)
 wav.unlink()
keys=[261.626,293.665,329.628,349.228,391.995,440,493.883,523.251,587.33,659.255,698.456,783.991]
themes={
 'menu':([0,2,4,7,4,2,1,4,2,0,2,5,4,1,0,None],.39,'bell'),
 'intro':([0,2,4,5,7,4,2,0,1,3,5,7,5,4,2,None],.34,'wood'),
 'soma':([0,2,4,2,5,4,2,0,1,3,5,3,4,2,1,None],.36,'pluck'),
 'subtracao':([7,4,2,0,2,4,5,4,5,3,1,0,2,1,0,None],.43,'flute'),
 'multiplicacao':([0,4,2,5,4,7,5,9,7,4,5,2,4,2,0,None],.34,'wood'),
 'divisao':([0,2,4,None,1,3,5,None,2,4,7,5,4,2,0,None],.42,'bell'),
 'balloons':([0,4,7,9,7,4,2,None,1,5,7,5,4,2,0,None],.35,'pluck'),
 'painting':([0,None,2,4,None,2,0,None,5,None,4,2,None,1,0,None],.55,'flute'),
 'minigames':([0,2,0,4,2,5,4,None,1,3,1,5,4,2,0,None],.38,'wood'),
 'transition':([0,2,4,7,9,7,4,None],.24,'bell'),
 'win':([0,4,7,9,7,9,11,7],.24,'bell'),
 'achievement':([0,2,4,7,4,7,9,11],.29,'bell'),
 'special':([0,4,2,7,5,9,7,None,4,7,5,9,7,4,2,None],.45,'flute'),
 'finish':([7,4,2,0,5,4,2,None,4,2,1,0,2,1,0,None],.48,'bell')
}
catalog={}
for name,(melody,beat,kind) in themes.items():
 duration=len(melody)*beat*4;events=[]
 for i,n in enumerate(melody*4):
  if n is not None:events.append((i*beat,note(keys[n],beat*.9,kind,.24)))
  if i%4==0:events.append((i*beat,note(keys[0 if i%16<8 else 3]/2,beat*2.8,'flute',.1)))
  if name not in ['painting','subtracao'] and i%4==2:
   noise=rng.standard_normal(round(.045*SR))*.018*np.exp(-np.arange(round(.045*SR))/(.009*SR));events.append((i*beat,noise))
 write('music-'+name,mix(events,duration),True);catalog[name]={'file':'music-'+name+'.mp3','seconds':round(duration,2),'beat':beat}
effects={
 'paint':mix([(0,note(600,.12)),(.06,note(900,.15,gain=.15))]),
 'color':note(760,.1), 'undo':note(480,.18,'wood'),
 'build':mix([(0,note(370,.15,'wood')),(.09,note(560,.17,'wood'))]),
 'discover':mix([(0,note(523,.16)),(.11,note(784,.22))]),
 'phase':mix([(i*.12,note(keys[n],.35)) for i,n in enumerate([0,2,4,7])]),
 'claps':mix([(i*.16,rng.standard_normal(round(.12*SR))*.15*np.exp(-np.arange(round(.12*SR))/(SR*.025))) for i in range(3)]),
 'stars':mix([(i*.09,note(f,.3)) for i,f in enumerate([1047,1319,1568])]),
 'confetti':mix([(i*.07,note(f,.13,'wood')) for i,f in enumerate([659,784,988,1175])]),
 'fanfare':mix([(i*.14,note(f,.32,'wood')) for i,f in enumerate([523,659,784,1047])]),
 'victory':mix([(i*.1,note(f,.25)) for i,f in enumerate([659,784,988,1319])]),
 'gentle':mix([(0,note(392,.2,'flute')),(.18,note(440,.3,'flute'))]),
 'encourage':mix([(0,note(330,.2,'wood')),(.2,note(392,.25,'wood'))]),
 'animal-rabbit':note(750,.23,'flute'),
 'animal-cat':mix([(0,note(600,.25,'flute')),(.17,note(500,.3,'flute'))]),
 'animal-dog':mix([(0,note(260,.16,'wood')),(.22,note(310,.16,'wood'))]),
 'animal-bird':mix([(0,note(1200,.12)),(.14,note(1500,.13))])
}
for i,f in enumerate(keys[:7]):effects['note-'+str(i)]=note(f*2,.7,'wood')
for name,wave in effects.items():write('sfx-'+name,wave)
(OUT/'music-catalog.json').write_bytes((json.dumps(catalog,indent=2)+'\n').encode())
print(json.dumps({'themes':len(themes),'newEffects':len(effects),'copyright':'Original Mundo dos Amigos'}))
