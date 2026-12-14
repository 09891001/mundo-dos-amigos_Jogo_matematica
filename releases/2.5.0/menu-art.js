/* Ícones originais: cada imagem representa a ação do jogo. */
import {svgNode,drawingSVG} from './art.js';
import {petArt,scenery} from './characters.js';
const S=(tag,a={},children=[])=>svgNode(tag,a,children),ink='#355365';
export const MENU_GAMES=[{id:'blocos',label:'Blocos',color:'peach'},{id:'bichinho',label:'Bichinho',color:'mint'},{id:'memoria',label:'Memória',color:'lilac'},{id:'painting',label:'Pintar',color:'yellow'},{id:'aventura',label:'Parque',color:'sky'},{id:'village',label:'Casinha',color:'rose'}];
export function menuArt(id){
 const art=S('svg',{viewBox:'0 0 320 200','aria-hidden':'true',focusable:'false',class:'menu-picture'});
 if(id==='blocos'){
  art.append(S('ellipse',{cx:163,cy:180,rx:125,ry:12,fill:'#32536a15'}));
  for(const [x,y,w,h,c] of [[42,111,112,60,'#ef9c80'],[158,111,112,60,'#8bbeb8'],[102,42,112,64,'#f1cf77']]){art.append(S('rect',{x,y,width:w,height:h,rx:12,fill:c,stroke:ink,'stroke-width':4}));for(let n=0;n<3;n++)art.append(S('rect',{x:x+12+n*33,y:y-10,width:22,height:14,rx:4,fill:c,stroke:ink,'stroke-width':3}));}
 }else if(id==='memoria'){
  for(const [x,y,r] of [[33,30,-8],[152,25,8]]){const card=S('g',{transform:`rotate(${r} ${x+63} ${y+73})`});card.append(S('rect',{x,y,width:127,height:150,rx:20,fill:'#fffdf5',stroke:'#8671ad','stroke-width':5}));const pet=petArt('cat',true);pet.setAttribute('x',String(x+10));pet.setAttribute('y',String(y+12));pet.setAttribute('width','107');pet.setAttribute('height','126');card.append(pet);art.append(card);}
 }else if(id==='painting'){
  const picture=drawingSVG('parrot',{body:'#80bd85',head:'#a8d49b',wing:'#8fb9db',beak:'#f4cf6f',tail:'#b29ace',branch:'#c9ab7f'});picture.setAttribute('x','-23');picture.setAttribute('y','-12');picture.setAttribute('width','280');picture.setAttribute('height','218');art.append(picture);art.append(S('path',{d:'M232 157 L285 45 Q294 34 301 44 L253 169 Z',fill:'#db9d79',stroke:ink,'stroke-width':4}),S('path',{d:'M232 151 Q203 155 205 181 Q230 188 248 169 Z',fill:'#b19acf',stroke:ink,'stroke-width':4}));
 }else if(id==='village'){
  const home=drawingSVG('house',{wall:'#f3d394',roof:'#df9a94',door:'#8bbbc3',window1:'#fef9df',window2:'#fef9df',sun:'#f4d47d'});home.setAttribute('width','320');home.setAttribute('height','200');art.append(home);
 }else if(id==='bichinho'){
  const scene=scenery('food','dog',0);scene.setAttribute('width','320');scene.setAttribute('height','200');art.append(scene);
 }else if(id==='aventura'){
  const scene=scenery('park','cat',1);scene.setAttribute('width','320');scene.setAttribute('height','200');art.append(scene);
 }else{
  const symbols={soma:'+',subtracao:'−',multiplicacao:'×',divisao:'÷'};
  for(const [x,y,c] of [[90,75,'#bdacd9'],[160,58,'#efca7b'],[230,75,'#9dcebd']])art.append(S('path',{d:`M${x} ${y+60} Q${x-45} ${y+13} ${x-26} ${y-18} Q${x} ${y-48} ${x+26} ${y-18} Q${x+45} ${y+13} ${x} ${y+60} L${x} 185`,fill:c,stroke:ink,'stroke-width':3}));
  art.append(S('text',{x:160,y:100,'text-anchor':'middle','font-size':64,'font-weight':800,fill:ink},[document.createTextNode(symbols[id]||'+')]));
 }
 for(const hit of art.querySelectorAll('[data-sound-object]'))hit.remove();
 return art;
}
