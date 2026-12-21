{
const $ = s => document.querySelector(s);
const C = {red:'#c9153f', sun:'#ffb51f', sea:'#0a8583', deep:'#076462', pink:'#ffb9cb', plum:'#3b0b2e', white:'#fff'};
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const range = n => [...Array(n).keys()];
const ring = (n, r, f, off = 0) => range(n).map(i => { const a = i / n * Math.PI * 2 + off; return f(Math.cos(a) * r, Math.sin(a) * r, a * 180 / Math.PI, i); }).join('');

/* Dancers: every skirt is a dome */
const looks = [
  {s:C.pink, b:C.plum, p:C.red, skin:'#8a4b32', h:'#24101c'}, {s:C.sea, b:C.sun, p:'#bff0e6', skin:'#c98a63', h:'#bff0e6'},
  {s:C.white, b:C.sea, p:C.red, skin:'#6f3a26', h:'#24101c'}, {s:C.plum, b:C.pink, p:C.sun, skin:'#d9a07a', h:'#24101c'},
  {s:C.sea, b:C.white, p:C.sun, skin:'#7c432d', h:'#fff'}, {s:C.pink, b:C.sea, p:C.plum, skin:'#c98a63', h:'#3b0b2e'},
  {s:C.white, b:C.sun, p:C.sea, skin:'#8a4b32', h:'#0a8583'}, {s:C.plum, b:C.sun, p:C.pink, skin:'#b97a55', h:'#ffb9cb'}];
const skirt = 'M-104 0C-126-92-62-138-19-196H19C62-138 126-92 104 0Z';
const tri = (y, h, n, w, c) => `<path fill="${c}" d="${range(n).map(i => { const x = -w + i * 2 * w / n, s = 2 * w / n; return `M${x} ${y}l${s / 2} ${-h}l${s / 2} ${h}z`; }).join('')}"/>`;
const dia = (y, h, n, w, c) => `<path fill="${c}" d="${range(n).map(i => { const s = 2 * w / n, x = -w + i * s; return `M${x} ${y}l${s / 2} ${-h}l${s / 2} ${h}l${-s / 2} ${h}z`; }).join('')}"/>`;
const arch = (n, w, c) => `<path fill="${c}" d="${range(n).map(i => { const s = 2 * w / n, x = -w + i * s + s * .22, q = s * .56; return `M${x} -4v-20q0-${q * .7} ${q / 2}-${q}q${q / 2} ${q * .3} ${q / 2} ${q}v20z`; }).join('')}"/>`;
const dancer = (d, i, k = '') => `<g class="d" data-i="${i}">
  <clipPath id="c${k}${i}"><path d="${skirt}"/></clipPath>
  <path d="${skirt}" fill="${d.s}"/>
  <g clip-path="url(#c${k}${i})">${arch(8, 112, d.p)}${[
    tri(-52, 18, 14, 120, d.b) + dia(-86, 13, 9, 118, d.p) + tri(-108, 12, 16, 116, d.b),
    dia(-66, 18, 7, 120, d.b) + tri(-96, 12, 18, 120, d.p) + dia(-126, 9, 12, 100, d.b),
    tri(-54, 26, 10, 120, d.p) + tri(-88, 14, 16, 120, d.b) + dia(-122, 12, 10, 100, d.p)][i % 3]}
    <path d="M30-200C70-120 60-60 50 0h80v-200z" fill="${C.plum}" opacity=".16"/></g>
  <path d="M-19-194L-25-250Q0-262 25-250L19-194Z" fill="${d.b}"/>
  <path d="M-20-206h40l1 14h-42z" fill="${d.p}"/>
  <path d="M-6-268h12v14h-12z" fill="${d.skin}"/>
  <path d="M-24-284Q-26-316 0-318Q26-316 24-284Q30-262 20-250Q14-262 0-262Q-14-262-20-250Q-30-262-24-284Z" fill="${d.h}"/>
  <circle cy="-284" r="17" fill="${d.skin}"/>
  <path d="M-18-292Q0-306 18-292" stroke="${C.sun}" stroke-width="5" fill="none" stroke-dasharray="4 2.5"/>
  <path d="M-9-283q3 3 6 0M3-283q3 3 6 0M-5-275q5 5 10 0" stroke="${C.plum}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
const minaret = (x, h, c) => `<g transform="translate(${x} 600)"><path fill="${c}" d="M-11 0V${-h}H11V0Z M-19 ${-h * .72}h38l-6 14h-26z M-19 ${-h * .45}h38l-6 14h-26z M-13 ${-h}h26L0 ${-h - 84}Z"/><path d="M0 ${-h - 84}v-16" stroke="${c}" stroke-width="3"/></g>`;
const step = 208, N = 8, x0 = 800 - step * 3.5;
const wave = (y, c, s) => `<path fill="${c}" d="M${-s} 640V${y}${range(30).map(() => `q30-22 60 0`).join('')}V640Z"/>`;
$('#line').innerHTML = `<circle cx="800" cy="420" r="330" fill="${C.sun}"/>
  ${ring(28, 372, (x, y, a) => `<path transform="translate(${800 + x} ${420 + y}) rotate(${a})" d="M-14-16L26 0L-14 16Z" fill="${C.sun}"/>`)}
  ${range(N + 1).map(i => minaret(x0 + (i - .5) * step, i % 2 ? 300 : 360, i % 2 ? '#e8466a' : '#a80f33')).join('')}
  <g id="arms"></g>${looks.map((d, i) => dancer(d, i)).join('')}<g id="hands"></g>
  ${wave(584, C.deep, 20)}${wave(596, C.plum, 50)}`;
const ds = [...document.querySelectorAll('#line .d')];
const pose = t => {
  const p = range(N).map(i => ({x: x0 + i * step + Math.sin(t * 1.5) * 12, y: 584 - Math.abs(Math.sin(t * 3 + i * .5)) * 13, r: Math.sin(t * 1.5 + i * .5) * 2.4}));
  ds.forEach((e, i) => e.setAttribute('transform', `translate(${p[i].x} ${p[i].y}) rotate(${p[i].r})`));
  const sh = (q, s) => { const a = q.r * Math.PI / 180, X = s * 21, Y = -243; return [q.x + X * Math.cos(a) - Y * Math.sin(a), q.y + X * Math.sin(a) + Y * Math.cos(a)]; };
  let arms = '', hands = '';
  for (let i = 0; i <= N; i++) {
    const l = p[i - 1], r = p[i];
    const hx = l && r ? (l.x + r.x) / 2 : l ? l.x + step / 2 : r.x - step / 2, hy = (l && r ? (l.y + r.y) / 2 : (l || r).y) - 268;
    for (const [q, s, d] of [[l, 1, looks[i - 1]], [r, -1, looks[i]]]) if (q) {
      const [a, b] = sh(q, s), ex = (a + hx) / 2, ey = b + 26;
      arms += `<path d="M${ex} ${ey}l${-s * 14} 62l${s * 34}-56z" fill="${d.p}"/><path d="M${a} ${b}L${ex} ${ey}L${hx} ${hy}" fill="none" stroke="${d.b}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>`;
      hands += `<circle cx="${hx - s * 5}" cy="${hy}" r="9" fill="${d.skin}"/>`;
    }
  }
  $('#arms').innerHTML = arms; $('#hands').innerHTML = hands;
};
pose(.5);
if (!still) {
  let on = true, last = 0;
  const loop = t => { if (!on) return; if (t - last > 30) { pose(t / 1000); last = t; } requestAnimationFrame(loop); };
  const io = new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting; if (on && !was) requestAnimationFrame(loop); });
  io.observe($('#line')); requestAnimationFrame(loop);
}

/* Plates seen from above */
let seed = 1; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const dots = (n, r, s, c) => range(n).map(() => { const a = R() * 7, d = Math.sqrt(R()) * r; return `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d}" r="${s * (.6 + R() * .8)}" fill="${c}"/>`; }).join('');
const leaves = (n, r) => range(n).map(() => { const a = R() * 7, d = Math.sqrt(R()) * r; return `<path transform="translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${R() * 360})" d="M-9 0Q0-8 9 0Q0 8-9 0" fill="#2f8f46"/>`; }).join('');
const lemon = (x, y, r, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="${r}" fill="#ffd23c"/><circle r="${r * .84}" fill="#fff3b8"/>${ring(8, r * .42, (X, Y, A) => `<path transform="rotate(${A})" d="M${r * .12} 0L${r * .74}-${r * .24}V${r * .24}Z" fill="#ffd23c"/>`)}</g>`;
const rim = (a, b, n = 24) => `<circle r="152" fill="${a}"/>${ring(n, 138, (x, y, A) => `<path transform="translate(${x} ${y}) rotate(${A})" d="M-11 0L0-10L11 0L0 10Z" fill="${b}"/>`)}<circle r="121" fill="#fff"/><circle r="121" fill="${a}" opacity=".1"/>`;
const mussel = `<path d="M0-32C22-30 24 8 0 32C-24 8-22-30 0-32Z" fill="#2a1836"/><path d="M0-24C15-22 16 6 0 23C-16 6-15-22 0-24Z" fill="#ff9d3c"/><path d="M-6-12q6-6 12 0M-7-2q7-6 14 0M-5 8q5-5 10 0" stroke="#fff0c9" stroke-width="3" fill="none"/>`;
const plates = {
  midye: () => rim(C.sun, C.red) + ring(8, 80, (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a + 90})">${mussel}</g>`) + lemon(0, 0, 32),
  meze: () => rim(C.pink, C.red) + [['#f6e7c6', '#c9153f'], ['#c43b2b', '#2f8f46'], ['#fff', '#2f8f46'], ['#7b4a63', '#ffd23c'], ['#e7b04b', '#7a3a12'], ['#8fb955', '#fff']].map(([c, d], i) => { const a = i / 6 * 6.283; return `<g transform="translate(${Math.cos(a) * 73} ${Math.sin(a) * 73})"><circle r="35" fill="${C.sea}"/><circle r="29" fill="${c}"/><path d="M-16 4Q-6-18 8-6T18 6" stroke="#0002" stroke-width="5" fill="none"/>${dots(7, 18, 3.4, d)}</g>`; }).join('') + `<circle r="33" fill="#e9b565"/><circle r="26" fill="#f6d08d"/>${dots(9, 20, 3, '#a8641f')}`,
  buryan: () => rim(C.pink, C.plum) + `<path d="M-100 6C-104-70-30-108 30-98C98-88 116-20 92 40C66 100-20 112-66 82C-92 64-98 40-100 6Z" fill="#edbd6f"/>${dots(20, 82, 6, '#c27a2c')}` + range(7).map(i => `<g transform="translate(${-58 + i * 19} ${-14 + (i % 3) * 14}) rotate(${-24 + i * 9})"><rect x="-15" y="-34" width="30" height="66" rx="11" fill="${i % 2 ? '#8c3a22' : '#a84c2b'}"/><path d="M-7-26v50" stroke="#e2a071" stroke-width="5" stroke-linecap="round"/></g>`).join('') + ring(5, 82, (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#b3216a" stroke-width="4"/>`, .4) + leaves(9, 84),
  lahmacun: () => rim(C.red, C.pink) + `<ellipse rx="112" ry="104" fill="#e9b565"/><ellipse rx="96" ry="88" fill="#b8391f"/>${dots(70, 84, 5, '#7e2413')}${dots(40, 84, 4, '#f08a3c')}${leaves(16, 76)}` + lemon(58, 56, 26, 20),
  balik: () => rim(C.sea, '#fff') + `<g transform="rotate(-24)"><path d="M-100 0C-60-56 30-56 74-8L112-40Q100 0 112 40L74 8C30 56-60 56-100 0Z" fill="#e2573f"/><path d="M-100 0C-60 56 30 56 74 8C20 24-40 24-100 0Z" fill="#ffc0a3"/>${range(4).map(i => `<path d="M${-34 + i * 24}-32q14 30 0 58" stroke="#7a1f1c" stroke-width="5" fill="none"/>`).join('')}<circle cx="-72" cy="-8" r="6" fill="#fff"/><circle cx="-72" cy="-8" r="3" fill="#000"/></g>` + lemon(52, -70, 23) + lemon(-48, 72, 23, 30) + leaves(8, 96),
  icli: () => rim(C.plum, C.sun) + ring(6, 66, (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-42 0Q0-38 42 0Q0 38-42 0" fill="#b0672c"/><path d="M-26-5Q0-20 26-5" stroke="#dc9a55" stroke-width="6" fill="none" stroke-linecap="round"/></g>`) + `<circle r="30" fill="#fff"/><circle r="24" fill="#f7f3e6"/>${leaves(3, 12)}`,
  kunefe: () => rim(C.sun, C.sea) + `<circle r="104" fill="#d8791c"/>${range(110).map(() => { const a = R() * 7, d = Math.sqrt(R()) * 90; return `<path transform="translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${R() * 180})" d="M-12 0q12-8 24 0" stroke="${R() > .5 ? '#f6b451' : '#b65a10'}" stroke-width="2.6" fill="none"/>`; }).join('')}<circle r="42" fill="#7dae3b"/>${dots(40, 38, 4, '#4f8a2a')}`,
  kahvalti: () => rim(C.pink, C.sea) + `<circle cx="-46" cy="-44" r="44" fill="#fff"/><circle cx="-46" cy="-44" r="19" fill="#ffb51f"/>${range(4).map(i => `<circle cx="${28 + i * 20}" cy="${-72 + i * 20}" r="16" fill="#e0342f"/><circle cx="${28 + i * 20}" cy="${-72 + i * 20}" r="9" fill="#ff8a6d"/>`).join('')}<rect x="-88" y="22" width="56" height="42" rx="5" fill="#fff" stroke="#e7dcc4" stroke-width="3"/><rect x="-74" y="38" width="56" height="42" rx="5" fill="#fff" stroke="#e7dcc4" stroke-width="3"/>${range(9).map(i => `<circle cx="${20 + i % 3 * 20}" cy="${26 + (i / 3 | 0) * 20}" r="9" fill="${i % 2 ? '#29331a' : '#5b6e2c'}"/>`).join('')}`};
const draw = k => { seed = 7; return plates[k](); };

const moods = [
  ['Little bites', 'midye', 'Midye dolma', 'Mussels stuffed with spiced rice, eaten by the dozen on the Istanbul waterfront. One squeeze of lemon, then the next.'],
  ['Something from the fire', 'buryan', 'Büryan', 'Lamb cooked slowly in the heat of a pit oven until it falls apart, served on warm bread. A speciality of Bitlis and Siirt.'],
  ['The ocean', 'balik', 'Whole red snapper', 'Today’s fish from the Kenyan coast, grilled whole with lemon, parsley and sumac onions.'],
  ['To share everything', 'meze', 'The meze round', 'Six small bowls and one big bread: smoky aubergine, spicy tomato, yoghurt with herbs and whatever is best that day.'],
  ['Something sweet', 'kunefe', 'Künefe', 'Crisp shredded pastry around melting cheese, soaked in syrup and covered with pistachio. It has to be eaten hot.']];
const whos = [['Just me', 'Take a seat by the oven. That is where the stories are.'], ['Two of us', 'We bring one plate and two forks.'], ['The family', 'We put it in the middle and add bread for everyone.'], ['A whole crowd', 'You want the long table. Leave space to dance.']];
const show = () => {
  const m = moods[$('[name=mood]:checked').value], w = whos[$('[name=who]:checked').value];
  $('#plate').innerHTML = `<g>${draw(m[1])}</g>`; $('#dish').textContent = m[2]; $('#dishText').textContent = m[3]; $('#dishWho').textContent = w[1];
  if (!still) $('#plate').firstChild.animate([{transform: 'rotate(-50deg) scale(.82)'}, {transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.2,.9,.25,1)'});
};
$('#mood').insertAdjacentHTML('beforeend', moods.map((m, i) => `<label><input type="radio" name="mood" id="mood${i}" value="${i}"${i ? '' : ' checked'}><span>${m[0]}</span></label>`).join(''));
$('#who').insertAdjacentHTML('beforeend', whos.map((m, i) => `<label><input type="radio" name="who" id="who${i}" value="${i}"${i === 1 ? ' checked' : ''}><span>${m[0]}</span></label>`).join(''));
$('#mood').addEventListener('change', show); $('#who').addEventListener('change', show); show();

$('#groups').innerHTML = [
  ['Morning', 'kahvalti', [['Van breakfast', 'Herbed cheese, honey, olives, eggs and more small plates than the table holds'], ['Menemen', 'Soft eggs with tomato and green pepper, in the pan'], ['Simit', 'Sesame ring, still warm']]],
  ['Small plates', 'icli', [['Kutilk', 'Kurdish bulgur shells filled with spiced lamb and walnut'], ['Midye dolma', 'Stuffed mussels with lemon'], ['Smoked aubergine', 'Charred whole in the embers, with garlic yoghurt']]],
  ['Stone oven', 'lahmacun', [['Lahmacun and pide', 'Paper-thin with lamb, or boat-shaped with egg and cheese'], ['Adana kebab', 'Hand-minced lamb on flat skewers, over charcoal'], ['Büryan', 'Slow lamb on oven bread'], ['Perde pilavı', 'Rice, chicken and almonds baked in a pastry dome']]],
  ['Sweet', 'kunefe', [['Künefe', 'Hot cheese pastry with pistachio'], ['Baklava', 'Forty thin layers, cut to order'], ['Mango dondurma', 'Stretchy Turkish ice cream with Kenyan mango']]]
].map(([t, k, l]) => `<div><svg viewBox="-160 -160 320 320" aria-hidden="true">${draw(k)}</svg><h3>${t}</h3><dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`).join('');

/* Mock-ups */
const solo = (i, x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})">${[-1, 1].map(q => `<path d="M${q * 21}-243L${q * 62}-222L${q * 84}-282" fill="none" stroke="${looks[i].b}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${q * 84}" cy="-284" r="9" fill="${looks[i].skin}"/>`).join('')}${dancer(looks[i], i, k)}</g>`;
$('#sign').innerHTML = `<rect width="400" height="400" fill="${C.pink}"/><path d="M0 0H400V60H0Z" fill="#f191ab"/><path d="M200 0V62" stroke="${C.plum}" stroke-width="10"/><circle cx="212" cy="212" r="152" fill="#a34c66" opacity=".45"/><circle cx="200" cy="200" r="152" fill="${C.red}"/><circle cx="200" cy="200" r="138" fill="none" stroke="${C.sun}" stroke-width="4"/><circle cx="200" cy="176" r="76" fill="${C.sun}"/>${solo(1, 200, 236, .42, 's')}<text x="200" y="298" text-anchor="middle" font-size="66" fill="#fff">Dilanbul</text>`;
$('#card').innerHTML = `<rect width="400" height="400" fill="${C.sea}"/><g transform="rotate(-7 200 200)"><rect x="98" y="38" width="226" height="330" fill="#04403f" opacity=".5"/><rect x="88" y="28" width="226" height="330" fill="${C.sun}"/><path d="M88 28h16v330h-16z" fill="#e39a08"/><text x="209" y="98" text-anchor="middle" font-size="54" fill="${C.plum}">Dilanbul</text><clipPath id="cc"><rect x="104" y="110" width="210" height="248"/></clipPath><g clip-path="url(#cc)"><circle cx="209" cy="290" r="92" fill="${C.red}"/>${solo(2, 140, 372, .62, 'x')}${solo(3, 278, 372, .62, 'x')}${solo(0, 209, 400, .72, 'x')}</g></g>`;
$('#saucer').innerHTML = `<rect width="400" height="400" fill="${C.sun}"/><circle cx="216" cy="216" r="150" fill="#c98200" opacity=".5"/><g transform="translate(200 200)"><circle r="150" fill="#fff"/>${ring(20, 128, (x, y, a, i) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-15 0L0-15L15 0L0 15Z" fill="${i % 2 ? C.red : C.sea}"/>`)}<circle r="100" fill="${C.pink}"/><path id="tp" d="M-78 0A78 78 0 0 1 78 0" fill="none"/><text font-size="34" fill="${C.plum}"><textPath href="#tp" startOffset="50%" text-anchor="middle">bul! dîlan</textPath></text><circle cx="6" cy="16" r="56" fill="#d9748f" opacity=".6"/><circle cy="8" r="56" fill="#fff" opacity=".85"/><circle cy="8" r="49" fill="#a02712"/><path d="M-36-12A42 42 0 0 1-4-34" stroke="#ff9a62" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
$('#foot').innerHTML = `<g transform="translate(0 120)">${range(17).map(i => `<g transform="translate(${i * 100} 0) scale(.36)"><path d="M-139-268L-62-218L-21-243M21-243L62-218L139-268" fill="none" stroke="${looks[i % 8].b}" stroke-width="17"/>${dancer(looks[i % 8], i % 8, 'f' + i)}</g>`).join('')}</g>`;

$('#form').addEventListener('submit', e => { e.preventDefault(); $('#sent').textContent = 'This is a design draft, so nothing was sent. On the live site your request would reach the restaurant now.'; });
}
