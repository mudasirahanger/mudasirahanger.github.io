// Two effects in the spirit of laravel.com/php:
// a field of moving characters that draws a chinar leaf out of code words,
// and a code panel that writes an if / else, refactors it into a switch, and lights up the profile each case returns.
// Both stop with the Pause button (the "still" class on <html>), stay still under reduced motion, and only run while on screen.
const rootEl = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const isStill = () => rootEl.classList.contains('still') || reduceMotion.matches || document.hidden;

/* ---------- Chinar leaf drawn in characters ---------- */
(function asciiLeaf() {
  const cv = document.getElementById('ascii');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const WORDS = 'php·laravel·opencart·envato·kashmir·';
  const FIELD = ' ..:·:-~~==++';
  const LOBES = [[0, 1, 36], [54, .92, 34], [-54, .92, 34], [108, .66, 30], [-108, .66, 30]];
  const BASE = [0, .10];
  const VEINS = LOBES.map(([a, L]) => { const r = a * Math.PI / 180; return [BASE, [.95 * L * Math.sin(r), -.95 * L * Math.cos(r)]]; });
  const STALK = [BASE, [.09, .80]];
  const TILT = -12 * Math.PI / 180;
  let W = 0, H = 0, fs = 13, cw = 8, lh = 16, cols = 0, rows = 0, mask = null, t = 0, last = 0, raf = 0, onScreen = false;

  function edge(th) {               // leaf radius at angle th (degrees from straight up), unit size
    th = ((th + 180) % 360 + 360) % 360 - 180;
    let r = .40;
    for (const [a, L, w] of LOBES) {
      const d = Math.abs(((th - a + 540) % 360) - 180);
      if (d < w) r = Math.max(r, .40 + (L - .40) * Math.pow(1 - Math.pow(d / w, .9), 1.25));
    }
    if (Math.abs(th) > 146) r = Math.min(r, .40 - .26 * (Math.abs(th) - 146) / 34);
    return r;
  }
  function segDist(px, py, [[ax, ay], [bx, by]]) {
    const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - k * dx, py - ay - k * dy);
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fs = Math.max(9, Math.min(12, W / 125));
    ctx.font = `${fs}px "Courier Prime", "Courier New", monospace`;
    ctx.textBaseline = 'top';
    cw = ctx.measureText('M').width; lh = Math.round(fs * 1.2);
    cols = Math.ceil(W / cw); rows = Math.ceil(H / lh);
    // 0 = moving field, 1 = leaf letters, 2 = blank halo around the leaf, 3 = vein letters (lighter)
    mask = new Uint8Array(cols * rows);
    const R = H * .5, cx = W * .5, cy = H * .05 + R;
    const cell = (lh * .55) / R;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let x = (c * cw + cw / 2 - cx) / R, y = (r * lh + lh / 2 - cy) / R;
      const rx = x * Math.cos(-TILT) - y * Math.sin(-TILT), ry = x * Math.sin(-TILT) + y * Math.cos(-TILT);
      const rad = Math.hypot(rx, ry), e = edge(Math.atan2(rx, -ry) * 180 / Math.PI);
      let m = 0;
      if (segDist(rx, ry, STALK) < cell * .9) m = 1;
      else if (rad < e) m = VEINS.some(v => segDist(rx, ry, v) < cell * .55) ? 3 : 1;
      else if (rad < e * 1.13 + .03) m = 2;
      mask[r * cols + c] = m;
    }
  }

  // Hover: letters near the pointer brighten and move apart a little, then settle back.
  // ptr is the live pointer (null when away), hp the eased position, hs the eased strength (0 to 1).
  const RADIUS = 110, PUSH = 14;
  let ptr = null, hp = null, hs = 0, tapTimer = 0;
  const lit = [];
  function nudge(x, y, kind, ch) {   // returns the drawing position, and queues bright letters for the glow pass
    if (!hs || !hp) return [x, y, false];
    const dx = x + cw / 2 - hp[0], dy = y + lh / 2 - hp[1], d = Math.hypot(dx, dy);
    if (d >= RADIUS) return [x, y, false];
    const f = Math.pow(1 - d / RADIUS, 2) * hs, k = d ? PUSH * f / d : 0;
    x += dx * k; y += dy * k;
    if (f > .12) { lit.push([ch, x, y, kind, f]); return [x, y, true]; }
    return [x, y, false];
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    lit.length = 0;
    ctx.font = `${fs}px "Courier Prime", "Courier New", monospace`;
    ctx.fillStyle = 'rgba(92, 89, 83, .32)';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (mask[r * cols + c]) continue;
      const v = Math.sin(c * .09 + t * .9) * .5 + Math.sin(r * .5 - t * .7 + c * .035) * .4 + Math.sin(c * .04 + r * .22 + t * .35) * .4;
      const n = Math.pow(Math.max(0, (v + 1.3) / 2.6), 1.7);
      const ch = FIELD[Math.min(FIELD.length - 1, Math.floor(n * FIELD.length))];
      if (ch === ' ') continue;
      const [x, y, on] = nudge(c * cw, r * lh, 0, ch);
      if (!on) ctx.fillText(ch, x, y);
    }
    ctx.font = `700 ${fs}px "Courier Prime", "Courier New", monospace`;
    const shift = Math.floor(t * 5);
    let k = 0;
    for (let i = 0; i < mask.length; i++) {
      const m = mask[i];
      if (m !== 1 && m !== 3) continue;
      const ch = WORDS[(k++ + shift) % WORDS.length];
      const [x, y, on] = nudge((i % cols) * cw, Math.floor(i / cols) * lh, m, ch);
      if (on) continue;
      ctx.fillStyle = m === 1 ? '#a63f24' : 'rgba(166, 63, 36, .35)';
      ctx.fillText(ch, x, y);
    }
    if (lit.length) {               // glow pass, only for the few letters under the pointer
      ctx.save();
      ctx.shadowColor = 'rgba(224, 122, 82, .7)';
      for (const [ch, x, y, kind, f] of lit) {
        ctx.shadowBlur = 4 + 10 * f;
        ctx.fillStyle = kind ? `rgba(214, 86, 46, ${.75 + .25 * f})` : `rgba(180, 71, 42, ${.35 + .6 * f})`;
        ctx.fillText(ch, x, y);
      }
      ctx.restore();
    }
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (isStill()) {                // Pause or reduced motion: no movement and no hover
      if (hs) { hs = 0; draw(); }
      last = now; return;
    }
    if (now - last < (ptr || hs ? 33 : 70)) return;
    t += Math.min(now - last, 120) / 1000; last = now;
    if (ptr) hp = hp ? [hp[0] + (ptr[0] - hp[0]) * .35, hp[1] + (ptr[1] - hp[1]) * .35] : ptr.slice();
    hs += ((ptr ? 1 : 0) - hs) * .18;
    if (!ptr && hs < .01) hs = 0;
    draw();
  }
  function at(e) { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') ptr = at(e); });
  cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') ptr = null; });
  cv.addEventListener('pointerdown', e => {   // a tap on touch screens lights the letters for a moment
    if (e.pointerType !== 'touch') return;
    ptr = at(e); hp = ptr.slice();
    clearTimeout(tapTimer); tapTimer = setTimeout(() => { ptr = null; }, 1200);
  });

  function start() { if (!raf && onScreen) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  const ready = document.fonts ? document.fonts.load(`13px "Courier Prime"`).catch(() => {}) : Promise.resolve();
  ready.then(() => {
    layout(); draw();
    new ResizeObserver(() => { layout(); draw(); }).observe(cv);
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); }).observe(cv);
  });
})();

/* ---------- if / else refactored into a switch ---------- */
(function refactor() {
  const box = document.getElementById('code');
  if (!box) return;
  const mode = document.getElementById('mode');
  const cards = [...document.querySelectorAll('.profile[data-key]')];
  const ROWS = 11;
  const IFELSE = [
    "$platform = 'opencart';",
    "",
    "if ($platform === 'opencart') {",
    "    return 'OpenCart developer';",
    "} elseif ($platform === 'envato') {",
    "    return 'Envato author';",
    "} else {",
    "    return 'GitHub';",
    "}",
  ];
  const SWITCH = [
    "$platform = 'opencart';",
    "",
    "switch ($platform) {",
    "    case 'opencart':",
    "        return 'OpenCart developer';",
    "    case 'envato':",
    "        return 'Envato author';",
    "    default:",
    "        return 'GitHub';",
    "}",
  ];
  const HL_IF = { opencart: [2, 3], envato: [4, 5], github: [6, 7] };
  const HL_SWITCH = { opencart: [3, 4], envato: [5, 6], github: [7, 8] };

  let onScreen = false;
  const halted = () => isStill() || !onScreen;
  const wait = ms => new Promise(res => { let left = ms; const step = () => { const d = Math.min(left, 40); setTimeout(() => { if (!halted()) left -= d; left > 0 ? step() : res(); }, d); }; step(); });

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function paint(s) {
    return s.replace(/('[^']*'?)|(\$\w+)|\b(if|elseif|else|return|switch|case|default)\b|(\w+|[^'$\w]+)/g, (m, str, v, k) =>
      str ? `<span class="s">${esc(m)}</span>` : v ? `<span class="v">${esc(m)}</span>` : k ? `<span class="k">${esc(m)}</span>` : esc(m));
  }

  const lines = Array(ROWS).fill('');
  let caret = -1;
  const lis = [];
  box.textContent = '';
  for (let i = 0; i < ROWS; i++) { const li = document.createElement('li'); box.append(li); lis.push(li); }
  function render(i) { lis[i].innerHTML = '<span class="tx">' + paint(lines[i]) + (caret === i ? '<span class="cur"></span>' : '') + '</span>'; }
  function moveCaret(i) { const old = caret; caret = i; if (old >= 0) render(old); if (i >= 0) render(i); }
  function highlight(rowsOn, cls = 'hl') { lis.forEach((li, i) => li.classList.toggle(cls, rowsOn.includes(i))); }
  function setCard(key) {
    for (const c of cards) {
      const on = c.dataset.key === key;
      c.classList.toggle('on', on);
      c.querySelector('.pill').textContent = on ? 'matched' : 'waiting';
    }
  }
  function setMode(text, busy) { mode.textContent = text; mode.classList.toggle('busy', !!busy); }

  async function typeLine(i, target) {
    moveCaret(i);
    let s = lines[i], k = 0;
    while (k < s.length && k < target.length && s[k] === target[k]) k++;
    while (lines[i].length > k) { lines[i] = lines[i].slice(0, -1); render(i); await wait(22); }
    for (const ch of target.slice(k)) { lines[i] += ch; render(i); await wait(ch === ' ' ? 18 : 34 + Math.random() * 40); }
  }
  async function typeBlock(from, src) { for (let i = from; i < src.length; i++) { await typeLine(i, src[i]); await wait(80); } }
  function clearRows(from) { for (let i = from; i < ROWS; i++) { lines[i] = ''; render(i); } }

  function staticView() {
    SWITCH.forEach((s, i) => { lines[i] = s; }); caret = -1;
    for (let i = 0; i < ROWS; i++) render(i);
    highlight(HL_SWITCH.opencart); setCard('opencart'); setMode('switch');
  }

  async function run() {
    for (;;) {
      highlight([]); setCard(null); clearRows(0); setMode('if / else');
      await typeBlock(0, IFELSE);
      moveCaret(-1);
      highlight(HL_IF.opencart); setCard('opencart');
      await wait(1800);
      // refactor: select the if / else block, replace it with a switch
      highlight([]); setMode('refactoring…', true);
      highlight([2, 3, 4, 5, 6, 7, 8], 'sel');
      await wait(700);
      highlight([], 'sel'); clearRows(2);
      await typeBlock(2, SWITCH);
      setMode('switch');
      for (const p of ['opencart', 'envato', 'github']) {
        if (p !== 'opencart') { highlight([]); await typeLine(0, `$platform = '${p}';`); }
        moveCaret(-1);
        highlight(HL_SWITCH[p]); setCard(p);
        await wait(2000);
      }
      await wait(600);
    }
  }

  if (reduceMotion.matches) { staticView(); return; }
  staticView();
  let started = false;
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen && !started) { started = true; run(); }
  }, { threshold: .35 }).observe(box);
})();
