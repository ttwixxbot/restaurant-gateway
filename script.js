const body = document.body;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const previewMode = new URLSearchParams(window.location.search).has('preview');
const worlds = [...document.querySelectorAll('.world')];
const transition = document.querySelector('.route-transition');

if (!reduceMotion && !previewMode && window.Lenis) {
  const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.85 });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

if (!reduceMotion && !previewMode && window.gsap) {
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .to('.preloader__rule i', { x: 0, duration: 0.8 })
    .from('.preloader h1', { y: 38, opacity: 0, duration: 0.9 }, '-=.45')
    .from('.preloader p', { opacity: 0, duration: 0.5 }, '-=.65')
    .to('.preloader__inner', { y: -25, opacity: 0, duration: 0.55, delay: 0.35 })
    .to('.preloader', { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'power4.inOut' })
    .from('.world__media img', { scale: 1.16, duration: 1.6, stagger: 0.08 }, '-=.8')
    .from('.nav > *', { y: -20, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=1.15')
    .from('.world__index', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=1.0')
    .from('.world__kicker, .world__copy h2, .world__text, .world__link', { y: 30, opacity: 0, duration: 0.95, stagger: 0.07 }, '-=.8');
} else {
  document.querySelector('.preloader')?.remove();
  document.querySelectorAll('.nav > *, .world__index, .brand-seal, .world__kicker, .world__copy h2, .world__text, .world__link, .world__media img')
    .forEach((element) => {
      element.style.removeProperty('opacity');
      element.style.removeProperty('transform');
      element.style.removeProperty('translate');
      element.style.removeProperty('rotate');
      element.style.removeProperty('scale');
    });
}

if (!reduceMotion && !previewMode) {
  window.addEventListener('pointermove', (event) => {
    body.style.setProperty('--px', `${event.clientX}px`);
    body.style.setProperty('--py', `${event.clientY}px`);
  }, { passive: true });
}

worlds.forEach((world) => {
  const key = world.dataset.world;
  world.addEventListener('pointerenter', () => { if (window.innerWidth > 760) body.dataset.active = key; });
  world.addEventListener('pointerleave', () => { delete body.dataset.active; world.style.removeProperty('--mx'); world.style.removeProperty('--my'); });
  world.addEventListener('pointermove', (event) => {
    if (window.innerWidth <= 760 || reduceMotion) return;
    const rect = world.getBoundingClientRect();
    world.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width - .5) * -16}px`);
    world.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height - .5) * -12}px`);
  }, { passive: true });
});

document.querySelectorAll('.world__hitarea').forEach((link) => {
  link.addEventListener('click', (event) => {
    const destination = link.href;
    event.preventDefault();
    if (reduceMotion || !window.gsap) { window.location.assign(destination); return; }
    gsap.timeline({ onComplete: () => window.location.assign(destination) })
      .to(transition, { clipPath: 'inset(0 0 0 0)', duration: .8, ease: 'power4.inOut' })
      .to('.route-transition__word', { opacity: 1, y: 0, duration: .6 }, '-=.25');
  });
});

window.addEventListener('pageshow', () => {
  if (!window.gsap) return;
  gsap.set(transition, { clipPath: 'inset(100% 0 0 0)' });
  gsap.set('.route-transition__word', { opacity: 0, y: 36 });
});
