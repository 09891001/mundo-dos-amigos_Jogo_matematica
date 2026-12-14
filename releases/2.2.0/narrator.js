export const PHRASES={
 success:['Muito bem, {nome}!','Você conseguiu, {nome}!','Parabéns, {nome}! Que descoberta!','Que alegria, {nome}! Você encontrou a resposta!','Isso mesmo, {nome}!','Seu esforço está dando frutos, {nome}!','Uau, {nome}! Vamos continuar brincando!','Você está aprendendo, {nome}!'],
 retry:['Tudo bem, {nome}. Vamos tentar com calma.','Está quase lá, {nome}. Você pode contar os objetos.','Vamos descobrir juntos, {nome}?','Não tem problema, {nome}. Tente mais uma vez.'],
 'pre-question':['Vamos lá, {nome}!','Que tal um desafio, {nome}?','Vamos descobrir, {nome}?','Sua vez, {nome}!'],
 next:['Uma nova descoberta está chegando!','Vamos para o próximo desafio!','Os amigos prepararam outra brincadeira!','Mais uma pequena descoberta!'],
 phase:['Muito bem, {nome}! Uma nova fase vai começar.','Nossa aventura continua, {nome}!','Os amigos vão mostrar uma nova brincadeira, {nome}!'],
 'break-start':['Parabéns, {nome}! Agora vamos brincar um pouquinho!','Hora de descansar dos números, {nome}!','Muito bem, {nome}! Vamos brincar com cores e sons!'],
 'break-warn':['{nome}, nossa próxima aventura matemática está chegando!','Daqui a pouquinho vamos voltar aos números, {nome}!'],
 'break-end':['Muito bem, {nome}! Vamos voltar aos números!','Nossa aventura matemática continua, {nome}!','Vamos descobrir mais números, {nome}?'],
 welcome:['{nome}, vamos brincar com os números?','Que bom ter você aqui, {nome}! Vamos brincar?'],
 finish:['Que aventura bonita, {nome}! Suas descobertas estão guardadas.'],
 painting:['Agora vamos pintar um desenho, {nome}!'],
 village:['Bem-vindo à Vila dos Amigos, {nome}! Vamos construir e imaginar!']
};
PHRASES['play-break-start']=['Muito bem, {nome}! Vamos brincar com cores e sons!'];
PHRASES['play-break-warn']=['Nossa próxima aventura com os amigos está chegando, {nome}!'];
PHRASES['play-break-end']=['Vamos continuar a aventura com os personagens, {nome}!'];
export function phraseText(text,name=''){return name?text.replaceAll('{nome}',name):text.replace(/,?\s*\{nome\},?/g,'').replace(/^\s*,\s*/,'').replace(/\s+([!?.])/g,'$1').trim().replace(/^./,c=>c.toUpperCase());}
export class Narrator {
 constructor(audio,state,random=Math.random){this.audio=audio;this.state=state;this.random=random;this.last={};this.count=0;this.serial=0;this.essential=0;}
 cancel(){this.serial++;this.essential=0;this.audio.cancel();}
 choose(type){const list=PHRASES[type]||PHRASES.next;let i=Math.floor(this.random()*list.length);if(list.length>1&&i===this.last[type])i=(i+1)%list.length;this.last[type]=i;return {text:list[i],index:i};}
 useName(){this.count++;if(!this.state.name.trim())return false;const frequency=this.state.settings.nameFrequency;return frequency==='high'?this.count%4!==0:frequency==='normal'?this.count%3===0:false;}
 async event(type,{force=false,personalize=null}={}){
  const item=this.choose(type),name=this.state.name.trim(),personal=item.text.includes('{nome}')&&(personalize??this.useName()),joao=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()==='joao';
  const token=this.serial;this.essential++;
  try{
   if(personal&&joao)return await this.audio.speak(`pt-joao-${type}-${item.index}`,phraseText(item.text,name),{force,localOnly:true});
   if(personal){const ok=await this.audio.speak('',phraseText(item.text,name),{force,localOnly:true});if(ok||token!==this.serial)return ok;}
   return await this.audio.speak(`enc-${type}-${item.index}`,phraseText(item.text),{force});
  }finally{if(token===this.serial)this.essential=Math.max(0,this.essential-1);}
 }
 short(id,text=''){
  if(this.essential>0)return Promise.resolve(false);
  return this.audio.speak(id,text,{interrupt:true});
 }
 async question(q,force=false){
  this.cancel();const token=this.serial;
  if(this.useName()){await this.event('pre-question',{force,personalize:true});if(token!==this.serial)return false;}
  if(q.kind==='comparison'){
   for(const [id,text] of [['compare-first','Primeiro grupo'],['n'+q.a,String(q.a)],['compare-second','Segundo grupo'],['n'+q.b,String(q.b)],['compare-question','Qual grupo tem mais objetos?']]){if(token!==this.serial)return false;await this.audio.speak(id,text,{force});}return true;
  }
  if(q.kind==='story'){
   for(const [id,text] of [['story-have','A coelha tem'],['n'+q.a,String(q.a)],[q.op==='soma'?'story-add':'story-remove',q.op==='soma'?'cenouras e ganha':'cenouras e dá'],['n'+q.b,String(q.b)],['story-question','Com quantas cenouras ela ficou?']]){if(token!==this.serial)return false;await this.audio.speak(id,text,{force});}return true;
  }
  return this.audio.question(q,force);
 }
}
