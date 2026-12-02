const body = document.body;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const previewMode = new URLSearchParams(window.location.search).has('preview');
const worlds = [...document.querySelectorAll('.world')];
const transition = document.querySelector('.route-transition');
const gateway = document.querySelector('.gateway');
const choiceAxis = document.querySelector('.choice-axis');
const mobileLayout = window.matchMedia('(max-width: 760px)');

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

let mobileSplit = 50;
let dragStartX = 0;
let isDragging = false;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const splitDescription = (value) => {
  if (value >= 58) return 'Больше места Хинкальной';
  if (value <= 42) return 'Больше места Пиросмани';
  return 'Оба ресторана поровну';
};

const setMobileSplit = (value) => {
  mobileSplit = clamp(value, 28, 72);
  document.documentElement.style.setProperty('--mobile-split', `${mobileSplit}%`);
  choiceAxis?.setAttribute('aria-valuenow', String(Math.round(mobileSplit)));
  choiceAxis?.setAttribute('aria-valuetext', splitDescription(mobileSplit));
};

const setChoiceAxisMode = () => {
  if (!choiceAxis) return;
  if (mobileLayout.matches) {
    choiceAxis.removeAttribute('aria-hidden');
    choiceAxis.setAttribute('role', 'slider');
    choiceAxis.setAttribute('tabindex', '0');
    choiceAxis.setAttribute('aria-label', 'Соотношение ширины ресторанов');
    choiceAxis.setAttribute('aria-valuemin', '28');
    choiceAxis.setAttribute('aria-valuemax', '72');
    setMobileSplit(mobileSplit);
    return;
  }
  choiceAxis.setAttribute('aria-hidden', 'true');
  choiceAxis.removeAttribute('role');
  choiceAxis.removeAttribute('tabindex');
  choiceAxis.removeAttribute('aria-label');
  choiceAxis.removeAttribute('aria-valuemin');
  choiceAxis.removeAttribute('aria-valuemax');
  choiceAxis.removeAttribute('aria-valuenow');
  choiceAxis.removeAttribute('aria-valuetext');
};

setChoiceAxisMode();

const snapMobileSplit = () => {
  const destination = mobileSplit < 43 ? 32 : mobileSplit > 57 ? 68 : 50;
  body.classList.remove('is-dragging');
  setMobileSplit(destination);
};

const updateSplitFromPointer = (clientX) => {
  const rect = gateway.getBoundingClientRect();
  setMobileSplit(((clientX - rect.left) / rect.width) * 100);
};

choiceAxis?.addEventListener('pointerdown', (event) => {
  if (!mobileLayout.matches) return;
  event.preventDefault();
  event.stopPropagation();
  isDragging = true;
  dragStartX = event.clientX;
  body.classList.add('is-dragging');
  choiceAxis.setPointerCapture(event.pointerId);
  updateSplitFromPointer(event.clientX);
});

choiceAxis?.addEventListener('pointermove', (event) => {
  if (!isDragging || !mobileLayout.matches) return;
  event.preventDefault();
  updateSplitFromPointer(event.clientX);
});

const finishDividerDrag = (event) => {
  if (!isDragging) return;
  isDragging = false;
  if (choiceAxis.hasPointerCapture?.(event.pointerId)) choiceAxis.releasePointerCapture(event.pointerId);
  snapMobileSplit();
};

choiceAxis?.addEventListener('pointerup', finishDividerDrag);
choiceAxis?.addEventListener('pointercancel', finishDividerDrag);
choiceAxis?.addEventListener('lostpointercapture', () => {
  if (!isDragging) return;
  isDragging = false;
  snapMobileSplit();
});

choiceAxis?.addEventListener('click', (event) => {
  if (mobileLayout.matches && Math.abs(event.clientX - dragStartX) > 3) event.preventDefault();
  event.stopPropagation();
});

choiceAxis?.addEventListener('keydown', (event) => {
  if (!mobileLayout.matches) return;
  let destination = mobileSplit;
  if (event.key === 'ArrowLeft') destination -= 4;
  else if (event.key === 'ArrowRight') destination += 4;
  else if (event.key === 'Home') destination = 32;
  else if (event.key === 'End') destination = 68;
  else if (event.key === 'Enter' || event.key === ' ') destination = 50;
  else return;
  event.preventDefault();
  setMobileSplit(destination);
});

mobileLayout.addEventListener('change', (event) => {
  body.classList.remove('is-dragging');
  isDragging = false;
  if (event.matches) setMobileSplit(50);
  setChoiceAxisMode();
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
