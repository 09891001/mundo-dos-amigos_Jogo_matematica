import {GAMES,WORLDS,words} from '../releases/2.0.0/core.js';
import {writeFileSync} from 'node:fs';
const catalog={
 welcome:'Olá! Vamos brincar com os números? Escolha uma aventura!',
 start:'Vamos começar! Você pode ouvir a pergunta novamente quando quiser.',
 correct1:'Muito bem! Você conseguiu!',correct2:'Uau! Que descoberta incrível!',correct3:'Parabéns! Vamos continuar brincando!',
 retry1:'Está quase lá! Vamos tentar novamente?',retry2:'Tudo bem! Vamos descobrir juntos.',retry3:'Você pode contar os objetos com calma.',
 achievement:'Você ganhou uma medalha! Que aventura!',star:'Uau! Você ganhou uma estrela!',
 sticker:'Você ganhou um novo adesivo para sua coleção!',finish:'Que aventura divertida! Vamos guardar suas descobertas.',
 bye:'Até a próxima aventura! Seu progresso está guardado neste dispositivo.',
 quanto:'Quanto é',soma:'mais',subtracao:'menos',multiplicacao:'vezes',divisao:'dividido por',
 numbers:'Vamos brincar com os números!',collection:'Vamos ver suas conquistas e seus adesivos!',
 parents:'Área dos responsáveis. Aqui você pode ajustar o jogo.',
 help:'Você pode contar os objetos, ouvir novamente e tentar com calma.',
 confirm:'Confira sua quantidade e toque em confirmar.',next:'Vamos para a próxima descoberta!',
 laugh:'Ha, ha, ha! Que brincadeira divertida!',rabbit:'Olá! Eu sou o coelho. Vamos contar minhas cenouras?',
 dog:'Au, au! Vamos brincar!',cat:'Miau! Que bom ver você!',
 tutorial:'Ouça a instrução. Explore os objetos. Escolha sua resposta. Cada descoberta ganha estrelas!',
 pause:'A aventura está pausada. Toque em continuar quando quiser.',resume:'Vamos continuar nossa aventura!',
 update:'Uma nova versão está pronta. Você pode atualizar ao terminar a atividade.'
};
for(let n=0;n<=100;n++)catalog['n'+n]=words(n);
for(const g of GAMES){catalog['game-'+g.id]=g.title+'. '+g.instruction;catalog['menu-'+g.id]=g.title;}
for(const w of WORLDS)catalog['world-'+w.id]=w.title+'. '+w.detail;
for(const op of ['soma','subtracao','multiplicacao','divisao']){
 const word={soma:'mais',subtracao:'menos',multiplicacao:'vezes',divisao:'dividido por'}[op];
 for(let a=0;a<=10;a++)for(let b=0;b<=10;b++){
  if(op==='soma'&&a+b>10)continue;
  if(op==='subtracao'&&b>a)continue;
  if(op==='multiplicacao'&&(a<1||b<1||a>5||b>5))continue;
  if(op==='divisao'&&(a<1||b<1||a%b||a/b>5||b>5))continue;
  catalog[`q-${op}-${a}-${b}`]=`Quanto é ${words(a)} ${word} ${words(b)}?`;
 }
}
// Divisões exatas básicas até 25.
for(let b=1;b<=5;b++)for(let result=1;result<=5;result++)catalog[`q-divisao-${b*result}-${b}`]=`Quanto é ${words(b*result)} dividido por ${words(b)}?`;
writeFileSync(new URL('../voice-catalog.json',import.meta.url),JSON.stringify(catalog,null,2));
console.log(Object.keys(catalog).length+' falas no catálogo.');
