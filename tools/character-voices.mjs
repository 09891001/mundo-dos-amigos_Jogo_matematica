import {readFileSync,writeFileSync} from 'node:fs';
import {CHARACTER_GAMES} from '../releases/2.2.0/characters.js';
import {DRAWINGS} from '../releases/2.2.0/art.js';
import {PHRASES,phraseText} from '../releases/2.2.0/narrator.js';
const catalog=Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../releases/2.2.0/audio/catalog.json',import.meta.url)))).map(([id,item])=>[id,item.text]));
for(const g of CHARACTER_GAMES)catalog['game-'+g.id]=g.instruction;
catalog['game-picture-memory']='Abra duas cartas e encontre os bichos iguais.';
Object.assign(catalog,{'care-food':'Que delícia! Obrigado pelo meu lanchinho!','care-bath':'Banho de espuma! Estou limpinho e feliz!','care-play':'Vamos brincar com a bola! Que divertido!','care-night':'Um carinho e uma caminha. Boa noite, amigo!','block-snap':'Uma peça encaixou! Nossa construção está ficando linda!','memory-pair':'Os amigos se encontraram! Você achou duas figuras iguais!','memory-look':'Vamos procurar com calma os amigos iguais.','animal-dog':'Cachorro','animal-cat':'Gato','animal-bird':'Passarinho','animal-bear':'Ursinho','park-step-1':'Pulamos a poça! Vamos continuar o passeio!','park-step-2':'Encontramos uma estrela! Que descoberta bonita!','park-step-3':'A bola chegou ao amigo! Vamos conhecer outro cenário!'});
for(const d of DRAWINGS.filter(d=>!['train','number','rabbit'].includes(d.id))){catalog['drawing-choose-'+d.id]='Vamos pintar! Você escolheu '+d.title+'.';catalog['drawing-talk-'+d.id]=d.id==='house'?'Eu sou sua casinha! Pinte meu telhado, minha porta e minhas janelas. Adoro brincar com as cores!':d.id==='parrot'?'Olá! Eu sou o papagaio! Pinte minhas penas bem bonitas. Que alegria brincar com você!':'Que cor bonita! Eu adoro ganhar novas cores. Continue pintando e vamos brincar!';}
for(const type of ['play-break-start','play-break-warn','play-break-end'])PHRASES[type].forEach((text,i)=>{catalog['enc-'+type+'-'+i]=phraseText(text);catalog['pt-joao-'+type+'-'+i]=phraseText(text,'João');});
writeFileSync(new URL('../voice-catalog.json',import.meta.url),JSON.stringify(catalog,null,2));console.log(Object.keys(catalog).length+' falas');
