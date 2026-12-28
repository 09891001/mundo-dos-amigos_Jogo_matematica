import {serve,launch} from './support.mjs';
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {server,url}=await serve(process.cwd(),4297);
const browser=await launch();
try{
 const p=await browser.newPage();
 const effects=[];
 p.on('console',m=>{if(m.text().startsWith('QA_PCM '))effects.push(...JSON.parse(m.text().slice(7)))});
 await p.goto(url+'?qa');
 const base='releases/2.5.0/audio/';
 const files=readdirSync(base).filter(f=>/\.(wav|mp3)$/i.test(f)).map(f=>base+f);
 const result=await p.evaluate(async files=>{
  const ctx=new OfflineAudioContext(1,1,44100);
  const tracks=Array.from((await (await fetch('world-music.js')).text()).matchAll(/\[\s*("[A-Za-z0-9+/=]+"(?:,\s*"[A-Za-z0-9+/=]+")*)\s*\]\.join\(""\)/g),m=>JSON.parse('['+m[1]+']').join(''));
  const out=[];
  async function inspect(name,buffer){
   try{
    const audio=await ctx.decodeAudioData(buffer);
    let peak=0,energy=0;
    for(let ch=0;ch<audio.numberOfChannels;ch++){
     const wave=audio.getChannelData(ch);
     for(const x of wave){peak=Math.max(peak,Math.abs(x));energy+=x*x}
    }
    out.push({name,peak:+peak.toFixed(4),rms:+Math.sqrt(energy/audio.length/audio.numberOfChannels).toFixed(5),seconds:+audio.duration.toFixed(2)});
   }catch{out.push({name,error:true})}
  }
  for(let i=0;i<tracks.length;i++)await inspect('theme'+i,Uint8Array.from(atob(tracks[i]),c=>c.charCodeAt(0)).buffer);
  let index=0;
  await Promise.all(Array.from({length:4},async()=>{while(index<files.length){const name=files[index++];await inspect(name,await (await fetch(name)).arrayBuffer())}}));
  return out;
 },files);
 const unlock=result.find(x=>x.name===base+'unlock.wav');
 assert.equal(unlock.peak,0);
 assert.ok(unlock.seconds>0);
 const bad=result.filter(x=>x!==unlock&&(!x.rms||!x.seconds));
 assert.equal(effects.length,12);
 assert.ok(effects.every(e=>e.ms>0&&e.peakDb<0&&Number.isFinite(e.rmsDb)));
 console.log('files',files.length,'total',result.length,'errors',bad.length,'peak>1',result.filter(x=>x.peak>1).length,'effects',effects.length,result.filter(x=>x.name.startsWith('theme')),bad.slice(0,4));
 assert.equal(bad.length,0);assert.equal(result.length,files.length+3);
}finally{await browser.close();server.close()}
