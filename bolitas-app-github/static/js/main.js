const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
let W, H, DPR;
let cfg = { count: 90, mode: 'repel', speed: 1, radius: 160, lines: true, palette: 'aurora' };
let palettes = { aurora: ['#7c5cff', '#22d3ee', '#34d399', '#f472b6'] };
const mouse = { x: -9999, y: -9999, active: false };
let balls = [];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

class Ball {
  constructor(x, y) {
    this.x = x ?? Math.random() * W;
    this.y = y ?? Math.random() * H;
    this.vx = (Math.random() - .5) * 1.2;
    this.vy = (Math.random() - .5) * 1.2;
    this.r = 2 + Math.random() * 4.5;
    this.ci = Math.floor(Math.random() * 4);
  }
  color() { const p = palettes[cfg.palette]; return p[this.ci % p.length]; }
  update() {
    if (mouse.active) {
      const dx = this.x - mouse.x, dy = this.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < cfg.radius && d > 0.1) {
        const f = (1 - d / cfg.radius) * 0.9;
        const dir = cfg.mode === 'repel' ? 1 : -1;
        this.vx += (dx / d) * f * dir;
        this.vy += (dy / d) * f * dir;
      }
    }
    this.vx *= 0.97; this.vy *= 0.97;
    if (Math.hypot(this.vx, this.vy) < 0.35) {
      this.vx += (Math.random() - .5) * .1; this.vy += (Math.random() - .5) * .1;
    }
    this.x += this.vx * cfg.speed;
    this.y += this.vy * cfg.speed;
    if (this.x < this.r) { this.x = this.r; this.vx *= -1; }
    if (this.x > W - this.r) { this.x = W - this.r; this.vx *= -1; }
    if (this.y < this.r) { this.y = this.r; this.vy *= -1; }
    if (this.y > H - this.r) { this.y = H - this.r; this.vy *= -1; }
  }
  draw() {
    const c = this.color();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 14;
    ctx.fill(); ctx.shadowBlur = 0;
  }
}

function syncCount() {
  while (balls.length < cfg.count) balls.push(new Ball());
  if (balls.length > cfg.count) balls.length = cfg.count;
}

function drawLines() {
  const max = 120;
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < max) {
        ctx.strokeStyle = `rgba(160,170,255,${(1 - d / max) * 0.35})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
}

function drawCursor() {
  if (!mouse.active) return;
  const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, cfg.radius);
  g.addColorStop(0, 'rgba(124,92,255,.18)'); g.addColorStop(1, 'rgba(124,92,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, cfg.radius, 0, Math.PI * 2); ctx.fill();
}

function loop() {
  ctx.clearRect(0, 0, W, H);
  drawCursor();
  balls.forEach(b => b.update());
  if (cfg.lines) drawLines();
  balls.forEach(b => b.draw());
  requestAnimationFrame(loop);
}

window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
document.addEventListener('mouseleave', () => mouse.active = false);
window.addEventListener('touchmove', e => {
  const t = e.touches[0]; mouse.x = t.clientX; mouse.y = t.clientY; mouse.active = true;
}, { passive: true });
window.addEventListener('touchend', () => mouse.active = false);
window.addEventListener('click', e => {
  if (e.target.closest('#panel, a, button, input, label, select, textarea')) return;
  for (let i = 0; i < 8; i++) {
    const b = new Ball(e.clientX, e.clientY);
    b.vx = (Math.random() - .5) * 8; b.vy = (Math.random() - .5) * 8;
    balls.push(b);
  }
  if (balls.length > 300) balls.splice(0, balls.length - 300);
  cfg.count = balls.length; updateUI(); save();
});
window.addEventListener('resize', resize);

const $ = id => document.getElementById(id);
function updateUI() {
  $('count').value = cfg.count; $('o-count').textContent = cfg.count;
  $('speed').value = cfg.speed; $('o-speed').textContent = (+cfg.speed).toFixed(1) + 'x';
  $('radius').value = cfg.radius; $('o-radius').textContent = cfg.radius + 'px';
  $('lines').checked = cfg.lines;
  document.querySelectorAll('.seg').forEach(b => b.classList.toggle('active', b.dataset.mode === cfg.mode));
  document.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b.dataset.palette === cfg.palette));
}

const panel = $('panel');
const panelToggle = $('control-toggle');
function setPanelOpen(open) {
  panel.hidden = !open;
  panelToggle.setAttribute('aria-expanded', String(open));
}
panelToggle.addEventListener('click', () => setPanelOpen(panel.hidden));
$('panel-close').addEventListener('click', () => setPanelOpen(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !panel.hidden) {
    setPanelOpen(false);
    panelToggle.focus();
  }
});

document.querySelector('.theme-toggle').addEventListener('click', () => {
  const isLight = document.body.dataset.theme !== 'light';
  document.body.dataset.theme = isLight ? 'light' : 'dark';
  document.querySelector('.theme-toggle').setAttribute('aria-label', isLight ? 'Cambiar a modo noche' : 'Cambiar a modo día');
});
$('print-cv').addEventListener('click', () => window.print());

let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fetch('/api/config', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cfg)
    }).then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
    }).catch(e => console.error('No se pudo guardar la configuración de partículas.', e));
  }, 250);
}

['count', 'speed', 'radius'].forEach(id => $(id).addEventListener('input', e => {
  cfg[id] = +e.target.value; updateUI(); syncCount(); save();
}));
$('lines').addEventListener('change', e => { cfg.lines = e.target.checked; save(); });
document.querySelectorAll('.seg').forEach(b => b.addEventListener('click', () => {
  cfg.mode = b.dataset.mode; updateUI(); save();
}));
document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
  cfg.palette = b.dataset.palette; updateUI(); save();
}));

async function init() {
  resize();
  try {
    const r = await fetch('/api/config');
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    cfg = d.config; palettes = d.palettes;
  } catch (e) {
    console.error('No se pudo cargar la configuración de partículas; se usarán los valores predeterminados.', e);
  }
  updateUI(); syncCount(); loop();
}
init();
