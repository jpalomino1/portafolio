(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nv=$('.nv'),nb=nv.querySelector('button'),set=o=>{nv.classList.toggle('open',o);nb.setAttribute('aria-expanded',o);nb.textContent=o?'Cerrar ✕':'Menú'};
nb.onclick=()=>set(!nv.classList.contains('open'));nv.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
addEventListener('keydown',e=>e.key==='Escape'&&set(false));addEventListener('click',e=>e.composedPath().includes(nv)||set(false));
$$('.q button').forEach(b=>b.onclick=()=>{const open=!b.parentElement.classList.contains('on');$$('.q').forEach(q=>{const on=open&&q===b.parentElement;q.classList.toggle('on',on);q.firstElementChild.setAttribute('aria-expanded',on)});setTimeout(()=>ScrollTrigger.refresh(),500)});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;if(still)return;
const row=$('.t-row'),cards=$$('.t-card'),inner=$$('.t-content'),r=()=>Math.random()-.5,E={duration:.8,ease:'elastic.out(1, 0.75)',overwrite:'auto'};let cur=-1;
const mess=c=>gsap.to(c,{xPercent:r()*8,yPercent:r()*8,rotation:r()*26,scale:1,...E});cards.forEach(c=>gsap.set(c,{xPercent:r()*8,yPercent:r()*8,rotation:r()*14}));
const pick=i=>{if(i===cur)return;if(cur>=0){mess(cards[cur]);cards[cur].style.zIndex=1}cur=i;if(i>=0){cards[i].style.zIndex=9;gsap.to(cards[i],{xPercent:0,yPercent:0,rotation:0,scale:1.06,...E})}inner.forEach((f,b)=>gsap.to(f,{xPercent:i<0||b===i?0:12/(b-i),...E}))};
const wide=matchMedia('(min-width: 768px)');
row.addEventListener('mousemove',e=>{if(!wide.matches)return;const b=row.getBoundingClientRect(),w=cards[0].offsetWidth,l=cards[0].offsetLeft,a=cards[cards.length-1].offsetLeft+w;const x=(e.clientX-b.left-(l-row.offsetLeft))/(a-l);pick(Math.max(0,Math.min(cards.length-1,Math.floor(x*cards.length))))});
row.addEventListener('mouseleave',()=>pick(-1));
cards.forEach((c,i)=>{c.addEventListener('focus',()=>pick(i));c.addEventListener('click',()=>{pick(i);if(!wide.matches)row.scrollTo({left:c.offsetLeft-cards[0].offsetLeft,behavior:'smooth'})})});
const centre=()=>{if(wide.matches)return;const m=row.getBoundingClientRect().left+row.clientWidth/2;let best=0,d=1e9;cards.forEach((c,i)=>{const b=c.getBoundingClientRect(),v=Math.abs(b.left+b.width/2-m);if(v<d){d=v;best=i}});pick(best)};
row.addEventListener('scroll',centre,{passive:true});new IntersectionObserver(([e])=>e.isIntersecting&&centre(),{threshold:.4}).observe(row);
const init=()=>{const h=$('.mwg .pin-height'),pin=$('.mwg .mwg-pin'),y=$$('.media-wrapper'),w=$$('.media'),s=360/y.length;y.forEach((a,i)=>{gsap.set(a,{rotation:-s*i});gsap.set(w[i],{rotation:s*i})});
ScrollTrigger.create({trigger:h,start:'top top',end:'bottom bottom',pin});const t=gsap.timeline({scrollTrigger:{trigger:h,start:'top top',end:'bottom bottom',scrub:true}});
t.to(y,{rotation:'+=180',stagger:.04,ease:'power1.out'}).to(w,{x:0,rotation:'-=180',ease:'power1.out',stagger:.04},'<').from(w,{autoAlpha:0,duration:.03,stagger:.04},'<');ScrollTrigger.sort();ScrollTrigger.refresh();let H=0,T;new ResizeObserver(()=>{const n=document.body.scrollHeight;if(Math.abs(n-H)<4)return;H=n;clearTimeout(T);T=setTimeout(()=>{ScrollTrigger.sort();ScrollTrigger.refresh()},200)}).observe($('main'))};
const wait=()=>document.documentElement.classList.contains('has-loader')?setTimeout(wait,200):init();wait()})()
