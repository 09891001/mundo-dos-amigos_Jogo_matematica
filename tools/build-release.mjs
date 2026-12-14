import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const release='releases/2.4.0/';
const html=readFileSync(resolve(root,release,'index.html'),'utf8');
writeFileSync(resolve(root,'index.html'),html.replaceAll('href="../../','href="./').replace('href="./app.css"',`href="./${release}app.css"`).replace('href="./adventures.css"',`href="./${release}adventures.css"`).replace('href="./characters.css"',`href="./${release}characters.css"`).replace('href="./simple-home.css"',`href="./${release}simple-home.css"`).replace('src="./app.js"',`src="./${release}app.js"`));
for(const [file,hash] of [['game.html','#classic'],['end.html','#end'],['highscores.html','#scores']])writeFileSync(resolve(root,file),`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mundo dos Amigos</title><meta http-equiv="refresh" content="0;url=./index.html${hash}"></head><body><p><a href="./index.html${hash}">Continuar no Mundo dos Amigos</a></p></body></html>\n`);
writeFileSync(resolve(root,'manifest.json'),JSON.stringify({id:'./',name:'Mundo dos Amigos — Matemática',short_name:'Mundo Amigos',lang:'pt-BR',description:'Aventuras matemáticas acessíveis, sem anúncios e sem cadastro.',start_url:'./index.html',scope:'./',display:'standalone',background_color:'#f6fbfa',theme_color:'#e5edd4',prefer_related_applications:false,icons:[192,512].map(n=>({src:`img/icon-${n}.png`,sizes:`${n}x${n}`,type:'image/png',purpose:'any'}))},null,2)+'\n');
const files=['index.html','game.html','end.html','highscores.html','manifest.json','favicon.ico','img/avatar-padrao.png','img/icon-192.png','img/icon-512.png'];
function walk(dir){for(const name of readdirSync(resolve(root,dir))){const path=dir+name;if(statSync(resolve(root,path)).isDirectory())walk(path+'/');else if(!['precache.js','build.json'].includes(name))files.push(path);}}
walk(release);
function publishedBytes(path){const bytes=readFileSync(resolve(root,path));return /\.(html|css|js|json|txt)$/.test(path)?Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n')):bytes;}
const resources=files.map(path=>({path,sha256:createHash('sha256').update(publishedBytes(path)).digest('hex'),essential:!path.endsWith('.mp3')||/\/(welcome|quanto|soma|subtracao|multiplicacao|divisao|correct1|retry1|n[0-9]|n1[0-9]|n20)\.mp3$/.test(path)}));
writeFileSync(resolve(root,release,'precache.js'),'self.MUNDO_RESOURCES='+JSON.stringify(resources)+';\n');
const digest=createHash('sha256').update(JSON.stringify(resources)).digest('hex');
writeFileSync(resolve(root,release,'build.json'),JSON.stringify({version:'2.4.0',contentHash:digest,resources:resources.length},null,2));
console.log(JSON.stringify({version:'2.4.0',resources:resources.length,contentHash:digest}));
