import {OBJECT_SOUNDS} from './object-sounds.js';
/* Camada musical sobre o motor de voz existente, com limite de simultaneidade. */
const THEMES=new Set(['menu','intro','soma','subtracao','multiplicacao','divisao','balloons','painting','minigames','transition','win','achievement','special','finish']);
export class Soundscape {
 constructor(audio){this.audio=audio;this.theme='menu';this.epoch=0;this.playing=false;this.loading=false;this.source=null;this.gain=null;this.effects=[];this.last={};
  audio.startMusic=()=>this.start();audio.setScene=theme=>this.setScene(theme);audio.effect=kind=>this.effect(kind);audio.note=i=>this.playEffect('note-'+Math.max(0,Math.min(6,i)));
  const suspend=audio.suspend.bind(audio);audio.suspend=()=>{this.pause();this.stopEffects();suspend();};
  const update=audio.update.bind(audio);audio.update=()=>{update();if(audio.nativeMusic)audio.nativeMusic.volume=audio.settings.music*(audio.speaking?.18:1)*(audio.settings.stimuli==='low'?.65:.85);};
 }
 setScene(theme){theme=THEMES.has(theme)?theme:'minigames';if(this.theme!==theme){this.pause();this.theme=theme;}if(this.audio.unlocked&&!document.hidden)this.start();}
 async start(){
  const a=this.audio;if(this.playing||this.loading||!a.unlocked||document.hidden||a.settings.music===0)return;
  const epoch=this.epoch;this.loading=true;
  try{
   if(a.ctx){const buffer=await a.buffer('music-'+this.theme+'.mp3');if(epoch!==this.epoch||document.hidden)return;const source=a.ctx.createBufferSource(),gain=a.ctx.createGain();source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(a.gains.music);gain.gain.setValueAtTime(0,a.ctx.currentTime);gain.gain.linearRampToValueAtTime(a.settings.stimuli==='low'?.65:.85,a.ctx.currentTime+.3);this.source=source;this.gain=gain;source.start();this.playing=true;}
   else{const player=new Audio(new URL('./audio/music-'+this.theme+'.mp3',import.meta.url));player.loop=true;a.nativeMusic=player;a.update();await player.play();if(epoch!==this.epoch){player.pause();return;}this.playing=true;}
   document.dispatchEvent(new CustomEvent('music-scene',{detail:{theme:this.theme}}));
  }catch{this.playing=false;}finally{if(epoch===this.epoch)this.loading=false;}
 }
 pause(){this.epoch++;this.loading=false;this.playing=false;try{this.source?.stop();}catch{}this.source=null;this.gain?.disconnect();this.gain=null;this.audio.nativeMusic?.pause();}
 choose(group,values){let index=Math.floor(Math.random()*values.length);if(values.length>1&&index===this.last[group])index=(index+1)%values.length;this.last[group]=index;return values[index];}
 effect(kind){
  let key=kind;if(kind==='success')key=this.choose(kind,this.audio.settings.stimuli==='low'?['success','stars']:['success','stars','claps','confetti','fanfare','victory']);
  if(kind==='retry')key=this.choose(kind,['gentle','encourage']);
  if(kind==='medal')key='fanfare';if(kind==='animal')key='animal-rabbit';if(kind==='level'||kind==='transition')key='phase';
  if(!OBJECT_SOUNDS.includes(key)&&!['paint','color','undo','build','discover','phase','claps','stars','confetti','fanfare','victory','gentle','encourage','animal-rabbit','animal-cat','animal-dog','animal-bird','success','pop','tap','water','train'].includes(key))key='tap';
  return this.playEffect(key);
 }
 async playEffect(key){
  const a=this.audio;if(!a.unlocked||a.settings.muted||a.settings.effects===0||document.hidden)return false;
  const epoch=this.epoch,limit=a.settings.stimuli==='low'?1:2;
  try{
   if(a.ctx){const buffer=await a.buffer('sfx-'+key+'.mp3');if(document.hidden||epoch!==this.epoch)return false;
    while(this.effects.length>=limit)this.effects.shift()?.stop();
    return await new Promise(resolve=>{const source=a.ctx.createBufferSource(),gain=a.ctx.createGain();source.buffer=buffer;gain.gain.value=a.settings.effectIntensity??.75;source.connect(gain);gain.connect(a.gains.effects);let done=false;
     const item={stop:()=>{try{source.stop();}catch{}finish(false);}};
     const finish=ok=>{if(done)return;done=true;clearTimeout(timer);this.effects=this.effects.filter(x=>x!==item);gain.disconnect();document.dispatchEvent(new CustomEvent('effect-ended',{detail:{key,ok}}));resolve(ok);};
     const timer=setTimeout(()=>item.stop(),(buffer.duration+3)*1000);this.effects.push(item);source.onended=()=>finish(true);source.start();document.dispatchEvent(new CustomEvent('effect-play',{detail:{key,duration:buffer.duration}}));
    });
   }
   while(this.effects.length>=limit)this.effects.shift()?.stop();
   const player=new Audio(new URL('./audio/sfx-'+key+'.mp3',import.meta.url));player.volume=Math.min(1,a.settings.effects*(a.settings.effectIntensity??.75));
   return await new Promise(resolve=>{let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);this.effects=this.effects.filter(x=>x!==item);document.dispatchEvent(new CustomEvent('effect-ended',{detail:{key,ok}}));resolve(ok);};const item={stop:()=>{player.pause();finish(false);}};const timer=setTimeout(()=>item.stop(),5000);this.effects.push(item);player.onended=()=>finish(true);player.onerror=()=>finish(false);player.play().then(()=>document.dispatchEvent(new CustomEvent('effect-play',{detail:{key,duration:player.duration}}))).catch(()=>finish(false));});
  }catch(error){document.dispatchEvent(new CustomEvent('effect-error',{detail:{key,message:String(error)}}));return false;}
 }
 stopEffects(){for(const item of [...this.effects])item.stop();this.effects=[];}
}
