import {enforceSound} from './audio-policy.js';
import {CHARACTER_GAMES,OLD_GAME_MAP,CHARACTER_IDS} from './characters.js';
import {safeRound,BREAK_ROTATION,JOURNEY_TASKS} from './flow.js';
export const VERSION='2.5.0';
export const OPS={soma:{symbol:'+',word:'mais',title:'Adição'},subtracao:{symbol:'−',word:'menos',title:'Subtração'},multiplicacao:{symbol:'×',word:'vezes',title:'Multiplicação'},divisao:{symbol:'÷',word:'dividido por',title:'Divisão'}};
const PREVIOUS_GAMES=[
 {id:'baloes',title:'Balões mágicos',icon:'🎈',world:'baloes',skill:'As quatro operações',instruction:'Ouça a pergunta e estoure o balão com a resposta.'},
 {id:'frutas',title:'Pomar das frutas',icon:'🍎',world:'numeros',skill:'Contagem e quantidade',instruction:'Toque nas frutas para contar. Depois escolha a quantidade.'},
 {id:'animais',title:'Lanche dos animais',icon:'🐰',world:'numeros',skill:'Construção de quantidades',instruction:'Dê a quantidade pedida de cenouras ao coelho.'},
 {id:'cesta',title:'Cesta encantada',icon:'🧺',world:'subtracao',skill:'Retirar e compreender o restante',instruction:'Retire as maçãs pedidas. Depois conte quantas ficaram.'},
 {id:'jardim',title:'Jardim da adição',icon:'🌻',world:'soma',skill:'Juntar duas coleções',instruction:'Junte os dois grupos de flores. Quantas flores há ao todo?'},
 {id:'grupos',title:'Parque dos grupos',icon:'🎡',world:'multiplicacao',skill:'Grupos iguais',instruction:'Monte os grupos pedidos e descubra o total de estrelas.'},
 {id:'doces',title:'Festa dos doces',icon:'🍬',world:'divisao',skill:'Repartir igualmente',instruction:'Distribua todos os doces, um por vez, igualmente entre os amigos.'},
 {id:'trem',title:'Trem dos números',icon:'🚂',world:'numeros',skill:'Ordem crescente',instruction:'Escolha os números do menor para o maior para montar o trem.'},
 {id:'sequencia',title:'Caminho das sequências',icon:'🛤️',world:'numeros',skill:'Padrões numéricos',instruction:'Observe os números. Qual é o próximo da sequência?'},
 {id:'pescaria',title:'Pescaria dos números',icon:'🐟',world:'numeros',skill:'Reconhecimento numérico',instruction:'Encontre o peixe com o número pedido.'},
 {id:'puzzle',title:'Quebra-cabeça numérico',icon:'🧩',world:'numeros',skill:'Número e quantidade',instruction:'Escolha uma peça com o número e depois o lugar com a mesma quantidade.'},
 {id:'memoria',title:'Memória das quantidades',icon:'🃏',world:'numeros',skill:'Correspondência entre numeral e coleção',instruction:'Vire duas cartas. Encontre os pares de número e quantidade.'},
 {id:'bolhas',title:'Bolhas brilhantes',icon:'🫧',world:'baloes',skill:'As quatro operações',instruction:'Toque na bolha com a resposta. Vamos brincar!'},
 {id:'escondidos',title:'Números escondidos',icon:'🔎',world:'numeros',skill:'Identificação de numerais',instruction:'Explore os esconderijos e encontre o número pedido.'},
 {id:'corrida',title:'Corrida dos números',icon:'🏎️',world:'numeros',skill:'Sequências e progressão',instruction:'Complete as sequências para levar o carrinho até a chegada. Não precisa correr!'},
 {id:'classico',title:'Desafio dos amigos',icon:'⭐',world:'todos',skill:'As quatro operações',instruction:'Resolva a pergunta e escolha a resposta. Você pode pedir uma dica.'},
 {id:'comparacao',title:'Quem tem mais?',icon:'⚖️',world:'numeros',skill:'Comparação de quantidades',instruction:'Compare os grupos e escolha aquele que tem mais objetos.'},
 {id:'historia',title:'Histórias do jardim',icon:'📖',world:'soma',skill:'Problemas matemáticos simples',instruction:'Ajude a coelha a descobrir quantas cenouras ficaram.'}
];
export const GAMES=[...CHARACTER_GAMES,...PREVIOUS_GAMES.filter(g=>['baloes','bolhas','classico'].includes(g.id))];
export const WORLDS=[
 {id:'numeros',title:'Mundo dos Números',icon:'🔢',detail:'Conte, descubra e organize',color:'mint'},
 {id:'soma',title:'Floresta da Adição',icon:'🌳',detail:'Junte e descubra o total',color:'green'},
 {id:'subtracao',title:'Reino da Subtração',icon:'🏰',detail:'Tire um pouco e conte',color:'pink'},
 {id:'multiplicacao',title:'Parque da Multiplicação',icon:'🎡',detail:'Brinque com grupos iguais',color:'yellow'},
 {id:'divisao',title:'Ilha da Divisão',icon:'🏝️',detail:'Reparta entre os amigos',color:'blue'},
 {id:'baloes',title:'Mundo dos Balões',icon:'🎈',detail:'Respostas que fazem plim!',color:'purple'}
];
export const BADGES=[
 {id:'primeiro_passo_2',title:'Primeira descoberta',icon:'🌱',need:1},
 {id:'explorador_2',title:'Explorador dos números',icon:'🧭',need:10},
 {id:'amigo_2',title:'Amigo da matemática',icon:'🏅',need:25},
 {id:'estrela_2',title:'Estrela brilhante',icon:'🌟',need:50},
 {id:'trofeu_2',title:'Grande aventura',icon:'🏆',need:100}
];
export const LEGACY_BADGES={primeiro_acerto:'Primeira Estrela',combo_3:'Em Chamas!',combo_5:'Combo x5',combo_10:'Imbatível',fase_5:'Decolando!',fase_10:'Persistente',fase_20:'Campeão',pontos_50:'50 Pontos!',pontos_150:'150 Pontos!',pontos_300:'300 Pontos!',sem_erro_10:'Perfeito!',velocidade:'Veloz!',divisao_mestre:'Mestre da Divisão',completo:'Formado!'};
export const STICKERS=['🌈','🦋','🦁','🚀','🐙','🦄','🌻','🦖','🐳','🍓','🪁','🛸'];
export const numberWords=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove','vinte'];
export function words(n){if(n<=20)return numberWords[n];if(n<100){let t=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'][Math.floor(n/10)];return t+(n%10?' e '+numberWords[n%10]:'');}return String(n);}
export function shuffle(items,random=Math.random){let a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function rand(min,max,random=Math.random){return min+Math.floor(random()*(max-min+1));}
export function makeQuestion(op='soma',level=1,random=Math.random){
 if(!OPS[op])op='soma';level=Math.min(4,Math.max(1,level));
 let max=[0,5,10,20,50][level],a,b,result;
 if(op==='soma'){a=rand(0,max-1,random);b=rand(1,max-a,random);result=a+b;}
 if(op==='subtracao'){a=rand(1,max,random);b=rand(0,a,random);result=a-b;}
 if(op==='multiplicacao'){a=rand(1,level===1?3:level===2?5:10,random);b=rand(1,level<3?5:10,random);result=a*b;}
 if(op==='divisao'){b=rand(1,level===1?3:level===2?5:10,random);result=rand(1,level<3?5:10,random);a=b*result;}
 return {a,b,result,op,symbol:OPS[op].symbol,text:`Quanto é ${words(a)} ${OPS[op].word} ${words(b)}?`};
}
export function choices(answer,random=Math.random){let wrong=new Set();for(const x of shuffle([-1,1,2,-2,3,-3,4,5],random)){if(answer+x>=0)wrong.add(answer+x);if(wrong.size===2)break;}return shuffle([answer,...wrong],random);}
export function advanceLevel(history,level){let h=history.slice(-8);if(h.length>=8&&h.filter(Boolean).length>=7)return Math.min(4,level+1);if(h.length>=4&&h.slice(-4).filter(x=>!x).length>=3)return Math.max(1,level-1);return level;}
export function freshState(){return {schema:2,name:'',photo:'',stars:0,score:0,badges:[],stickers:[],completed:0,visits:[],skills:{},session:null,journey:null,lastPlay:'journey',petHome:{species:'dog',careCount:0,lastCare:''},breakSession:null,breakSessions:{},recentQuestionKey:'',recreation:{paintIndex:0,paintings:{}},village:{selected:'house',mode:'build',cells:Array.from({length:20},(_,i)=>({2:'house',6:'tree',13:'pond',17:'dog'})[i]||null),undo:[],night:false},settings:{music:.18,effects:.45,voice:.9,muted:false,narration:'auto',motion:'system',difficulty:'adaptive',level:1,autoNext:true,balloons:'classic',celebration:'classic',nameFrequency:'high',breakSeconds:60,stimuli:'balanced',animationIntensity:'gentle',effectIntensity:.75,preferencesVersion:3},history:[],legacy:{}};}
function bounded(n,lo=0,hi=100000000){let v=Number(n);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):lo;}
export function sanitize(raw){
 const base=freshState();if(!raw||typeof raw!=='object'||Array.isArray(raw))return base;
 base.name=typeof raw.name==='string'?raw.name.slice(0,30):'';
 base.photo=typeof raw.photo==='string'&&(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(raw.photo)||raw.photo==='img/avatar-padrao.png')?raw.photo:'';
 for(const k of ['stars','score','completed'])base[k]=Math.floor(bounded(raw[k]));
 for(const k of ['badges','stickers','visits'])base[k]=Array.isArray(raw[k])?[...new Set(raw[k].filter(x=>typeof x==='string'&&x.length<100))]:[];
 if(raw.settings&&typeof raw.settings==='object'){
  for(const k of ['music','effects','voice','effectIntensity'])if(typeof raw.settings[k]==='number')base.settings[k]=bounded(raw.settings[k],0,1);
  base.settings.muted=raw.settings.muted===true;
  base.settings.autoNext=raw.settings.preferencesVersion>=3?raw.settings.autoNext===true:true;
  for(const [k,options] of Object.entries({narration:['auto','reader','manual'],motion:['system','reduced','full'],difficulty:['adaptive','fixed'],balloons:['classic','stars'],celebration:['classic','bells']}))if(options.includes(raw.settings[k]))base.settings[k]=raw.settings[k];
  base.settings.level=Math.round(bounded(raw.settings.level,1,4));
  for(const [k,values] of Object.entries({nameFrequency:['none','normal','high'],stimuli:['low','balanced','lively'],animationIntensity:['none','gentle','full']}))if(values.includes(raw.settings[k]))base.settings[k]=raw.settings[k];
  if([30,60,90,120].includes(raw.settings.breakSeconds))base.settings.breakSeconds=raw.settings.breakSeconds;
 }
 base.skills=raw.skills&&typeof raw.skills==='object'&&!Array.isArray(raw.skills)?Object.fromEntries(Object.entries(raw.skills).filter(([k])=>OPS[k]).map(([k,v])=>[k,{level:Math.round(bounded(v?.level,1,4)),history:Array.isArray(v?.history)?v.history.slice(-8).map(Boolean):[]}])):{};
 base.history=Array.isArray(raw.history)?raw.history.slice(-100).filter(x=>x&&typeof x==='object').map(x=>({game:String(x.game||'').slice(0,30),op:OPS[x.op]?x.op:'soma',correct:x.correct===true,date:String(x.date||'').slice(0,30)})):[];
 if(raw.petHome&&typeof raw.petHome==='object')base.petHome={species:['dog','cat','bird','bear'].includes(raw.petHome.species)?raw.petHome.species:'dog',careCount:Math.round(bounded(raw.petHome.careCount)),lastCare:['food','bath','play','night'].includes(raw.petHome.lastCare)?raw.petHome.lastCare:''};
 base.lastPlay=raw.lastPlay==='journey'?'journey':raw.session?'quick':'journey';
 base.session=cleanSession(raw.session);
 if(raw.journey&&typeof raw.journey==='object')base.journey={seed:String(raw.journey.seed||'aventura').slice(0,100),completed:Math.round(bounded(raw.journey.completed,0,JOURNEY_TASKS)),mathMs:bounded(raw.journey.mathMs,0,1000*3600*1000),breakCount:Math.round(bounded(raw.journey.breakCount,0,10000)),lastKey:String(raw.journey.lastKey||'').slice(0,100),lastGame:String(raw.journey.lastGame||'').slice(0,30),session:cleanSession(raw.journey.session),finished:raw.journey.finished===true};
 if(raw.breakSession&&BREAK_ROTATION.includes(raw.breakSession.kind)){try{const text=JSON.stringify(raw.breakSession);if(text.length<20000)base.breakSession={...JSON.parse(text),kind:raw.breakSession.kind,remaining:bounded(raw.breakSession.remaining,0,300000),warned:raw.breakSession.warned===true,interactions:Math.round(bounded(raw.breakSession.interactions))};}catch{}}
 base.recentQuestionKey=String(raw.recentQuestionKey||'').slice(0,150);
 for(const owner of ['journey','quick']){const b=raw.breakSessions?.[owner]||(raw.breakSession?.owner===owner?raw.breakSession:null);if(b&&BREAK_ROTATION.includes(b.kind)){try{const text=JSON.stringify(b);if(text.length<20000)base.breakSessions[owner]={...JSON.parse(text),owner,remaining:bounded(b.remaining,0,300000),warned:b.warned===true};}catch{}}}
 if(raw.recreation&&typeof raw.recreation==='object'){
  base.recreation.paintIndex=Math.round(bounded(raw.recreation.paintIndex,0,30));
  if(raw.recreation.paintings&&typeof raw.recreation.paintings==='object')for(const [id,work] of Object.entries(raw.recreation.paintings).slice(0,30)){
   if(!/^[a-z0-9-]{1,30}$/.test(id)||!work||typeof work!=='object')continue;
   const fills=Object.fromEntries(Object.entries(work.fills||{}).filter(([key,color])=>/^[a-z0-9-]{1,30}$/.test(key)&&/^#[0-9a-f]{6}$/i.test(color)).slice(0,30));
   const undo=(Array.isArray(work.undo)?work.undo:[]).slice(-30).filter(x=>x&&/^[a-z0-9-]{1,30}$/.test(x.part)&&(x.color===null||/^#[0-9a-f]{6}$/i.test(x.color))).map(x=>({part:x.part,color:x.color}));base.recreation.paintings[id]={fills,undo};
  }
 }
 if(raw.village&&typeof raw.village==='object'){
  const allowed=['house','tree','dog','car','castle','pond','flowers','rocket'];
  if(Array.isArray(raw.village.cells)&&raw.village.cells.length===20)base.village.cells=raw.village.cells.map(x=>x==='rabbit'?'dog':x==='train'?'car':allowed.includes(x)?x:null);
  base.village.selected=allowed.includes(raw.village.selected)?raw.village.selected:'house';base.village.mode=raw.village.mode==='play'?'play':'build';base.village.night=raw.village.night===true;
  base.village.undo=(Array.isArray(raw.village.undo)?raw.village.undo:[]).slice(-30).filter(x=>x&&Number.isInteger(x.index)&&x.index>=0&&x.index<20&&(x.previous===null||allowed.includes(x.previous))).map(x=>({index:x.index,previous:x.previous}));
 }
 enforceSound(base.settings);
 base.legacy=raw.legacy&&typeof raw.legacy==='object'?raw.legacy:{};
 return base;
}
function cleanSession(raw){if(raw&&OLD_GAME_MAP[raw.game])raw={...raw,game:OLD_GAME_MAP[raw.game],currentRound:null};if(raw&&CHARACTER_IDS.includes(raw.game)&&raw.currentRound?.q?.kind!=='character')raw={...raw,currentRound:null};if(!raw||!GAMES.some(g=>g.id===raw.game)||!OPS[raw.op])return null;return {game:raw.game,op:raw.op,round:Math.round(bounded(raw.round,0,30)),total:[5,6,30].includes(raw.total)?raw.total:6,score:Math.round(bounded(raw.score)),level:Math.round(bounded(raw.level,1,4)),phase:Math.round(bounded(raw.phase||1,1,10000)),seed:String(raw.seed||'amigos').slice(0,100),journey:raw.journey===true,currentRound:safeRound(raw.currentRound)};}
export class Progress {
 constructor(storage){this.storage=storage;this.error='';this.state=this.load();}
 read(k,fallback=null){try{let v=this.storage.getItem(k);return v===null?fallback:JSON.parse(v);}catch{return fallback;}}
 load(){
  let saved;try{saved=this.storage.getItem('mundoAmigos.v2');}catch{this.error='O armazenamento está indisponível. O progresso ficará nesta sessão.';return freshState();}
  if(saved){try{return sanitize(JSON.parse(saved));}catch{this.error='O progresso atual está danificado. Os dados antigos foram preservados.';try{this.storage.setItem('mundoAmigos.recovery',saved);}catch{}}}
  let s=freshState();const text=k=>{try{return this.storage.getItem(k)||'';}catch{return '';}};
  s.name=text('nomeJogador');s.photo=text('fotoJogador');s.stars=Number(text('estrelas'))||0;
  s.badges=this.read('conquistas',[]);s.settings.muted=text('mutado')==='true';
  s.legacy={mostRecentScore:Number(text('mostRecentScore'))||0,highScores:this.read('highScores',[]),mode:text('modoJogo')||'soma'};
  return sanitize(s);
 }
 save(){
  try{
   const packed=JSON.stringify(this.state);this.storage.setItem('mundoAmigos.pending',packed);this.storage.setItem('mundoAmigos.v2',packed);
   this.storage.setItem('nomeJogador',this.state.name);if(this.state.photo)this.storage.setItem('fotoJogador',this.state.photo);
   this.storage.setItem('estrelas',String(this.state.stars));this.storage.setItem('conquistas',JSON.stringify(this.state.badges));this.storage.setItem('mutado',String(this.state.settings.muted));
   this.storage.removeItem('mundoAmigos.pending');this.error='';return true;
  }catch{this.error='Não foi possível salvar no dispositivo. Exporte seu progresso na área dos responsáveis.';return false;}
 }
 reward(game,op,perfect){
  const s=this.state;s.completed++;s.stars+=perfect?3:1;s.score+=perfect?10:5;
  s.history.push({game,op,correct:perfect,date:new Date().toISOString()});s.history=s.history.slice(-100);
  if(!s.visits.includes(game))s.visits.push(game);
  const newBadges=BADGES.filter(b=>s.completed>=b.need&&!s.badges.includes(b.id));s.badges.push(...newBadges.map(b=>b.id));
  if(s.completed%5===0&&s.stickers.length<STICKERS.length)s.stickers.push(STICKERS[s.stickers.length]);
  this.save();return newBadges;
 }
}
