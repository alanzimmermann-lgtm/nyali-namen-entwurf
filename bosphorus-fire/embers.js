/* Sparks and glowing embers. Each entry in SPOTS says where the fire burns inside a photo
   (fractions of the full picture), so the sparks stay on the coals at every screen size.
   Scrolling fans the fire. Nothing runs off screen, and the pause button in the hero stops it all.
   Visitors who prefer less motion or save data see the still page. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;

  const SPOTS = [
    {box: '.hero', img: '.hero picture img', x: [.42, .95], y: [.52, .66], rate: 40, max: 120, rise: 150, glow: 0, hot: .12}, // daylight behind: deeper orange
    {box: '.pair', img: '.pair img', x: [.41, .5], y: [.8, .86], rate: 20, max: 50, rise: 105, glow: .1, hot: .12},
    {box: '.adana', img: '.adana img', x: [.08, .94], y: [.66, .98], rate: 52, max: 130, rise: 150, glow: .5, hot: .35},
    {box: '.night', img: '.night img', x: [.41, .5], y: [.62, .74], rate: 44, max: 110, rise: 190, glow: .3, hot: .4},
    {box: '.name', img: '.name picture img', x: [.19, .28], y: [.7, .74], rate: 28, max: 70, rise: 140, glow: .22, hot: .35}
  ];
  const rand = (a, b) => a + Math.random() * (b - a);
  let stopped = false, wind = 0, lastY = scrollY, last = 0, frame = 0;

  // one soft dot per temperature, drawn once and reused
  const dot = ['255,190,92', '255,138,36', '222,62,14'].map(c => {
    const d = document.createElement('canvas'); d.width = d.height = 32;
    const g = d.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.22, `rgba(${c},.85)`); r.addColorStop(.45, `rgba(${c},.18)`); r.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    return d;
  });

  const fires = SPOTS.map(s => {
    const box = document.querySelector(s.box), img = document.querySelector(s.img), c = document.createElement('canvas');
    c.className = 'embers'; c.setAttribute('aria-hidden', 'true'); box.append(c);
    return {...s, box, img, c, g: c.getContext('2d'), parts: [], due: 0, t: rand(0, 9), seen: false};
  });

  // where a point of the photo lands on the page, with object-fit: cover taken into account
  function place(f) {
    const b = f.box.getBoundingClientRect(), i = f.img.getBoundingClientRect(), q = Math.min(devicePixelRatio, 1.5);
    f.w = b.width; f.h = b.height;
    f.c.width = Math.round(f.w * q); f.c.height = Math.round(f.h * q); f.g.setTransform(q, 0, 0, q, 0, 0);
    let W = +f.img.getAttribute('width'), H = +f.img.getAttribute('height'), shift = 0, full = W;
    if (f.img.currentSrc.includes('hero-tall')) { W = 600; shift = 524; }
    const k = Math.max(i.width / W, i.height / H), [px, py] = getComputedStyle(f.img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const left = i.left - b.left, top = i.top - b.top, ox = left + (i.width - W * k) * px, oy = top + (i.height - H * k) * py;
    const X = v => Math.min(Math.max(ox + (v * full - shift) * k, left), left + i.width), Y = v => Math.min(Math.max(oy + v * H * k, top), top + i.height);
    f.x0 = X(f.x[0]); f.x1 = X(f.x[1]); f.y0 = Y(f.y[0]); f.y1 = Y(f.y[1]);
    f.scale = Math.min(1.5, Math.max(.75, i.width / 1000));
  }

  function spark(f) {
    const life = rand(1.1, 3.1);
    f.parts.push({x: rand(f.x0, f.x1), y: rand(f.y0, f.y1), vx: rand(-14, 14), vy: -f.rise * rand(.5, 1.4) * f.scale, r: 2.8 + 6.4 * Math.random() ** 2.2 * f.scale, age: 0, life, sway: rand(0, 6.3), turn: rand(1.2, 3.2)});
  }

  function draw(f, dt) {
    const g = f.g; f.t += dt; g.clearRect(0, 0, f.w, f.h); g.globalCompositeOperation = 'lighter';
    if (f.glow) { // breathing light over the coals
      const a = f.glow * (.55 + .2 * Math.sin(f.t * 1.7) + .15 * Math.sin(f.t * 4.3 + 1) + .1 * Math.sin(f.t * 9.1)) * (1 + wind * .5);
      const cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2, rx = Math.max(f.x1 - f.x0, 90 * f.scale) * .75, ry = Math.max(f.y1 - f.y0, 70 * f.scale) * 1.1;
      g.globalAlpha = Math.min(a, .8); g.drawImage(dot[2], cx - rx * 1.6, cy - ry * 1.6, rx * 3.2, ry * 3.2);
    }
    f.due += f.rate * f.scale * (1 + wind * 4) * dt;
    while (f.due > 1) { f.due--; if (f.parts.length < f.max * (1 + wind)) spark(f); }
    f.parts = f.parts.filter(p => {
      p.age += dt; const u = p.age / p.life; if (u >= 1 || p.y < -10) return false;
      p.vx += Math.sin(p.sway + p.age * p.turn) * 46 * dt; p.vy *= 1 - .22 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, u * 9) * (1 - u) ** .8 * (.75 + .25 * Math.sin(p.age * 21 + p.sway)), r = p.r * (1 - u * .45), v = Math.hypot(p.vx, p.vy) || 1, d = dot[u < f.hot ? 0 : u < .62 ? 1 : 2];
      g.globalAlpha = a;
      for (let n = 0; n < 3; n++) g.drawImage(d, p.x - p.vx / v * n * r * .9 - r * 1.6, p.y - p.vy / v * n * r * .9 - r * 1.6, r * 3.2, r * 3.2);
      return true;
    });
    g.globalAlpha = 1;
  }

  function loop(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    wind = Math.min(1, wind * Math.exp(-dt * 2.2) + Math.abs(scrollY - lastY) / 900); lastY = scrollY;
    let any = false; for (const f of fires) if (f.seen) { any = true; draw(f, dt); }
    frame = any && !stopped && !document.hidden ? requestAnimationFrame(loop) : 0;
  }
  const wake = () => { if (!frame && !stopped && !document.hidden) { last = performance.now(); lastY = scrollY; frame = requestAnimationFrame(loop); } };

  const see = new IntersectionObserver(es => { for (const e of es) { const f = fires.find(f => f.box === e.target); f.seen = e.isIntersecting; if (f.seen) place(f); } wake(); });
  const size = new ResizeObserver(es => { for (const e of es) place(fires.find(f => f.box === e.target)); });
  const start = () => { for (const f of fires) { f.img.addEventListener('load', () => place(f)); see.observe(f.box); size.observe(f.box); } };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
  document.addEventListener('visibilitychange', wake);

  const pause = document.querySelector('.pause');
  pause.hidden = false;
  pause.addEventListener('click', () => { stopped = pause.classList.contains('stopped'); document.body.classList.toggle('still', stopped); wake(); });
  document.body.classList.add('alive');

  // the menu burns down like a fuse, from the hottest dish to the ice cream
  const list = document.querySelector('.heat ol'), rows = [...list.children], fuse = document.createElement('li');
  fuse.className = 'fuse'; fuse.setAttribute('role', 'presentation'); fuse.setAttribute('aria-hidden', 'true'); fuse.innerHTML = '<i></i><b></b>'; list.append(fuse);
  const colours = rows.map(r => getComputedStyle(r.firstElementChild).color);
  let queued = false;
  function burn() {
    queued = false;
    const b = list.getBoundingClientRect(), y = Math.min(Math.max(innerHeight * .62 - b.top, 0), b.height);
    let at = 0; rows.forEach((r, i) => { const hit = r.offsetTop + r.offsetHeight / 2 <= y; r.classList.toggle('lit', hit); if (hit) at = i; });
    fuse.style.setProperty('--y', y + 'px'); fuse.style.setProperty('--c', colours[at]);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(burn); } };
  list.classList.add('burning'); burn(); addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask);
})();
