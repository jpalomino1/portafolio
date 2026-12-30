document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();e.stopPropagation();
const n=document.querySelector('.nv');n.classList.remove('open');const b=n.querySelector('button');b.setAttribute('aria-expanded',false);b.textContent='Menú';
const y=()=>t.id==='inicio'?0:t.getBoundingClientRect().top+scrollY-(t.id==='ideas'?0:70);
if(lenis){lenis.start();lenis.scrollTo(y(),{duration:1.2,force:true,onComplete:()=>{if(Math.abs(scrollY-y())>4)lenis.scrollTo(y(),{duration:.4})}})}else scrollTo({top:y(),behavior:'smooth'})},true);
document.querySelector('.nv nav').setAttribute('data-lenis-prevent','');
const cvl=()=>document.querySelectorAll('.dlcv,.soc-cv,.row-cv').forEach(x=>x.href='cv/Juana_Palomino_CV_'+(document.documentElement.lang==='en'?'EN':'ES')+'.pdf');cvl();new MutationObserver(cvl).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
