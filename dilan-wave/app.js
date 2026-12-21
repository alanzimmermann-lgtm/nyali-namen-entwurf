{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* The sea: four sheets of marbled paper, drawn on the graphics card */
const frag = `precision highp float;
uniform vec2 R; uniform float T, flat_; uniform vec3 C[5]; uniform vec4 S[8];
vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec3 cell(vec2 p){ vec2 n = floor(p), f = fract(p), id = n; float a = 9., b = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + .12 + .76 * h2(n + g) - f; float d = dot(r, r);
    if (d < a) { b = a; a = d; id = n + g; } else if (d < b) b = d; }
  return vec3(sqrt(a), sqrt(b), h2(id + 7.).x); }
vec3 pick(float h){ return h < .3 ? C[1] : h < .58 ? C[2] : h < .86 ? C[3] : C[4]; }
vec3 ebru(vec2 p, float L, float px){
  p += L * vec2(3.7, 1.9);
  for (int i = 1; i <= 4; i++) { float f = float(i); p += .26 / f * sin(f * 1.9 * p.yx + T * .12 + vec2(L, f * 1.3)); }
  p.y += .16 * sin(p.x * 5.2 + L);
  p.x += .05 * sin(p.y * 13.);
  vec2 q = p * vec2(3.0, 4.5); float e = px * 4.8;
  vec3 v = cell(q); vec3 c = pick(v.z);
  float inner = .15 + .22 * fract(v.z * 17.);
  c = mix(pick(fract(v.z * 5.3 + .37)), c, smoothstep(inner - e, inner + e, v.x));
  c = mix(C[0], c, smoothstep(e * .3, e * .3 + e, abs(v.x - inner)));
  c = mix(C[0], c, smoothstep(.02, .02 + e * 2., v.y - v.x));
  vec3 w = cell(q * 3.1 + 4.); float s = .04 + .12 * w.z;
  c = mix(w.z > .72 ? C[4] : C[0], c, max(step(w.z, .5), smoothstep(s, s + e * 3., w.x)));
  return c; }
float H(float i, float x){ return .155 + i * .118 + (.026 + .008 * i) * sin(x * (2.6 - i * .3) + T * (.34 - i * .05) + i * 2.1) + .014 * sin(x * 5.3 - T * .27 + i * 4.); }
void main(){
  float px = 1. / R.y; vec2 u = gl_FragCoord.xy * px;
  if (flat_ > .5) { gl_FragColor = vec4(ebru(u * 1.1, 1., px), 1.); return; }
  float L = -1., gap = 9.;
  for (int k = 0; k < 4; k++) { float i = float(k), d = u.y - H(i, u.x); if (d < 0.) { L = i; gap = min(gap, 9.); float top = -d;
      vec2 p = u; for (int s = 0; s < 8; s++) { vec2 z = u - S[s].xy; p -= S[s].zw * exp(-dot(z, z) * 90.); }
      vec3 c = ebru(p, i, px);
      float under = 9.; if (k > 0) under = u.y - H(i - 1., u.x - .012) ;
      c *= 1. - .3 * exp(-max(under, 0.) * 34.);
      c = mix(vec3(1.), c, smoothstep(.0045, .0045 + px * 1.5, top));
      gl_FragColor = vec4(c, 1.) * smoothstep(0., px * 1.5, top); return; } }
  gl_FragColor = vec4(0.); }`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const pal = [
  [11, ['#f4fbf6', '#8fd6cb', '#2aa7a0', '#0b6a74', '#ff8a6b'], '#ffffff', '#06363b'],
  [15, ['#eefaf6', '#4fc3c9', '#1188a8', '#0a4f7a', '#ffd166'], '#e6f7f8', '#06363b'],
  [18, ['#fff0dc', '#ff9a76', '#e2557a', '#5b3a86', '#157f8c'], '#ffd9b8', '#3a1238'],
  [20, ['#dbe9f0', '#2c6e9b', '#163f70', '#0a2347', '#e8b64c'], '#0b1c36', '#ffffff'],
  [23, ['#c9dbe6', '#1f5a86', '#113058', '#071a35', '#d99f36'], '#050f20', '#ffffff']];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const at = h => { let i = 0; while (i < pal.length - 2 && h > pal[i + 1][0]) i++; const [a, b] = [pal[i], pal[i + 1]], k = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0]))); return {c: a[1].map((v, j) => mix(hex(v), hex(b[1][j]), k)), sky: mix(hex(a[2]), hex(b[2]), k), on: k < .5 ? a[3] : b[3]}; };
const css = v => `rgb(${v.map(x => Math.round(x * 255))})`;

const cv = $('#sea'), hero = $('.hero'), boat = $('#boat');
const gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false});
let hour = 18, now = at(18), prog, U = {}, strokes = [...Array(8)].map(() => [9, 9, 0, 0]), si = 0;
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['R', 'T', 'flat_', 'C', 'S']) U[n] = gl.getUniformLocation(prog, n);
} else { cv.style.cssText = 'background:url(img/ebru.webp) center/cover;top:50%;height:50%'; }
const crest = (i, x, T) => .155 + i * .118 + (.026 + .008 * i) * Math.sin(x * (2.6 - i * .3) + T * (.34 - i * .05) + i * 2.1) + .014 * Math.sin(x * 5.3 - T * .27 + i * 4);
const size = () => { const s = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.25); cv.width = cv.clientWidth * s; cv.height = cv.clientHeight * s; };
const draw = (T, flat = 0) => {
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, T); gl.uniform1f(U.flat_, flat); gl.uniform3fv(U.C, now.c.flat()); gl.uniform4fv(U.S, strokes.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  const h = hero.clientHeight, w = hero.clientWidth, bw = boat.clientWidth, bx = w * (w < 700 ? .3 : .16) + Math.sin(T * .05) * w * .04, x = (bx + bw / 2) / h;
  const y = h - crest(3, x, T) * h, a = Math.atan((crest(3, x - .06, T) - crest(3, x + .06, T)) / .12) * 40;
  boat.style.transform = `translate(${bx}px,${y - bw * .42}px) rotate(${a}deg)`;
};
let clock = 3, prev = 0, on = true;
const loop = t => { if (!on) return; if (t - prev > 28) { clock += Math.min(.05, (t - prev) / 1000); prev = t; strokes.forEach(s => { s[2] *= .985; s[3] *= .985; }); draw(clock); } requestAnimationFrame(loop); };
const paint = () => { hero.style.setProperty('--sky', css(now.sky)); hero.style.setProperty('--on', now.on); if (still) draw(clock); };
size(); addEventListener('resize', () => { size(); draw(clock); });
let last = null;
hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.height, y = 1 - (e.clientY - r.top) / r.height;
  if (last) { const dx = x - last[0], dy = y - last[1]; if (Math.hypot(dx, dy) > .03) { const q = Math.min(1, .14 / Math.hypot(dx, dy)); strokes[si++ % 8] = [x, y, dx * q * 1.4, dy * q * 1.4]; last = [x, y]; if (still) draw(clock); } } else last = [x, y]; });

const day = [[11, 'Calm water', 'Late breakfast from Van: herbed cheese, honey, eggs and warm bread. Take your time.'], [13, 'Lunch at high sun', 'Grilled fish in bread, as on the Galata bridge, with a cold ayran.'], [16, 'Afternoon swell', 'Turkish tea, simit and a plate of lokum in the shade.'], [17.5, 'The sunset wave', 'Stuffed mussels, meze and the first skewers on the charcoal while the sky changes.'], [19.5, 'Deep blue', 'Whole snapper, Adana kebab, bread from the clay oven. This is the hour for the long dinner.'], [22, 'Last tide', 'Künefe, strong coffee and the sound of the ocean.']];
const set = () => { hour = +$('#hour').value; now = at(hour); const d = day.filter(d => d[0] <= hour).pop(); const s = `${Math.floor(hour)}:${hour % 1 ? '30' : '00'}`; $('#clock').textContent = s; $('#hour').setAttribute('aria-valuetext', s); if ($('#when').textContent !== d[1]) { $('#when').textContent = d[1]; $('#serve').textContent = d[2]; } paint(); };
$('#hour').addEventListener('input', set); set(); draw(clock);
if (!still) { const io = new IntersectionObserver(e => { const w = on; on = e[0].isIntersecting; if (on && !w) requestAnimationFrame(loop); }); io.observe(hero); requestAnimationFrame(loop); }
window.ebruSheet = (w, h, hr, T) => { cv.width = w; cv.height = h; now = at(hr); draw(T, 1); return cv.toDataURL('image/png'); };

/* Shapes cut from marbled paper */
let n = 0;
const cut = (body, x = 0, y = 0, src = 'ebru') => { const id = 'e' + n++; return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}" width="600" height="400"><image href="img/${src}.webp" width="600" height="400" preserveAspectRatio="xMidYMid slice"/></pattern></defs>${body.replaceAll('PAT', `url(#${id})`)}`; };
const art = {
  fish: '<path fill="PAT" d="M6 104C44 44 128 34 186 86L236 52Q222 100 238 148L186 114C128 166 44 160 6 104Z"/><path d="M58 66Q82 104 58 140" stroke="#fff" stroke-width="5" fill="none"/><circle cx="38" cy="94" r="7" fill="#fff"/>',
  mussel: '<path fill="PAT" d="M120 14C196 26 206 130 122 190C40 130 46 24 120 14Z"/><path d="M121 40C168 52 170 120 122 164C76 120 78 52 121 40Z" fill="#e0b458"/><path d="M100 78q22-16 44 0M96 98q26-16 52 0M102 118q20-14 40 0M110 138q12-8 24 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>',
  octopus: '<path fill="PAT" d="M120 8C168 8 180 56 160 92C158 104 164 112 168 118H72C76 112 82 104 80 92C60 56 72 8 120 8Z"/><g fill="none" stroke="PAT" stroke-width="17" stroke-linecap="round"><path d="M80 108C66 150 20 128 16 164C14 184 38 186 40 170"/><path d="M96 112C96 160 58 156 62 190"/><path d="M120 112V190"/><path d="M144 112C144 160 182 156 178 190"/><path d="M160 108C174 150 220 128 224 164C226 184 202 186 200 170"/></g><circle cx="102" cy="72" r="7" fill="#fff"/><circle cx="138" cy="72" r="7" fill="#fff"/>',
  tea: '<path fill="PAT" d="M76 14H164C166 60 142 76 142 100C142 126 164 132 156 166Q120 180 84 166C76 132 98 126 98 100C98 76 74 60 76 14Z"/><path d="M76 14H164L163 32H77Z" fill="#fff"/><ellipse cx="120" cy="182" rx="76" ry="12" fill="#e0b458"/>',
  dhow: '<path fill="PAT" d="M112 6C190 40 214 96 208 136H96C120 96 124 52 112 6Z"/><path d="M104 2L92 150" stroke="#e0b458" stroke-width="6"/><path d="M22 146H226C214 178 186 188 124 188C70 188 38 176 22 146Z" fill="#fff"/><path d="M22 146H226L222 156H28Z" fill="#e0b458"/>'};
$('#stops').innerHTML = [
  ['fish', 'Black Sea', 'Crisp anchovies in cornmeal, eaten whole with lemon and rocket.'],
  ['mussel', 'İstanbul', 'Stuffed mussels and grilled fish in bread, straight from the quay.'],
  ['octopus', 'Aegean', 'Charred octopus with olive oil, wild herbs and capers.'],
  ['tea', 'Lake Van', 'The Kurdish table: herbed cheese, clay-oven bread and tea without end.'],
  ['dhow', 'Nyali', 'Whole snapper and prawns from the Kenyan coast, over Turkish charcoal.']
].map(([k, t, p], i) => `<article><svg viewBox="0 0 240 200" aria-hidden="true">${cut(art[k], -i * 90, -i * 60, i % 2 ? 'ebru-sun' : 'ebru-pale')}</svg><h3>${t}</h3><p>${p}</p></article>`).join('');
$('#list').innerHTML = [
  ['From the ocean', [['Whole red snapper', 'Charcoal, lemon, sumac onions'], ['King prawns', 'Garlic butter and Aleppo pepper'], ['Midye dolma', 'Stuffed mussels, by the piece or by the dozen'], ['Octopus', 'Slow-cooked, then charred']]],
  ['From the charcoal', [['Adana kebab', 'Hand-minced lamb on flat skewers'], ['Chicken shish', 'Yoghurt, tomato and thyme'], ['Lamb chops', 'With smoked aubergine'], ['Grilled halloumi', 'Watermelon and mint']]],
  ['From the clay oven', [['Tandır bread', 'Baked on the oven wall, all day'], ['Pide', 'Cheese and egg, minced lamb, or prawn'], ['Lahmacun', 'Paper-thin, rolled with parsley'], ['Künefe', 'Hot cheese pastry with pistachio']]]
].map(([t, l]) => `<div><h3>${t}</h3><dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`).join('');

const curl = 'M4 45C16 45 17 17 34 17c11 0 15 9 9 14-4 3-9 0-7-4-8 6-3 18 9 18 6 0 11-3 14-7A32 32 0 0 1 4 45z';
$('#sign').innerHTML = `<rect width="400" height="400" fill="#dff1ee"/><path d="M0 330H400V400H0Z" fill="#efe0c0"/><path d="M52 74V400M348 74V400" stroke="#4b2a15" stroke-width="16"/><rect x="38" y="112" width="332" height="150" fill="#4b2a15" opacity=".28"/><rect x="30" y="100" width="340" height="150" fill="#a4683c"/><path d="M30 137H370M30 175H370M30 213H370" stroke="#7d4a29" stroke-width="3"/><path d="M60 118q60 8 120 0M200 156q70 9 150 0M50 196q90-8 160 0M210 232q60-6 130 0" stroke="#8c5530" stroke-width="2" fill="none"/><text x="202" y="195" text-anchor="middle" font-size="62" fill="#5d3519">Dilan Wave</text><text x="200" y="192" text-anchor="middle" font-size="62" fill="#ffd982">Dilan Wave</text><text x="200" y="228" text-anchor="middle" font-size="22" fill="#fff">Bosphorus Kitchen</text>`;
$('#card').innerHTML = `<rect width="400" height="400" fill="#e0b458"/><rect x="104" y="42" width="220" height="330" fill="#9c7420" opacity=".55"/>${cut('<rect x="92" y="30" width="220" height="330" fill="PAT"/>', 0, 0)}<path d="M92 30h12v330H92z" fill="#06363b"/><rect x="124" y="130" width="160" height="112" fill="#fff"/><path transform="translate(182 136) scale(.7)" d="${curl}" fill="#0b5f69"/><text x="204" y="214" text-anchor="middle" font-size="31" fill="#06363b">Dilan Wave</text>`;
$('#plate').innerHTML = `<rect width="400" height="400" fill="#0b5f69"/><circle cx="212" cy="214" r="160" fill="#043a41"/><circle cx="200" cy="200" r="160" fill="#fff"/>${cut('<path fill="PAT" fill-rule="evenodd" d="M200 48a152 152 0 1 0 .1 0zM200 96C262 92 300 140 306 196C310 262 262 306 204 304C140 308 94 262 96 200C92 140 140 98 200 96Z"/>', -60, -20)}<circle cx="200" cy="200" r="157" fill="none" stroke="#e0b458" stroke-width="5"/><path transform="translate(156 154) scale(1.4)" d="${curl}" fill="#0b5f69"/>`;
$('#form').addEventListener('submit', e => { e.preventDefault(); $('#sent').textContent = 'This is a design draft, so nothing was sent. On the live site your request would reach the restaurant now.'; });
}
