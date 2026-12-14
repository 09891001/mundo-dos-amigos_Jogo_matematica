/* Fluxo puro e relógios pausáveis. Sem DOM, áudio ou dados externos. */
export const JOURNEY_PHASES=150;
export const TASKS_PER_PHASE=6;
export const JOURNEY_TASKS=JOURNEY_PHASES*TASKS_PER_PHASE;
export const BREAK_ROTATION=['painting','bubbles','music','animals','assembly','train','balloons','hidden'];
export function seededRandom(seed){let s=2166136261;for(const c of String(seed)){s^=c.charCodeAt(0);s=Math.imul(s,16777619);}return ()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function phasePlan(phase){
 phase=Math.min(JOURNEY_PHASES,Math.max(1,phase));
 if(phase<=20)return {maxLevel:1,games:['frutas','animais','comparacao','trem','pescaria','baloes'],ops:['soma']};
 if(phase<=45)return {maxLevel:2,games:['jardim','cesta','baloes','bolhas','historia','sequencia'],ops:['soma','subtracao']};
 if(phase<=75)return {maxLevel:2,games:['grupos','doces','frutas','memoria','puzzle','baloes'],ops:['multiplicacao','divisao','soma','subtracao']};
 if(phase<=110)return {maxLevel:3,games:['historia','comparacao','corrida','grupos','doces','escondidos','baloes'],ops:['soma','subtracao','multiplicacao','divisao']};
 return {maxLevel:4,games:['historia','baloes','sequencia','classico','grupos','doces','trem','bolhas'],ops:['soma','subtracao','multiplicacao','divisao']};
}
export function phaseActivity(phase,seed,previous=''){
 const p=phasePlan(phase),rng=seededRandom(seed+':phase:'+phase),games=p.games.filter(x=>x!==previous);
 const game=games[Math.floor(rng()*games.length)],op=p.ops[Math.floor(rng()*p.ops.length)];
 return {game,op,maxLevel:p.maxLevel};
}
export function journeyPhase(completed){return Math.floor(Math.max(0,completed)/TASKS_PER_PHASE)+1;}
export function estimateMinutes(secondsPerTask=4){return JOURNEY_TASKS*secondsPerTask/60;}
export function nonRepeatingQuestion(generate,lastKey,max=30){for(let n=0;n<max;n++){const q=generate();if(questionKey(q)!==lastKey)return q;}return generate(true);}
export function questionKey(q){return [q.op,q.a,q.b,q.kind||'',...(q.sequence||[])].join(':');}
export class TransitionGate {
 constructor({set=(fn,ms)=>setTimeout(fn,ms),clear=id=>clearTimeout(id)}={}){this.set=set;this.clear=clear;this.id=null;this.serial=0;}
 cancel(){this.serial++;if(this.id!==null)this.clear(this.id);this.id=null;}
 schedule(ms,action){this.cancel();const token=this.serial;this.id=this.set(()=>{if(token!==this.serial)return;this.id=null;this.serial++;action();},ms);}
}
export class ActiveTimer {
 constructor({remaining=60000,warnAt=10000,now=()=>performance.now(),set=(fn,ms)=>setTimeout(fn,ms),clear=id=>clearTimeout(id),onTick=()=>{},onWarn=()=>{},onDone=()=>{}}={}){
  this.remaining=Math.max(0,remaining);this.warnAt=warnAt;this.now=now;this.set=set;this.clear=clear;this.onTick=onTick;this.onWarn=onWarn;this.onDone=onDone;this.started=null;this.ids=[];this.warned=false;this.done=false;this.serial=0;
 }
 value(){return Math.max(0,this.remaining-(this.started===null?0:this.now()-this.started));}
 pause(){if(this.started!==null){this.remaining=this.value();this.started=null;}this.serial++;this.ids.forEach(id=>this.clear(id));this.ids=[];return this.remaining;}
 start(){if(this.done||this.started!==null)return;this.started=this.now();const token=++this.serial;
  const finish=()=>{if(token!==this.serial||this.done)return;this.pause();this.remaining=0;this.done=true;this.onDone();};
  if(this.remaining<=0){finish();return;}
  if(!this.warned){const warning=()=>{if(token!==this.serial||this.done)return;this.warned=true;this.onWarn();};if(this.remaining<=this.warnAt)warning();else this.ids.push(this.set(warning,this.remaining-this.warnAt));}
  const tick=()=>{if(token!==this.serial||this.done)return;this.onTick(this.value());this.ids.push(this.set(tick,1000));};
  this.ids.push(this.set(finish,this.remaining));tick();
 }
 extend(ms=30000){if(this.done)return;const running=this.started!==null;this.pause();this.remaining+=ms;this.warned=false;if(running)this.start();}
 stop(){this.pause();this.done=true;}
}
export function safeRound(raw){
 if(!raw||typeof raw!=='object'||!raw.q||typeof raw.q!=='object')return null;
 const q=raw.q;if(!['soma','subtracao','multiplicacao','divisao'].includes(q.op))return null;
 if(!['a','b','result'].every(k=>Number.isInteger(q[k])&&q[k]>=0&&q[k]<=200))return null;
 if(typeof q.text!=='string'||q.text.length>600)return null;
 for(const k of ['options','counted','matched','flipped','cards','trainValues','trainOrder','puzzleValues','puzzleOrder','shares'])if(raw[k]!=null&&(!Array.isArray(raw[k])||raw[k].length>200))return null;
 for(const k of ['errors','manipulated','trainIndex','answerElapsed'])if(raw[k]!=null&&(!Number.isFinite(raw[k])||raw[k]<0||raw[k]>1e10))return null;
 if(raw.cards?.some(c=>!c||!Number.isInteger(c.v)||c.v<0||c.v>200||!['number','quantity'].includes(c.type)))return null;
 if(!Array.isArray(raw.options)||!raw.options.includes(q.result)||new Set(raw.options).size!==3)return null;
 const keep=['q','options','errors','done','manipulated','counted','selected','matched','flipped','cards','trainValues','trainIndex','puzzleValues','puzzleOrder','trainOrder','shares','answerElapsed','lastKey'];
 const copy=Object.fromEntries(keep.filter(k=>k in raw).map(k=>[k,raw[k]]));
 try{const text=JSON.stringify(copy);if(text.length>20000)return null;return JSON.parse(text);}catch{return null;}
}
