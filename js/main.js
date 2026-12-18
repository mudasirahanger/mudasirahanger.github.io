// The typed line in the hero, headings that type themselves once, and a pause button for anything that moves.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.getElementById('year').textContent = new Date().getFullYear();

// The phone menu closes once a section is picked.
const menu = document.getElementById('menu');
menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

const PHRASES = ['a developer', 'a software engineer', 'an engineering lead', 'a full-stack developer', 'a cloud and AI builder', 'an OpenCart developer', 'an Envato author', 'from Srinagar, Kashmir'];
const word = document.getElementById('word');
const pause = document.getElementById('pause');
let paused = false, idx = 0, pos = 0, dir = 1, timer = 0;
const moving = () => !paused && !reduced.matches;

function tick() {
  clearTimeout(timer);
  if (!moving()) return;
  if (document.hidden) { timer = setTimeout(tick, 600); return; }
  const text = PHRASES[idx];
  let wait;
  if (dir > 0) {
    pos++; word.textContent = text.slice(0, pos);
    if (pos >= text.length) { dir = -1; wait = 1800; } else wait = 55 + Math.random() * 75;
  } else {
    pos--; word.textContent = text.slice(0, Math.max(pos, 0));
    if (pos <= 0) { idx = (idx + 1) % PHRASES.length; dir = 1; wait = 400; } else wait = 30;
  }
  timer = setTimeout(tick, wait);
}

function setPaused(v) {
  paused = v;
  pause.setAttribute('aria-pressed', String(v));
  pause.querySelector('span').textContent = v ? 'Play' : 'Pause';
  root.classList.toggle('still', v);
  if (!v) tick();
}
pause.addEventListener('click', () => setPaused(!paused));

// Section headings type themselves the first time they come into view.
function typeHeadings() {
  const heads = [...document.querySelectorAll('.type-on')];
  for (const h of heads) {
    const text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.textContent = '';
    [...text].forEach((c, i) => { const s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); s.textContent = c; h.append(s); });
  }
  const io = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('typing'); io.unobserve(e.target); } }, { threshold: .6 });
  heads.forEach(h => io.observe(h));
}

function start() {
  pause.hidden = reduced.matches;
  if (reduced.matches) { clearTimeout(timer); word.textContent = PHRASES[0]; return; }
  word.textContent = ''; pos = 0; dir = 1; idx = 0;
  timer = setTimeout(tick, 600);
}
if (!reduced.matches) typeHeadings();
start();
reduced.addEventListener('change', () => { if (reduced.matches) document.querySelectorAll('.type-on').forEach(h => h.classList.add('typing')); start(); });

// Hero leaf: with a mouse, hover turns it over (CSS). A tap, or Enter or Space, turns it over and back.
const leafCard = document.querySelector('.leafcard');
if (leafCard) {
  const canHover = matchMedia('(hover: hover)');
  leafCard.addEventListener('click', (e) => {
    if (canHover.matches && e.detail > 0) return;
    const on = leafCard.classList.toggle('flipped');
    leafCard.setAttribute('aria-pressed', String(on));
  });
}

// Platform logos: show a colour copy only once it has loaded (see .ready in style.css)
document.querySelectorAll('.logos .tint').forEach((img) => {
  const ready = () => { if (img.naturalWidth) img.parentElement.classList.add('ready'); };
  if (img.complete) ready(); else img.addEventListener('load', ready, { once: true });
});
