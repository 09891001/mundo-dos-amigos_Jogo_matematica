import {serve,launch,devices} from './support.mjs';
import assert from 'node:assert/strict';
const {server,url}=await serve(process.cwd(),4295);
try{
 for(const engine of ['chromium','webkit']){
 const browser=await launch(engine);
 try{
 const p=await browser.newPage({...devices['iPhone SE'],deviceScaleFactor:1,reducedMotion:'reduce'});
 p.setDefaultTimeout(7000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.text().startsWith('QA_FRAME'))console.log(engine,m.text())});
 await p.goto(url+'?qa');
 for(const id of ['platform','obstacle']){
 await p.tap('[data-game="'+id+'"]');
 await p.tap('#play');
 if(id==='platform')await p.tap('#assist');
 const box=await p.locator('#world3d').boundingBox();
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+65,y,{steps:4});await p.mouse.up();
 await p.waitForFunction(id=>id==='platform'?state.x>1:state.lane===2,id);
 await p.tap('#jump');
 await p.waitForTimeout(5300);
 await p.tap('#play');
 const snap=()=>p.evaluate(()=>JSON.stringify(state));
 const before=await snap();
 await p.waitForTimeout(400);
 assert.equal(await snap(),before);
 await p.tap('#play');await p.waitForTimeout(350);
 assert.equal(await p.evaluate(()=>active),true);
 await p.tap('#home');
 console.log(engine,id,'OK');
 }
 await p.goto(url+'ilha-das-estrelas.html');
 for(let i=0;i<12;i++){
 await p.waitForSelector('#choices button:enabled');
 const [a,sign,b]=(await p.locator('#question').innerText()).split(' ');
 const answer={'+':Number(a)+Number(b),'−':a-b,'×':a*b,'÷':a/b}[sign];
 await p.locator('#choices button').filter({hasText:new RegExp('^'+answer+'$')}).tap();
 assert.equal(await p.locator('#stars').innerText(),(i+1)+' de 12 estrelas');
 if(i===5)await p.reload();
 }
 await p.getByText('Ilha conquistada!',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);
 console.log(engine,'12/12 OK');
 }finally{await browser.close()}
 }
}finally{server.close()}
