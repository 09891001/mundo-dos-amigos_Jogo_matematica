import {objectKey} from './object-sounds.js';
import {CharacterGames,newCharacterState} from './characters.js';
import {ActiveTimer,BREAK_ROTATION} from './flow.js';
import {DRAWINGS as ALL_DRAWINGS,PALETTE,drawingSVG,tileArt,PIECES,svgNode} from './art.js';

const DRAWINGS=ALL_DRAWINGS.filter(d=>!['train','number','rabbit'].includes(d.id));
export class Playroom {
 constructor(deps){Object.assign(this,deps);this.timer=null;this.closed=false;this.ending=false;this.cleanups=[];this.scope=0;}
 start(container,{kind='painting',timed=false,resume=null,onComplete=()=>{}}={}){
  this.destroy();this.closed=false;this.ending=false;this.scope++;this.container=container;this.onComplete=onComplete;this.timed=timed;
  this.data=resume||{kind,remaining:this.state.settings.breakSeconds*1000,warned:false,interactions:0,painting:DRAWINGS[this.state.recreation.paintIndex%DRAWINGS.length].id,color:'blue'};
  this.kind=this.data.kind;this.render();
  if(timed){this.timer=new ActiveTimer({remaining:this.data.remaining,onTick:ms=>{this.data.remaining=ms;this.updateClock(ms);if(Math.ceil(ms/1000)%5===0)this.checkpoint();},onWarn:()=>{this.data.warned=true;this.narrator.event('play-break-warn');this.say('Nossa próxima aventura com os amigos está chegando.');this.checkpoint();},onDone:()=>this.finish()});this.timer.warned=this.data.warned;this.timer.start();}
  this.audio.setScene(this.kind==='painting'?'painting':this.kind==='balloons'||this.kind==='bubbles'?'balloons':'minigames');
  this.checkpoint();
 }
 checkpoint(){if(this.closed)return;if(this.timed){this.data.remaining=this.timer?.value()??this.data.remaining;this.state.breakSession={...this.data};this.state.breakSessions[this.data.owner||'journey']={...this.data};}this.save();}
 updateClock(ms){const e=this.container.querySelector('#break-clock');if(e)e.textContent=Math.ceil(ms/1000)+' s';const p=this.container.querySelector('#break-progress');if(p){p.max=Math.max(this.state.settings.breakSeconds*1000,ms);p.value=ms;}}
 render(){
  const {node,button}=this;const name=({painting:'Pintar',bubbles:'Bolhas',music:'Música',pets:'Bichinho',blocks:'Blocos',park:'Parque',memory:'Memória',balloons:'Balões',hidden:'Cadê os amigos?'})[this.kind];
  this.container.replaceChildren();
  const top=node('div',{class:'play-top'},button('← Menu',()=>this.onExit(),{class:'back'}),node('span',{class:'break-caption'},this.timed?'Brincar':''));
  if(this.timed){const pauseButton=button('Ⅱ Pausa',()=>this.togglePause(),{class:'back',id:'break-pause','aria-pressed':'false'});top.append(pauseButton);}
  const card=node('section',{class:'recreation-card','aria-labelledby':'playroom-title'},node('p',{class:'eyebrow'},this.timed?'VOCÊ DESCOBRIU. AGORA É HORA DE CRIAR!':'IMAGINAÇÃO SEM PRESSA'),node('h1',{id:'playroom-title',tabindex:'-1'},name));
  this.body=node('div',{class:'recreation-body'});card.append(this.body,node('p',{id:'playroom-feedback',class:'playroom-feedback'}));
  if(this.timed){card.append(node('div',{class:'break-timer'},node('span',{},'Um minutinho para brincar'),node('output',{id:'break-clock','aria-live':'off','aria-label':'Tempo restante do intervalo'},Math.ceil(this.data.remaining/1000)+' s'),node('progress',{id:'break-progress',max:this.state.settings.breakSeconds*1000,value:this.data.remaining,'aria-label':'Tempo de brincadeira restante'})),node('div',{class:'button-row break-actions'},button('Mais 30 segundos',()=>{if(this.ending)return;this.timer?.extend(30000);this.data.remaining=this.timer?.value()||this.data.remaining+30000;this.checkpoint();this.say('Mais trinta segundos de brincadeira.');},{class:'secondary'}),button('Continuar a aventura',()=>this.finish(),{class:'primary'})));}
  this.container.append(top,card);
  ({painting:()=>this.painting(),bubbles:()=>this.popBoard(false),balloons:()=>this.popBoard(true),music:()=>this.instrument(),pets:()=>this.character('bichinho'),blocks:()=>this.character('blocos'),park:()=>this.character('aventura'),memory:()=>this.character('memoria')})[this.kind]();
 }
 feedback(message){const p=this.container.querySelector('#playroom-feedback');if(p)p.textContent=message;this.say(message);}
 interact(){if(this.closed||this.ending||this.timer?.started===null&&this.timed)return false;this.data.interactions++;return true;}
 character(game){
  this.characterEngine?.destroy();this.body.replaceChildren();this.data.characterRound=this.data.characterRound?.game===game?this.data.characterRound:newCharacterState(game,this.data.characterScreen||0);
  this.characterEngine=new CharacterGames({node:this.node,button:this.button,audio:this.audio,narrator:this.narrator,say:this.say,save:()=>this.checkpoint(),active:()=>!this.closed&&!this.ending&&(!this.timed||this.timer?.started!==null)&&!document.hidden,onComplete:()=>{this.data.characterScreen=(this.data.characterScreen||0)+1;this.data.characterRound=null;this.character(game);this.checkpoint();}});this.characterEngine.render(this.body,this.data.characterRound);
 }
 painting(){
  const {node,button}=this;const names={house:'Casa',parrot:'Papagaio',car:'Carro',dino:'Dino',rocket:'Foguete',castle:'Castelo',fruit:'Maçã',balloons:'Balões',forest:'Árvore'};
  const samples={house:{wall:'#f3d394',roof:'#df9a94',door:'#8bbbc3'},parrot:{body:'#80bd85',head:'#a8d49b',wing:'#8fb9db',beak:'#f4cf6f',tail:'#b29ace'},car:{body:'#8fb9db',wheel1:'#465966',wheel2:'#465966'},dino:{body:'#9acb91',neck:'#9acb91'},rocket:{body:'#8fb9db',nose:'#b29ace',flame:'#f4cf6f'},castle:{wall:'#f3d394',roof1:'#df9a94',roof2:'#df9a94'},fruit:{fruit:'#e88b84',leaf:'#9acb91'},balloons:{balloon1:'#df9a94',balloon2:'#f3d394',balloon3:'#8bbbc3'},forest:{crown:'#9acb91',trunk:'#c5a17c',sun:'#f4cf6f'}};
  const choose=id=>{if(!this.interact())return;this.data.painting=id;this.data.choosing=false;this.data.region=null;this.state.recreation.paintIndex=DRAWINGS.findIndex(d=>d.id===id);this.body.replaceChildren();this.painting();const f=this.container.querySelector('#playroom-feedback');if(f)f.textContent='';this.body.querySelector('.drawing-name')?.focus({preventScroll:true});this.audio.effect(objectKey('drawing',id));this.audio.speak('drawing-choose-'+id,names[id],{interrupt:true});this.checkpoint();};
  if(this.data.choosing!==false){const gallery=node('div',{class:'drawing-gallery',role:'group','aria-label':'Escolha um desenho'});for(const d of DRAWINGS){const b=button('',()=>choose(d.id),{class:'drawing-tile','aria-label':names[d.id],'data-drawing-choice':d.id});b.append(drawingSVG(d.id,samples[d.id]||{}),node('strong',{},names[d.id]));gallery.append(b);}this.body.append(gallery);return;}
  let selected=this.data.region||null;const picture=DRAWINGS.find(d=>d.id===this.data.painting)||DRAWINGS[0];this.data.painting=picture.id;
  if(!this.state.recreation.paintings[picture.id])this.state.recreation.paintings[picture.id]={fills:{},undo:[]};const work=this.state.recreation.paintings[picture.id];
  const canvas=node('div',{class:'painting-paper'}),palette=node('div',{class:'color-palette',role:'group','aria-label':'Cores'}),regions=node('div',{class:'region-buttons',role:'group','aria-label':'Partes para pintar'}),current=()=>PALETTE.find(c=>c[0]===this.data.color)||PALETTE[0];
  const refresh=()=>{canvas.replaceChildren(drawingSVG(picture.id,work.fills,p=>paint(p)));for(const p of picture.parts){const b=regions.querySelector(`[data-part="${p.id}"]`);if(!b)continue;const color=PALETTE.find(c=>c[2]===work.fills[p.id])?.[1]||'Sem pintar';b.textContent=p.label+' · '+color;b.setAttribute('aria-label',`${p.label}, ${color.toLowerCase()}. Pintar de ${current()[1].toLowerCase()}`);b.setAttribute('aria-pressed',String(selected===p.id));}for(const b of palette.children)b.setAttribute('aria-pressed',String(b.dataset.color===this.data.color));};
  const paint=p=>{if(!this.interact())return;selected=p.id;this.data.region=p.id;const color=current();if(work.fills[p.id]!==color[2]){work.undo.push({part:p.id,color:work.fills[p.id]||null});work.undo=work.undo.slice(-30);work.fills[p.id]=color[2];}refresh();canvas.classList.remove('painted-friend');void canvas.offsetWidth;canvas.classList.add('painted-friend');this.audio.effect(objectKey('part',picture.id,p.id));this.say(`${p.label}, ${color[1].toLowerCase()}.`);this.audio.speak('part-'+picture.id+'-'+p.id,p.label,{interrupt:true}).then(ok=>{if(ok&&!this.closed&&this.data.painting===picture.id)this.audio.speak('drawing-talk-'+picture.id,'Que cor bonita!');});this.checkpoint();};
  for(const c of PALETTE){const b=button('',()=>{if(!this.interact())return;this.data.color=c[0];refresh();this.audio.speak('color-'+c[0],c[1],{interrupt:true});this.audio.effect('color');this.checkpoint();},{class:'color-button','data-color':c[0],'aria-label':'Cor '+c[1].toLowerCase(),'aria-pressed':String(c[0]===this.data.color),style:`--swatch:${c[2]}`});b.append(node('span',{class:'color-dot','aria-hidden':'true'}),node('span',{},c[1]));palette.append(b);}
  for(const p of picture.parts)regions.append(button(p.label,()=>paint(p),{'data-part':p.id,'aria-pressed':'false'}));
  this.body.append(node('div',{class:'painting-heading'},button('▦ Desenhos',()=>{if(!this.interact())return;this.data.choosing=true;this.body.replaceChildren();this.painting();this.checkpoint();},{class:'secondary'}),node('h2',{class:'drawing-name',tabindex:'-1'},names[picture.id])),canvas,palette,node('div',{class:'button-row art-actions'},button('↶ Desfazer',()=>{if(!this.interact())return;const previous=work.undo.pop();if(previous){if(previous.color)work.fills[previous.part]=previous.color;else delete work.fills[previous.part];refresh();this.audio.effect('undo');this.feedback('Desfeito.');this.checkpoint();}},{class:'secondary'})),node('details',{class:'painting-regions'},node('summary',{},'Pintar partes'),regions));refresh();
 }
 popBoard(balloons){
  const {node,button}=this;
  const board=node('div',{class:'free-pop-board',role:'group','aria-label':balloons?'Balões coloridos':'Bolhas coloridas'});
  for(let i=0;i<8;i++){let index=(this.data.interactions+i)%7;const b=button('',()=>{if(!this.interact())return;const color=PALETTE[index];this.audio.effect('pop');this.narrator.short('color-'+color[0],color[1]);b.classList.remove('free-pop');void b.offsetWidth;b.classList.add('free-pop');index=(index+3)%7;b.style.setProperty('--bubble',PALETTE[index][2]);b.setAttribute('aria-label',(balloons?'Balão':'Bolha')+' '+PALETTE[index][1].toLowerCase());this.checkpoint();},{class:balloons?'free-balloon':'free-bubble','aria-label':(balloons?'Balão':'Bolha')+' '+PALETTE[index][1].toLowerCase(),style:`--bubble:${PALETTE[index][2]}`});b.append(node('span',{'aria-hidden':'true'},balloons?'✦':'·'));board.append(b);}
  this.body.append(board);
 }
 instrument(){
  const {node,button}=this;this.body.append(node('p',{class:'instruction'},'Toque nas teclas e invente sua música. Cada cor tem uma nota.'));
  const keys=node('div',{class:'xylophone',role:'group','aria-label':'Xilofone dos amigos'});
  for(const [i,name] of ['Dó','Ré','Mi','Fá','Sol','Lá','Si'].entries()){const b=button(name,()=>{if(!this.interact())return;this.audio.note(i);b.classList.remove('key-played');void b.offsetWidth;b.classList.add('key-played');this.feedback('Nota '+name+'.');this.checkpoint();},{class:'music-key',style:`--key:${PALETTE[i][2]};--length:${160-i*12}px`,'aria-label':'Tocar nota '+name});keys.append(b);}
  this.body.append(keys);
 }
 animals(){
  const {node,button}=this;this.body.append(node('p',{class:'instruction'},'Os amigos vieram brincar! Escolha um para ouvir sua voz.'));
  const grid=node('div',{class:'animal-play-grid'});
  for(const [id,label,color] of [['rabbit','Coelho','#e1cbea'],['cat','Gato','#f5d591'],['dog','Cachorro','#bdcee5'],['bird','Passarinho','#c5dfaa']]){
   const b=button('',()=>{if(!this.interact())return;this.audio.effect('animal-'+id);this.narrator.short(id,label);b.classList.remove('animal-wave');void b.offsetWidth;b.classList.add('animal-wave');this.feedback(label+' está brincando com você!');this.checkpoint();},{class:'animal-play-card','aria-label':'Brincar com '+label.toLowerCase(),style:`--animal:${color}`});b.append(animalArt(id),node('span',{},label));grid.append(b);
  }this.body.append(grid);
 }
 assembly(){
  const {node,button}=this;const drawing=DRAWINGS[(this.data.buildIndex||0)%4],parts=drawing.parts.slice(0,4);const built=new Set(this.data.built||[]);let selected=this.data.selectedPiece||null;
  this.body.append(node('p',{class:'instruction'},'Escolha uma peça e depois o lugar com o mesmo nome. Seu desenho vai aparecer!'));
  const art=node('div',{class:'assembly-art'}),pieces=node('div',{class:'assembly-pieces',role:'group','aria-label':'Peças para montar'}),slots=node('div',{class:'assembly-slots',role:'group','aria-label':'Lugares das peças'});
  const update=()=>{const fills=Object.fromEntries([...built].map((id,i)=>[id,PALETTE[i%7][2]]));art.replaceChildren(drawingSVG(drawing.id,fills));for(const b of pieces.children){b.disabled=built.has(b.dataset.piece);b.setAttribute('aria-pressed',String(b.dataset.piece===selected));}for(const b of slots.children){b.disabled=built.has(b.dataset.piece);b.textContent=(built.has(b.dataset.piece)?'✓ ':'')+parts.find(p=>p.id===b.dataset.piece).label;}};
  parts.forEach((p,i)=>{pieces.append(button(p.label,()=>{if(!this.interact())return;selected=p.id;this.data.selectedPiece=p.id;update();this.feedback('Peça '+p.label.toLowerCase()+' selecionada. Escolha seu lugar.');this.checkpoint();},{class:'assembly-piece','data-piece':p.id,'aria-pressed':'false',style:`--piece:${PALETTE[i][2]}`}));slots.append(button(p.label,()=>{if(!this.interact())return;if(selected!==p.id){this.feedback(selected?'Vamos procurar o lugar da peça escolhida.':'Escolha primeiro uma peça.');return;}built.add(p.id);this.data.built=[...built];selected=null;this.data.selectedPiece=null;update();this.audio.effect('build');this.feedback('Peça encaixada!');this.checkpoint();if(built.size===parts.length){this.narrator.short('built','Você construiu um desenho!');const next=button('Montar outro desenho',()=>{this.data.buildIndex=(this.data.buildIndex||0)+1;this.data.built=[];this.body.replaceChildren();this.assembly();this.body.querySelector('button')?.focus();this.checkpoint();},{class:'primary'});this.body.append(next);next.focus();}},{class:'assembly-slot','data-piece':p.id}));});
  this.body.append(art,pieces,slots);update();
 }
 train(){
  const {node,button}=this;this.body.append(node('p',{class:'instruction'},'Monte seu trem e toque nos vagões para fazer música.'));
  const track=node('div',{class:'music-train',role:'group','aria-label':'Vagões do trem musical'}),count=Math.max(2,Math.min(7,this.data.wagons||3));
  track.append(node('div',{class:'train-engine','aria-hidden':'true'},tileArt('train')));
  for(let i=0;i<count;i++)track.append(button(['Dó','Ré','Mi','Fá','Sol','Lá','Si'][i],()=>{if(!this.interact())return;this.audio.note(i);this.feedback('O vagão '+(i+1)+' tocou uma nota.');this.checkpoint();},{class:'music-wagon',style:`--wagon:${PALETTE[i][2]}`,'aria-label':'Vagão '+(i+1)+', tocar '+['Dó','Ré','Mi','Fá','Sol','Lá','Si'][i]}));
  this.body.append(track,button('Acrescentar vagão',()=>{if(!this.interact())return;this.data.wagons=count===7?2:count+1;this.audio.effect('train');this.body.replaceChildren();this.train();this.body.querySelector('button')?.focus();this.checkpoint();},{class:'action'}));
 }
 hidden(){
  const {node,button}=this;this.body.append(node('p',{class:'instruction'},'Quem está no jardim? Abra cada esconderijo para encontrar um amigo.'));
  const board=node('div',{class:'hidden-garden'});for(let i=0;i<4;i++){const id=['rabbit','cat','dog','bird'][i],label=['Coelho','Gato','Cachorro','Passarinho'][i];let open=false;const b=button('',()=>{if(!this.interact())return;open=!open;b.replaceChildren(open?animalArt(id):tileArt('tree'),node('span',{},open?label:'Quem está aqui?'));b.setAttribute('aria-label',open?label+' encontrado. Esconder novamente':'Esconderijo '+(i+1)+', encontrar um amigo');this.audio.effect('discover');if(open)this.narrator.short(id,label);this.feedback(open?label+' encontrado!':'O amigo se escondeu de novo.');this.checkpoint();},{class:'hiding-place','aria-label':'Esconderijo '+(i+1)+', encontrar um amigo'});b.append(tileArt('tree'),node('span',{},'Quem está aqui?'));board.append(b);}this.body.append(board);
 }
 togglePause(){this.characterEngine?.pause();if(!this.timer||this.ending)return;const b=this.container.querySelector('#break-pause');if(this.timer.started!==null){this.timer.pause();this.audio.suspend();this.data.paused=true;if(b){b.textContent='▶ Continuar intervalo';b.setAttribute('aria-pressed','true');}this.feedback('Intervalo pausado.');}else{this.data.paused=false;this.audio.unlock();this.timer.start();this.characterEngine?.resume();if(b){b.textContent='Ⅱ Pausa';b.setAttribute('aria-pressed','false');}this.feedback('Vamos continuar brincando.');}this.checkpoint();}
 background(){if(this.timer&&!this.ending&&this.timer.started!==null){this.togglePause();this.data.backgroundPaused=true;this.checkpoint();}}
 async finish(){if(this.closed||this.ending)return;this.ending=true;this.timer?.stop();this.data.remaining=0;this.feedback('Vamos continuar a aventura.');const scope=this.scope;this.checkpoint();await this.narrator.event('play-break-end');if(this.closed||scope!==this.scope)return;this.state.breakSession=null;delete this.state.breakSessions[this.data.owner||'journey'];this.save();this.onComplete();}
 destroy(){this.characterEngine?.destroy();this.closed=true;this.scope++;this.timer?.stop();this.timer=null;this.cleanups.forEach(f=>f());this.cleanups=[];}
}

export function animalArt(kind){
 if(kind==='rabbit')return drawingSVG('rabbit',{'body':'#e7d9ee','head':'#f3e9f6','ear1':'#e7d9ee','ear2':'#e7d9ee','paw1':'#e7d9ee','paw2':'#e7d9ee','carrot':'#f0a464'});
 const s=svgNode('svg',{viewBox:'0 0 240 190','aria-hidden':'true',class:'animal-svg'}),outline='#365166',fill=kind==='cat'?'#f5c77f':kind==='dog'?'#c39b7a':'#9dcdbf';
 const shape=(tag,a)=>svgNode(tag,{...a,stroke:outline,'stroke-width':4,'stroke-linejoin':'round'});
 if(kind==='cat')s.append(shape('path',{d:'M57 86 L49 25 L99 52 M147 52 L192 25 L181 90',fill}));
 if(kind==='dog')s.append(shape('ellipse',{cx:59,cy:88,rx:29,ry:54,fill:'#9d7c65'}),shape('ellipse',{cx:181,cy:88,rx:29,ry:54,fill:'#9d7c65'}));
 s.append(shape('ellipse',{cx:120,cy:112,rx:76,ry:65,fill}));
 for(const x of [92,148])s.append(shape('ellipse',{cx:x,cy:98,rx:13,ry:17,fill:'white'}),svgNode('circle',{cx:x+2,cy:101,r:6,fill:outline}));
 s.append(shape('path',{d:kind==='bird'?'M106 120 L120 142 L138 120 Z':'M109 124 Q120 115 132 124 L121 136 Z',fill:kind==='bird'?'#f4c867':'#71566a'}),svgNode('path',{d:'M99 146 Q120 163 143 146',fill:'none',stroke:outline,'stroke-width':4,'stroke-linecap':'round'}));
 if(kind==='bird')s.append(shape('path',{d:'M96 51 Q120 1 132 49',fill:'#9dcdbf'}));return s;
}

export class Village {
 constructor(deps){Object.assign(this,deps);this.running=false;this.timers=[];}
 render(container){
  const {node,button}=this;this.container=container;const data=this.state.village;const pieceArt=id=>id==='dog'?petArtForVillage():tileArt(id);const petArtForVillage=()=>{const svg=svgNode('svg',{viewBox:'0 0 240 250','aria-hidden':'true'});const dog=svgNode('g');dog.append(svgNode('ellipse',{cx:120,cy:170,rx:60,ry:55,fill:'#d6aa7e',stroke:'#355365','stroke-width':5}),svgNode('ellipse',{cx:63,cy:78,rx:24,ry:44,fill:'#d6aa7e',stroke:'#355365','stroke-width':5}),svgNode('ellipse',{cx:178,cy:78,rx:24,ry:44,fill:'#d6aa7e',stroke:'#355365','stroke-width':5}),svgNode('ellipse',{cx:120,cy:105,rx:69,ry:62,fill:'#d6aa7e',stroke:'#355365','stroke-width':5}));for(const x of [93,146])dog.append(svgNode('circle',{cx:x,cy:99,r:8,fill:'#355365'}));dog.append(svgNode('path',{d:'M107 134 Q120 157 140 134',fill:'none',stroke:'#355365','stroke-width':5}));svg.append(dog);return svg;};
  container.replaceChildren(node('div',{class:'page-head village-head'},button('← Menu',()=>this.onExit(),{class:'back'}),node('p',{class:'eyebrow'},'CONSTRUIR · EXPLORAR · IMAGINAR'),node('h1',{tabindex:'-1'},'Casinha'),node('span',{})));
  const palette=node('div',{class:'village-palette',role:'group','aria-label':'Peças para construir'}),board=node('div',{class:'village-board',role:'group','aria-label':'Terrenos da vila'},node('div',{class:'village-sky','aria-hidden':'true'},'☀'));
  for(const [id,label] of PIECES){const b=button('',()=>{data.selected=id;data.mode='build';for(const p of palette.children)p.setAttribute('aria-pressed',String(p.dataset.piece===id));this.say(label+' selecionado. Escolha um terreno.');this.audio.effect(objectKey('piece',id));this.narrator.short('piece-'+id,label);this.save();},{class:'village-piece','data-piece':id,'aria-pressed':String(data.selected===id),'aria-label':'Construir '+label.toLowerCase()});b.append(pieceArt(id),node('span',{},label));palette.append(b);}
  const cells=[];const refresh=i=>{const id=data.cells[i],label=PIECES.find(p=>p[0]===id)?.[1]||'Terreno livre';cells[i].replaceChildren(id?pieceArt(id):node('span',{class:'empty-plot','aria-hidden':'true'},'✦'));cells[i].setAttribute('aria-label',`Terreno ${i+1}, ${label.toLowerCase()}. ${data.mode==='play'?'Explorar':'Construir aqui'}`);};
  for(let i=0;i<20;i++){
   const b=button('',()=>{const previous=data.cells[i];if(data.mode==='play'||previous===data.selected){b.classList.remove('village-bounce');void b.offsetWidth;b.classList.add('village-bounce');this.audio.effect(previous?objectKey('piece',previous):'tap');if(previous==='dog')this.narrator.short('animal-dog','Cachorro');else this.narrator.short('village-play','Que vila divertida!');this.say(previous?(PIECES.find(p=>p[0]===previous)?.[1]||'Amigo')+' está brincando!':'Aqui pode nascer uma nova ideia.');return;}
    data.undo.push({index:i,previous});data.undo=data.undo.slice(-30);data.cells[i]=data.selected;refresh(i);this.audio.effect(objectKey('piece',data.selected));this.say((PIECES.find(p=>p[0]===data.selected)?.[1]||'Peça')+' no terreno '+(i+1)+'.');this.save();
   },{class:'village-cell','data-cell':i});cells.push(b);board.append(b);refresh(i);
  }
  const controls=node('div',{class:'button-row village-controls'},button('Brincar',e=>{data.mode=data.mode==='play'?'build':'play';e.currentTarget.textContent=data.mode==='play'?'Construir':'Brincar';cells.forEach((_,i)=>refresh(i));this.say(data.mode==='play'?'Toque nos amigos e nas construções para explorar.':'Escolha uma peça para construir.');this.save();},{class:'primary'}),button('↶ Desfazer',()=>{const previous=data.undo.pop();if(previous){data.cells[previous.index]=previous.previous;refresh(previous.index);this.audio.effect('undo');this.save();this.say('Última construção desfeita.');}else this.say('Ainda não há construção para desfazer.');},{class:'secondary'}),button('Passear',()=>this.trainRide(board),{class:'action'}),button('Dia / Noite',()=>{data.night=!data.night;board.classList.toggle('night',data.night);board.querySelector('.village-sky').textContent=data.night?'☾':'☀';this.audio.effect('discover');this.say(data.night?'A vila está sob as estrelas.':'O sol chegou à vila.');this.save();},{class:'secondary'}));
  board.classList.toggle('night',data.night);board.querySelector('.village-sky').textContent=data.night?'☾':'☀';container.append(palette,board,controls,node('p',{class:'village-note'},'Sua imaginação escolhe o caminho. Sem pontuação, pressa ou compras.'));this.audio.setScene('special');
 }
 trainRide(board){const petArtForWalk=()=>{const svg=svgNode('svg',{viewBox:'0 0 120 110','aria-hidden':'true'});svg.append(svgNode('text',{x:15,y:86,'font-size':80},[document.createTextNode('🐶')]));return svg;};if(this.running){this.stop();this.say('O amigo parou.');return;}this.running=true;const marker=document.createElement('div');marker.className='village-train-ride';marker.setAttribute('aria-hidden','true');marker.append(petArtForWalk());board.append(marker);let stop=0;const tick=()=>{if(!this.running)return;marker.style.setProperty('--stop',String(stop%5));this.audio.effect('discover');stop++;if(stop>=10){this.stop();this.say('O amigo chegou.');}};tick();this.timers.push(setInterval(tick,1000));this.say('O amigo está passeando.');}
 stop(){this.running=false;this.timers.forEach(clearInterval);this.timers=[];this.container?.querySelector('.village-train-ride')?.remove();}
}
