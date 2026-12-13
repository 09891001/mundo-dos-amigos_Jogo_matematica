/* Narração: uma fila, conclusão única e desbloqueio no gesto. */
(function(g){
 'use strict';
 let ready=false, queue=[], current=null, serial=0;
 function normalizar(t){return String(t).replace(/−/g,' menos ').replace(/÷/g,' dividido por ').replace(/×/g,' vezes ').replace(/\+/g,' mais ');}
 function duck(on){if(typeof g.aplicarDuckingMusica==='function')g.aplicarDuckingMusica(on);}
 function proc(){
  if(!ready||current||!queue.length)return;
  if(!g.speechSynthesis){queue.splice(0).forEach(x=>x.cb?.());return;}
  const item=queue.shift(), id=++serial, m=new SpeechSynthesisUtterance(normalizar(item.txt));
  const voices=g.speechSynthesis.getVoices();
  m.voice=voices.find(v=>v.lang.toLowerCase()==='pt-br')||voices.find(v=>v.lang.startsWith('pt'))||null;
  m.lang='pt-BR';m.rate=.92;m.pitch=1.04;m.volume=localStorage.getItem('mutado')==='true'?0:1;
  const finish=()=>{if(!current||current.id!==id)return;clearTimeout(current.timer);current=null;duck(false);item.cb?.();queueMicrotask(proc);};
  current={id,msg:m,timer:setTimeout(()=>{if(current?.id!==id)return;g.speechSynthesis.cancel();finish();},Math.max(15000,item.txt.length*180))};
  m.onend=finish;m.onerror=finish;duck(true);
  try{g.speechSynthesis.speak(m);}catch{finish();}
 }
 function liberarVoz(){ready=true;g.speechSynthesis?.resume();proc();}
 function pararVoz(){serial++;queue=[];if(current)clearTimeout(current.timer);current=null;g.speechSynthesis?.cancel();duck(false);}
 function falar(txt,tipo,cb){if(!txt){cb?.();return;}queue.push({txt:normalizar(txt),tipo,cb});proc();}
 function falarPrioritario(txt,tipo){pararVoz();falar(txt,tipo);}
 Object.assign(g,{falar,liberarVoz,pararVoz,falarPrioritario,falarSeguro:falar,narrar:falar,
  falarSequencia:itens=>itens?.forEach(i=>falar(i.txt,i.tipo)),
  narrarAcerto:()=>falarPrioritario('Muito bem! Você conseguiu!'),narrarErro:()=>falarPrioritario('Vamos tentar novamente?')});
 document.addEventListener('click',liberarVoz,{capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pararVoz();});
})(window);
