const canvas = document.getElementById('portrait');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const replayButton = document.getElementById('replayButton');
const intro = document.getElementById('intro');
const reference = new Image();
reference.src = 'assets/reference.png';

let width = 0, height = 0, targets = [], particles = [], rain = [];
let started = false, finished = false, startTime = 0, raf = 0;
const CELL = 8;
const FONT_SIZE = 10;
const DURATION = 6200;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const side = Math.min(window.innerWidth * .94, 760, window.innerHeight * .88);
  width = Math.max(1, Math.floor(side));
  height = width;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (reference.complete && reference.naturalWidth) makeTargets();
  drawIdle();
}

function makeTargets() {
  const off = document.createElement('canvas');
  const octx = off.getContext('2d', { willReadFrequently: true });
  const cols = Math.floor(width / CELL);
  const rows = Math.floor(height / CELL);
  off.width = cols; off.height = rows;
  octx.fillStyle = '#fff'; octx.fillRect(0, 0, cols, rows);
  octx.drawImage(reference, 0, 0, cols, rows);
  const pixels = octx.getImageData(0, 0, cols, rows).data;
  targets = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const luminance = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2];
      // Dark parts of the supplied reference become N characters.
      if (luminance < 178) targets.push({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2, delay: Math.random() * 2100 });
    }
  }
  rain = Array.from({ length: Math.floor(width * .7) }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    speed: 1.2 + Math.random() * 3.2, alpha: .12 + Math.random() * .34
  }));
}

function drawIdle() {
  if (started) return;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#050607'; ctx.fillRect(0, 0, width, height);
}

function begin() {
  if (!targets.length) return;
  cancelAnimationFrame(raf);
  started = true; finished = false; startTime = performance.now();
  particles = targets.map(t => ({
    tx: t.x, ty: t.y,
    x: t.x + (Math.random() - .5) * width * .7,
    y: -Math.random() * height * 2 - height * .25,
    delay: t.delay,
    drift: (Math.random() - .5) * 45,
    size: 8 + Math.random() * 2
  }));
  intro.classList.add('hide');
  replayButton.hidden = true;
  raf = requestAnimationFrame(animate);
}

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

function animate(now) {
  const elapsed = now - startTime;
  ctx.fillStyle = 'rgba(3,5,6,.34)'; ctx.fillRect(0, 0, width, height);
  ctx.font = `bold ${FONT_SIZE}px 'Courier New', monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  // Ambient falling N characters continue behind the forming portrait.
  for (const drop of rain) {
    drop.y += drop.speed;
    if (drop.y > height + 12) { drop.y = -12; drop.x = Math.random() * width; }
    ctx.fillStyle = `rgba(170,205,195,${drop.alpha})`;
    ctx.fillText('N', drop.x, drop.y);
  }

  let settled = 0;
  for (const p of particles) {
    const progress = Math.max(0, Math.min(1, (elapsed - p.delay) / 2300));
    const eased = easeOutCubic(progress);
    const x = p.x + (p.tx - p.x) * eased + Math.sin(elapsed * .002 + p.ty) * p.drift * (1 - eased);
    const y = p.y + (p.ty - p.y) * eased;
    ctx.fillStyle = `rgba(245,248,246,${.35 + .65 * progress})`;
    ctx.font = `bold ${p.size}px 'Courier New', monospace`;
    ctx.fillText('N', x, y);
    if (progress >= 1) settled++;
  }

  if (elapsed < DURATION) {
    raf = requestAnimationFrame(animate);
  } else {
    finished = true;
    // Crisp final pass: every target position is a clean N.
    ctx.fillStyle = '#050607'; ctx.fillRect(0, 0, width, height);
    ctx.font = `bold ${FONT_SIZE}px 'Courier New', monospace`;
    for (const p of particles) {
      ctx.fillStyle = '#f4f4f4';
      ctx.fillText('N', p.tx, p.ty);
    }
    replayButton.hidden = false;
  }
}

startButton.addEventListener('click', begin);
replayButton.addEventListener('click', () => {
  started = false;
  intro.classList.remove('hide');
  replayButton.hidden = true;
  drawIdle();
});
reference.addEventListener('load', resize);
window.addEventListener('resize', resize);
resize();
