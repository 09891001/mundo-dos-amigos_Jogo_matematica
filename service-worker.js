/* Cada HTML referencia somente uma pasta imutável de versão. */
importScripts('./releases/2.5.0/precache.js');
const VERSION='3.7.0',CACHE='mundo-amigos-release-'+VERSION,ROOT=new URL('./',self.location.href);
const url=path=>new URL(path,ROOT).href;
const extras=['img/lumi-pieces.png','play.css','missions.js','img/lumi-toys.png','toy-board.js','toy-board.css','img/lumi-worlds.png','world-music.js','classicos.html','parque-das-descobertas.html','trilha-dos-cristais.html','ilha-das-estrelas.html'];
const resources=[...self.MUNDO_RESOURCES,...extras.map(path=>({path,essential:true}))];
const known=new Set(resources.map(x=>url(x.path)));
const essential=resources.filter(x=>x.essential).map(x=>url(x.path));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(essential.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 // Manter a versão anterior permite concluir uma aventura em outra aba offline.
 const previous=keys.filter(k=>k.startsWith('mundo-amigos-release-')&&k!==CACHE).slice(-1);
 await Promise.all(keys.filter(k=>(k.startsWith('mundo-amigos-release-')||k==='mundo-amigos-v1')&&k!==CACHE&&!previous.includes(k)).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const target=new URL(event.request.url);if(target.origin!==ROOT.origin||!target.pathname.startsWith(ROOT.pathname))return;
 if(target.pathname===ROOT.pathname)target.pathname+='index.html';
 target.search='';target.hash='';
 if(!known.has(target.href)&&known.has(target.href+'.html'))target.pathname+='.html';
 if(event.request.mode==='navigate'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(event.request,{cache:'no-cache'});if(response.ok&&known.has(target.href)){try{await cache.put(target.href,response.clone());}catch(_){}}return response;}catch(error){return (await cache.match(target.href))||(await cache.match(url('index.html')))||Response.error();}})());return;
 }
 if(target.href===url('releases/2.5.0/app.js')){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(target.href,{cache:'no-cache'});
    if(response.ok){await cache.put(target.href,response.clone());return response;}
    return (await cache.match(target.href))||response;
   }catch(error){const cached=await cache.match(target.href);if(cached)return cached;throw error;}
  })());
  return;
 }
 if(!known.has(target.href)){
  if(target.pathname.startsWith(ROOT.pathname+'releases/'))event.respondWith(caches.match(target.href).then(cached=>cached||fetch(event.request)));
  return;
 }
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),cached=await cache.match(target.href);if(cached)return cached;
  const response=await fetch(event.request);
  if(response.ok)await cache.put(target.href,response.clone());return response;
 })());
});
let downloading=null;
async function broadcast(data){for(const client of await self.clients.matchAll({type:'window'}))client.postMessage(data);}
async function downloadAll(){
 const cache=await caches.open(CACHE);let completed=0;
 for(const resource of resources){const target=url(resource.path);if(!await cache.match(target)){
  const response=await fetch(new Request(target,{cache:'reload'}));if(!response.ok)throw Error('Recurso indisponível');await cache.put(target,response);
 }completed++;if(completed%8===0||completed===resources.length)await broadcast({type:'OFFLINE_PROGRESS',percent:Math.round(completed/resources.length*100),text:`Baixando conteúdos: ${completed} de ${resources.length}.`});}
 return {done:true,version:VERSION};
}
self.addEventListener('message',event=>{
 if(event.data?.type==='ACTIVATE_UPDATE'){event.waitUntil(self.skipWaiting());return;}
 if(event.data?.type==='DOWNLOAD_ALL'){
  if(!downloading)downloading=downloadAll().finally(()=>{downloading=null;});
  event.waitUntil(downloading.then(result=>event.ports[0]?.postMessage(result)).catch(()=>event.ports[0]?.postMessage({error:'Download não concluído'})));
 }
});
