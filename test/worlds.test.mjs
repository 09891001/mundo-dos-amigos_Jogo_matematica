import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {rand,shuffle,choices} from '../releases/2.5.0/core.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('../releases/2.5.0/app.js',import.meta.url),'utf8')
let stars=0,finish=0
const ctx=new Proxy({},{get:()=>()=>ctx})
class E{
 children=[];style={setProperty(){}};classList={add(){}}
 append(...c){this.children.push(...c)} replaceChildren(...c){this.children=c}
 setAttribute(){} getContext(){return ctx}getBoundingClientRect(){return {width:640,height:640,left:0,top:0}}
}
let box,after
function node(tag,a,...c){let e=new E();e.tag=tag;e.append(...c);return e}
function button(s,onclick){let e=node('button',{},s);e.click=()=>{if(!e.disabled)onclick({currentTarget:e})};return e}
const noop=()=>{}
const env={rand,shuffle,choices,button,node,document:{head:new E(),createElementNS:()=>new E(),addEventListener:noop},storage:{getItem:noop,setItem:noop},audio:{speak:noop,effect:noop},state:{stars:0},save:noop,renderHeader:noop,panel:()=>box=new E(),later:f=>after=f,interlude:f=>f(),prize:()=>finish++,requestAnimationFrame:noop,window:{addEventListener:noop},islandStart:fn=>fn(),stories:noop,sprint:noop,mosaic:noop,openFreePainting:noop,openVillage:noop,startChosenGame:noop,startGame:noop,main:new E(),panorama:()=>new E()}
vm.createContext(env)
vm.runInContext(code.slice(code.indexOf('// Mundo dos Amigos •'),code.indexOf('const initial='))+';globalThis.list=realms',env)
test('36 entradas e abertura das cinco regiões',()=>{
 assert.equal(env.list.flat().length-5,36)
 env.list.forEach((r,k)=>{vm.runInContext('realm='+k+';worldHome()',env);r.slice(1).forEach((_,i)=>env.launch(k,i))})
})
test('6 pedidos com divisão exata, pausa e premiação',()=>{
 env.pizzaGame()
 for(const [n,per] of [[2,2],[3,2],[2,3],[3,3],[4,2],[3,4]]){
 const plates=box.children[1].children[1].children
 assert.equal(plates.length,n)
 for(const b of plates)for(let i=0;i<per;i++)b.click()
 after()
 }
 assert.equal(finish,1);assert.equal(env.state.stars,6)
})
test('distribuição desigual permite correção',()=>{
 env.pizzaGame()
 const [,plates,,tools]=box.children[1].children
 for(let i=0;i<4;i++)plates.children[0].click()
 assert.equal(env.state.stars,6)
 tools.children[1].click()
 assert.ok(plates.children.every(b=>!b.disabled))
})
test('6000 questões com opções distintas e uma resposta válida',()=>{
 for(const id of [1,2,3,4,5,6,7,8,10,11])for(let i=0;i<600;i++){
 const [q,pic,r,opts]=env.task(id,i%6),o=opts||choices(r)
 assert.ok(q&&pic&&Number.isInteger(r)&&r>=0)
 assert.equal(o.length,new Set(o).size);assert.ok(o.includes(r))
 }
})
