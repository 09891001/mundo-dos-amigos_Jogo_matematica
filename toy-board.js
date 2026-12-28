/* Objetos manipuláveis para as três primeiras viagens de matemática. */
window.MundoBoard = function (canvas, id, picture, sound) {
 if (![1,2,3].includes(id)) return;
 const scene = document.createElement('div');
 scene.className = 'toy-stage toy-' + id;
 const item = ['','maçã','moeda','robô'][id];
 const rows = picture.split('\n').filter(row=>row.includes(['','🍎','🪙','🤖'][id]));
 const limit = id===2 ? Number(picture.split('− ')[1]) : Infinity;
 let count=0;
 const score = document.createElement('output');
 score.textContent = id===2 ? 'Gaste '+limit : 'Toque para contar';
 scene.append(score);
 for(const line of rows){
  const group=document.createElement('div');
  const amount=Array.from(line).length;
  group.className='toy-box';
  group.style.setProperty('--cols',id===2?Math.min(5,Math.ceil(Math.sqrt(amount))):amount>5?Math.ceil(amount/2):amount);
  for(let i=0;i<amount;i++){
   const button=document.createElement('button');
   button.type='button';
   button.className='toy-item';
   button.setAttribute('aria-label',item+' '+(i+1));
   button.setAttribute('aria-pressed','false');
   button.innerHTML='<i aria-hidden="true"></i>';
   button.onclick=()=>{
    const was=button.classList.contains('marked');
    if(!was&&count>=limit)return;
    count+=was?-1:1;
    button.classList.toggle('marked',!was);
    button.setAttribute('aria-pressed',String(!was));
    sound();
    score.textContent=id===2?'Gastas '+count+' de '+limit:'Contagem '+count;
   };
   group.append(button);
  }
  scene.append(group);
 }
 canvas.replaceWith(scene);
};
