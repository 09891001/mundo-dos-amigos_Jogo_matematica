import {serve,launch,devices} from './support.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('test-results',{recursive:true});
const {server,url}=await serve(process.cwd(),process.env.ENGINE==='webkit'?4305:4304);
const browser=await launch(process.env.ENGINE||'chromium');
try{
 const p=await browser.newPage({...devices['iPhone SE'],deviceScaleFactor:1});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(14000);
 await p.goto(url+'trilha-dos-cristais.html');
 await p.tap('#start');
 let lane=1;
 for(let i=1;i<=8;i++){
 await p.waitForFunction(i=>document.querySelector('#stage').textContent===i+' / 8'&&document.querySelector('.gate-label')?.style.display==='block',i);
 const [a,op,b]=(await p.locator('#question').innerText()).split(' ');
 const answer={'+':Number(a)+Number(b),'−':a-b,'×':a*b,'÷':a/b}[op];
 const dest=(await p.locator('.gate-label').allTextContents()).map(Number).indexOf(answer);
 assert.ok(dest>=0);
 while(lane!==dest){await p.keyboard.press(lane<dest?'ArrowRight':'ArrowLeft');lane+=Math.sign(dest-lane)}
 const aligned=await p.locator('.gate-label').evaluateAll(els=>els.every((el,k)=>k===0||el.getBoundingClientRect().left>els[k-1].getBoundingClientRect().right));
 assert.ok(aligned,'Números sobrepostos');
 if(i===1)await p.screenshot({path:'test-results/trail-'+(process.env.ENGINE||'chromium')+'.png'});
 await p.waitForFunction(i=>i<8?document.querySelector('#stage').textContent===(i+1)+' / 8':document.querySelector('#heading').textContent==='Aventura completa!',i);
 console.log('gate',i);
 if(i===3){await p.reload();assert.equal(await p.locator('#stage').innerText(),'4 / 8');lane=1;await p.tap('#start')}
 }
 await p.goto(url);
 for(const id of ['platform','obstacle']){
 await p.tap('[data-game="'+id+'"]');
 await p.tap('#play');
 for(let l=0;l<3;l++){
 await p.waitForFunction(l=>level===l&&active,l);
 if(id==='platform'){
 for(let k=0;k<4;k++){
 await p.waitForFunction(()=>state.ground&&state.waiting);
 await p.tap('#jump');
 await p.waitForFunction(()=>!state.ground);
 }
 }else{await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowUp')}
 await p.waitForFunction(l=>saved[current]===l+1,l,{timeout:20000});
 console.log(id,l+1);
 }
 await p.tap('#winHome');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close()}
