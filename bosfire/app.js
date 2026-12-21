{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Flames above the waterline, their reflection below */
const frag = `precision highp float;
uniform vec2 R; uniform float T, P, W, M;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
vec3 ramp(float f){ vec3 c = mix(vec3(.05, .13, .275), vec3(.55, .05, .06), smoothstep(.02, .22, f));
  c = mix(c, vec3(.93, .2, .04), smoothstep(.18, .42, f)); c = mix(c, vec3(1., .52, .09), smoothstep(.46, .8, f)); c = mix(c, vec3(1., .72, .24), smoothstep(.8, 1.15, f)); return mix(c, vec3(1., .93, .7), smoothstep(1.2, 1.6, f)); }
vec3 fire(vec2 p, float soft){
  float t = T * 1.05, y = p.y;
  float sway = (n(vec2(p.x * 2., y * 1.6 - t * .9)) - .5) * .5 * smoothstep(0., .5, y);
  vec2 q = vec2((p.x + sway) * 5.2, y * 1.9 - t * 1.25);
  float w = fbm(q * .7 + 3.); float f = fbm(q + vec2((w - .5) * 2.4, w * .8));
  f = mix(f, 1. - abs(2. * fbm(q * vec2(1.7, .9) + vec2(w * 1.5, -t * .4)) - 1.), .38);
  float big = n(vec2(p.x * 1.4, t * .22)) * .5 + n(vec2(p.x * 3.7 + 9., t * .4)) * .3 + .32;
  float gust = exp(-pow((p.x - M) * 2.6, 2.)) * .22;
  float hgt = mix(.06, .82, P) * (big + gust);
  float e = y / (hgt * 1.35 + .02);
  float v = smoothstep(e * .82 - .08, e * .82 + .5, f) * (1.12 - .5 * e) * (.62 + .75 * f) * step(e, 2.);
  v *= mix(.75, 1.08, P);
  vec3 c = ramp(v - soft);
  float glow = exp(-y * mix(9., 2.4, P)); c += vec3(.32, .07, .02) * glow * (1. - smoothstep(.0, .3, v)) * (.4 + P);
  vec2 g = vec2(p.x * 26. + sin(y * 9. + t) * .8, y * 26. - t * 7.); vec2 id = floor(g); float s = h(id);
  float r = length(fract(g) - .5 - (vec2(h(id + 3.), h(id + 8.)) - .5) * .7);
  c += vec3(1., .55, .15) * step(.985 - .02 * P, s) * smoothstep(.13, .02, r) * smoothstep(hgt * 2.2 + .2, .1, y);
  return c; }
void main(){
  vec2 u = gl_FragCoord.xy / R.y; float d = u.y - W;
  if (d > 0.) { gl_FragColor = vec4(fire(vec2(u.x, d), 0.), 1.); return; }
  float k = -d / W, z = 1. / (k + .12);
  float rp = n(vec2(u.x * 5. * (1. + .2 * z), z * 7. + T * .9)) - .5, r2 = n(vec2(u.x * 16., z * 22. - T * 1.4)) - .5;
  vec2 p = vec2(u.x + (rp * .11 + r2 * .035) * (.25 + k), -d * 1.25 + (rp * .10 + r2 * .05) * k);
  vec3 c = fire(vec2(p.x, max(p.y, 0.)), .08) * vec3(.62, .60, .78);
  c = mix(c, vec3(.03, .10, .24), .22 + .62 * k);
  c += vec3(.16, .34, .58) * smoothstep(.22, .5, r2 + rp * .5) * .45;
  c = mix(c, vec3(.03, .08, .19), smoothstep(.4, 1., k) * .7);
  gl_FragColor = vec4(c, 1.); }`;
const cv = $('#fire'), hero = $('.hero'), gl = cv.getContext('webgl', {alpha: false, antialias: false});
let P = .58, goal = .58, M = .9, mg = .9, U = {}, clock = 8, prev = 0, on = true;
if (gl) {
  const pr = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); };
  sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); sh(gl.FRAGMENT_SHADER, frag); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const k of 'RTPWM') U[k] = gl.getUniformLocation(pr, k);
} else cv.style.background = 'linear-gradient(#0d2146 10%,#c9220f 45%,#ffc45a 66%,#12305f 66%,#071430)';
const size = () => { const s = innerWidth < 700 ? 1 : Math.min(1, 1100 / innerWidth); cv.width = cv.clientWidth * s; cv.height = cv.clientHeight * s; };
const draw = () => { if (!gl) return; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, clock); gl.uniform1f(U.P, P); gl.uniform1f(U.M, M); gl.uniform1f(U.W, parseFloat(getComputedStyle(hero).getPropertyValue('--w')) / 100); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const loop = t => { if (!on) return; if (t - prev > 28) { clock += Math.min(.05, (t - prev) / 1000); prev = t; P += (goal - P) * .06; M += (mg - M) * .05; draw(); } requestAnimationFrame(loop); };
size(); draw(); addEventListener('resize', () => { size(); draw(); });
$('#stoke').addEventListener('input', e => { goal = e.target.value / 100; if (still) { P = goal; draw(); } });
hero.addEventListener('pointermove', e => { mg = (e.clientX - hero.getBoundingClientRect().left) / hero.clientHeight; });
if (!still) { const io = new IntersectionObserver(e => { const w = on; on = e[0].isIntersecting; if (on && !w) requestAnimationFrame(loop); }); io.observe(hero); requestAnimationFrame(loop); }

$('#bands').innerHTML = [
  ['450°', 'Tandır bread', 'Slapped onto the wall of the clay oven and pulled out blistered. With butter and smoked salt.', '#ffd968', '#3a1202', 'tandir', 'Flatbread baking on the glowing inner wall of a clay oven'],
  ['350°', 'Pide and lahmacun', 'Boat-shaped with egg and cheese, or paper-thin with minced lamb, parsley and lemon.', '#ff9d2e', '#3a1202'],
  ['280°', 'Prawns and octopus', 'King prawns and octopus from the Kenyan coast, charred fast, with burnt lemon.', '#f4501a', '#240700', 'prawns', 'King prawns and an octopus arm over open flames'],
  ['220°', 'Adana, liver, chops', 'The charcoal classics: Adana kebab on flat skewers, liver Diyarbakır style, lamb chops with thyme.', '#c9220f', '#fff'],
  ['120°', 'Lamb from the pit', 'Büryan: a whole side of lamb, hung over the embers for hours, served on bread that catches the juice.', '#74122a', '#fff'],
  ['8°', 'Meze', 'Smoked aubergine, red pepper ezme, herbed yoghurt, stuffed vine leaves. Cold, to balance the fire.', '#1c4f94', '#fff'],
  ['−12°', 'Dondurma', 'Stretchy Turkish ice cream with Kenyan mango, cut with a knife.', '#d3ebf7', '#0d2146']
].map(([d, t, p, b, c, i, alt]) => `<article class="band" style="--b:${b};--c:${c}"><div class="deg">${d}</div><div class="txt"><h3>${t}</h3><p>${p}</p></div><div class="pic">${i ? `<img src="img/${i}.webp" width="1024" height="1280" loading="lazy" alt="${alt}">` : ''}</div></article>`).join('');

const flame = 'M32 6C36 16 47 20 47 33H17C17 25 23 23 24 15c3 2 5 5 5 8 3-4 4-10 3-17z', drop = 'M17 37H47C46 44 39 46 32 57 25 46 18 44 17 37z';
const slats = [...Array(12)].map((_, i) => `<path d="M${i * 34} 0h30v400h-30z" fill="${i % 3 ? '#6b3d20' : '#7a4827'}"/>`).join('');
$('#sign').innerHTML = `<rect width="400" height="400" fill="#2c1609"/>${slats}<g fill="none" stroke-linejoin="round"><text x="200" y="262" text-anchor="middle" font-size="150" stroke="#ff5a1a" stroke-width="18" opacity=".28">Bosfire</text><text x="200" y="262" text-anchor="middle" font-size="150" stroke="#ff7a2e" stroke-width="6">Bosfire</text><text x="200" y="262" text-anchor="middle" font-size="150" stroke="#fff3d0" stroke-width="2.5">Bosfire</text><path d="M40 292H360" stroke="#4fa3e0" stroke-width="14" opacity=".3"/><path d="M40 292H360" stroke="#bfe4ff" stroke-width="4"/></g>`;
$('#card').innerHTML = `<rect width="400" height="400" fill="#ffc45a"/><rect x="98" y="42" width="226" height="330" fill="#b87a10" opacity=".55"/><rect x="86" y="30" width="226" height="330" fill="#c9220f"/><path d="M86 195H312V360H86z" fill="#0d2146"/><g transform="translate(71 8) scale(4)"><path d="${flame}" fill="#ff9d2e"/><path d="M32 20c2 5 7 7 7 13H25c0-5 6-7 7-13z" fill="#fff0b8"/></g><g transform="translate(71 47) scale(4)"><path d="${drop}" fill="#4fa3e0"/><path d="M25 37H39C37 41 34 42 32 48 30 42 27 41 25 37z" fill="#d3ebf7"/></g><text x="104" y="342" font-size="40" fill="#fff">Bosfire</text>`;
$('#box').innerHTML = `<rect width="400" height="400" fill="#1c62ad"/><g transform="rotate(-14 200 200)"><rect x="70" y="142" width="290" height="150" fill="#0a2c57" opacity=".6"/>${[0, 1, 2, 3, 4].map(i => `<g transform="translate(300 ${146 + i * 24})"><path d="M0 0H72V8H0z" fill="#e2b77c"/><ellipse cx="74" cy="4" rx="11" ry="8" fill="#ff5a1a"/></g>`).join('')}<rect x="56" y="126" width="270" height="150" fill="#ff5a1a"/><path d="M56 260H326V276H56z" fill="#3a1202"/><text x="191" y="240" text-anchor="middle" font-size="124" fill="#fff">Bosfire</text></g>`;
$('#form').addEventListener('submit', e => { e.preventDefault(); $('#sent').textContent = 'This is a design draft, so nothing was sent. On the live site your request would reach the restaurant now.'; });
}
