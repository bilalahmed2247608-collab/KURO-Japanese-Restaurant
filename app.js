'use strict';
(() => {

const dishes = [
  {id:'wagyu',name:'Wagyu Tataki',title:'Wagyu<br>Tataki',japanese:'和牛のたたき',category:'SIGNATURE',price:38,description:'A quick sear, a cool center. A5 wagyu, shaved black truffle and a bright, citrus ponzu.',ingredients:[['THE CUT','Wagyu striploin'],['EARTH & UMAMI','Black truffle'],['BRIGHT & BALANCED','Citrus ponzu'],['THE FINISH','Micro shiso']]},
  {id:'nigiri',name:'Omakase Nigiri',title:'Omakase<br>Nigiri',japanese:'おまかせ握り',category:'SUSHI',price:46,description:'Eight pieces chosen by the chef tonight: otoro, salmon, uni, ikura and charcoal-glazed unagi over warm vinegar rice.',ingredients:[['AT THE HEART','Seasoned rice'],['THE OCEAN','Daily selection'],['RICH & DELICATE','Hokkaido uni'],['THE FINISH','Fresh wasabi']]},
  {id:'ramen',name:'Tonkotsu Ramen',title:'Tonkotsu<br>Ramen',japanese:'豚骨ラーメン',category:'NOODLES',price:22,description:'Eighteen-hour pork bone broth, torched chashu, a jammy ajitama egg and thin Hakata noodles.',ingredients:[['SLOW & STEADY','Tonkotsu broth'],['OVER THE FIRE','Torched chashu'],['SOFT CENTER','Ajitama egg'],['THE FINISH','Black garlic oil']]},
  {id:'cod',name:'Miso Black Cod',title:'Miso<br>Black Cod',japanese:'銀鱈の西京焼き',category:'FROM THE FIRE',price:34,description:'Silky black cod, patiently marinated in sweet saikyo miso. Charred edges, delicate flakes and pickled ginger.',ingredients:[['FROM THE SEA','Black cod'],['SWEET & SAVOURY','Saikyo miso'],['A LITTLE HEAT','Charcoal finish'],['BRIGHT & CLEAN','Pickled ginger']]},
  {id:'chirashi',name:'Chirashi Bowl',title:'Chirashi<br>Bowl',japanese:'ちらし寿司',category:'RICE & SEA',price:32,description:'The colours of the market over warm sushi rice. Sashimi, salmon roe, avocado and a little toasted sesame.',ingredients:[['THE FOUNDATION','Sushi rice'],['THE DAILY CATCH','Market sashimi'],['SMALL TREASURES','Salmon roe'],['THE FINISH','Toasted sesame']]},
  {id:'matcha',name:'Matcha Cheesecake',title:'Matcha<br>Cheesecake',japanese:'抹茶チーズケーキ',category:'A SWEET ENDING',price:14,description:'Ceremonial-grade matcha folded with cream cheese. Served with black sesame, vanilla cream and kumquats.',ingredients:[['GREEN & VIBRANT','Ceremonial matcha'],['SOFT & SILKY','Cream cheese'],['DARK & NUTTY','Black sesame'],['THE FINISH','Vanilla cream']]}
];
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const money = n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let lastFocus = null;
let activeModal = null;
let cart = readStore('kuro-cart',{});
let pickupIndex = 0;
let pickupChoices = [];
let toastTimer;
const addTimers=new WeakMap();
cart=Object.fromEntries(dishes.map(d=>[d.id,Math.min(30,Math.max(0,Math.floor(Number(cart?.[d.id])||0)))]).filter(([,q])=>q));
function readStore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function writeStore(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function announce(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2800)}
function addToCart(id,button){
 const dish=dishes.find(d=>d.id===id);if(!dish)return;
 if((cart[id]||0)>=30){announce('A maximum of 30 of each dish can be added.');return}
 cart[id]=(cart[id]||0)+1;writeStore('kuro-cart',cart);renderCart();
 $('#cart-count').classList.remove('bump');void $('#cart-count').offsetWidth;$('#cart-count').classList.add('bump');
 if(button){
  clearTimeout(addTimers.get(button));button.classList.add('added');
  const label=$('[data-add-label]',button);if(label)label.textContent='Added to order';
  addTimers.set(button,setTimeout(()=>{button.classList.remove('added');if(label)label.textContent='Add to order'},1700));
 }
 announce(`${dish.name} added to your order`);
}
function cartSummary(){const subtotal=dishes.reduce((a,d)=>a+(cart[d.id]||0)*d.price,0);const tax=Math.round(subtotal*.08875*100)/100;const count=Object.values(cart).reduce((a,q)=>a+q,0);return{subtotal,tax,total:subtotal+tax,count}}
function renderCart(){
  const {subtotal,tax,total,count}=cartSummary();
  $('#cart-count').textContent=count;$('#cart-amount').textContent=money(subtotal);
  $('#open-cart').setAttribute('aria-label',`Open order, ${count} ${count===1?'item':'items'}, ${money(subtotal)}`);
  $('#cart-items').innerHTML=dishes.filter(d=>cart[d.id]).map(d=>`<article class="cart-item"><img class="cart-item-image" src="assets/${d.id}.webp" alt="" width="65" height="65"><div><h3>${d.name}</h3><span class="cart-item-unit">${money(d.price)}</span><div class="quantity" aria-label="Quantity of ${d.name}"><button data-quantity="${d.id}" data-delta="-1" aria-label="Remove one ${d.name}">−</button><span aria-live="polite">${cart[d.id]}</span><button data-quantity="${d.id}" data-delta="1" aria-label="Add one ${d.name}" ${cart[d.id]>=30?'disabled':''}>+</button></div></div><div><span class="cart-item-total">${money(cart[d.id]*d.price)}</span><button class="cart-item-remove" data-remove="${d.id}" aria-label="Remove ${d.name} from order">Remove</button></div></article>`).join('');
  $('#cart-empty').hidden=count>0;$('#order-form').hidden=count===0;$('#cart-items').hidden=count===0;
  $('#subtotal').textContent=money(subtotal);$('#tax').textContent=money(tax);$('#total').textContent=money(total);
}
$('#cart-items').addEventListener('click',e=>{
  const quantity=e.target.closest('[data-quantity]'),remove=e.target.closest('[data-remove]');
  if(quantity){const id=quantity.dataset.quantity;cart[id]=Math.min(30,Math.max(0,(cart[id]||0)+Number(quantity.dataset.delta)));if(!cart[id])delete cart[id]}
  else if(remove)delete cart[remove.dataset.remove];else return;
  writeStore('kuro-cart',cart);renderCart();
  if(quantity){const replacement=$(`[data-quantity="${quantity.dataset.quantity}"][data-delta="${quantity.dataset.delta}"]`);replacement?.focus()}
});
function buildPickupTimes(){
  const now=new Date();
  const round=new Date(Math.ceil((now.getTime()+20*60000)/(15*60000))*(15*60000));
  pickupChoices=[{label:'ASAP · 20 min',time:'in approximately 20 minutes'},...Array.from({length:4},(_,i)=>{const d=new Date(round.getTime()+i*15*60000);const label=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});return{label,time:`at ${label}`}})];
  pickupIndex=0;
  $('#pickup-times').innerHTML=pickupChoices.map((p,i)=>`<button type="button" class="time-option ${i===0?'is-selected':''}" data-pickup="${i}" aria-pressed="${i===0}">${p.label}</button>`).join('');
}
$('#pickup-times').addEventListener('click',e=>{const b=e.target.closest('[data-pickup]');if(!b)return;pickupIndex=Number(b.dataset.pickup);$$('[data-pickup]').forEach((b,i)=>{b.classList.toggle('is-selected',i===pickupIndex);b.setAttribute('aria-pressed',String(i===pickupIndex))})});


function openModal(name){
 const origin=activeModal?lastFocus:document.activeElement;
 if(activeModal)closeModal(false);
 lastFocus=origin;activeModal=name;
 const shell=$(`#${name}-shell`);shell.hidden=false;document.body.classList.add('modal-open');
 if(name==='cart'){buildPickupTimes();renderCart()}
 if(name==='reserve')resetReservation();
 $$('.site-header,[data-page-content],.site-footer').forEach(el=>el.inert=true);
 document.dispatchEvent(new CustomEvent('kuro:modalopen'));
 $('[role="dialog"]',shell).focus();
}
function closeModal(restoreFocus=true){
 if(!activeModal)return;
 $(`#${activeModal}-shell`).hidden=true;activeModal=null;document.body.classList.remove('modal-open');
 $$('.site-header,[data-page-content],.site-footer').forEach(el=>el.inert=false);
 if(restoreFocus&&lastFocus?.isConnected&&!lastFocus.closest('[hidden]'))lastFocus.focus();
}
document.addEventListener('click',e=>{
 const reserve=e.target.closest('[data-reserve]'),add=e.target.closest('[data-add-dish]'),close=e.target.closest('[data-close]'),allergens=e.target.closest('[data-allergens]');
 if(reserve){e.preventDefault();openModal('reserve')}
 if(add){e.preventDefault();addToCart(add.dataset.addDish,add)}
 if(close)closeModal();
 if(allergens)openModal('allergens');
});
$('#open-cart').addEventListener('click',()=>openModal('cart'));
$('#allergens-button')?.addEventListener('click',()=>openModal('allergens'));
$('#order-form').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#order-name').value.trim();
  if(!name){$('#order-name').setCustomValidity('Please enter a name for your order.');$('#order-name').reportValidity();return}
  const {total,count}=cartSummary();if(!count)return;
  const receipt=dishes.filter(d=>cart[d.id]).map(d=>({name:d.name,quantity:cart[d.id],total:d.price*cart[d.id]}));
  const orderNumber=`KURO-${String(Date.now()).slice(-4)}`;
  $('#confirmation-number').textContent=`ORDER PREVIEW ${orderNumber}`;
  $('#confirmation-title').textContent=`Thanks, ${name.split(/\s/)[0]}.`;
  $('#confirmation-detail').textContent=`Pickup ${pickupChoices[pickupIndex].time} · ${money(total)} at the counter`;
  $('#confirmation-items').innerHTML=receipt.map(r=>`<div class="confirmation-item"><span>${r.quantity} × ${r.name}</span><span>${money(r.total)}</span></div>`).join('');
  writeStore('kuro-order-preview',{number:orderNumber,name,total,items:receipt,createdAt:new Date().toISOString()});
  cart={};writeStore('kuro-cart',cart);renderCart();openModal('confirmation');
});
$('#order-name').addEventListener('input',()=>$('#order-name').setCustomValidity(''));

const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
const todayString=today.toISOString().slice(0,10);
$('#reserve-date').min=todayString;$('#reserve-date').value=todayString;
function resetReservation(){$('#reservation-form').hidden=false;$('#reservation-success').hidden=true;$('#reserve-title').textContent='Make an evening of it.'}
$('#reservation-form').addEventListener('submit',e=>{
  e.preventDefault();const name=$('#reserve-name').value.trim();if(!name){$('#reserve-name').setCustomValidity('Please enter your name.');$('#reserve-name').reportValidity();return}
  if($('#reserve-date').value<todayString){$('#reserve-date').setCustomValidity('Please choose today or a future date.');$('#reserve-date').reportValidity();return}
  const date=new Date(`${$('#reserve-date').value}T12:00:00`);const guests=Number($('#reserve-guests').value);const time=$('#reserve-time').value;
  $('#reservation-form').hidden=true;$('#reservation-success').hidden=false;
  $('#reserve-title').textContent=`Thank you, ${name.split(/\s/)[0]}.`;
  $('#reservation-summary').textContent=`${guests} ${guests===1?'guest':'guests'} · ${date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})} · ${time}`;
  $('#reservation-success').tabIndex=-1;
  $('#reservation-success').focus();
  writeStore('kuro-reservation-preview',{name,date:$('#reserve-date').value,guests,time});
});
$('#reserve-name').addEventListener('input',()=>$('#reserve-name').setCustomValidity(''));
$('#reserve-date').addEventListener('input',()=>$('#reserve-date').setCustomValidity(''));


addEventListener('keydown',e=>{
 if(e.key==='Escape'&&activeModal){closeModal();return}
 if(activeModal&&e.key==='Tab'){
  const shell=$(`#${activeModal}-shell`);
  const focusable=$$('button,a,input,select,textarea,[tabindex="0"]',shell).filter(el=>!el.disabled&&el.getClientRects().length&&!el.classList.contains('modal-backdrop'));
  const first=focusable[0],last=focusable.at(-1),dialog=$('[role="dialog"]',shell);
  if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last?.focus()}
  else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===dialog)){e.preventDefault();first?.focus()}
 }
});
const revealElements=$$('.reveal');
if(!reducedMotion.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08});
 revealElements.forEach(el=>{el.classList.add('will-reveal');observer.observe(el)});
}
let scrollQueued=false;
function updateScroll(){scrollQueued=false;$('.site-header')?.classList.toggle('is-scrolled',scrollY>20);if(!reducedMotion.matches&&$('.hero-photo'))$('.hero-photo').style.setProperty('--hero-offset',`${Math.min(scrollY*.15,100)}px`)}
addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateScroll)}},{passive:true});
renderCart();updateScroll();
window.Kuro={dishes,$,$$,money,reducedMotion,isModalOpen:()=>!!activeModal,announce};
// Keep links shared from the first version working.
if(document.body.dataset.page==='home'&&location.hash==='#menu')location.replace('menu.html');
if(document.body.dataset.page==='home'&&location.hash==='#story')location.replace('story.html');
if(location.hash==='#reserve')openModal('reserve');
})();
