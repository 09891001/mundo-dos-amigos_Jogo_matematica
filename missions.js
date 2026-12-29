/* Missões com objetos. As regras não dependem de DOM, música ou animação. */
const missions=[
 {id:'farm',name:'Fazenda da Soma',theme:'numbers',art:'farm'},
 {id:'pirate',name:'Piratas da Subtração',theme:'numbers',art:'pirate'},
 {id:'factory',name:'Fábrica da Multiplicação',theme:'numbers',art:'factory'},
 {id:'pizza',name:'Pizzaria da Divisão',theme:'numbers',art:'pizza'},
 {id:'train',name:'Trem das Sequências',theme:'think',art:'train'}
];
const jobs={
 farm:[[1,2],[2,3],[1,4],[3,2],[4,3],[2,5],[4,4],[3,6],[5,5]],
 pirate:[[4,1],[5,2],[6,3],[6,2],[7,4],[8,3],[9,4],[10,6],[10,7]],
 factory:[[2,1],[2,2],[2,3],[3,1],[3,2],[3,3],[2,4],[3,4],[4,3]],
 pizza:[[4,2],[6,2],[6,3],[8,2],[9,3],[8,4],[12,3],[12,4],[12,2]],
 train:[[1,1],[2,1],[4,1],[2,2],[1,2],[3,2],[3,3],[2,3],[5,3]]
};
function contract(id,l,r){
 const [a,b]=jobs[id][3*l+r];
 const groups=id==='pizza'?b:id==='factory'?a:1;
 const size=id==='pizza'?a/b:id==='train'?1:b;
 const answer={farm:a+b,pirate:a-b,factory:a*b,pizza:a/b,train:a+3*b}[id];
 return {id,a,b,answer,groups,size,r,loads:Array(groups).fill(0),used:new Set(),done:false};
}
function deliver(s,item,destination){
 if(s.done||s.used.has(item)||!Number.isInteger(destination)||destination<0||destination>=s.groups||s.loads[destination]>=s.size)return false;
 if(s.id==='train'?item!==s.answer:(!Number.isInteger(item)||item<0||item>=(s.id==='pirate'?s.a:s.groups*s.size)))return false;
 s.used.add(item);s.loads[destination]++;
 s.done=s.loads.every(n=>n===s.size);
 return true;
}
function missionRound(r=0){
 const s=state=contract(current,level,r),{id,a,b,size,groups}=s;
 const train=id==='train',farm=id==='farm',pirate=id==='pirate';
 const prompt={farm:'Colha mais '+b+' maçãs',pirate:b===1?'Guarde uma moeda no baú':'Guarde '+b+' moedas no baú',factory:b===1?'Um robô em cada caixa':b+' robôs em cada caixa',pizza:'Divida as fatias por igual',train:'Encaixe o próximo vagão'}[id];
 const glyph=({farm:'fruit',pirate:'gold',factory:'bot',pizza:'slice',train:'car'})[id];
 const piece='<i aria-hidden="true" class="token '+glyph+'"></i>';
 const items=train?shuffled([s.answer-1,s.answer,s.answer+b]):Array.from({length:pirate?a:size*groups},(_,i)=>i);
 const label={farm:'Maçã',pirate:'Moeda',factory:'Robô',pizza:'Fatia',train:'Vagão'}[id];
 const sources=items.map(i=>'<button class="cargo" data-cargo="'+i+'" aria-label="'+label+' '+(train?i:i+1)+'">'+(train?'<strong class="car">'+i+'</strong>':piece)+'</button>').join('');
 const targets=Array.from({length:groups},(_,i)=>'<button class="dock" data-slot="'+i+'"><span class="load"></span><small></small></button>').join('');
 const line=train?'<div class="rail">'+[a,a+b,a+2*b].map(n=>'<strong class="car">'+n+'</strong>').join('')+targets+'</div>':'';
 shell('<div class="task-title"><h2>'+prompt+'</h2><span>'+(r+1)+' / 3</span></div><section class="mission '+id+'">'+line+
 '<div class="stock" style="--cols:'+Math.min(items.length,items.length>6?4:3)+'">'+sources+'</div>'+
 (train?'':'<div class="docks" style="--groups:'+groups+'">'+targets+'</div>')+
 '</section><p class="notice" id="status" role="status"></p>');
 const slots=[...app.querySelectorAll('[data-slot]')];
 let selected=null;
 function paint(){
  slots.forEach((button,i)=>{
   const total=s.loads[i]+(farm?a:0);
   button.firstElementChild.innerHTML=train?(s.done?s.answer:'?'):piece.repeat(total);
   button.lastElementChild.textContent=train?'':farm?total:pirate?s.a-s.used.size+' fora':s.loads[i];
   button.setAttribute('aria-label',train?'Próximo vagão':(farm?'Cesto':pirate?'Baú':id==='pizza'?'Prato '+(i+1):'Caixa '+(i+1))+', '+total);
   button.classList.toggle('filled',s.loads[i]===size);
  });
 }
 function drop(source,target){
  if(!source||s.done||state!==s||transitioning)return;
  if(!deliver(s,+source.dataset.cargo,+target.dataset.slot)){
   MundoSound.play('retry');
   setStatus(train?'Veja os números dos vagões.':'Use outro espaço.');
   return;
  }
  source.disabled=true;source.setAttribute('aria-pressed','false');selected=null;
  paint();spark(target);MundoSound.play('place');
  if(!s.done){setStatus(pirate?'Restam '+(s.a-s.used.size):'');return}
  const op={farm:' + ',pirate:' − ',factory:' × ',pizza:' ÷ '}[id];
  setStatus(train?'O trem pode partir!':a+op+b+' = '+s.answer);
  app.querySelector('.mission').classList.add('delivered');
  MundoSound.play('correct');
  noticeTimer=setTimeout(()=>{if(state===s){if(r===2)nextLevel();else missionRound(r+1)}},1250);
 }
 for(const button of app.querySelectorAll('[data-cargo]')){
  button.onclick=()=>{
   if(groups===1){drop(button,slots[0]);return}
   if(selected)selected.setAttribute('aria-pressed','false');
   selected=button;button.setAttribute('aria-pressed','true');MundoSound.play('flip');
   setStatus(id==='pizza'?'Toque em um prato.':'Toque em uma caixa.');
  };
  bindDrag(button,'[data-slot]',target=>{if(selected)selected.setAttribute('aria-pressed','false');drop(button,target)});
 }
 slots.forEach(slot=>slot.onclick=()=>{if(selected)drop(selected,slot);else if(!s.done)setStatus('Escolha uma peça primeiro.')});
 paint();
 if(!train)setStatus(groups===1?'Toque ou arraste.':'Arraste ou toque na peça e no destino.');
}
function spark(el){
 if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches||!el.animate)return;
 const rect=el.getBoundingClientRect();
 for(let i=0;i<7;i++){
  const node=document.createElement('i'),a=Math.PI*2*i/7;
  node.setAttribute('aria-hidden','true');node.className='sparkle';
  node.style.left=rect.left+rect.width/2+'px';node.style.top=rect.top+rect.height/2+'px';
  document.body.append(node);
  const anim=node.animate([{opacity:1,transform:'scale(.55)'},{opacity:0,transform:'translate('+Math.cos(a)*54+'px,'+(Math.sin(a)*48-15)+'px) scale(1.2) rotate(100deg)'}],{duration:480,easing:'ease-out'});
  anim.onfinish=anim.oncancel=()=>node.remove();
 }
}
