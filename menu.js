
'use strict';
(()=>{
const {dishes,$,$$,money,reducedMotion,isModalOpen}=window.Kuro;
const stage=$('.menu-stage'),plateField=$('#plate-field'),plateTilt=$('#plate-tilt'),plateMotion=$('#plate-motion');
const initial=dishes.findIndex(d=>d.id===new URLSearchParams(location.search).get('dish'));
let index=initial>=0?initial:0;
let changing=false,releaseChange,addTimer,wheelTotal=0,wheelTimer,lastWheel=0,touchStart=null;
dishes.forEach((dish,i)=>{
  const layer=document.createElement('span');
  layer.className='plate-layer'+(i===index?' is-active':'');
  layer.dataset.dish=dish.id;
  layer.setAttribute('aria-hidden',String(i!==index));
  const image=new Image(1536,1536);
  image.src=`assets/${dish.id}.webp`;
  image.alt=`${dish.name}, presented on a matte black ceramic plate`;
  image.draggable=false;
  image.decoding='async';
  if(i===index) image.fetchPriority='high';
  layer.append(image);
  plateMotion.append(layer);
});
$('#dish-list').innerHTML=dishes.map((d,i)=>`<button class="dish-nav-item ${i===index?'is-active':''}" data-index="${i}" ${i===index?'aria-current="true"':''} aria-label="${d.name}, ${money(d.price)}"><span class="dish-thumb"><img src="assets/${d.id}.webp" alt="" width="48" height="48"></span><span><span class="dish-nav-name">${d.name}</span><span class="dish-nav-price">${money(d.price)}</span></span></button>`).join('');

function renderDishCopy(){
  const d=dishes[index];
  $('#add-order').dataset.addDish=d.id;
  $('#dish-number').textContent=String(index+1).padStart(2,'0');
  $('#dish-category').textContent=d.category;
  $('#dish-title').innerHTML=d.title;
  $('#dish-japanese').textContent=d.japanese;
  $('#dish-description').textContent=d.description;
  $('#dish-price').textContent=money(d.price);
  $('#plate-button').setAttribute('aria-label',`Discover the ingredients in ${d.name}`);
  $('#menu-progress').style.transform=`translateX(${index*100}%)`;
  $$('.dish-nav-item').forEach((button,i)=>{button.classList.toggle('is-active',index===i);if(index===i)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current')});
  $('#ingredient-map').innerHTML=d.ingredients.map(([source,name])=>`<span class="ingredient"><span class="ingredient-line"></span><span class="ingredient-text"><small>${source}</small>${name}</span></span>`).join('');
  $('#dish-announcement').textContent=`${d.name}, ${money(d.price)}. ${d.description}`;
}

function goTo(next,direction=1){
  next=(next+dishes.length)%dishes.length;
  if(changing||index===next||isModalOpen()||$('#menu-view').hidden)return;
  changing=true;
  inspect(false);
  const oldLayer=$('.plate-layer.is-active');
  const nextLayer=$(`.plate-layer[data-dish="${dishes[next].id}"]`);
  const duration=reducedMotion.matches?1:700;
  const oldAnimation=oldLayer.animate([{opacity:1,transform:'rotate(0deg) scale(1)'},{opacity:0,transform:`rotate(${direction*22}deg) scale(.84) translateX(${-direction*45}px)`}],{duration:duration*.8,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  nextLayer.classList.add('is-active');
  nextLayer.setAttribute('aria-hidden','false');
  nextLayer.animate([{opacity:0,transform:`rotate(${-direction*25}deg) scale(.82) translateX(${direction*45}px)`},{opacity:1,transform:'rotate(0deg) scale(1) translateX(0px)'}],{duration,easing:'cubic-bezier(.22,1,.36,1)'});
  oldLayer.classList.remove('is-active');
  oldLayer.setAttribute('aria-hidden','true');
  index=next;
  renderDishCopy();
  $('#copy-content').animate([{opacity:0,transform:`translateY(${direction*16}px)`},{opacity:1,transform:'translateY(0)'}],{duration:duration*.8,delay:duration*.12,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
  resetAddButton();
  clearTimeout(releaseChange);
  releaseChange=setTimeout(()=>{oldAnimation.cancel();changing=false},duration);
}

function inspect(on){
  stage.classList.toggle('is-inspecting',on);
  plateField.classList.toggle('is-inspecting',on);
  $('#plate-button').setAttribute('aria-pressed',String(on));
}
$('#dish-list').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b){const n=Number(b.dataset.index);goTo(n,n>index?1:-1)}});
$('#previous-dish').addEventListener('click',()=>goTo(index-1,-1));
$('#next-dish').addEventListener('click',()=>goTo(index+1,1));
plateField.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!changing)inspect(true)});
plateField.addEventListener('pointerleave',()=>{inspect(false);plateTilt.style.transform=''});
plateField.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reducedMotion.matches)return;
  const b=plateField.getBoundingClientRect();
  const x=(e.clientX-b.left)/b.width-.5;
  const y=(e.clientY-b.top)/b.height-.5;
  plateTilt.style.transform=`rotateX(${-y*5}deg) rotateY(${x*5}deg)`;
});
$('#plate-button').addEventListener('click',()=>{if(!changing)inspect(!plateField.classList.contains('is-inspecting'))});
$('#plate-button').addEventListener('blur',()=>inspect(false));
$('#menu-view').addEventListener('wheel',e=>{
  if(isModalOpen()||changing||innerWidth<=760)return;
  if(Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
  e.preventDefault();
  if(Date.now()-lastWheel<1050)return;
  wheelTotal+=e.deltaY;
  clearTimeout(wheelTimer);
  wheelTimer=setTimeout(()=>wheelTotal=0,160);
  if(Math.abs(wheelTotal)>42){const dir=wheelTotal>0?1:-1;lastWheel=Date.now();wheelTotal=0;goTo(index+dir,dir)}
},{passive:false});
$('#plate-button').addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY}},{passive:true});
$('#plate-button').addEventListener('touchend',e=>{if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){goTo(index+(dx<0?1:-1),dx<0?1:-1)}touchStart=null},{passive:true});


function resetAddButton(){clearTimeout(addTimer);$('#add-order').classList.remove('added');$('[data-add-label]',$('#add-order')).textContent='Add to order';$('#add-order>.plus').textContent='+'}
document.addEventListener('kuro:modalopen',()=>inspect(false));
addEventListener('keydown',e=>{
 if(isModalOpen()||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;
 if(e.key==='Escape')inspect(false);
 if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();goTo(index+1,1)}
 if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();goTo(index-1,-1)}
});
renderDishCopy();
})();
