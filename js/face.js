// The portrait beside the name: a face drawn in typewriter characters on a turning 3D head.
// assets/face-map.png holds the face in grey with the background cut away. Here it is wrapped
// around an egg-shaped head, lit from the upper left, and each patch is drawn as a character:
// light skin as dots and commas, hair, brows and beard as # and @.
// With a mouse, hovering spins the head once, then it turns to follow the pointer.
// A tap spins it on touch screens. Pause and reduced motion keep it still, facing forward.
(() => {
  const cv = document.getElementById('face');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => root.classList.contains('still') || reduced.matches;

  const RAMP = ' .,:;-=+*#%@';           // from paper to ink
  const RX = .78, RY = 1, RZ = .84;       // the head: half width, half height, half depth
  const LIGHT = norm([-.45, -.5, .74]);    // from the upper left, towards the viewer
  const TURN = .8, TILT = .28;             // how far it follows the pointer (radians)
  const SPIN_MS = 1700;

  let lum, alpha, mw = 0, mh = 0;          // the face map
  let W = 0, H = 0, cols = 0, rows = 0, cw = 0, lh = 0, fs = 0, scale = 0;
  let yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, spin = null, raf = 0;

  function norm(v) { const l = Math.hypot(...v); return v.map(c => c / l); }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  function sample(u, v) {                  // u, v in -1..1 across the face map, blended between pixels
    const fx = (u + 1) / 2 * mw - .5, fy = (v + 1) / 2 * mh - .5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0;
    let l = 0, a = 0;
    for (const [dx, dy, w] of [[0, 0, (1 - ax) * (1 - ay)], [1, 0, ax * (1 - ay)], [0, 1, (1 - ax) * ay], [1, 1, ax * ay]]) {
      const x = x0 + dx, y = y0 + dy;
      if (x < 0 || y < 0 || x >= mw || y >= mh) { l += w; continue; }
      const i = y * mw + x;
      l += lum[i] * w; a += alpha[i] * w;
    }
    // a strong curve: skin turns to paper, so hair, brows, eyes and beard carry the face
    return [smooth(.22, .8, l), a];
  }

  function draw() {
    if (!lum || !W) return;
    const dpr = cv.width / W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.font = `700 ${fs}px "Courier Prime", monospace`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#161616';
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    // the view ray's direction, turned into the head's own space
    const d = [-sy, cy * sp, cy * cp];
    const qa = d[0] * d[0] / (RX * RX) + d[1] * d[1] / (RY * RY) + d[2] * d[2] / (RZ * RZ);
    for (let r = 0; r < rows; r++) {
      const y = ((r + .5) * lh - H / 2) / scale;
      for (let c = 0; c < cols; c++) {
        const x = ((c + .5) * cw - W / 2) / scale;
        const o = [x * cy, y * cp + x * sy * sp, -y * sp + x * sy * cp];
        const qb = 2 * (o[0] * d[0] / (RX * RX) + o[1] * d[1] / (RY * RY) + o[2] * d[2] / (RZ * RZ));
        const qc = o[0] * o[0] / (RX * RX) + o[1] * o[1] / (RY * RY) + o[2] * o[2] / (RZ * RZ) - 1;
        const disc = qb * qb - 4 * qa * qc;
        if (disc < 0) continue;
        const t = (-qb + Math.sqrt(disc)) / (2 * qa);
        const px = o[0] + t * d[0], py = o[1] + t * d[1], pz = o[2] + t * d[2];
        // the face covers the front; the back and far sides are hair
        const front = smooth(-.3, .05, pz / RZ);
        const [fl, fa] = sample(px / RX, py / RY);
        const strand = (Math.sin(Math.atan2(px, pz) * 16 + py * 4) + 1) / 2;
        const hairLum = .08 + .22 * strand + .2 * smooth(.2, 1, py / RY);
        // light: the surface normal, turned back into view space
        let nx = px / (RX * RX), ny = py / (RY * RY), nz = pz / (RZ * RZ);
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        const ny2 = ny * cp - nz * sp, nz2 = ny * sp + nz * cp;
        const vx = nx * cy + nz2 * sy, vz = -nx * sy + nz2 * cy;
        const lambert = Math.max(0, vx * LIGHT[0] + ny2 * LIGHT[1] + vz * LIGHT[2]);
        let a = front * fa + (1 - front);
        let l = front * fl + (1 - front) * hairLum;
        // where the photo ends at the side of the head, show hair once that side turns towards you
        if (fa < .5 && vz > .35 && Math.abs(px / RX) > .55) { a = 1; l = hairLum; }
        if (a < .5) continue;
        l *= .8 + .3 * lambert;
        const k = Math.round((1 - clamp(l, 0, 1)) * (RAMP.length - 1));
        if (k <= 0) continue;
        ctx.globalAlpha = .55 + .45 * (k / (RAMP.length - 1));
        ctx.fillText(RAMP[k], c * cw, (r + .5) * lh);
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    if (isStill()) { spin = null; yaw = pitch = tYaw = tPitch = 0; draw(); return; }
    let busy;
    pitch += (tPitch - pitch) * .14;
    if (spin) {
      const p = Math.min(1, (now - spin.t0) / SPIN_MS);
      const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      yaw = spin.from + e * Math.PI * 2;
      if (p >= 1) { yaw = spin.from; spin = null; }
      busy = true;
    } else {
      yaw += (tYaw - yaw) * .14;
      busy = Math.abs(tYaw - yaw) > .002 || Math.abs(tPitch - pitch) > .002;
    }
    draw();
    if (busy) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const startSpin = () => { if (isStill() || spin) return; spin = { t0: performance.now(), from: yaw }; kick(); };

  cv.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') startSpin(); });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || isStill()) return;
    const b = cv.getBoundingClientRect();
    tYaw = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1) * TURN;
    tPitch = -clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1) * TILT;
    kick();
  });
  cv.addEventListener('pointerleave', () => { tYaw = tPitch = 0; kick(); });
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') startSpin(); });
  // Pause or play: settle the head facing forward
  new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });

  function layout() {
    const b = cv.getBoundingClientRect();
    if (!b.width) return;
    W = b.width; H = b.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cols = W < 120 ? 36 : 46;
    cw = W / cols; fs = cw / .6; lh = fs * .92;
    rows = Math.floor(H / lh);
    scale = Math.min(H / 2 / RY, W / 2 / RX) * .97;
    draw();
  }

  const img = new Image();
  img.src = 'assets/face-map.png';
  Promise.all([img.decode(), document.fonts ? document.fonts.load('700 10px "Courier Prime"') : null]).then(() => {
    const oc = document.createElement('canvas');
    mw = oc.width = img.naturalWidth; mh = oc.height = img.naturalHeight;
    const octx = oc.getContext('2d', { willReadFrequently: true });
    octx.drawImage(img, 0, 0);
    const px = octx.getImageData(0, 0, mw, mh).data;
    lum = new Float32Array(mw * mh); alpha = new Float32Array(mw * mh);
    for (let i = 0; i < mw * mh; i++) { lum[i] = px[i * 4] / 255; alpha[i] = px[i * 4 + 3] / 255; }
    new ResizeObserver(layout).observe(cv);
    layout();
  }).catch(() => {});
})();
