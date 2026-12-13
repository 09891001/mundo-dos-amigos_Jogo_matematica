import {VERSION,OPS,GAMES,WORLDS,BADGES,LEGACY_BADGES,STICKERS,Progress,makeQuestion,choices,rand,shuffle,words,advanceLevel,sanitize} from './core.js';
import {AudioEngine} from './audio.js';

const $=s=>document.querySelector(s), main=$('#main'), live=$('#live');
let storage;try{storage=window.localStorage;}catch{storage={getItem:()=>null,setItem:()=>{throw Error('indisponível');},removeItem:()=>{}};}
const progress=new Progress(storage), state=progress.state, audio=new AudioEngine(state.settings);
let route='home',world='numeros',selectedOp=OPS[state.legacy.mode]?state.legacy.mode:'soma',session=null,round=null,scene=0,autoTimer=null,swRegistration=null,waitingWorker=null,downloadBusy=false;
const rootURL=new URL('../../',import.meta.url);
function node(tag,attrs={},...children){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==null&&v!==undefined)e.setAttribute(k,v);}for(const child of children.flat()){if(child!==null&&child!==undefined)e.append(child instanceof Node?child:document.createTextNode(String(child)));}return e;}
function button(text,fn,attrs={}){return node('button',{type:'button',onclick:fn,...attrs},text);}
function say(text){live.textContent='';requestAnimationFrame(()=>{live.textContent=text;});}
function save(){progress.save();$('#storage-notice').textContent=progress.error;}
function motion(){document.documentElement.dataset.motion=state.settings.motion;document.documentElement.dataset.balloons=state.settings.balloons;}
function friend(n,color='#8155c2'){const e=node('span',{class:'number-friend','aria-hidden':'true',style:`--friend:${color}`},n);e.append(node('span',{class:'friend-eyes'},node('span',{class:'friend-eye'}),node('span',{class:'friend-eye'})),node('span',{class:'friend-mouth'}));return e;}
function title(text){return node('h1',{class:'screen-title',tabindex:'-1'},text);}
function navigate(to,options={}){
 clearTimeout(autoTimer);audio.cancel();scene++;route=to;round=null;
 if(to!=='play')session=null;
 renderHeader();main.replaceChildren();
 ({home:renderHome,world:renderWorld,collection:renderCollection,parents:renderParents,scores:renderScores,certificate:renderCertificate,summary:renderSummary}[to]||renderHome)(options);
 document.title=`${({home:'Vamos brincar',world:WORLDS.find(w=>w.id===world)?.title,collection:'Conquistas',parents:'Área dos responsáveis',scores:'Recordes',certificate:'Certificado',summary:'Aventura concluída'})[to]||'Aventura'} — Mundo dos Amigos`;
 if(!options.initial){window.scrollTo({top:0,behavior:'instant'});main.querySelector('h1')?.focus();}
}
function renderHeader(){
 const brand=button('',()=>navigate('home'),{class:'brand','aria-label':'Mundo dos Amigos, início'});
 brand.append(node('span',{class:'brand-mark','aria-hidden':'true'},'✦'),node('span',{},'mundo dos amigos',node('small',{},'MATEMÁTICA & DESCOBERTAS')));
 const toolbar=node('nav',{class:'toolbar','aria-label':'Perfil, conquistas e configurações'});
 toolbar.append(button(`⭐ ${state.stars}`,()=>navigate('collection'),{class:'pill star-pill','aria-label':`${state.stars} estrelas. Ver conquistas`}),button(state.settings.muted?'🔇':'🔊',()=>{state.settings.muted=!state.settings.muted;audio.cancel();audio.update();save();renderHeader();$('#mute-button')?.focus();say(state.settings.muted?'Sons desligados':'Sons ligados');},{id:'mute-button','aria-label':state.settings.muted?'Ligar todos os sons':'Desligar todos os sons','aria-pressed':String(state.settings.muted)}));
 const profile=button('',()=>navigate('parents'),{class:'profile-control','aria-label':'Perfil e área dos responsáveis'});
 if(state.photo)profile.append(node('img',{class:'profile-pic',src:state.photo.startsWith('data:')?state.photo:new URL('img/avatar-padrao.png',rootURL).href,alt:''}));else profile.append(node('span',{'aria-hidden':'true'},'⚙️'));
 profile.append(node('span',{class:'settings-label'},'Responsáveis'));toolbar.append(profile);$('#header').replaceChildren(brand,toolbar);
}
function renderHome(){
 const hero=node('section',{class:'hero','aria-labelledby':'welcome-title'});
 const copy=node('div',{class:'hero-copy'},node('p',{class:'eyebrow'},'UM MUNDO INTEIRO PARA DESCOBRIR'),node('h1',{id:'welcome-title',tabindex:'-1'},state.name?`Olá, ${state.name}! `:'Olá, pequeno explorador! ',node('span',{},'Vamos brincar?')),node('p',{},'Conte frutas, estoure balões e faça novos amigos. Cada descoberta é uma aventura!'));
 const actions=node('div',{class:'hero-actions'},button('▶ Vamos brincar',async()=>{await audio.unlock();world='numeros';navigate('world');audio.speak('world-numeros','Vamos brincar com os números!');},{class:'primary'}));
 if(state.session)actions.append(button('Continuar aventura',()=>startGame(state.session.game,state.session.op,true),{class:'secondary'}));
 copy.append(actions);
 const art=node('div',{class:'hero-art','aria-hidden':'true'},friend(2,'#8a5ec2'),friend(3,'#e99d33'),friend(5,'#439b87'),node('span',{class:'spark one'},'✦'),node('span',{class:'spark two'},'☁'),node('span',{class:'spark three'},'✧'),node('span',{class:'art-tag'},'Aprender é uma brincadeira!'));
 hero.append(copy,art);main.append(hero,node('div',{class:'section-heading'},node('div',{},node('h2',{},'Para onde vamos hoje?'),node('p',{},'Escolha um mundo e siga sua curiosidade.')),node('span',{},'6 mundos · muitas descobertas')));
 const grid=node('div',{class:'world-grid'});
 for(const w of WORLDS){const card=button('',async()=>{await audio.unlock();world=w.id;if(OPS[w.id])selectedOp=w.id;navigate('world');audio.speak('world-'+w.id,w.title+'. '+w.detail);},{class:'world-card '+w.color});card.append(node('span',{class:'world-scene','aria-hidden':'true'},node('span',{class:'scene-stars'},'✦ · ✧'),node('span',{class:'scene-icon'},w.icon)),node('span',{class:'world-body'},node('strong',{},w.title),node('small',{},w.detail)),node('span',{class:'world-arrow','aria-hidden':'true'},'↗'));grid.append(card);}
 main.append(grid);
 const strip=node('section',{class:'discovery-strip','aria-label':'Sua coleção'},node('div',{},node('strong',{},'Um álbum cheio de histórias'),node('p',{},`${state.stickers.length} adesivos e ${state.badges.length} conquistas. Vamos descobrir o próximo?`)),node('div',{class:'mini-friends','aria-hidden':'true'},'🌈 🦋 🚀'),button('Ver coleção',()=>{navigate('collection');audio.speak('collection','Vamos ver suas conquistas!');},{class:'secondary'}));
 main.append(strip,node('div',{class:'button-row'},button('Como brincar',()=>showTutorial(),{class:'back'}),button('Meus recordes',()=>navigate('scores'),{class:'back'})));
}
function operationPicker(){const group=node('div',{class:'operation-picker',role:'group','aria-label':'Operação matemática'});for(const [id,op] of Object.entries(OPS))group.append(button(op.symbol+' '+op.title,()=>{selectedOp=id;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.op===id));audio.speak(id,op.word,{interrupt:true});},{class:'pill','data-op':id,'aria-pressed':String(id===selectedOp)}));return group;}
function renderWorld(){
 const w=WORLDS.find(x=>x.id===world)||WORLDS[0];
 main.append(node('div',{class:'page-head'},button('← Todos os mundos',()=>navigate('home'),{class:'back'}),title(w.icon+' '+w.title),node('p',{},'Escolha sua brincadeira. Você pode repetir quantas vezes quiser.')));
 if(world==='baloes'||OPS[world])main.append(operationPicker());
 let games=GAMES.filter(g=>world==='numeros'?g.world==='numeros':world==='baloes'?g.world==='baloes':g.world===world||['baloes','bolhas','classico'].includes(g.id));
 const grid=node('div',{class:'game-grid'});
 for(const g of games){const b=button('',()=>startGame(g.id,selectedOp),{class:'game-card'});b.append(node('span',{class:'icon','aria-hidden':'true'},g.icon),node('strong',{},g.title),node('small',{},g.skill));grid.append(b);}
 main.append(grid);
}
function gameOp(id,op){return ({cesta:'subtracao',jardim:'soma',grupos:'multiplicacao',doces:'divisao'})[id]||op;}
async function startGame(id,op,resume=false){
 const g=GAMES.find(x=>x.id===id);if(!g)return;
 await audio.unlock();audio.cancel();scene++;route='play';
 const saved=resume?state.session:null;
 const operation=gameOp(id,OPS[op]?op:'soma');
 session=saved&&saved.game===id?{...saved}:{game:id,op:operation,round:0,total:id==='classico'?30:5,score:0,level:state.settings.difficulty==='fixed'?state.settings.level:(state.skills[operation]?.level||state.settings.level)};
 selectedOp=operation;state.legacy.mode=operation;try{storage.setItem('modoJogo',operation);}catch{}state.session={...session};save();renderHeader();
 const stamp=scene;renderRound();main.querySelector('h1')?.focus();
 document.title=g.title+' — Mundo dos Amigos';
 await audio.speak('game-'+id,g.instruction);
 if(scene===stamp&&route==='play'&&!round?.done)readQuestion();
}
function roundData(){
 const id=session.game,level=session.level,max=[0,5,10,15,20][level];let q=makeQuestion(session.op,level);
 if(['frutas','animais','pescaria','escondidos','puzzle','memoria','trem'].includes(id)){let target=rand(1,Math.min(12,max));q={a:target,b:0,result:target,op:'soma',text:`${id==='frutas'?'Quantas frutas há?':id==='animais'?'Dê '+words(target)+' cenouras ao coelho.':id==='pescaria'||id==='escondidos'?'Encontre o número '+words(target)+'.':id==='trem'?'Coloque os números em ordem crescente.':id==='puzzle'?'Encontre as peças com a mesma quantidade.':'Encontre os pares de números e quantidades.'}`};}
 if(id==='sequencia'||id==='corrida'){const step=level<2?1:rand(1,level),start=rand(0,level*3);q={a:start,b:step,result:start+step*3,op:'soma',sequence:[start,start+step,start+step*2],text:`Qual número vem depois de ${words(start)}, ${words(start+step)} e ${words(start+step*2)}?`};}
 if(id==='grupos'||id==='doces'){q=makeQuestion(session.op,Math.min(level,2));}
 return {q,errors:0,done:false,started:Date.now(),manipulated:0,counted:new Set(),selected:null,matched:[],flipped:[],cards:null};
}
function renderRound(){
 clearTimeout(autoTimer);audio.cancel();round=roundData();const g=GAMES.find(g=>g.id===session.game),q=round.q;
 main.replaceChildren();const wrap=node('div',{class:'play-shell'}),top=node('div',{class:'play-top'},button('← Guardar e sair',()=>{saveSession();navigate('home');},{class:'back'}),node('div',{class:'progress-area'},node('span',{},`Descoberta ${session.round+1} de ${session.total}`),node('progress',{max:session.total,value:session.round,'aria-label':'Progresso da aventura'})),button('Ⅱ Pausar',pause,{class:'back'}));
 const card=node('section',{class:'play-card','aria-labelledby':'question'});
 card.append(node('p',{class:'activity-label'},g.icon+' '+g.title),node('h1',{id:'question',class:'question',tabindex:'-1'},q.text),node('p',{class:'instruction'},g.instruction),node('div',{class:'game-tools'},button('🔊 Ouvir novamente',()=>readQuestion(true)),button('💡 Uma dica',showHint),button('❔ Como brincar',()=>showTutorial(g))));
 const area=node('div',{id:'activity',class:'activity-area'});card.append(area,node('div',{id:'hint',hidden:''}),node('p',{id:'feedback',class:'feedback'}),node('div',{id:'next-wrap',class:'next-wrap'}),node('div',{id:'celebration',class:'celebration','aria-hidden':'true'}));
 wrap.append(top,card);main.append(wrap);
 renderActivity(area);saveSession();
}
function saveSession(){if(session){state.session=session.round<session.total?{...session}:null;save();}}
async function readQuestion(force=false){
 if(!round||round.done)return;const originalRound=round,originalScene=scene;await audio.unlock();if(round!==originalRound||scene!==originalScene)return;
 if(session.game==='classico'||['baloes','bolhas','cesta','jardim','grupos','doces'].includes(session.game))return audio.question(round.q,force);
 const token=scene;
 audio.cancel();
 if(['animais','pescaria','escondidos'].includes(session.game)){
  await audio.speak('game-'+session.game,GAMES.find(g=>g.id===session.game).instruction,{force});
  if(scene===token)await audio.speak('n'+round.q.result,words(round.q.result),{force});
 }else if(['sequencia','corrida'].includes(session.game)){
  await audio.speak('game-'+session.game,round.q.text,{force});
  for(const n of originalRound.q.sequence){if(scene!==token||round!==originalRound)return;await audio.speak('n'+n,words(n),{force});}
 }else return audio.speak('game-'+session.game,round.q.text,{force});
}
function resultChoices(area,type=''){
 const answers=node('div',{class:'answers',role:'group','aria-label':'Escolha a resposta'});
 for(const value of choices(round.q.result)){const b=button(String(value),()=>answer(value,b),{class:'answer '+type,'aria-label':`${type==='balloon'?'Balão':type==='bubble'?'Bolha':'Resposta'}, número ${value}`,'data-value':value});answers.append(b);}
 area.append(answers);
}
function objectButtons(total,emoji,onPress){const group=node('div',{class:'objects',role:'group','aria-label':`${total} objetos para contar`});for(let i=0;i<total;i++){const b=button(emoji,()=>onPress?.(b,i),{class:'object','aria-label':`Objeto ${i+1}, ${emoji==='🍎'?'maçã':emoji==='🥕'?'cenoura':'para contar'}`,'aria-pressed':'false'});group.append(b);}return group;}
function counter(area,emoji,target){
 let value=0;const output=node('output',{'aria-label':'Quantidade escolhida'},'0'),objects=node('div',{class:'objects','aria-hidden':'true'});
 const adjust=delta=>{if(round.done)return;value=Math.min(100,Math.max(0,value+delta));round.manipulated=value;output.value=String(value);objects.textContent=emoji.repeat(value);audio.effect('tap');};
 area.append(node('div',{class:'counter'},button('−',()=>adjust(-1),{'aria-label':'Retirar um',class:'quantity-minus'}),output,button('+',()=>adjust(1),{'aria-label':'Acrescentar um',class:'quantity-plus'})),objects,button('Confirmar quantidade',()=>answer(value),{class:'primary'}));
}
function renderActivity(area){
 const id=session.game,q=round.q;
 if(['classico','baloes','bolhas'].includes(id)){if(id==='classico')area.append(node('div',{class:'question-numbers','aria-hidden':'true'},`${q.a} ${q.symbol} ${q.b} = ?`));resultChoices(area,id==='baloes'?'balloon':id==='bolhas'?'bubble':'');}
 else if(id==='frutas'){
  const count=node('p',{class:'quantity'},'Explore as frutas para contar.'),objects=objectButtons(q.result,'🍎',(b,i)=>{if(round.done)return;if(!round.counted.has(i)){round.counted.add(i);b.classList.add('counted');b.setAttribute('aria-pressed','true');count.textContent=`Você contou ${round.counted.size} frutas.`;audio.effect('tap');audio.speak('n'+round.counted.size,words(round.counted.size),{interrupt:true});}});
  area.append(objects,count);resultChoices(area);
 }
 else if(id==='animais'){
  area.append(button('🐰',()=>{audio.effect('animal');audio.speak('rabbit','Olá! Vamos contar minhas cenouras?',{interrupt:true});},{class:'mascot-button','aria-label':'Ouvir o coelho'}),node('p',{class:'quantity'},`O coelho quer ${q.result} cenouras.`));counter(area,'🥕',q.result);
 }
 else if(id==='cesta'){
  const label=node('p',{class:'quantity'},`Retire ${q.b} de ${q.a} maçãs.`);
  const objects=objectButtons(q.a,'🍎',(b,i)=>{if(round.done||round.counted.has(i)||round.counted.size>=q.b)return;round.counted.add(i);round.manipulated++;b.classList.add('removed');b.setAttribute('aria-label',`Maçã ${i+1}, retirada`);b.setAttribute('aria-pressed','true');label.textContent=`${round.counted.size} retiradas. ${q.a-round.counted.size} maçãs ficaram.`;audio.effect('tap');});area.append(label,objects);if(q.b===0)area.append(node('p',{},'Não precisamos retirar nenhuma maçã.'));resultChoices(area);
 }
 else if(id==='jardim'){
  const groups=node('div',{class:'group-row'},quantityGroup(q.a,'🌻','Primeiro grupo'),node('span',{class:'operator','aria-hidden':'true'},'+'),quantityGroup(q.b,'🌻','Segundo grupo'));
  area.append(groups,button('Juntar as flores',()=>{if(round.done)return;groups.replaceChildren(quantityGroup(q.result,'🌻','Flores juntas'));round.manipulated=1;audio.effect('success');say('Os grupos foram reunidos. Conte todas as flores.');},{class:'action'}));resultChoices(area);
 }
 else if(id==='grupos'){
  const groups=node('div',{class:'group-row'}),label=node('p',{class:'quantity'},`Monte ${q.a} grupos com ${q.b} estrelas em cada um.`);
  area.append(label,groups,button('Acrescentar um grupo',()=>{if(round.done||round.manipulated>=q.a)return;round.manipulated++;groups.append(quantityGroup(q.b,'⭐','Grupo '+round.manipulated));label.textContent=`${round.manipulated} de ${q.a} grupos montados.`;audio.effect('tap');say(label.textContent);},{class:'action'}));resultChoices(area);
 }
 else if(id==='doces'){
  const shares=Array(q.b).fill(0),friends=node('div',{class:'friends-share'}),remaining=node('p',{class:'quantity'},`${q.a} doces para repartir entre ${q.b} amigos.`);
  const update=()=>{friends.replaceChildren();shares.forEach((count,i)=>{const b=button('',()=>{if(round.done||round.manipulated>=q.a)return;if(shares[i]>Math.min(...shares)){feedback('Vamos dar a vez a quem tem menos doces.','retry');return;}shares[i]++;round.manipulated++;audio.effect('tap');update();},{class:'share-friend','aria-label':`Amigo ${i+1}, ${count} doces. Dar um doce`});b.append(node('strong',{},'Amigo '+(i+1)),node('span',{'aria-hidden':'true'},['🐻','🐰','🐱','🐼','🦊'][i%5]),node('span',{class:'sr-only'},count+' doces'),node('div',{'aria-hidden':'true'},'🍬'.repeat(count)));friends.append(b);});remaining.textContent=`Faltam distribuir ${q.a-round.manipulated} doces.`;};
  area.append(remaining,friends);update();area.append(button('Quantos doces para cada amigo?',()=>{if(round.manipulated<q.a){feedback('Distribua os doces que faltam.','retry');return;}if(!area.querySelector('.answers'))resultChoices(area);},{class:'primary'}));
 }
 else if(id==='trem'){
  const start=rand(0,Math.max(1,q.result)),values=[start,start+1,start+2,start+3],track=node('div',{class:'track',role:'group','aria-label':'Trem montado'}),pool=node('div',{class:'answers'});let index=0;
  area.append(node('p',{},'Do menor para o maior.'),track,pool);
  for(const v of shuffle(values)){const b=button(String(v),()=>{if(round.done||b.disabled)return;if(v!==values[index]){round.errors++;feedback('Procure o menor número que ainda falta.','retry');audio.effect('retry');return;}b.disabled=true;track.append(node('span',{class:'wagon'},v));index++;audio.effect('train');if(index===values.length)answer(q.result);else say(v+' entrou no trem. Escolha o próximo número.');},{class:'answer','aria-label':'Vagão número '+v});pool.append(b);}
 }
 else if(id==='sequencia'||id==='corrida'){
  area.append(node('p',{class:'sequence','aria-label':'Sequência: '+q.sequence.join(', ')+', próximo número'},q.sequence.join(' · ')+' · ?'));
  if(id==='corrida')area.append(node('div',{class:'racer-track','aria-hidden':'true'},node('span',{class:'racer',style:`transform:translateX(${session.round*45}px)`},'🏎️')));resultChoices(area);
 }
 else if(id==='pescaria'||id==='escondidos'){
  const board=node('div',{class:'fish-board',role:'group','aria-label':id==='pescaria'?'Peixes numerados':'Esconderijos numerados'});
  area.append(node('p',{class:'quantity'},'Encontre o número '+q.result),board);
  for(const v of choices(q.result)){const b=button((id==='pescaria'?'🐟 ':'🌿 ')+v,()=>{audio.effect('water');answer(v,b);},{class:'fish','aria-label':(id==='pescaria'?'Peixe':'Esconderijo')+', número '+v,'data-value':v});board.append(b);}
 }
 else if(id==='puzzle'){
  const values=shuffle([1,2,3].map(n=>n+Math.max(0,q.result-3))),pieces=node('div',{class:'puzzle-pieces',role:'group','aria-label':'Peças numeradas'}),slots=node('div',{class:'puzzle-pieces',role:'group','aria-label':'Destinos com quantidades'});
  let selected=null;for(const v of values){const b=button(String(v),()=>{if(round.done||round.matched.includes(v))return;selected=v;for(const x of pieces.children){x.classList.remove('selected');x.setAttribute('aria-pressed','false');}b.classList.add('selected');b.setAttribute('aria-pressed','true');say('Peça '+v+' selecionada. Escolha o destino com a mesma quantidade.');audio.effect('tap');},{class:'puzzle-piece','aria-pressed':'false','data-number':v,'aria-label':'Peça número '+v});pieces.append(b);}
  for(const v of shuffle(values)){const b=button('● '.repeat(v),()=>{if(round.done||b.disabled)return;if(selected===null){feedback('Escolha primeiro uma peça numerada.','retry');return;}if(selected!==v){round.errors++;feedback('As quantidades são diferentes. Tente outro lugar.','retry');audio.effect('retry');return;}round.matched.push(v);b.disabled=true;b.textContent=String(v)+' ✓';pieces.querySelector(`[data-number="${v}"]`).disabled=true;selected=null;audio.effect('success');if(round.matched.length===values.length)answer(q.result);else say('Peça encaixada! Escolha a próxima.');},{class:'puzzle-slot','aria-label':`Destino com ${v} pontos`});slots.append(b);}area.append(node('p',{},'Escolha uma peça. Depois escolha seu lugar.'),pieces,slots);
 }
 else if(id==='memoria'){
  const values=[1,2,3].map(n=>n+Math.max(0,Math.min(5,q.result)-3)),cards=shuffle(values.flatMap(v=>[{v,type:'number'},{v,type:'quantity'}]));round.cards=cards;const grid=node('div',{class:'memory-grid',role:'group','aria-label':'Cartas de memória'});let locked=false;
  cards.forEach((c,i)=>{const b=button('★',()=>{
   if(round.done||locked||round.flipped.includes(i)||round.matched.includes(i))return;
   b.textContent=c.type==='number'?String(c.v):'● '.repeat(c.v);b.setAttribute('aria-label',`Carta ${i+1}, ${c.type==='number'?'número':'quantidade'} ${c.v}`);b.setAttribute('aria-pressed','true');round.flipped.push(i);audio.effect('tap');say(b.getAttribute('aria-label'));
   if(round.flipped.length===2){const [a,z]=round.flipped;if(cards[a].v===cards[z].v){round.matched.push(a,z);for(const index of [a,z]){grid.children[index].classList.add('matched');grid.children[index].setAttribute('aria-label',grid.children[index].getAttribute('aria-label')+', par encontrado');}round.flipped=[];audio.effect('success');if(round.matched.length===cards.length)answer(q.result);else say('Par encontrado! Continue explorando.');}
    else{round.errors++;locked=true;feedback('São quantidades diferentes. Toque em Virar novamente para continuar.','retry');const retry=button('Virar novamente',()=>{for(const index of [a,z]){grid.children[index].textContent='★';grid.children[index].setAttribute('aria-label','Carta '+(index+1)+', fechada');grid.children[index].setAttribute('aria-pressed','false');}round.flipped=[];locked=false;retry.remove();grid.children[a].focus();},{class:'action'});area.append(retry);}}
  },{class:'memory-card','aria-label':`Carta ${i+1}, fechada`,'aria-pressed':'false'});grid.append(b);});area.append(grid);
 }
}
function quantityGroup(n,emoji,label){return node('div',{class:'object-group',role:'img','aria-label':`${label}: ${n} objetos`},node('div',{class:'dots','aria-hidden':'true'},n?emoji.repeat(n):'∅'),node('small',{},label+': '+n));}
function feedback(text,kind=''){const f=$('#feedback');if(!f)return;f.textContent=text;f.className='feedback '+kind;say(text);}
function answer(value,source=null){
 if(!round||round.done||!session)return;
 audio.cancel();
 if(session.game==='cesta'&&round.counted.size<round.q.b){feedback('Retire primeiro as maçãs pedidas para descobrir o que sobra.','retry');return;}
 if(session.game==='grupos'&&round.manipulated<round.q.a){feedback('Monte primeiro todos os grupos pedidos.','retry');return;}
 if(session.game==='jardim'&&!round.manipulated){feedback('Junte primeiro os dois grupos de flores.','retry');return;}
 if(value!==round.q.result){round.errors++;source?.classList.add('incorrect');source?.setAttribute('aria-label',source.getAttribute('aria-label')+', tente outra resposta');feedback('Está quase lá! Conte com calma e tente novamente.','retry');audio.effect('retry');audio.speak('retry'+rand(1,3),'Vamos tentar novamente?');if(round.errors>=2)showHint(false);return;}
 round.done=true;const perfect=round.errors===0,g=session.game;
 if(source){source.classList.add('correct');if(['baloes','bolhas'].includes(g))source.classList.add('popped');}
 audio.effect(['baloes','bolhas'].includes(g)?'pop':state.settings.celebration==='bells'?'medal':'success');celebrate();
 const badges=progress.reward(g,session.op,perfect);session.score+=perfect?10:5;
 let skill=state.skills[session.op]||{level:session.level,history:[]};skill.history.push(perfect);skill.history=skill.history.slice(-8);if(state.settings.difficulty==='adaptive'){const next=advanceLevel(skill.history,skill.level);if(next!==skill.level){skill.level=next;skill.history=[];}session.level=skill.level;}state.skills[session.op]=skill;
 session.round++;state.session=session.round>=session.total?null:{...session};save();renderHeader();
 const recent=state.history.slice(-10),streak=(()=>{let n=0;for(const h of [...recent].reverse()){if(!h.correct)break;n++;}return n;})();
 const legacyAwards={primeiro_acerto:true,combo_3:streak>=3,combo_5:streak>=5,combo_10:streak>=10,sem_erro_10:streak>=10,fase_5:session.round>=5,fase_10:session.round>=10,fase_20:session.round>=20,pontos_50:session.score>=50,pontos_150:session.score>=150,pontos_300:session.score>=300,velocidade:perfect&&Date.now()-round.started<3000,divisao_mestre:recent.slice(-5).length===5&&recent.slice(-5).every(h=>h.op==='divisao'&&h.correct),completo:session.round>=30};
 for(const [id,unlocked] of Object.entries(legacyAwards))if(unlocked&&!state.badges.includes(id))state.badges.push(id);save();
 const extra=badges.length?` Medalha: ${badges.map(x=>x.title).join(', ')}!`:state.completed%5===0?' Você ganhou um adesivo!':'';
 feedback(`Você conseguiu! +${perfect?3:1} ${perfect?'estrelas':'estrela'}.${extra}`,'success');
 const next=button(session.round>=session.total?'Ver minha aventura':'Próxima descoberta →',nextRound,{class:'primary',id:'next-question'});$('#next-wrap').replaceChildren(next);
 // A resposta continua no DOM durante a animação; o próximo controle recebe o foco.
 next.focus({preventScroll:true});
 const stamp=scene;
 const speech=audio.speak('correct'+rand(1,3),'Muito bem! Você conseguiu!').then(()=>badges.length?audio.speak('achievement','Você ganhou uma medalha!'):state.completed%5===0?audio.speak('sticker','Você ganhou um adesivo!'):null);
 if(state.settings.autoNext)speech.finally(()=>{if(scene===stamp&&round?.done&&!document.hidden)autoTimer=setTimeout(nextRound,1500);});
}
function nextRound(){if(!session||!round?.done)return;audio.cancel();if(session.round>=session.total){const finished={...session};completeSession(finished);return;}renderRound();$('#question').focus();readQuestion();}
function completeSession(s){
 const records=Array.isArray(state.legacy.highScores)?state.legacy.highScores:[];records.push({name:state.name||'Amigo',score:s.score});records.sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0));state.legacy.highScores=records.slice(0,5);state.legacy.mostRecentScore=s.score;state.session=null;save();
 try{storage.setItem('highScores',JSON.stringify(state.legacy.highScores));storage.setItem('mostRecentScore',String(s.score));}catch{}
 navigate('summary',{finished:s});audio.speak('finish','Que aventura divertida! Seu progresso está guardado.');
}
function celebrate(){const layer=$('#celebration');if(!layer||state.settings.motion==='reduced'||(state.settings.motion==='system'&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;for(let i=0;i<12;i++){const p=node('span',{class:'particle',style:`--x:${rand(-230,230)}px;--y:${rand(-160,150)}px;animation-delay:${i*.025}s`},i%3?'✦':'⭐');layer.append(p);p.addEventListener('animationend',()=>p.remove(),{once:true});}}
function showHint(narrate=true){
 if(!round)return;const q=round.q,h=$('#hint');h.hidden=false;h.className='hint';
 let text;if(['trem'].includes(session.game))text='Procure primeiro o menor número. Depois escolha o seguinte.';else if(['sequencia','corrida'].includes(session.game))text=`A sequência avança de ${q.b} em ${q.b}.`;else if(session.game==='memoria')text='Uma carta mostra o número. Seu par mostra a mesma quantidade de pontos.';else if(session.game==='puzzle')text='Selecione um número e encontre a quantidade correspondente.';else if(['frutas','animais','pescaria','escondidos'].includes(session.game))text='Explore os objetos e ouça o número pedido novamente.';else text=q.op==='subtracao'?`Comece com ${q.a} objetos e retire ${q.b}. Conte os que ficaram.`:q.op==='divisao'?`Reparta ${q.a} objetos entre ${q.b} amigos. Todos devem receber a mesma quantidade.`:q.op==='multiplicacao'?`Monte ${q.a} grupos com ${q.b} objetos em cada grupo. Conte o total.`:`Junte ${q.a} objetos com ${q.b}. Conte todos juntos.`;
 h.replaceChildren(node('p',{},text));
 if(['classico','baloes','bolhas'].includes(session.game)){const groups=node('div',{class:'group-row'});if(q.op==='soma')groups.append(quantityGroup(q.a,'●','Primeiro grupo'),quantityGroup(q.b,'●','Segundo grupo'));else if(q.op==='subtracao')groups.append(quantityGroup(q.a,'●','Quantidade inicial'),node('p',{},`Retire ${q.b} objetos.`));else if(q.op==='multiplicacao')for(let i=0;i<q.a;i++)groups.append(quantityGroup(q.b,'●','Grupo '+(i+1)));else groups.append(quantityGroup(q.a,'●','Objetos para repartir'),node('p',{},`${q.b} amigos para receber.`));h.append(groups);}
 say(text);if(narrate)audio.speak('help',text,{interrupt:true,force:true});
}
function openDialog(heading,content,actions=[]){
 const d=$('#dialog'),previous=document.activeElement;d.replaceChildren(node('h2',{id:'dialog-title'},heading),content,node('div',{class:'button-row'},...actions,button('Fechar',()=>d.close(),{class:'secondary'})));
 d.onclose=()=>{if(previous?.isConnected)previous.focus();};if(!d.open)d.showModal();
}
function showTutorial(game=null){const text=game?game.instruction:'Ouça a instrução, explore os objetos e escolha sua resposta. Você pode repetir perguntas e pedir ajuda. As estrelas ficam guardadas mesmo quando precisar tentar novamente.';openDialog(game?'Como brincar: '+game.title:'Como brincar',node('p',{},text),[button('🔊 Ouvir instrução',async()=>{await audio.unlock();audio.speak(game?'game-'+game.id:'tutorial',text,{force:true,interrupt:true});},{class:'primary'})]);audio.speak(game?'game-'+game.id:'tutorial',text,{interrupt:true});}
function pause(){clearTimeout(autoTimer);audio.suspend();openDialog('Aventura pausada',node('p',{},'Seu progresso está guardado. Continue quando quiser.'),[button('Continuar',async()=>{$('#dialog').close();await audio.unlock();if(!round?.done)readQuestion();else $('#next-question')?.focus();},{class:'primary'})]);}
function renderSummary({finished}={}){main.append(node('section',{class:'session-summary'},node('div',{class:'big-icon','aria-hidden':'true'},'🏆'),title('Uma aventura e tanto!'),node('p',{},state.name?`${state.name}, suas descobertas estão guardadas.`:'Suas descobertas estão guardadas.'),node('p',{class:'summary-stars'},`${finished?.score??state.legacy.mostRecentScore??0} pontos nesta aventura`),node('p',{},`${state.stars} estrelas na sua coleção`),node('div',{class:'button-row'},button('Escolher outra aventura',()=>navigate('home'),{class:'primary'}),button('Ver minhas conquistas',()=>navigate('collection'),{class:'secondary'}))));}
function renderCollection(){
 main.append(node('div',{class:'page-head'},button('← Voltar aos mundos',()=>navigate('home'),{class:'back'}),title('🏰 Castelo das Conquistas'),node('p',{},`${state.stars} estrelas · ${state.completed} descobertas nesta versão. Todas as conquistas antigas continuam guardadas.`)));
 const medals=node('div',{class:'medal-grid'});for(const b of BADGES){const unlocked=state.badges.includes(b.id);medals.append(node('article',{class:'medal'+(unlocked?'':' locked')},node('span',{class:'icon','aria-hidden':'true'},unlocked?b.icon:'🔒'),node('strong',{},b.title),node('small',{},unlocked?'Conquistada!':`Depois de ${b.need} descobertas`)));}main.append(node('h2',{},'Suas medalhas'),medals);
 const legacy=state.badges.filter(id=>!BADGES.some(b=>b.id===id));if(legacy.length){const list=node('ul',{});for(const id of legacy)list.append(node('li',{},LEGACY_BADGES[id]||'Conquista preservada: '+id));main.append(node('h2',{class:'screen-title'},'Conquistas da primeira aventura'),list);}
 main.append(node('h2',{class:'screen-title'},'Álbum de adesivos'),node('p',{},'A cada cinco descobertas, um novo adesivo. Você pode repetir sem perder nada.'));
 const stickers=node('div',{class:'sticker-grid'});if(!state.stickers.length)stickers.append(node('p',{class:'empty-state'},'Seu álbum está esperando a primeira descoberta!'));for(const [i,s] of state.stickers.entries())stickers.append(button(s,()=>{audio.effect('medal');audio.speak('sticker','Você ganhou um adesivo!',{interrupt:true});},{class:'sticker','aria-label':'Adesivo '+(['arco-íris','borboleta','leão','foguete','polvo','unicórnio','girassol','dinossauro','baleia','morango','pipa','disco voador'][i]||String(i+1))}));main.append(stickers);
 main.append(node('h2',{class:'screen-title'},'Amigos da aventura'),node('p',{},'Os amigos chegam com suas descobertas. Escolha um para ouvir sua voz.'));
 const pals=node('div',{class:'avatar-choices'});for(const [i,[icon,id,label]] of [['🐰','rabbit','Coelho'],['🐶','dog','Cachorro'],['🐱','cat','Gato']].entries()){const unlocked=state.completed>=i*5;pals.append(button(unlocked?icon:'🔒',()=>{audio.effect('animal');audio.speak(id,label,{interrupt:true,force:true});},{'aria-label':unlocked?'Ouvir '+label:`${label}, disponível depois de ${i*5} descobertas`,disabled:unlocked?null:'',class:'pal'}));}main.append(pals,node('div',{class:'button-row screen-title'},button('Meu certificado',()=>navigate('certificate'),{class:'primary'})));
 main.append(node('h2',{class:'screen-title'},'Tesouros para sua brincadeira'));
 const treasures=node('div',{class:'button-row'});
 treasures.append(button(state.completed>=10?'⭐ Usar balões estrelados':'🔒 Balões estrelados: 10 descobertas',()=>{state.settings.balloons=state.settings.balloons==='stars'?'classic':'stars';motion();save();say(state.settings.balloons==='stars'?'Balões estrelados escolhidos.':'Balões clássicos escolhidos.');},{class:'secondary',disabled:state.completed<10?'':null,'aria-pressed':String(state.settings.balloons==='stars')}),button(state.completed>=20?'🔔 Usar sinos de festa':'🔒 Sinos de festa: 20 descobertas',()=>{state.settings.celebration=state.settings.celebration==='bells'?'classic':'bells';save();audio.effect('medal');say('Som de comemoração atualizado.');},{class:'secondary',disabled:state.completed<20?'':null,'aria-pressed':String(state.settings.celebration==='bells')}));
 if(state.completed>=25)treasures.append(button('🌌 Jardim das Estrelas: aventura bônus',()=>startGame('bolhas','multiplicacao'),{class:'primary'}));else treasures.append(node('p',{},'O Jardim das Estrelas aparece depois de 25 descobertas. Os mundos de aprendizagem já estão disponíveis.'));
 main.append(treasures);
}
function renderScores(){const list=node('ol',{});for(const item of (Array.isArray(state.legacy.highScores)?state.legacy.highScores:[]))list.append(node('li',{},String(item.name||item.username||'Amigo')+' — '+(Number(item.score)||0)+' pontos'));main.append(node('div',{class:'page-head'},button('← Voltar',()=>navigate('home'),{class:'back'}),title('🏆 Meus recordes'),node('p',{},'Seu ranking fica somente neste dispositivo.')),list.children.length?list:node('p',{class:'empty-state'},'Termine uma aventura para guardar seu primeiro recorde.'));}
function renderCertificate(){main.append(node('div',{class:'certificate session-summary'},node('div',{class:'big-icon','aria-hidden':'true'},'🌟'),title('Certificado de descobertas'),node('p',{},state.name||'Amigo dos números'),node('p',{},`Explorou a matemática e completou ${state.completed} descobertas!`),node('p',{},'Cada tentativa abre um caminho para aprender.'),node('p',{},new Date().toLocaleDateString('pt-BR')),node('div',{class:'button-row'},button('Imprimir ou salvar como PDF',()=>window.print(),{class:'primary'}),button('Voltar à coleção',()=>navigate('collection'),{class:'secondary'}))));}
function field(label,control,extra=''){const id=control.id||'field-'+Math.random().toString(36).slice(2);control.id=id;return node('div',{class:'field'},node('label',{for:id},label),control,extra?node('small',{},extra):null);}
function selectControl(options,value,change){const e=node('select',{onchange:()=>change(e.value)});for(const [id,label] of options)e.append(node('option',{value:id,selected:id===String(value)?'':null},label));return e;}
function renderParents(){
 main.append(node('div',{class:'page-head'},button('← Voltar aos mundos',()=>navigate('home'),{class:'back'}),title('Área dos responsáveis'),node('p',{},'Prepare uma brincadeira confortável para sua família. Os ajustes são salvos neste dispositivo.')));
 const grid=node('div',{class:'settings-grid'}),profile=node('section',{class:'settings-section'},node('h2',{},'Perfil da criança'));
 const name=node('input',{type:'text',maxlength:'30',autocomplete:'off',value:state.name,onchange:()=>{state.name=name.value.trim();save();renderHeader();}});profile.append(field('Nome ou apelido',name,'O nome não é enviado para serviços externos.'));
 const image=node('img',{class:'profile-preview',src:state.photo?(state.photo.startsWith('data:')?state.photo:new URL('img/avatar-padrao.png',rootURL).href):new URL('img/avatar-padrao.png',rootURL).href,alt:'Foto de perfil atual'});
 const file=node('input',{type:'file',accept:'image/png,image/jpeg,image/webp',onchange:()=>loadPhoto(file,image)});profile.append(image,field('Escolher foto do dispositivo',file,'A foto é redimensionada e guardada somente neste navegador.'));
 profile.append(button('Ouvir boas-vindas',async()=>{await audio.unlock();audio.cancel();if(state.name)await audio.speak('',state.name,{force:true});await audio.speak('welcome','Olá! Vamos brincar com os números?',{force:true});},{class:'secondary'}));
 const sounds=node('section',{class:'settings-section'},node('h2',{},'Sons e narração'));
 for(const [key,label] of [['music','Música'],['effects','Efeitos sonoros'],['voice','Narração']]){const out=node('output',{},Math.round(state.settings[key]*100)+'%');const input=node('input',{type:'range',min:'0',max:'100',step:'5',value:Math.round(state.settings[key]*100),oninput:()=>{state.settings[key]=Number(input.value)/100;out.value=input.value+'%';audio.update();save();}});sounds.append(field(label,input),out);}
 sounds.append(field('Modo de fala',selectControl([['auto','Narração do jogo automática'],['reader','Leitor de tela: narração somente ao pedir'],['manual','Ouvir somente quando eu pedir']],state.settings.narration,v=>{state.settings.narration=v;audio.cancel();save();})),node('p',{},'Não detectamos leitores de tela automaticamente. Escolha o modo que evita duas vozes falando juntas.'),button('Testar voz, música e efeito',async()=>{await audio.unlock();audio.effect('success');audio.speak('welcome','Olá! Vamos brincar com os números?',{force:true,interrupt:true});},{class:'secondary'}));
 const learning=node('section',{class:'settings-section'},node('h2',{},'Aprendizado e conforto'));
 learning.append(field('Dificuldade',selectControl([['adaptive','Adaptar ao desempenho'],['fixed','Manter nível escolhido']],state.settings.difficulty,v=>{state.settings.difficulty=v;save();})),field('Nível inicial ou fixo',selectControl([['1','1 — Primeiras quantidades, até 5'],['2','2 — Descobertas, até 10'],['3','3 — Novos caminhos, até 20'],['4','4 — Desafios maiores']],state.settings.level,v=>{state.settings.level=Number(v);save();})),field('Movimento',selectControl([['system','Seguir preferência do dispositivo'],['reduced','Desativar animações'],['full','Animações suaves']],state.settings.motion,v=>{state.settings.motion=v;motion();save();})));
 const auto=node('input',{type:'checkbox',checked:state.settings.autoNext?'':null,onchange:()=>{state.settings.autoNext=auto.checked;save();}});learning.append(field('Avançar automaticamente após a comemoração',auto,'Desativado inicialmente para preservar o ritmo e o foco.'));
 const data=node('section',{class:'settings-section'},node('h2',{},'Progresso e privacidade'),node('p',{},`${state.completed} descobertas · ${state.stars} estrelas · ${state.badges.length} conquistas.`),node('p',{},'Sem anúncios, rastreamento, cadastro ou compras. Nome, foto e progresso ficam no dispositivo. O provedor da hospedagem recebe as requisições normais de acesso ao site.'));
 data.append(button('Exportar progresso',exportProgress,{class:'secondary'}));const imp=node('input',{type:'file',accept:'.json,application/json',onchange:()=>importProgress(imp)});data.append(field('Importar progresso de um arquivo',imp,'Importações somam conquistas e preservam o maior saldo de estrelas. Nenhum arquivo é enviado.'));
 const updates=node('section',{class:'settings-section'},node('h2',{},'Aplicativo e atualizações'),node('p',{},'Versão '+VERSION),node('p',{id:'update-status',role:'status'},'Consultando a disponibilidade de atualizações…'),node('div',{class:'button-row'},button('Verificar atualizações',checkUpdates,{class:'secondary'}),button('Aplicar atualização disponível',applyUpdate,{class:'primary',id:'apply-update',hidden:waitingWorker?null:''})));
 updates.append(node('details',{},node('summary',{},'Adicionar à tela inicial do iPhone'),node('p',{},'No Safari, abra Compartilhar e escolha Adicionar à Tela de Início. Depois abra o ícone Mundo Amigos. O jogo continua disponível pelo mesmo link.')));
 const offline=node('section',{class:'settings-section'},node('h2',{},'Brincar sem internet'),node('p',{},'Baixe os conteúdos para usar sem conexão. Aguarde a confirmação antes de sair. O sistema pode liberar o espaço do navegador; mantenha uma cópia exportada do progresso.'),button('Baixar todas as aventuras e vozes',downloadOffline,{class:'primary',id:'download-offline'}),node('progress',{id:'download-progress',class:'download-progress',max:'100',value:'0',hidden:'','aria-label':'Download dos conteúdos offline'}),node('p',{id:'download-status',role:'status'},''));
 grid.append(profile,sounds,learning,data,updates,offline);main.append(grid);updateStatus();
}
async function loadPhoto(input,preview){const f=input.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15*1024*1024){say('Escolha uma imagem PNG, JPEG ou WebP de até 15 megabytes.');return;}try{const url=URL.createObjectURL(f),img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');const scale=Math.min(1,256/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);state.photo=canvas.toDataURL('image/jpeg',.82);preview.src=state.photo;save();renderHeader();say('Foto guardada somente neste dispositivo.');}catch{say('Não foi possível abrir esta imagem. Tente outro arquivo.');}}
function exportProgress(){const payload={...state,exportedAt:new Date().toISOString(),version:VERSION};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=node('a',{href:url,download:'mundo-dos-amigos-progresso.json'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Arquivo de progresso preparado. Ele inclui o perfil e deve ser guardado em local privado.');}
async function importProgress(input){const file=input.files[0];if(!file)return;if(file.size>3*1024*1024){say('Arquivo muito grande. Escolha uma exportação de progresso do jogo.');return;}try{const raw=JSON.parse(await file.text());if(raw.schema!==2)throw Error('Formato');const imported=sanitize(raw);openDialog('Importar este progresso?',node('p',{},'As conquistas serão reunidas. O maior saldo de estrelas será preservado. Nome e foto do arquivo serão usados apenas neste dispositivo.'),[button('Importar e preservar conquistas',()=>{const merged={...imported,stars:Math.max(state.stars,imported.stars),score:Math.max(state.score,imported.score),completed:Math.max(state.completed,imported.completed),badges:[...new Set([...state.badges,...imported.badges])],stickers:[...new Set([...state.stickers,...imported.stickers])],visits:[...new Set([...state.visits,...imported.visits])],settings:{...state.settings}};Object.assign(state,merged);audio.settings=state.settings;save();motion();$('#dialog').close();navigate('parents');say('Progresso importado e conquistas preservadas.');},{class:'primary'})]);}catch{say('Arquivo inválido. Seu progresso atual foi preservado.');}input.value='';}
function updateStatus(){const el=$('#update-status');if(el)el.textContent=waitingWorker?'Nova versão pronta. Você pode aplicar agora.':swRegistration?'Versão '+VERSION+' instalada. Você pode verificar novas versões.':'Preparando o aplicativo offline. O jogo online já pode ser usado.';if($('#apply-update'))$('#apply-update').hidden=!waitingWorker;}
async function setupSW(){
 if(!('serviceWorker' in navigator)){$('#update-status')&&( $('#update-status').textContent='Este navegador não oferece instalação offline.');return;}
 try{
  swRegistration=await navigator.serviceWorker.register(new URL('service-worker.js',rootURL),{scope:rootURL.pathname,updateViaCache:'none'});
  const watch=()=>{
   waitingWorker=swRegistration.waiting&&navigator.serviceWorker.controller?swRegistration.waiting:null;
   updateStatus();
   if(waitingWorker&&route!=='play')say('Há uma atualização pronta. Abra a área dos responsáveis para aplicar.');
  };
  watch();swRegistration.addEventListener('updatefound',()=>{const installing=swRegistration.installing;installing?.addEventListener('statechange',watch);});
  navigator.serviceWorker.addEventListener('controllerchange',watch);
  navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.type==='OFFLINE_PROGRESS'&&downloadBusy){const p=$('#download-progress');if(p){p.hidden=false;p.value=e.data.percent;}const s=$('#download-status');if(s)s.textContent=e.data.text;}
  });updateStatus();
 }catch{$('#update-status')&&($('#update-status').textContent='O modo offline não pôde iniciar. O jogo online continua disponível.');}
}
async function checkUpdates(){const el=$('#update-status');if(el)el.textContent='Verificando…';try{if(!swRegistration)await setupSW();await swRegistration?.update();waitingWorker=swRegistration?.waiting||waitingWorker;updateStatus();if(el&&!waitingWorker)el.textContent='Verificação solicitada. Você está usando a versão '+VERSION+'.';}catch{if(el)el.textContent='Não foi possível verificar. Confira a conexão e tente novamente.';}}
function applyUpdate(){if(!waitingWorker){checkUpdates();return;}save();let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded)return;reloaded=true;location.href=new URL('index.html',rootURL).href;},{once:true});waitingWorker.postMessage({type:'ACTIVATE_UPDATE'});}
async function downloadOffline(){
 if(downloadBusy)return;downloadBusy=true;const btn=$('#download-offline');if(btn)btn.disabled=true;
 try{if(!swRegistration)await setupSW();if(!swRegistration)throw Error('Sem suporte');await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Aplicativo ainda não pronto')),15000))]);const worker=navigator.serviceWorker.controller||swRegistration.active;if(!worker)throw Error('Não pronto');const channel=new MessageChannel();const result=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Tempo esgotado')),180000);channel.port1.onmessage=e=>{if(e.data.done){clearTimeout(timeout);resolve(e.data);}if(e.data.error){clearTimeout(timeout);reject(Error(e.data.error));}};});worker.postMessage({type:'DOWNLOAD_ALL'},[channel.port2]);await result;downloadBusy=false;const status=$('#download-status');if(status)status.textContent='Download concluído. Todas as aventuras e vozes desta versão estão disponíveis offline.';say('Download concluído. Você já pode brincar sem internet.');}
 catch{const s=$('#download-status');if(s)s.textContent='O download não foi concluído. Confira a conexão e tente novamente. Conteúdos já baixados foram preservados.';}
 finally{downloadBusy=false;if($('#download-offline'))$('#download-offline').disabled=false;}
}
document.addEventListener('click',e=>{if(e.target.closest('button')){audio.unlock();if(!e.target.closest('#mute-button'))audio.effect('tap');}},{capture:true});
document.addEventListener('audio-notice',e=>{$('#storage-notice').textContent=e.detail;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(autoTimer);saveSession();audio.suspend();}else if(route==='play'&&session){feedback('Bem-vindo de volta. Toque em Ouvir novamente ou continue sua atividade.');}});
window.addEventListener('pagehide',()=>{saveSession();audio.suspend();});
motion();renderHeader();$('#storage-notice').textContent=progress.error;
if(location.hash==='#classic')world=selectedOp;
const initial=location.hash==='#scores'?'scores':location.hash==='#end'?'summary':location.hash==='#classic'?'world':'home';navigate(initial,{initial:true});setupSW();
