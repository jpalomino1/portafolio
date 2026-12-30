(()=>{const q=matchMedia('(max-width:767px)'),l=document.querySelector('.nv .lang'),bar=document.querySelector('.nv .bar'),menu=document.querySelector('.nv nav>div'),b=[...l.querySelectorAll('button')];
const move=()=>{(q.matches?menu:bar).insertBefore(l,q.matches?null:bar.querySelector('.cta'));b[0].textContent=q.matches?'Español':'ES';b[1].textContent=q.matches?'English':'EN'};q.addEventListener('change',move);move();
const row=document.querySelector('.t-row'),h=document.querySelector('.swipe-hint');let x=null;
row.addEventListener('touchstart',e=>x=e.touches[0].clientX,{passive:true});row.addEventListener('touchmove',e=>{if(Math.abs(e.touches[0].clientX-x)>15)h.classList.add('off')},{passive:true});
row.addEventListener('wheel',e=>{if(e.deltaX)h.classList.add('off')},{passive:true});row.addEventListener('scroll',()=>{if(x!==null&&row.scrollLeft>15)h.classList.add('off')},{passive:true})})();
