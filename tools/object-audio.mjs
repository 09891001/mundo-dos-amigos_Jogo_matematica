import {DRAWINGS,PIECES} from '../releases/2.5.0/art.js';
import {writeFileSync,readFileSync} from 'node:fs';
const objects=[];const voices=JSON.parse(readFileSync(new URL('../voice-catalog.json',import.meta.url)));
for(const d of DRAWINGS.filter(d=>!['train','rabbit','number'].includes(d.id))){objects.push({key:'object-drawing-'+d.id,label:d.title});for(const p of d.parts){objects.push({key:`object-part-${d.id}-${p.id}`,label:p.label});voices[`part-${d.id}-${p.id}`]=p.label;}}
for(const [id,label] of PIECES)objects.push({key:'object-piece-'+id,label});
for(const [id,label] of Object.entries({sun:'Sol',moon:'Lua',tree:'Árvore',house:'Casa',puddle:'Poça de água',star:'Estrela',ball:'Bola',food:'Comida',water:'Água',bed:'Cama',dog:'Cachorro',cat:'Gato',bird:'Passarinho',bear:'Ursinho'})){objects.push({key:'object-scene-'+id,label});voices['object-'+id]=label;}
writeFileSync(new URL('../object-audio.json',import.meta.url),JSON.stringify(objects,null,2));
writeFileSync(new URL('../voice-catalog.json',import.meta.url),JSON.stringify(voices,null,2));
writeFileSync(new URL('../releases/2.5.0/object-sounds.js',import.meta.url),`export const OBJECT_SOUNDS=${JSON.stringify(objects.map(o=>o.key))};\nexport const objectKey=(...parts)=>'object-'+parts.join('-');\n`);
console.log({objects:objects.length,newVoices:objects.filter(o=>o.key.includes('-part-')).length+14});
