document.documentElement.classList.add('js-ready');

const cards = [...document.querySelectorAll('.friend-card')];
const openedText = document.querySelector('.gift-progress-copy b');
const progressFill = document.querySelector('.progress-line i');
const progressWord = document.querySelector('.progress-word');
const toast = document.querySelector('.toast');
const roomScene = document.querySelector('.scene-room');
const yardScene = document.querySelector('.scene-yard');
let toastTimer;

function updateGiftProgress() {
  const opened = cards.filter(card => card.classList.contains('is-open')).length;
  openedText.textContent = String(opened);
  progressFill.style.width = `${opened / cards.length * 100}%`;
  progressWord.textContent = opened === cards.length ? 'ВСЕ ВМЕСТЕ' : 'СОБИРАЕМСЯ';
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2700);
}

function makeConfetti(amount, rect) {
  const palette = ['#e7cc8e', '#f4e8cf', '#a54737', '#789070', '#d2a05f'];
  for (let index = 0; index < amount; index++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${rect ? rect.left + Math.random() * rect.width : Math.random() * innerWidth}px`;
    piece.style.background = palette[Math.floor(Math.random() * palette.length)];
    piece.style.setProperty('--drift', `${Math.random() * 170 - 85}px`);
    piece.style.setProperty('--turn', `${Math.random() * 710 - 355}deg`);
    piece.style.setProperty('--fall', `${2.7 + Math.random() * 2.4}s`);
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 5400);
  }
}

for (const card of cards) {
  const button = card.querySelector('.open-gift');
  button.addEventListener('click', () => {
    const opening = !card.classList.contains('is-open');
    card.classList.toggle('is-open', opening);
    button.setAttribute('aria-expanded', String(opening));
    button.querySelector('span').textContent = opening ? 'Подарок открыт' : 'Открыть подарок';
    updateGiftProgress();
    if (opening) makeConfetti(18, card.getBoundingClientRect());
  });
}

document.querySelector('.open-all').addEventListener('click', () => {
  for (const card of cards) {
    card.classList.add('is-open');
    const button = card.querySelector('.open-gift');
    button.setAttribute('aria-expanded', 'true');
    button.querySelector('span').textContent = 'Подарок открыт';
  }
  updateGiftProgress();
  makeConfetti(74);
  showToast('Пять подарков открыты. С Новым годом, свои.');
  document.querySelector('#gifts').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.querySelector('.snow-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const enabled = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(enabled));
  button.querySelector('.snow-toggle-label').textContent = enabled ? 'Снег' : 'Без снега';
  snowActive = enabled;
  if (enabled) startSnow();
  else stopSnow();
});

document.querySelector('.site-footer a')?.addEventListener('click', event => event.preventDefault());
document.querySelector('.mast-nav').addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) link.blur();
});

const revealElements = [...document.querySelectorAll('.reveal')];
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('is-visible'));
}

let scrollTarget = 0;
let scrollBlend = 0;
let scrollFrame = 0;
function updateScrollTarget() {
  const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  scrollTarget = Math.min(1, Math.max(0, scrollY / range));
  if (!scrollFrame) scrollFrame = requestAnimationFrame(animateSceneBlend);
}
function animateSceneBlend() {
  scrollBlend += (scrollTarget - scrollBlend) * .075;
  if (Math.abs(scrollTarget - scrollBlend) < .001) scrollBlend = scrollTarget;
  roomScene.style.opacity = String(1 - scrollBlend);
  yardScene.style.opacity = String(scrollBlend);
  if (scrollBlend !== scrollTarget) scrollFrame = requestAnimationFrame(animateSceneBlend);
  else scrollFrame = 0;
}
addEventListener('scroll', updateScrollTarget, { passive: true });
addEventListener('resize', updateScrollTarget, { passive: true });

const snowCanvas = document.querySelector('.snow-layer');
const snowContext = snowCanvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let flakes = [];
let snowActive = !reducedMotion;
let snowFrame = 0;
function resizeSnow() {
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  snowCanvas.width = Math.floor(innerWidth * ratio);
  snowCanvas.height = Math.floor(innerHeight * ratio);
  snowContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  flakes = Array.from({ length: Math.min(76, Math.floor(innerWidth / 16)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    radius: .55 + Math.random() * 1.65,
    speed: .18 + Math.random() * .5,
    drift: -.23 + Math.random() * .46,
    opacity: .25 + Math.random() * .58,
  }));
}
function drawSnow() {
  if (!snowActive) return;
  snowContext.clearRect(0, 0, innerWidth, innerHeight);
  for (const flake of flakes) {
    flake.y += flake.speed;
    flake.x += flake.drift + Math.sin(flake.y / 70) * .13;
    if (flake.y > innerHeight + 3) { flake.y = -4; flake.x = Math.random() * innerWidth; }
    if (flake.x < -4) flake.x = innerWidth + 4;
    if (flake.x > innerWidth + 4) flake.x = -4;
    snowContext.beginPath();
    snowContext.fillStyle = `rgba(255, 246, 224, ${flake.opacity})`;
    snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    snowContext.fill();
  }
  snowFrame = requestAnimationFrame(drawSnow);
}
function startSnow() {
  snowActive = true;
  cancelAnimationFrame(snowFrame);
  resizeSnow();
  drawSnow();
}
function stopSnow() {
  snowActive = false;
  cancelAnimationFrame(snowFrame);
  snowContext.clearRect(0, 0, innerWidth, innerHeight);
}
if (snowActive) startSnow();
else {
  document.querySelector('.snow-toggle').setAttribute('aria-pressed', 'false');
  document.querySelector('.snow-toggle-label').textContent = 'Без снега';
}
addEventListener('resize', () => { if (snowActive) startSnow(); }, { passive: true });

window.addEventListener('load', () => {
  const loading = document.querySelectorAll('.scene-image');
  loading.forEach(image => image.classList.add('loaded'));
});
