(()=>{
const all=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer: fine)').matches;
const pose=p=>`assets/characters/az-${p}.png`;

// Watak: tukar fail PNG, tak perlu ubah code
[['home','waving','Hi there!'],['about','thinking','Hmm...'],['projects','presenting','My work!'],['skills','coding','Coding time'],['journey','reading','Still learning'],['awards','celebrating','Yay!'],['contact','goodbye','Bye, see you!']].forEach(([id,p,t])=>{
  const b=document.createElement('button');
  b.className='char';b.setAttribute('aria-label',t);
  b.innerHTML=`<span>${t}</span><img src="${pose(p)}" alt="" loading="lazy">`;
  b.onclick=()=>window.gsap&&!calm&&gsap.fromTo(b,{y:0,rotation:0},{y:-30,rotation:8,yoyo:true,repeat:1,duration:.25});
  document.getElementById(id).appendChild(b);
});
document.querySelector('.dock').insertAdjacentHTML('beforeend',`<img class="buddy" src="${pose('waving')}" alt="">`);
document.querySelector('#load b').innerHTML=`<img src="${pose('coding')}" alt="" style="width:9rem;margin:auto">AZ &lt;/&gt;`;
all('.dock a').forEach(a=>{a.dataset.tip=a.title;a.setAttribute('aria-label',a.title);a.removeAttribute('title')});
addEventListener('scroll',()=>{
  let id;all('section').forEach(s=>{if(s.getBoundingClientRect().top<innerHeight/2)id=s.id||id});
  all('.dock a').forEach(a=>a.classList.toggle('on',a.hash==='#'+id));
},{passive:true});

if(!window.gsap||calm)return;
gsap.registerPlugin(ScrollTrigger);
const on=(el,o={})=>({scrollTrigger:{trigger:el,start:'top 85%',...o}});

// Hero: huruf demi huruf
const h1=document.querySelector('#home h1');
h1.setAttribute('aria-label',h1.textContent);
h1.innerHTML=h1.innerHTML.split('<br>').map(l=>l.split(' ').map(w=>`<span aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...w].map(c=>`<i style="display:inline-block;font-style:normal">${c}</i>`).join('')}</span>`).join(' ')).join('<br>');
gsap.from('#home h1 i',{yPercent:100,opacity:0,rotation:12,stagger:.035,delay:1,ease:'back.out(2)'});
gsap.to('.me',{yPercent:12,ease:'none',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:true}});
gsap.from('#about img.r',{clipPath:'inset(100% 0 0 0)',duration:1.2,...on('#about img.r')});
gsap.from('#intern img',{clipPath:'circle(0% at 50% 50%)',duration:1.4,...on('#intern img')});
gsap.from('.chips button',{scale:0,rotation:-30,stagger:.06,ease:'back.out(2)',...on('.chips')});
all('.line').forEach(l=>{l.insertAdjacentHTML('afterbegin','<i></i>');gsap.from(l.querySelector('i'),{scaleY:0,ease:'none',...on(l,{end:'top 45%',scrub:true})})});
all('h2').forEach(h=>gsap.from(h,{x:-80,skewX:12,duration:.8,...on(h)}));
all('.wave path').forEach(p=>gsap.to(p,{attr:{d:'M0 3C25 11 40 0 60 5S85 10 100 2V10H0Z'},ease:'none',...on(p.closest('svg'),{start:'top bottom',end:'top top',scrub:true})}));
gsap.from('footer>*',{y:40,opacity:0,stagger:.15,...on('footer',{start:'top bottom'})});

// Projek: scroll menegak jadi gerakan mendatar (desktop)
gsap.matchMedia().add('(min-width:900px) and (min-height:650px)',()=>{
  const t=document.querySelector('.track'),w=document.createElement('div');
  t.before(w);w.appendChild(t);t.style.overflow='visible';
  const d=()=>Math.max(0,t.scrollWidth-w.clientWidth);
  gsap.to(t,{x:()=>-d(),ease:'none',scrollTrigger:{trigger:w,start:'top 70px',end:()=>'+='+d(),pin:true,scrub:1,invalidateOnRefresh:true}});
  return()=>{t.style.overflow='';w.replaceWith(t)};
});
addEventListener('load',()=>ScrollTrigger.refresh());

if(!fine)return;
// Magnetic + dock magnification
all('.btn,nav a,.dock a,footer a').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.x-r.width/2)*.25,y:(e.clientY-r.y-r.height/2)*.25,duration:.3})});
  el.addEventListener('pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.8,ease:'elastic.out(1,.3)'}));
});
const dock=document.querySelector('.dock'),icons=all('.dock a');
dock.addEventListener('pointermove',e=>icons.forEach(a=>{const r=a.getBoundingClientRect();gsap.to(a,{scale:1+.6*Math.max(0,1-Math.abs(e.clientX-r.x-r.width/2)/90),transformOrigin:'50% 100%',duration:.2})}));
dock.addEventListener('pointerleave',()=>gsap.to(icons,{scale:1,ease:'elastic.out(1,.4)'}));

// Custom cursor
document.body.insertAdjacentHTML('beforeend','<div class="cur" id="ring"></div><div class="cur" id="dot"></div>');
document.documentElement.classList.add('fine');
const ring=document.getElementById('ring'),dot=document.getElementById('dot');
const rx=gsap.quickTo(ring,'x',{duration:.35}),ry=gsap.quickTo(ring,'y',{duration:.35});
addEventListener('pointermove',e=>{
  rx(e.clientX);ry(e.clientY);gsap.set(dot,{x:e.clientX,y:e.clientY});
  const t=e.target,label=t.closest('#three')?'DRAG':t.closest('#game')?'PLAY':t.closest('.p,figure')?'VIEW':'';
  ring.textContent=label;ring.classList.toggle('big',!!(label||t.closest('a,button,label,img')));
});
addEventListener('pointerdown',()=>gsap.fromTo(ring,{scale:.6},{scale:1}));
})();
