import {objectKey} from './object-sounds.js';
import {svgNode} from './art.js';
export const CHARACTER_IDS=['blocos','bichinho','memoria','aventura'];
export const CHARACTER_GAMES=[
 {id:'blocos',title:'Blocos',icon:'🧱',world:'numeros',skill:'Montar cenários com peças coloridas',instruction:'Escolha uma peça para montar.'},
 {id:'bichinho',title:'Bichinho',icon:'🐶',world:'numeros',skill:'Cuidar, brincar e explorar',instruction:'Um carinho para seu bichinho.'},
 {id:'memoria',title:'Memória',icon:'🐾',world:'numeros',skill:'Encontrar figuras iguais',instruction:'Encontre dois bichos iguais.'},
 {id:'aventura',title:'Parque',icon:'🌳',world:'numeros',skill:'Personagens em ação',instruction:'Vamos brincar no parque!'}
];
export const OLD_GAME_MAP={trem:'blocos',sequencia:'aventura',corrida:'aventura',animais:'bichinho',puzzle:'blocos',pescaria:'memoria',escondidos:'memoria',historia:'bichinho',comparacao:'memoria',cesta:'bichinho',jardim:'blocos',grupos:'blocos',doces:'bichinho',frutas:'aventura'};
export const PETS=[['dog','Cachorro'],['cat','Gato'],['bird','Passarinho'],['bear','Ursinho']];
const COLORS=['#e96768','#f5ca62','#7ab9d3','#9acb91','#b39ad5','#f0aa71'];
const S=(tag,attrs,children=[])=>svgNode(tag,attrs,children);
export function petArt(kind='dog',happy=false){
 const color={dog:'#d6aa7e',cat:'#efbd77',bird:'#8fc7ca',bear:'#b79375'}[kind]||'#d6aa7e',ink='#345263';
 const art=S('svg',{viewBox:'0 0 240 250','aria-hidden':'true',focusable:'false',class:'pet-art'});
 const shape=(tag,attrs)=>S(tag,{...attrs,stroke:ink,'stroke-width':4,'stroke-linejoin':'round'});
 art.append(S('ellipse',{cx:120,cy:229,rx:82,ry:12,fill:'#496d5326'}));
 art.append(shape('ellipse',{cx:120,cy:173,rx:60,ry:56,fill:color}),shape('ellipse',{cx:83,cy:219,rx:25,ry:14,fill:color}),shape('ellipse',{cx:159,cy:219,rx:25,ry:14,fill:color}));
 if(kind==='cat')art.append(shape('path',{d:'M53 86 L57 23 L99 61 M143 61 L187 24 L190 89',fill:color}));
 else if(kind==='bird')art.append(shape('path',{d:'M101 43 Q120 1 135 44',fill:'#f5cd66'}));
 else art.append(shape('ellipse',{cx:62,cy:70,rx:kind==='dog'?23:26,ry:kind==='dog'?44:26,fill:color}),shape('ellipse',{cx:180,cy:70,rx:kind==='dog'?23:26,ry:kind==='dog'?44:26,fill:color}));
 art.append(shape('ellipse',{cx:120,cy:102,rx:72,ry:65,fill:color}));
 for(const x of [92,147]){art.append(S('ellipse',{cx:x,cy:96,rx:12,ry:17,fill:'white'}));art.append(S('circle',{cx:x+2,cy:99,r:6,fill:ink}));}
 art.append(shape('path',{d:kind==='bird'?'M109 117 L121 136 L134 117 Z':'M109 119 Q120 111 133 119 L121 130 Z',fill:kind==='bird'?'#f4c760':'#77616c'}));
 art.append(S('path',{d:happy?'M94 141 Q120 179 148 141 Q120 153 94 141':'M101 140 Q120 158 140 140',fill:happy?'#b9616c':'none',stroke:ink,'stroke-width':4,'stroke-linecap':'round'}));
 art.append(S('ellipse',{cx:70,cy:125,rx:15,ry:8,fill:'#e88c8b99'}),S('ellipse',{cx:172,cy:125,rx:15,ry:8,fill:'#e88c8b99'}));return art;
}
export function scenery(kind='garden',pet='dog',step=0){
 const scene=S('svg',{viewBox:'0 0 640 330',role:'group','aria-label':'Cenário com sons',focusable:'false',class:'character-scenery'});
 scene.append(S('rect',{width:640,height:330,rx:24,fill:kind==='night'?'#485b7c':kind==='bath'?'#d7eef0':'#d9eef2'}));
 scene.append(S('circle',{cx:550,cy:58,r:28,fill:kind==='night'?'#fff2c4':'#f8d277'}));
 scene.append(S('path',{d:'M0 220 Q150 170 320 215 Q500 165 640 220 L640 330 L0 330 Z',fill:kind==='night'?'#91b18c':'#bbd6a4'}));
 if(kind==='home'||kind==='food')scene.append(S('path',{d:'M44 198 L44 94 L118 40 L194 94 L194 198 Z',fill:'#f1d8aa',stroke:'#456172','stroke-width':4}),S('path',{d:'M28 99 L118 29 L208 99',fill:'none',stroke:'#d68780','stroke-width':17,'stroke-linejoin':'round'}),S('rect',{x:93,y:128,width:47,height:70,rx:8,fill:'#89b8c7',stroke:'#456172','stroke-width':4}));
 else for(const x of [67,550])scene.append(S('rect',{x:x-8,y:140,width:17,height:100,rx:6,fill:'#a88c6c'}),S('circle',{cx:x,cy:123,r:49,fill:'#8ebd8d',stroke:'#456172','stroke-width':3}));
 const friend=petArt(pet,step>0);friend.setAttribute('x',String(220+Math.min(step,3)*22));friend.setAttribute('y','62');friend.setAttribute('width','220');friend.setAttribute('height','240');scene.append(friend);
 if(kind==='food')scene.append(S('path',{d:'M235 273 L403 273 Q386 315 319 313 Q254 312 235 273',fill:'#df8a7f',stroke:'#456172','stroke-width':4}),S('circle',{cx:313,cy:276,r:13,fill:'#f6d585'}));
 if(kind==='bath'){scene.append(S('rect',{x:216,y:241,width:220,height:65,rx:27,fill:'#f9f8ef',stroke:'#456172','stroke-width':4}));for(const [x,y] of [[253,238],[281,220],[340,244],[380,226],[409,243]])scene.append(S('circle',{cx:x,cy:y,r:17,fill:'#f9ffff',stroke:'#7fb4c8','stroke-width':3}));}
 if(['park','garden','home'].includes(kind)&&step===0)scene.append(S('ellipse',{cx:465,cy:288,rx:57,ry:17,fill:'#91cce0',stroke:'#608aab','stroke-width':3}));
 if(['park','garden','home'].includes(kind)&&step===1)scene.append(S('path',{d:'M487 137 L501 166 L534 170 L509 191 L514 223 L487 208 L459 223 L465 191 L440 170 L473 166 Z',fill:'#f5d165',stroke:'#926e31','stroke-width':3}));
 if(kind==='play'||kind==='park')scene.append(S('circle',{cx:560,cy:270,r:28,fill:COLORS[step%6],stroke:'#456172','stroke-width':4}),S('path',{d:'M540 250 L579 290 M540 290 L579 250',stroke:'#fff5dc','stroke-width':5}));
 if(kind==='night')scene.append(S('rect',{x:215,y:244,width:232,height:67,rx:28,fill:'#b39ad5',stroke:'#456172','stroke-width':4}));
 const spots=[[kind==='night'?'moon':'sun',kind==='night'?'Lua':'Sol',520,28,60,60],[pet,PETS.find(p=>p[0]===pet)?.[1]||'Bichinho',235+Math.min(step,3)*22,105,180,175]];
 if(kind==='home'||kind==='food')spots.push(['house','Casa',28,35,180,165]);else spots.push(['tree','Árvore',15,75,100,165],['tree','Árvore',500,75,100,165]);
 if(['park','garden','home'].includes(kind)&&step===0)spots.push(['puddle','Poça de água',408,270,114,38]);
 if(['park','garden','home'].includes(kind)&&step===1)spots.push(['star','Estrela',440,135,95,90]);
 if(kind==='play'||kind==='park')spots.push(['ball','Bola',530,240,60,60]);
 if(kind==='food')spots.push(['food','Comida',235,275,168,40]);
 if(kind==='bath')spots.push(['water','Água do banho',216,240,220,65]);
 if(kind==='night')spots.push(['bed','Cama',215,275,232,40]);
 for(const [id,label,x,y,width,height] of spots){const hit=S('rect',{x,y,width,height,rx:8,fill:'transparent',role:'button',tabindex:0,'aria-label':label,'data-sound-object':id,class:'scene-sound-object'});const play=()=>scene.dispatchEvent(new CustomEvent('object-touch',{bubbles:true,detail:{id,label}}));hit.addEventListener('click',play);hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play();}});scene.append(hit);}return scene;
}
export function newCharacterState(game,index=0,rng=Math.random){
 const deck=['dog','cat','bird'].flatMap(pet=>[pet,pet]);for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 return {game,index,step:0,pet:PETS[index%PETS.length][0],blocks:[],deck,flipped:[],matched:[],complete:false};
}
export function cleanCharacter(raw){
 if(!raw||!CHARACTER_IDS.includes(raw.game))return null;
 const validPet=x=>PETS.some(p=>p[0]===x),deck=Array.isArray(raw.deck)&&raw.deck.length===6&&raw.deck.every(validPet)?raw.deck:['dog','cat','bird','dog','cat','bird'];
 const indexes=a=>Array.isArray(a)?[...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<6))]:[];
 return {game:raw.game,index:Math.min(10000,Math.max(0,Math.floor(Number(raw.index)||0))),step:Math.min(4,Math.max(0,Math.floor(Number(raw.step)||0))),pet:validPet(raw.pet)?raw.pet:'dog',blocks:Array.isArray(raw.blocks)?raw.blocks.filter(x=>Number.isInteger(x)&&x>=0&&x<6).slice(0,4):[],deck,flipped:indexes(raw.flipped).slice(0,2),matched:indexes(raw.matched),complete:raw.complete===true};
}
export class CharacterGames {
 constructor(deps){Object.assign(this,deps);this.timer=null;this.pending=null;this.closed=false;}
 destroy(){this.container?.removeEventListener('object-touch',this.objectListener);this.objectListener=null;this.closed=true;clearTimeout(this.timer);this.pending=null;}
 pause(){clearTimeout(this.timer);this.timer=null;}
 resume(){if(this.pending)this.later(this.pending);}
 later(fn,ms=700){clearTimeout(this.timer);this.pending=fn;this.timer=setTimeout(()=>{if(this.closed)return;if(!this.active())return;this.pending=null;fn();},ms);}
 render(container,data){this.container=container;this.data=data;this.closed=false;container.replaceChildren();if(!this.objectListener){this.objectListener=e=>{if(!this.active()||this.closed)return;this.audio.unlock();this.audio.effect(objectKey('scene',e.detail.id));this.audio.speak('object-'+e.detail.id,e.detail.label,{interrupt:true});};container.addEventListener('object-touch',this.objectListener);}this[data.game]();if(data.complete)this.finish();}
 allowed(){return !this.closed&&this.active()&&!this.data.complete;}
 notify(text,id=''){this.say(text);if(id)this.speech=this.narrator.short(id,text);this.save();}
 finish(){if(this.finishing)return;this.finishing=true;this.data.complete=true;this.save();Promise.resolve(this.speech).finally(()=>{if(this.closed)return;this.later(()=>{if(this.closed)return;this.onComplete();},700);});}
 bichinho(){
  const {node,button}=this,d=this.data,task=['food','bath','play','night'][d.index%4],label={food:'🍲 Comida',bath:'🫧 Banho',play:'⚽ Bola',night:'🌙 Dormir'}[task];
  const scene=node('div',{class:'character-scene','data-scene':task},scenery(task,d.pet,d.step));
  const progress=node('p',{class:'pet-care-note'},d.complete?'♡':'');
  const action=button(label,()=>{if(!this.allowed())return;d.step=1;d.complete=true;action.disabled=true;scene.replaceChildren(scenery(task,d.pet,1));scene.classList.add('character-joy');progress.textContent='♡';this.audio.effect(task==='bath'?'water':task==='play'?'animal-'+(d.pet==='bear'?'dog':d.pet):'stars');this.onCare?.(task);this.notify(progress.textContent,'care-'+task);this.finish();},{class:'primary character-action','data-care':task,'aria-label':label.split(' ').slice(1).join(' ')});
  action.disabled=d.complete;this.container.append(scene,progress,action);
  const pets=node('div',{class:'pet-choices',role:'group','aria-label':'Escolha seu bichinho'});for(const [id,name] of PETS){const b=button('',()=>{if(!this.allowed())return;d.pet=id;this.onPet?.(id);scene.replaceChildren(scenery(task,id,d.step));for(const x of pets.children)x.setAttribute('aria-pressed',String(x.dataset.pet===id));this.audio.effect(objectKey('scene',id));this.audio.speak('animal-'+id,name,{interrupt:true});this.save();},{'aria-label':'Escolher '+name.toLowerCase(),'aria-pressed':String(d.pet===id),'data-pet':id});b.append(petArt(id),node('span',{},name));pets.append(b);}this.container.append(node('details',{class:'pet-picker'},node('summary',{},'Bichos'),pets));
 }
 blocos(){
  const {node,button}=this,d=this.data,stage=node('div',{class:'block-stage',role:'img','aria-label':'Cenário construído com peças coloridas'}),building=node('div',{class:'block-building','data-build':d.index%3}),friend=node('div',{class:'block-friend'},petArt(d.pet,d.complete));
  const update=()=>{building.replaceChildren();d.blocks.forEach((color,i)=>building.append(node('span',{class:'toy-block',style:`--block:${COLORS[color]};--piece:${i}`},node('i'),node('i'),node('i'))));for(let n=d.blocks.length;n<4;n++)building.append(node('span',{class:'toy-block ghost-block','aria-hidden':'true',style:'--block:#e9eadc'},node('i'),node('i'),node('i')));stage.setAttribute('aria-label',d.complete?'Construção pronta! Seu amigo está feliz.':`${d.blocks.length} peças colocadas. Escolha outra peça.`);};
  stage.append(node('div',{class:'block-sun','aria-hidden':'true'},'☀'),building,friend);update();const palette=node('div',{class:'block-palette',role:'group','aria-label':'Peças de encaixe'});
  ['vermelha','amarela','azul','verde'].forEach((name,i)=>{const b=button('',()=>{if(!this.allowed())return;d.blocks.push(i);this.audio.effect('build');update();this.notify('Peça encaixada!','block-snap');if(d.blocks.length>=4){d.complete=true;for(const x of palette.children)x.disabled=true;friend.replaceChildren(petArt(d.pet,true));stage.classList.add('character-joy');this.finish();}},{class:'block-choice',style:`--block:${COLORS[i]}`,'aria-label':'Colocar peça '+name});b.append(node('span',{class:'toy-block','aria-hidden':'true'},node('i'),node('i'),node('i')),node('span',{},name));b.disabled=d.complete;palette.append(b);});
  this.container.append(stage,node('p',{class:'pet-care-note'},''),palette);
 }
 memoria(){
  const {node,button}=this,d=this.data;const grid=node('div',{class:'picture-memory',role:'group','aria-label':'Cartas com figuras de animais'}),status=node('p',{class:'pet-care-note'});this.container.append(grid,status);
  const paint=()=>{for(let i=0;i<6;i++){const b=grid.children[i],open=d.flipped.includes(i)||d.matched.includes(i),label=PETS.find(p=>p[0]===d.deck[i])[1];b.replaceChildren(open?petArt(d.deck[i],d.matched.includes(i)):node('span',{'aria-hidden':'true'},'🐾'));b.setAttribute('aria-label',`Carta ${i+1}, ${d.matched.includes(i)?label+', par encontrado':open?label:'fechada'}`);b.setAttribute('aria-pressed',String(open));b.disabled=d.matched.includes(i)||d.complete;b.classList.toggle('pair-found',d.matched.includes(i));}status.textContent=d.complete?'★ ★ ★':`${d.matched.length/2}/3`;status.setAttribute('aria-label',`${d.matched.length/2} de 3 pares encontrados`);};
  const settle=()=>{if(d.flipped.length!==2)return;const [a,b]=d.flipped;if(d.deck[a]===d.deck[b]){d.matched=[...new Set([...d.matched,a,b])];d.flipped=[];this.audio.effect('stars');this.notify('Os amigos se encontraram!','memory-pair');if(d.matched.length===6){d.complete=true;paint();this.finish();}else paint();}else{this.notify('Vamos procurar os amigos iguais.','memory-look');this.later(()=>{d.flipped=[];paint();this.save();},1100);}};
  for(let i=0;i<6;i++)grid.append(button('',()=>{if(!this.allowed()||d.flipped.length>=2||d.flipped.includes(i)||d.matched.includes(i))return;d.flipped.push(i);paint();this.audio.effect(objectKey('scene',d.deck[i]));this.notify(PETS.find(p=>p[0]===d.deck[i])[1],d.deck[i]==='bear'?'animal-dog':'animal-'+d.deck[i]);if(d.flipped.length===2)settle();},{class:'picture-card','data-card':i}));paint();if(d.flipped.length===2&&!d.complete)settle();
 }
 aventura(){
  const {node,button}=this,d=this.data,scene=node('div',{class:'character-scene'},scenery(['park','garden','home'][d.index%3],d.pet,d.step)),actions=['💧 Pular','⭐ Estrela','⚽ Bola'];
  const status=node('p',{class:'pet-care-note'},''),action=button(actions[Math.min(d.step,2)],()=>{if(!this.allowed())return;d.step++;scene.replaceChildren(scenery(['park','garden','home'][d.index%3],d.pet,d.step));scene.classList.remove('character-joy');void scene.offsetWidth;scene.classList.add('character-joy');this.audio.effect(objectKey('scene',d.step===1?'puddle':d.step===2?'star':'ball'));status.textContent=['','Pulou! Que passeio divertido!','Uma estrela para os amigos!','Chegamos! Vamos conhecer outro cenário.'][d.step];this.notify(status.textContent,'park-step-'+d.step);if(d.step>=3){action.disabled=true;this.finish();}else {action.textContent=actions[d.step];action.setAttribute('aria-label',actions[d.step].split(' ').slice(1).join(' '));}},{class:'primary character-action','data-park-action':'true','aria-label':actions[Math.min(d.step,2)].split(' ').slice(1).join(' ')});action.disabled=d.complete;this.container.append(scene,status,action);
 }
}
