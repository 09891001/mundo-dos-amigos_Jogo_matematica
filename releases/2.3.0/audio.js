import {enforceSound} from './audio-policy.js';
/* Áudio original + biblioteca Kokoro local. Nenhuma API externa em execução. */
import {words} from './core.js';
export class AudioEngine {
 constructor(settings){this.settings=enforceSound(settings);this.ctx=null;this.gains={};this.unlocked=false;this.generation=0;this.tail=Promise.resolve();this.sources=new Set();this.buffers=new Map();this.musicTimer=null;this.musicStep=0;this.speaking=false;this.cancelCurrent=null;this.nativePlayer=null;this.nativeUnlocking=null;this.nativeMusic=null;this.nativeEffects=[];this.catalog={};this.catalogReady=fetch(new URL('./audio/catalog.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Biblioteca indisponível');return r.json();}).then(x=>{this.catalog=x;}).catch(()=>{this.report('As gravações não puderam carregar. Você pode ouvir a voz do dispositivo ou ler as instruções.');});}
 report(message){document.dispatchEvent(new CustomEvent('audio-notice',{detail:message}));}
 async unlock(){
  enforceSound(this.settings);
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!this.ctx&&Context){this.ctx=new Context();const master=this.ctx.createDynamicsCompressor?.()||this.ctx.createGain();if(master.threshold){master.threshold.value=-6;master.knee.value=3;master.ratio.value=12;master.attack.value=.003;master.release.value=.12;}master.connect(this.ctx.destination);for(const name of ['music','effects','voice']){const gain=this.ctx.createGain();gain.connect(master);this.gains[name]=gain;}}
   if(!Context&&!this.unlocked){
    if(!this.nativePlayer)this.nativePlayer=new Audio(new URL('./audio/sfx-tap.mp3',import.meta.url));
    if(!this.nativeUnlocking){this.nativePlayer.volume=0;this.nativeUnlocking=Promise.race([this.nativePlayer.play().then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1500))]).then(ok=>{this.nativePlayer.pause();this.unlocked=ok;if(!ok)this.report('O áudio não pôde iniciar neste navegador. As atividades continuam disponíveis.');}).finally(()=>{this.nativeUnlocking=null;});}
    await this.nativeUnlocking;
   }
   if(!Context){this.update();if(this.unlocked)this.startMusic();return this.unlocked;}
   // resume é iniciado diretamente pelo clique, antes de qualquer fetch ou timer.
   if(this.ctx&&this.ctx.state!=='running')await this.ctx.resume();
   window.speechSynthesis?.resume();this.unlocked=!this.ctx||this.ctx.state==='running';this.update();
   if(this.unlocked&&!document.hidden)this.startMusic();return this.unlocked;
  }catch{this.unlocked=false;this.report('Toque em uma opção da brincadeira para iniciar o áudio.');return false;}
 }
 update(){
  enforceSound(this.settings);
  if(!this.ctx){if(this.nativeMusic){this.nativeMusic.volume=this.settings.music*(this.speaking ? .18 : 1);this.nativeMusic.muted=this.settings.muted;}if(this.nativePlayer){this.nativePlayer.volume=this.settings.voice;this.nativePlayer.muted=this.settings.muted;}return;}
  for(const name of ['music','effects','voice']){const target=this.settings.muted?0:this.settings[name]*(name==='music'&&this.speaking ? .18 : 1);this.gains[name].gain.setTargetAtTime(target,this.ctx.currentTime,.08);}
 }
 cancel(){
  this.generation++;this.cancelCurrent?.();this.cancelCurrent=null;
  for(const source of this.sources){try{source.stop();}catch{}}this.sources.clear();window.speechSynthesis?.cancel();
  this.nativePlayer?.pause();
  this.speaking=false;this.update();this.tail=Promise.resolve();
 }
 async buffer(file){
  if(this.buffers.has(file)){const cached=this.buffers.get(file);this.buffers.delete(file);this.buffers.set(file,cached);return cached;}
  const promise=fetch(new URL('./audio/'+file,import.meta.url)).then(r=>{if(!r.ok)throw Error('Áudio não encontrado');return r.arrayBuffer();}).then(b=>this.ctx.decodeAudioData(b));
  this.buffers.set(file,promise);while(this.buffers.size>32)this.buffers.delete(this.buffers.keys().next().value);try{return await promise;}catch(e){this.buffers.delete(file);throw e;}
 }
 async clip(id,token){
  const item=this.catalog[id];if(!item)return false;
  if(!this.ctx)return this.nativeClip(id,item,token);
  const buffer=await this.buffer(item.file);if(token!==this.generation)return false;
  return new Promise(resolve=>{
   const source=this.ctx.createBufferSource();source.buffer=buffer;source.connect(this.gains.voice);this.sources.add(source);
   let finished=false;const finish=(ok)=>{if(finished)return;finished=true;clearTimeout(timer);this.sources.delete(source);if(this.cancelCurrent===cancel)this.cancelCurrent=null;resolve(ok);};
   const cancel=()=>{try{source.stop();}catch{}finish(false);};this.cancelCurrent=cancel;
   const timer=setTimeout(()=>{try{source.stop();}catch{}finish(false);},(buffer.duration+5)*1000);
   source.onended=()=>{const ok=token===this.generation;document.dispatchEvent(new CustomEvent('narration-ended',{detail:{id,ok}}));finish(ok);};
   try{source.start();document.dispatchEvent(new CustomEvent('narration-play',{detail:{id,duration:buffer.duration}}));}catch{finish(false);}
  });
 }
 nativeClip(id,item,token){
  if(!this.nativePlayer)this.nativePlayer=new Audio();
  const player=this.nativePlayer;
  return new Promise(resolve=>{
   let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);player.onended=null;player.onerror=null;if(this.cancelCurrent===cancel)this.cancelCurrent=null;resolve(ok);};
   const cancel=()=>{player.pause();finish(false);};this.cancelCurrent=cancel;
   const timer=setTimeout(()=>{player.pause();finish(false);},(item.duration+8)*1000);
   player.src=new URL('./audio/'+item.file,import.meta.url).href;player.volume=this.settings.voice;player.muted=this.settings.muted;
   player.onended=()=>{const ok=token===this.generation;document.dispatchEvent(new CustomEvent('narration-ended',{detail:{id,ok}}));finish(ok);};player.onerror=()=>finish(false);
   player.play().then(()=>{if(token!==this.generation){finish(false);return;}document.dispatchEvent(new CustomEvent('narration-play',{detail:{id,duration:item.duration}}));}).catch(()=>{if(token===this.generation)this.report('Toque em uma opção da brincadeira para continuar o áudio.');finish(false);});
  });
 }
 tts(text,token,localOnly=false){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return Promise.resolve(false);
  return new Promise(resolve=>{
   const msg=new SpeechSynthesisUtterance(text);msg.lang='pt-BR';msg.rate=.93;msg.volume=this.settings.muted?0:this.settings.voice;
   const voices=window.speechSynthesis.getVoices().filter(v=>!localOnly||v.localService===true);msg.voice=voices.find(v=>v.lang.toLowerCase()==='pt-br')||voices.find(v=>v.lang.startsWith('pt'))||null;if(localOnly&&!msg.voice){resolve(false);return;}
   let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(this.cancelCurrent===cancel)this.cancelCurrent=null;resolve(ok&&token===this.generation);};
   const cancel=()=>finish(false);this.cancelCurrent=cancel;
   const timer=setTimeout(()=>{window.speechSynthesis.cancel();finish(false);},Math.max(15000,text.length*200));
   msg.onend=()=>finish(true);msg.onerror=()=>finish(false);try{window.speechSynthesis.speak(msg);}catch{finish(false);}
  });
 }
 speak(id,text='',options={}){
  if(options.interrupt)this.cancel();
  if(this.settings.muted||this.settings.voice===0||(!options.force&&this.settings.narration!=='auto'))return Promise.resolve(false);
  const token=this.generation;
  const job=async()=>{
   if(token!==this.generation||document.hidden||!this.unlocked)return false;
   await this.catalogReady;if(token!==this.generation)return false;
   this.speaking=true;this.update();
   try{let ok=await this.clip(id,token);if(!ok&&token===this.generation&&text)ok=await this.tts(text,token,options.localOnly===true);return ok;}
   catch{if(token===this.generation&&text)return await this.tts(text,token,options.localOnly===true);return false;}
   finally{if(token===this.generation){this.speaking=false;this.update();}}
  };
  const result=this.tail.then(job,job);this.tail=result.catch(()=>false);return result;
 }
 async question(q,force=false){
  this.cancel();const requestToken=this.generation,id=`q-${q.op}-${q.a}-${q.b}`;await this.catalogReady;if(requestToken!==this.generation)return false;
  if(this.catalog[id])return this.speak(id,q.text,{force});
  // Frases completas para a faixa inicial; composição local para questões maiores.
  if(this.settings.muted||(!force&&this.settings.narration!=='auto'))return false;
  let token=this.generation;
  for(const [key,text] of [['quanto','Quanto é'],['n'+q.a,words(q.a)],[q.op,q.op],['n'+q.b,words(q.b)]]){
   if(token!==this.generation)return false;
   await this.speak(key,text,{force});
  }
  return token===this.generation;
 }
 tone(freq,duration=.14,type='sine',volume=.25,delay=0,slide=null){
  if(!this.ctx||this.ctx.state!=='running'||this.settings.muted)return;
  const o=this.ctx.createOscillator(),gain=this.ctx.createGain(),time=this.ctx.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(freq,time);if(slide)o.frequency.exponentialRampToValueAtTime(slide,time+duration);
  gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),time+.012);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  o.connect(gain);gain.connect(this.gains.effects);o.start(time);o.stop(time+duration+.02);
 }
 effect(kind){
  if(!this.ctx){if(!this.unlocked||this.settings.muted)return;const key=['pop','success','retry','water','train','animal','medal'].includes(kind)?kind:'tap';const player=new Audio(new URL('./audio/sfx-'+key+'.mp3',import.meta.url));player.volume=this.settings.effects;if(this.nativeEffects.length>=4)this.nativeEffects.shift()?.pause();this.nativeEffects.push(player);player.onended=()=>{this.nativeEffects=this.nativeEffects.filter(p=>p!==player);};player.play().catch(()=>{});return;}
  if(kind==='pop'){this.tone(500+Math.random()*180,.13,'sine',.35,0,120);this.tone(1100,.12,'triangle',.08,.04,500);}
  else if(kind==='medal'){[784,1047,1318,1568].forEach((f,i)=>{this.tone(f,.34,'sine',.14,i*.12);this.tone(f*2,.2,'sine',.035,i*.12);});}
  else if(kind==='success'){[523,659,784,1047].forEach((f,i)=>this.tone(f,.22,'sine',.16,i*.085));}
  else if(kind==='retry'){this.tone(440,.16,'sine',.12);this.tone(523,.18,'sine',.1,.13);}
  else if(kind==='water'){this.tone(330,.13,'sine',.2,0,1100);}
  else if(kind==='train'){this.tone(700,.2,'triangle',.08,0,1000);}
  else if(kind==='animal'){this.tone(600,.25,'triangle',.12,0,330);this.tone(650,.2,'triangle',.1,.3,370);}
  else this.tone(650+Math.random()*180,.07,'sine',.11);
 }
 startMusic(){
  if(!this.ctx){if(!this.nativeMusic){this.nativeMusic=new Audio(new URL('./audio/music-original.mp3',import.meta.url));this.nativeMusic.loop=true;}this.update();if(this.nativeMusic.paused)this.nativeMusic.play().catch(()=>{});return;}
  if(this.musicTimer||this.ctx.state!=='running')return;
  const notes=[523,0,659,784,659,0,587,523,440,0,523,659,587,0,392,0];
  const tick=()=>{
   if(document.hidden||!this.ctx||this.ctx.state!=='running')return;
   const f=notes[this.musicStep++%notes.length];if(!f)return;
   const o=this.ctx.createOscillator(),gain=this.ctx.createGain(),t=this.ctx.currentTime;
   o.type='sine';o.frequency.value=f;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.12,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+.38);
   o.connect(gain);gain.connect(this.gains.music);o.start();o.stop(t+.4);
  };tick();this.musicTimer=setInterval(tick,420);
 }
 suspend(){this.cancel();clearInterval(this.musicTimer);this.musicTimer=null;this.nativeMusic?.pause();this.nativeEffects.forEach(p=>p.pause());this.nativeEffects=[];if(this.ctx?.state==='running')this.ctx.suspend().catch(()=>{});}
}
