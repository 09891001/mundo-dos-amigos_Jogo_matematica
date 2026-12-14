from pathlib import Path
import json, urllib.request, subprocess, os, time
ROOT=Path(__file__).resolve().parents[1]
CACHE=Path(os.environ.get('MUNDO_VOICE_MODEL_DIR',str(ROOT/'voice-model'))); CACHE.mkdir(exist_ok=True)
def download(url,name):
    dest=CACHE/name
    if not dest.exists():
        print('Obtendo '+name,flush=True)
        urllib.request.urlretrieve(url,str(dest)+'.part')
        Path(str(dest)+'.part').replace(dest)
    return str(dest)
model=download('https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx','kokoro-v1.0.onnx')
voices=download('https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin','voices-v1.0.bin')
import numpy as np, soundfile as sf, onnxruntime as ort, imageio_ffmpeg
from kokoro_onnx import Kokoro
opts=ort.SessionOptions();opts.intra_op_num_threads=4;opts.inter_op_num_threads=1
session=ort.InferenceSession(model,sess_options=opts,providers=['CPUExecutionProvider'])
tts=Kokoro.from_session(session,voices)
catalog=json.loads((ROOT/'voice-catalog.json').read_text(encoding='utf-8'))
out=ROOT/'releases/2.3.0/audio';out.mkdir(parents=True,exist_ok=True)
manifest={}
if (out/'catalog.json').exists():manifest=json.loads((out/'catalog.json').read_text(encoding='utf-8'))
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
for i,(key,text) in enumerate(catalog.items()):
    file=out/(key+'.mp3')
    if key in manifest and file.exists():continue
    start=time.time()
    samples,sr=tts.create(text,voice='pf_dora',speed=.96,lang='pt-br')
    if len(samples)<sr*.12:raise RuntimeError('Fala vazia: '+key)
    # Retirar silêncio somente das bordas; manter pausas internas e margem.
    active=np.flatnonzero(np.abs(samples)>.003)
    if len(active):samples=samples[max(0,int(active[0])-int(sr*.06)):min(len(samples),int(active[-1])+int(sr*.12))]
    peak=float(np.max(np.abs(samples)))
    if peak:samples=samples*(.82/peak)
    wav=out/'voice-temp.wav';sf.write(wav,samples,sr)
    subprocess.run([ffmpeg,'-y','-loglevel','error','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(file)],check=True,creationflags=0x08000000)
    manifest[key]={'text':text,'file':key+'.mp3','duration':round(len(samples)/sr,3)}
    (out/'catalog.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
    if i%10==0:print(f'{i+1}/{len(catalog)} {key} {time.time()-start:.1f}s',flush=True)
wav.unlink(missing_ok=True)
print('Biblioteca completa: '+str(len(manifest)),flush=True)
