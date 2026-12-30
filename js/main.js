const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 767px)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const ok = !!(window.gsap && window.ScrollTrigger);
if (!ok) document.documentElement.classList.add('no-js');
else gsap.registerPlugin(ScrollTrigger);

/* Scroll suave */
const lenis = !reduce && window.Lenis ? new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) }) : null;
if (lenis && ok) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

/* Menú: barra de herramientas en desktop; en celular abre un panel que entra y sale deslizándose */
const panel = $('#panel'), menuBtn = $('.dock__menu');
const setMenu = open => {
  panel.classList.toggle('is-open', open); panel.setAttribute('aria-hidden', !open);
  menuBtn.setAttribute('aria-expanded', open);
  open ? lenis?.stop() : lenis?.start();
};
menuBtn.addEventListener('click', () => setMenu(true));
$('.panel__close').addEventListener('click', () => setMenu(false));
$('.panel__overlay').addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
$$('a.go').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const t = a.getAttribute('href'), wasOpen = panel.classList.contains('is-open');
  setMenu(false);
  const go = () => lenis ? lenis.scrollTo(t === '#inicio' ? 0 : $(t), { duration: 1.4, offset: -10 }) : (t === '#inicio' ? scrollTo({ top: 0, behavior: 'smooth' }) : $(t).scrollIntoView({ behavior: 'smooth' }));
  wasOpen ? setTimeout(go, 450) : go();
}));
// Link activo en la barra
const dockLinks = $$('.dock a.go');
const dockPill = $('.dock__pill');
let activeLink = null;
const movePill = l => {
  if (!l || !l.offsetWidth) { dockPill.style.opacity = 0; return; }
  dockPill.style.width = l.offsetWidth + 'px'; dockPill.style.transform = `translateX(${l.offsetLeft}px)`; dockPill.style.opacity = 1;
};
const setActive = id => {
  activeLink = dockLinks.find(l => l.getAttribute('href') === '#' + id) || null;
  dockLinks.forEach(l => l.classList.toggle('is-on', l === activeLink)); movePill(activeLink);
};
$$('main section[id]').forEach(sec => new IntersectionObserver(([en]) => { if (en.isIntersecting) setActive(sec.id); }, { rootMargin: '-45% 0px -50% 0px' }).observe(sec));
// Al pasar el mouse el fondo blanco sigue al link; al salir regresa a la sección activa
dockLinks.forEach(l => l.addEventListener('mouseenter', () => movePill(l)));
$('.dock').addEventListener('mouseleave', () => movePill(activeLink));
addEventListener('resize', () => movePill(activeLink));

/* Videos: solo se reproducen cuando se ven */
const vio = new IntersectionObserver(es => es.forEach(en => {
  const v = en.target;
  if (en.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: .3 });
$$('video').forEach(v => { v.muted = true; vio.observe(v); });

/* Separa un título en letras (con máscara por palabra) sin romper los estilos internos */
function splitChars(root) {
  const out = [];
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.append(t); return; }
        const w = document.createElement('span'); w.className = 'sw';
        [...t].forEach(ch => { const c = document.createElement('span'); c.className = 'sc'; c.textContent = ch; w.append(c); out.push(c); });
        f.append(w);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && !n.matches('br, .sel')) walk(n);
  });
  walk(root);
  return out;
}

/* Loader: la página entra desde abajo mientras el fondo negro se aleja y se oscurece */
const rootEl = document.documentElement;
const loaderOut = new Promise(res => {
  if (!rootEl.classList.contains('has-loader') || !ok) { rootEl.classList.remove('has-loader'); return res(); }
  lenis?.stop();
  const page = $('.page'), since = window.__loaderStart ? (performance.now() - window.__loaderStart) / 1000 : 0;
  gsap.timeline({ delay: Math.max(.15, .85 - since) })
    .to('.loader__in', { scale: .9, yPercent: -6, duration: 1.1, ease: 'power3.inOut' }, 0)
    .to('.loader__shade', { opacity: .55, duration: 1.1, ease: 'power2.in' }, 0)
    .fromTo(page, { y: () => innerHeight }, { y: 0, duration: 1.1, ease: 'power3.inOut', immediateRender: false }, 0)
    .add(res, .5)
    .add(() => { rootEl.classList.remove('has-loader'); gsap.set(page, { clearProps: 'transform' }); scrollTo(0, 0); lenis?.start(); ScrollTrigger.refresh(); });
});

if (ok && !reduce) {
  /* Entrada del hero: las celdas de foto y color se revelan una a una, el título sube */
  const heroTl = gsap.timeline({ paused: true });
  loaderOut.then(() => heroTl.play());
  const tiles = $$('.cl.c, .cl.k');
  gsap.set(tiles, { clipPath: 'inset(0 0 100% 0)' });
  heroTl.from('.ph img, .ph video', { scale: 1.25, duration: 1.6, ease: 'expo.out' }, 0);
  heroTl.to(tiles, { clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'expo.inOut', stagger: { each: .06, from: 'random' }, delay: .1 }, 0);
    heroTl.from('.hero__kicker, .hero__sub', { yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08, delay: .6 }, 0);
  // Título del hero: cada letra sube desde su máscara en orden aleatorio
  heroTl.from(splitChars($('.hero__name')), { yPercent: 110, duration: .55, ease: 'expo.out', stagger: { each: .022, from: 'random' }, delay: .05 }, 0);
  // H2: lo mismo al entrar a pantalla
  $$('.split').forEach(el => {
    const chars = splitChars(el);
    gsap.set(chars, { yPercent: 110 });
    ScrollTrigger.create({ trigger: el, start: el.closest('#marcas') ? 'top 96%' : 'top 88%', once: true,
      onEnter: () => gsap.to(chars, { yPercent: 0, duration: el.closest('#marcas') ? .38 : .65, ease: 'expo.out', stagger: { each: el.closest('#marcas') ? .009 : .022, from: 'random' } }) });
  });

  /* Aparición suave por lotes (más ágil en las secciones de FAST) */
  const FAST = '#trabajo, #marcas, #testimonios, .art';
  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: (i, el) => el.closest(FAST) ? .7 : 1, ease: 'power3.out', stagger: .07, overwrite: true }) });

  /* Sobre mí: cada palabra pasa de gris a negro con el scroll */
  const about = $('.about');
  const wrap = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { f.append(t); return; }
        const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = t; f.append(sp); });
      n.replaceWith(f);
    } else if (!n.classList.contains('pill-img')) wrap(n);
  });
  wrap(about);
  const words = $$('.w, .pill-img, .hl', about);
  gsap.set(words, { opacity: .15 });
  gsap.to(words, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: about, start: 'top 80%', end: 'bottom 50%', scrub: true } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    // Marcos de Mi trabajo: suben a distinta velocidad
    $$('.frame').forEach((f, i) => gsap.fromTo(f, { y: i % 2 ? 60 : 0 }, { y: i % 2 ? -40 : 0, ease: 'none',
      scrollTrigger: { trigger: '.frames', start: 'top bottom', end: 'bottom top', scrub: true } }));
    // Banda artística: el contenedor de colores empieza chico y se abre hasta llenar la sección (el texto queda igual)
    gsap.fromTo('.art__bg', { clipPath: 'inset(16% 13% round 36px)' }, { clipPath: 'inset(0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: '.art', start: 'top 85%', end: 'top 10%', scrub: true } });
  });
} else {
  $$('.rv').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
}


/* Footer revelado: el contenido deja espacio abajo del tamaño del footer fijo */
const mainEl = $('main'), footEl = $('.foot');
const fitFoot = () => { mainEl.style.marginBottom = isMobile ? '' : footEl.offsetHeight + 'px'; };
fitFoot(); addEventListener('resize', fitFoot); addEventListener('load', fitFoot);

/* iOS: habilita el estado :active de las cards al tocarlas */
document.addEventListener('touchstart', () => {}, { passive: true });

/* Copiar correo al tocar la tarjeta */
$$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  const label = $('span', btn), txt = label.textContent;
  try { await navigator.clipboard.writeText(btn.dataset.copy); label.textContent = '¡Correo copiado! ✓'; }
  catch { location.href = 'mailto:' + btn.dataset.copy; return; }
  setTimeout(() => { label.textContent = txt; }, 1800);
}));

/* Cursor "Invitado" (Figma): flecha rellena + etiqueta con nombre que siguen al puntero 14px a la derecha y 18px abajo.
   Solo con mouse/trackpad y sin "reducir movimiento"; es una capa encima de la página que no recibe clics. */
(() => {
  const CFG = { name: 'Invitado', size: 22, radius: 1.75, follow: .55, tag: true, color: '#3f7585', dx: -3, dy: -2 };   // reemplaza al cursor: la punta va en el puntero
  const mqFine = matchMedia('(hover: hover) and (pointer: fine)'), mqMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let teardown = null;
  const mount = () => {
    const el = document.createElement('div');
    el.className = 'fcur'; el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--s', CFG.size + 'px'); el.style.setProperty('--fc', CFG.color);
    // Flecha rellena; el trazo del mismo color con unión redonda le da el radio a las esquinas
    el.innerHTML = `<svg viewBox="0 0 22 22"><path d="M3 2.5 19 10l-7.2 2.2L8.4 19.5Z" fill="${CFG.color}" stroke="${CFG.color}" stroke-width="${CFG.radius * 2}" stroke-linejoin="round"/></svg>` +
      (CFG.tag ? `<span class="fcur__tag">${CFG.name}</span>` : '');
    document.body.append(el);
    document.documentElement.classList.add('has-fcur');   // oculta el cursor del sistema solo mientras el azul está activo
    const tgt = { x: innerWidth / 2, y: innerHeight / 2 }, pos = { ...tgt };
    let raf = 0, seen = false;
    const onMove = e => {
      tgt.x = e.clientX + CFG.dx; tgt.y = e.clientY + CFG.dy;
      if (!seen) { pos.x = tgt.x; pos.y = tgt.y; seen = true; }
      el.classList.add('is-on');
      el.classList.toggle('is-hot', !!(e.target.closest && e.target.closest('a, button, input')));
    };
    const onLeave = () => el.classList.remove('is-on');
    const loop = () => {
      pos.x += (tgt.x - pos.x) * CFG.follow; pos.y += (tgt.y - pos.y) * CFG.follow;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave); el.remove(); document.documentElement.classList.remove('has-fcur'); };
  };
  const check = () => {
    const want = mqFine.matches && !mqMotion.matches;
    if (want && !teardown) teardown = mount();
    else if (!want && teardown) { teardown(); teardown = null; }
  };
  check();
  mqFine.addEventListener('change', check); mqMotion.addEventListener('change', check);
})();

const PEN_PATHS = ["M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999", "M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242", "M5 29.5014C9.61174 24.4515 12.9521 17.9873 20.9532 17.5292C23.7742 17.3676 27.0987 17.7897 29.6575 19.0014C33.2644 20.7093 35.6481 24.0004 39.4178 25.5014C48.3911 29.0744 55.7503 25.7731 63.3048 21.0292C67.9902 18.0869 73.7668 16.1366 79.3721 17.8903C85.1682 19.7036 88.2173 26.2464 94.4121 27.2514C102.584 28.5771 107.023 25.5064 113.276 20.6125C119.927 15.4067 128.83 12.3333 137.249 15.0014C141.418 16.3225 143.116 18.7528 146.581 21.0014C149.621 22.9736 152.78 23.6197 156.284 24.2514C165.142 25.8479 172.315 17.5185 179.144 13.5014C184.459 10.3746 191.785 8.74853 195.868 14.5292C199.252 19.3205 205.597 22.9057 211.621 22.5014C215.553 22.2374 220.183 17.8356 222.979 15.5569C225.4 13.5845 227.457 11.1105 230.742 10.5292C232.718 10.1794 234.784 12.9691 236.164 14.0014C238.543 15.7801 240.717 18.4775 243.356 19.8903C249.488 23.1729 255.706 21.2551 261.079 18.0014C266.571 14.6754 270.439 11.5202 277.146 13.6125C280.725 14.7289 283.221 17.209 286.393 19.0014C292.321 22.3517 298.255 22.5014 305 22.5014", "M17.0039 32.6826C32.2307 32.8412 47.4552 32.8277 62.676 32.8118C67.3044 32.807 96.546 33.0555 104.728 32.0775C113.615 31.0152 104.516 28.3028 102.022 27.2826C89.9573 22.3465 77.3751 19.0254 65.0451 15.0552C57.8987 12.7542 37.2813 8.49399 44.2314 6.10216C50.9667 3.78422 64.2873 5.81914 70.4249 5.96641C105.866 6.81677 141.306 7.58809 176.75 8.59886C217.874 9.77162 258.906 11.0553 300 14.4892", "M4.99805 20.9998C65.6267 17.4649 126.268 13.845 187.208 12.8887C226.483 12.2723 265.751 13.2796 304.998 13.9998", "M5 29.8857C52.3147 26.9322 99.4329 21.6611 146.503 17.1765C151.753 16.6763 157.115 15.9505 162.415 15.6551C163.28 15.6069 165.074 15.4123 164.383 16.4275C161.704 20.3627 157.134 23.7551 153.95 27.4983C153.209 28.3702 148.194 33.4751 150.669 34.6605C153.638 36.0819 163.621 32.6063 165.039 32.2029C178.55 28.3608 191.49 23.5968 204.869 19.5404C231.903 11.3436 259.347 5.83254 288.793 5.12258C294.094 4.99476 299.722 4.82265 305 5.45025"];
/* Subrayado a lápiz: cada palabra marcada recibe un trazo distinto que se dibuja al entrar a la pantalla */
$$('.pen').forEach((el, i) => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'pen__svg'); svg.setAttribute('viewBox', '0 0 310 40');
  svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('fill', 'none');
  const path = document.createElementNS(ns, 'path'); path.setAttribute('d', PEN_PATHS[i % PEN_PATHS.length]);
  path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
  path.style.strokeWidth = getComputedStyle(el).fontSize ? (parseFloat(getComputedStyle(el).fontSize) * .075) + 'px' : '6px';
  svg.append(path);
  if (ok && !reduce) path.style.visibility = 'hidden';   // oculto hasta medirlo: así no asoma un pedazo antes de dibujarse
  el.append(svg);
  if (!ok || reduce) return;
  // Con vector-effect el guion se mide en píxeles de pantalla: se escala el largo para que el trazo quede oculto completo
  const box = svg.getBoundingClientRect();
  const len = path.getTotalLength() * Math.max(box.width / 310, box.height / 40) * 1.1 + 20;
  gsap.set(path, { strokeDasharray: len + ' ' + len, strokeDashoffset: len, visibility: 'visible' });
  ScrollTrigger.create({ trigger: el, start: 'top 80%', once: true,
    onEnter: () => { const fast = el.closest('#trabajo'); gsap.to(path, { strokeDashoffset: 0, duration: fast ? .8 : 1.1, ease: 'power2.inOut', delay: fast ? .2 : .35 }); } });
});

addEventListener('load', () => ok && ScrollTrigger.refresh());
