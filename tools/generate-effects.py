from pathlib import Path
import numpy as np, soundfile as sf, imageio_ffmpeg, subprocess
out=Path(__file__).resolve().parents[1]/'releases/2.0.1/audio'; sr=24000
def tone(freq,duration=.16,volume=.22,slide=None):
    t=np.arange(int(sr*duration))/sr
    freq=np.linspace(freq,slide or freq,len(t))
    phase=2*np.pi*np.cumsum(freq)/sr
    envelope=np.minimum(1,t/.012)*np.exp(-t*7/duration)
    return np.sin(phase)*envelope*volume
def combine(notes):
    result=np.zeros(int(sr*(max(d+len(w)/sr for d,w in notes)+.05)))
    for delay,wave in notes:
        start=int(delay*sr);result[start:start+len(wave)]+=wave
    return result
ff=imageio_ffmpeg.get_ffmpeg_exe()
def save(name,data):
    wav=out/(name+'.wav');sf.write(wav,data,sr)
    subprocess.run([ff,'-y','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(out/(name+'.mp3'))],check=True,creationflags=0x08000000)
    wav.unlink()
sf.write(out/'unlock.wav',np.zeros(int(sr*.06)),sr)
effects={'tap':tone(720,.09,.15),'pop':tone(620,.18,.3,120),'water':tone(330,.22,.2,1000),'retry':combine([(0,tone(440)),(.14,tone(523))]),'success':combine([(i*.085,tone(f,.26)) for i,f in enumerate([523,659,784,1047])]),'train':tone(700,.25,.12,1000),'animal':combine([(0,tone(600,.25,.18,330)),(.3,tone(650,.2,.15,370))])}
effects['medal']=combine([(i*.12,tone(f,.4,.2)) for i,f in enumerate([784,1047,1318,1568])])
for name,data in effects.items():save('sfx-'+name,data)
notes=[523,0,659,784,659,0,587,523,440,0,523,659,587,0,392,0]*4
music=np.zeros(int(sr*(len(notes)*.42+.5)))
for i,f in enumerate(notes):
    if f:
        wave=tone(f,.4,.12);start=int(i*.42*sr);music[start:start+len(wave)]+=wave
save('music-original',music)
print('Efeitos e música originais gerados.')
