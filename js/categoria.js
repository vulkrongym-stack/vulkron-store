/* VULKRON SUPPLEMENTS — catálogo interactivo por categoría
   1 carrusel en arco · 2 sección fijada con giro 3D · 3 catálogo filtrable · 4 arma tu stack */
(async () => {
const { $, $$, esc, fmt } = VK;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mod = (n, m) => ((n % m) + m) % m;
const easeSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
const mobile = () => innerWidth < 720;

const STEPS = {
  'proteinas': [['Construye', 'músculo', '20 a 30 g de proteína<br>por servicio.'], ['Recupera', 'más rápido', 'Ideal después de entrenar<br>o entre comidas.'], ['Aislada,', 'whey o vegana', 'Elige según tu objetivo<br>y tu digestión.']],
  'creatinas': [['Más fuerza', 'en cada serie', 'El suplemento con más<br>evidencia científica.'], ['3 a 5 g', 'al día', 'Todos los días,<br>entrenes o no.'], ['Potencia', 'y volumen', 'Más repeticiones,<br>mejores marcas.']],
  'omega-3': [['Corazón', 'fuerte', 'EPA y DHA para<br>tu salud cardiovascular.'], ['Articulaciones', 'felices', 'Apoyo antiinflamatorio<br>para entrenar pesado.'], ['Mente', 'enfocada', 'Grasas esenciales<br>que tu cuerpo no produce.']],
  'pre-entrenos': [['Energía', 'desde la 1ª serie', 'Tómalo 20–30 min<br>antes de entrenar.'], ['Enfoque', 'total', 'Conexión mente–músculo<br>en cada repetición.'], ['Bombeo', 'brutal', 'Óxido nítrico, citrulina<br>y más volumen.']],
  'vitaminas-y-minerales': [['La base', 'de todo', 'Micronutrientes que<br>el entrenamiento demanda.'], ['Defensas', 'arriba', 'Vitaminas C, D3 y zinc<br>para tu sistema inmune.'], ['Duerme', 'y recupera', 'Magnesio y ZMA<br>para un mejor descanso.']],
  'aminoacidos': [['Recupera', 'entre series', 'BCAA y EAA durante<br>tu entrenamiento.'], ['Protege', 'tu músculo', 'Menos catabolismo<br>en déficit calórico.'], ['Hidrata', 'y enfoca', 'Sabores refrescantes<br>con electrolitos.']],
  'hidratacion': [['Electrolitos', 'al punto', 'Sodio, potasio y magnesio<br>para rendir más.'], ['Bombeo', 'sin estimulantes', 'Glicerol para hidratación<br>intramuscular.'], ['Rinde', 'hasta el final', 'Sesiones largas<br>sin bajar el ritmo.']],
  'otros-suplementos': [['Salud', 'integral', 'Lo que tu cuerpo necesita<br>más allá del músculo.'], ['Articulaciones', 'y piel', 'Colágeno y peptonas<br>para cuidarte.'], ['Bienestar', 'diario', 'Hígado, estrés<br>y vitalidad.']],
  'ganadores-de-peso': [['Más calorías', 'de calidad', 'Proteína y carbohidratos<br>en un solo shake.'], ['Gana masa', 'de verdad', 'Para metabolismos<br>rápidos.'], ['Fácil', 'de tomar', 'Cubre tu superávit<br>sin comer de más.']],
  'quemadores': [['Define', 'tu físico', 'Apoyo termogénico<br>para tu etapa de corte.'], ['Energía', 'en déficit', 'Mantén la intensidad<br>con menos calorías.'], ['Con o sin', 'estimulantes', 'CLA y L-carnitina<br>para opciones suaves.']],
  'snacks-y-bebidas': [['Proteína', 'lista', 'Sin shaker,<br>sin preparar nada.'], ['Antojo', 'resuelto', 'Sabor de postre,<br>macros de atleta.'], ['Para', 'llevar', 'Al gym, a la oficina<br>o al viaje.']],
  'accesorios': [['Agarre', 'firme', 'Straps y grilletes<br>para jalar más.'], ['Soporte', 'y seguridad', 'Fajas y vendas<br>para cargas pesadas.'], ['Entrena', 'con estilo', 'Shakers, toallas<br>y merch.']],
};
const DEFAULT_STEPS = [['Calidad', 'garantizada', 'Marcas originales<br>y selladas.'], ['Precio', 'socio', 'Precio especial<br>para socios Vulkron.'], ['Entrega', 'o recolección', 'A domicilio o<br>en Vulkron Gym.']];

/* ---------- datos ---------- */
const slug = location.hash.slice(1);
addEventListener('hashchange', () => location.reload());
let C;
try { C = await VK.load(); } catch (e) { document.body.innerHTML = `<p style="padding:40px">No se pudo cargar el catálogo. ${esc(e.message)}</p>`; return; }
const cat = C.cat.get(decodeURIComponent(slug));
VK.mountChrome({ float: true, announce: false, sections: [
  { id: 'destacados', label: 'Destacados' }, { id: 'detalles', label: 'Detalles' }, { id: 'catalogo', label: 'Catálogo' }, { id: 'stack', label: 'Arma tu stack' }] });
if (!cat) {
  $('#main').innerHTML = `<section class="sec"><div class="wrap"><h1 class="disp" style="font-size:90px;margin-top:80px">Categoría no encontrada</h1>
    <p class="muted" style="margin:16px 0 30px">Elige una de nuestras categorías:</p><div class="chips">${C.categories.map(x => `<a class="cta ghost" href="categoria.html#${x.slug}">${esc(x.name)}</a>`).join(' ')}</div></div></section>`;
  $('#intro').classList.add('gone'); document.body.classList.remove('locked'); return;
}
document.title = `${cat.name} · Vulkron Supplements`;
const all = C.products.filter(p => p.category === cat.slug);
const score = p => p.best_seller * 4 + (p.image ? 3 : 0) + p.is_new * 2 + (p.stock > 0 ? 1 : 0);
const featured = [...all].filter(p => p.image).sort((a, b) => score(b) - score(a) || a.sort - b.sort).slice(0, 8);
if (!featured.length) featured.push(...all.slice(0, 6));
const n = featured.length;
const steps = (STEPS[cat.slug] || DEFAULT_STEPS);

$('#catName').textContent = cat.name;
$('#catTag').textContent = cat.tagline;
$('#grabCat').textContent = cat.name;
$('#grabCap').textContent = `${all.length} productos originales. Precio público y precio socio Vulkron. Entrega a domicilio o recolección en el gym.`;
document.documentElement.style.setProperty('--flav', VK.mix(cat.color, '#0a0a0a', .6));

/* ---------- intro ---------- */
const nav = $('#nav'); nav.classList.add('pre');
VK.intro(cat.name).then(() => { setTimeout(() => nav.classList.remove('pre'), 200); startAuto(); });

/* ---------- utilidades de texto (cambio letra por letra) ---------- */
function swap(el, text, { stagger = 22, dur = 620 } = {}) {
  let wrap = el.querySelector(':scope > .swap');
  if (!wrap) { el.innerHTML = '<span class="swap"></span>'; wrap = el.firstChild; }
  const old = wrap.querySelector('.ln:not(.out)');
  const ln = document.createElement('span'); ln.className = 'ln';
  ln.innerHTML = [...String(text)].map(c => `<span class="c">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  if (old) {
    if (old.textContent.replace(/ /g, ' ') === String(text)) return;
    old.classList.add('out');
    [...old.children].forEach((c, i) => c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-115%)' }], { duration: 300, delay: i * 10, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }));
    setTimeout(() => old.remove(), 320 + old.children.length * 10);
  }
  wrap.appendChild(ln);
  if (old && !VK.reduce) [...ln.children].forEach((c, i) => c.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], { duration: dur, delay: 140 + i * stagger, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
}

/* ---------- 1 · carrusel en arco ---------- */
const arc = $('#arc');
arc.innerHTML = featured.map((p, i) => `<div class="it" data-i="${i}">${VK.media(p, i < 3)}</div>`).join('');
const items = $$('.it', arc);
let active = 0, lastK = featured.map(() => 0);

function layout(first = false) {
  const u = Math.min(innerWidth / 1440, innerHeight / 900);
  const R = mobile() ? innerWidth * 1.05 : 980 * u;
  const STEP = mobile() ? 34 : 21;
  items.forEach((el, i) => {
    let k = mod(i - active, n); if (k > Math.floor(n / 2)) k -= n;
    if (n === 2 && k === 1 && i !== active) k = 1;
    const a = k * STEP * Math.PI / 180;
    const x = Math.sin(a) * R, y = (1 - Math.cos(a)) * R;
    const s = k === 0 ? 1 : Math.max(.36, .6 - (Math.abs(k) - 1) * .1);
    const jump = Math.abs(k - lastK[i]) > 2;
    el.style.transition = first || jump ? 'none' : '';
    el.style.transform = `translate(${x}px, ${y}px) rotate(${k * STEP * .35}deg) scale(${s})`;
    el.style.opacity = Math.abs(k) <= 2 ? 1 : 0;
    el.style.zIndex = 10 - Math.abs(k);
    el.classList.toggle('on', k === 0); el.classList.toggle('side', k !== 0);
    lastK[i] = k;
  });
}

function titleSize(text) {
  const base = mobile() ? innerWidth * .15 : Math.min(innerWidth / 1440, innerHeight / 900) * 96;
  const fit = mobile() ? 10 : 22;
  return base * Math.min(1, fit / Math.max(4, text.length));
}
let tintReq = 0;
function setColor(p) {
  const req = ++tintReq;
  VK.tint(p.image).then(hex => {
    if (req !== tintReq) return;
    const bg = VK.mix(hex || cat.color, '#0a0a0a', .52);
    const rv = $('#reveal');
    rv.style.setProperty('--rv', bg);
    const big = Math.hypot(innerWidth, innerHeight) / 10 * 2.4;
    if (VK.reduce) { document.documentElement.style.setProperty('--flav', bg); return; }
    rv.getAnimations().forEach(a => a.cancel());
    rv.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: `translate(-50%,-50%) scale(${big})` }], { duration: 520, easing: 'cubic-bezier(.3,.6,.3,1)' })
      .onfinish = () => { document.documentElement.style.setProperty('--flav', bg); rv.style.transform = 'translate(-50%,-50%) scale(0)'; };
  });
}
function renderUnder() {
  const p = featured[active];
  const other = VK.state.mode === 'socio' ? 'publico' : 'socio';
  $('#under').innerHTML = `<span class="p">${fmt(VK.unit(p))}<small>${other === 'socio' ? 'Socio' : 'Público'} ${fmt(VK.unit(p, other))}</small></span>
    <button class="cta" data-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Agotado' : 'Agregar al carrito'}</button>
    <a class="cta ghost" href="producto.html#${p.slug}">Ver ficha</a>`;
}
function show(i, dir = 1) {
  active = mod(i, n);
  const p = featured[active];
  layout();
  const name = VK.shortName(p);
  const t = $('#title'); t.style.fontSize = titleSize(name) + 'px'; swap(t, name);
  swap($('#count'), String(active + 1).padStart(2, '0'), { stagger: 60 });
  $('#brandline').innerHTML = `<b>${esc(p.brand)}</b>${esc(p.subcategory)}${p.presentation ? '<br>' + esc(p.presentation) : ''}<br>${p.stock > 0 ? (p.stock <= 3 ? `Últimas ${p.stock} piezas` : 'Disponible') : 'Agotado'}`;
  renderUnder();
  setColor(p);
  renderFlip();
}
addEventListener('resize', () => layout(true));

$('#next').onclick = () => { show(active + 1); restartAuto(); };
$('#prev').onclick = () => { show(active - 1, -1); restartAuto(); };
items.forEach(el => el.addEventListener('click', () => { const i = +el.dataset.i; if (i === active) location.href = 'producto.html#' + featured[i].slug; else { show(i); restartAuto(); } }));
// arrastrar / deslizar
let dragX = null, dragged = false;
arc.addEventListener('pointerdown', e => { dragX = e.clientX; dragged = false; });
addEventListener('pointermove', e => {
  if (dragX === null) return;
  const dx = e.clientX - dragX;
  if (Math.abs(dx) > 60) { show(active + (dx < 0 ? 1 : -1)); dragX = e.clientX; dragged = true; restartAuto(); }
});
addEventListener('pointerup', () => { dragX = null; });
arc.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
addEventListener('keydown', e => {
  if ($('#destacados').getBoundingClientRect().bottom < innerHeight * .5) return;
  if (e.key === 'ArrowRight') { show(active + 1); restartAuto(); }
  if (e.key === 'ArrowLeft') { show(active - 1); restartAuto(); }
});
// autoplay
let autoT = null, autoOn = !VK.reduce, heroVisible = true;
function startAuto() { clearInterval(autoT); if (autoOn && n > 1) autoT = setInterval(() => { if (heroVisible && !document.hidden) show(active + 1); }, 3600); }
function restartAuto() { if (autoOn) startAuto(); }
$('#auto').onclick = () => { autoOn = !autoOn; $('#auto').classList.toggle('off', !autoOn); $('#auto').setAttribute('aria-pressed', autoOn); autoOn ? startAuto() : clearInterval(autoT); };
if (!autoOn) $('#auto').classList.add('off');
new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }, { threshold: .35 }).observe($('#destacados'));

/* ---------- 2 · detalles (fijada) ---------- */
const STEP_SPAN = .19, STORM_AT = .76, ANG = [0, 180, 360, 720];
$('#inIcons').innerHTML = [1, 2, 3, 4].map(i => `<button type="button" aria-label="Paso ${i}">0${i}</button>`).join('');
function renderFlip() {
  const p = featured[active];
  $('#front').innerHTML = VK.media(p, true);
  $('#back').innerHTML = `<span class="lbl">${esc(p.brand)}</span><div class="disp">${esc(VK.shortName(p))}</div><div class="stripe"></div>
    <dl><dt>Tipo</dt><dd>${esc(p.subcategory)}</dd>${p.presentation ? `<dt>Tamaño</dt><dd>${esc(p.presentation)}</dd>` : ''}
    <dt>Público</dt><dd>${fmt(VK.unit(p, 'publico'))}</dd><dt>Socio</dt><dd class="red">${fmt(VK.unit(p, 'socio'))}</dd>
    <dt>Stock</dt><dd>${p.stock > 0 ? p.stock + ' disponibles' : 'Agotado'}</dd></dl>`;
  curStep = -1; onScroll();
}
let curStep = -1;
const storm = $('#storm');
const stormSrc = all.filter(p => p.image).slice(0, 18);
const stormBits = stormSrc.map((p, i) => {
  const el = document.createElement('i'); el.style.backgroundImage = `url("${p.image}")`; storm.appendChild(el);
  const a = (i / stormSrc.length) * Math.PI * 2 + (i % 3) * .4;
  const d = (mobile() ? .55 : .62) * Math.max(innerWidth, innerHeight) * (.75 + (i % 4) * .14);
  return { el, dx: Math.cos(a) * d, dy: Math.sin(a) * d * .8, r: (i % 2 ? 1 : -1) * (20 + i * 7) };
});
function setStep(s) {
  if (s === curStep) return; curStep = s;
  const [a, b, cap] = s < 3 ? steps[s] : [VK.shortName(featured[active]), '', 'Precio socio<br>' + fmt(VK.unit(featured[active], 'socio'))];
  const h = $('#inHead');
  if (!h.children.length) h.innerHTML = '<span class="l1"></span><span class="l2"></span>';
  swap(h.children[0], a); swap(h.children[1], b || ' ');
  h.style.fontSize = s === 3 ? Math.min(1, 12 / Math.max(6, a.length)) * (mobile() ? innerWidth * .12 : Math.min(innerWidth / 1440, innerHeight / 900) * 92) + 'px' : '';
  swap($('#inNum'), '0' + (s + 1), { stagger: 60 });
  $('#inCap').innerHTML = cap;
  $$('#inIcons button').forEach((bt, i) => bt.classList.toggle('on', i === s));
}
const inside = $('#detalles'), card3 = $('#card3'), flipBox = $('.flip');
function onScroll() {
  const r = inside.getBoundingClientRect();
  const t = clamp(-r.top / (r.height - innerHeight));
  setStep(Math.min(3, Math.floor(t / STEP_SPAN)));
  let ang = 0;
  for (let s = 1; s < 4; s++) ang += (ANG[s] - ANG[s - 1]) * easeSine(clamp((t - (s * STEP_SPAN - .07)) / .14));
  const st = clamp((t - STORM_AT) / (1 - STORM_AT));
  card3.style.transform = `rotateY(${ang}deg)`;
  flipBox.style.transform = `scale(${1 - st * .55})`; flipBox.style.opacity = 1 - st * 1.2;
  $('#inDark').style.opacity = st * .9;
  $('#prog').style.width = t * 100 + '%';
  for (const b of stormBits) {
    const e = easeSine(st);
    b.el.style.opacity = st <= 0 ? 0 : st < .12 ? st / .12 : 1 - clamp((st - .72) / .28);
    b.el.style.transform = `translate(${b.dx * e}px, ${b.dy * e}px) rotate(${b.r * e}deg) scale(${.35 + e * .85})`;
  }
}
addEventListener('scroll', onScroll, { passive: true });
$$('#inIcons button').forEach((b, i) => b.onclick = () => {
  const top = inside.offsetTop + (inside.offsetHeight - innerHeight) * (i * STEP_SPAN + STEP_SPAN * .5);
  scrollTo({ top, behavior: 'smooth' });
});
layout(true);
show(0);

/* ---------- 3 · catálogo ---------- */
const F = { sub: '', brand: '', sort: 'feat', q: '', stock: false, limit: 24 };
const subs = [...new Set(all.map(p => p.subcategory).filter(Boolean))];
$('#subs').innerHTML = subs.length > 1 ? [`<button class="on" data-sub="">Todos<span>${all.length}</span></button>`,
  ...subs.map(s => `<button data-sub="${esc(s)}">${esc(s)}<span>${all.filter(p => p.subcategory === s).length}</span></button>`)].join('') : '';
const brands = [...new Set(all.map(p => p.brand))].sort((a, b) => a.localeCompare(b));
$('#brand').insertAdjacentHTML('beforeend', brands.map(b => `<option>${esc(b)}</option>`).join(''));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function filtered() {
  const q = norm(F.q.trim());
  let L = all.filter(p => (!F.sub || p.subcategory === F.sub) && (!F.brand || p.brand === F.brand) && (!F.stock || p.stock > 0) &&
    (!q || norm(p.name + ' ' + p.brand + ' ' + p.subcategory).includes(q)));
  const by = {
    feat: (a, b) => (b.stock > 0) - (a.stock > 0) || score(b) - score(a) || a.sort - b.sort,
    asc: (a, b) => VK.unit(a) - VK.unit(b), desc: (a, b) => VK.unit(b) - VK.unit(a),
    name: (a, b) => a.name.localeCompare(b.name), new: (a, b) => b.is_new - a.is_new || score(b) - score(a),
  }[F.sort];
  return L.sort(by);
}
function renderGrid() {
  const L = filtered();
  $('#grid').innerHTML = L.slice(0, F.limit).map(VK.card).join('') || `<div class="empty" style="grid-column:1/-1"><div class="disp">Sin resultados</div><p>Prueba con otra búsqueda o filtro.</p></div>`;
  $('#res').textContent = `${L.length} producto${L.length === 1 ? '' : 's'}${F.sub ? ' · ' + F.sub : ''}${F.brand ? ' · ' + F.brand : ''}`;
  $('#moreBtn').style.display = L.length > F.limit ? '' : 'none';
}
$('#subs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; F.sub = b.dataset.sub; F.limit = 24; $$('#subs button').forEach(x => x.classList.toggle('on', x === b)); renderGrid(); });
$('#brand').onchange = e => { F.brand = e.target.value; F.limit = 24; renderGrid(); };
$('#sort').onchange = e => { F.sort = e.target.value; renderGrid(); };
$('#onlyStock').onchange = e => { F.stock = e.target.checked; F.limit = 24; renderGrid(); };
let qT; $('#q').oninput = e => { clearTimeout(qT); qT = setTimeout(() => { F.q = e.target.value; F.limit = 24; renderGrid(); }, 160); };
$('#moreBtn').onclick = () => { F.limit += 24; renderGrid(); };
renderGrid();

/* ---------- 4 · arma tu stack ---------- */
const stackPromo = (C.promotions || []).filter(p => p.automatic && p.min_items > 0).sort((a, b) => a.min_items - b.min_items)[0];
const need = stackPromo?.min_items || 3;
$('#stack .box').textContent = need;
$('#stackSave').textContent = stackPromo ? `ahorra ${stackPromo.type === 'pct' ? stackPromo.value + '%' : fmt(stackPromo.value)}` : 'entrena completo';
$('#stackNote').textContent = stackPromo ? `${stackPromo.name}. El descuento se aplica automáticamente a todo tu pedido.` : 'Combina productos de esta categoría para tu rutina.';
const opts = [...all].filter(p => p.stock > 0).sort((a, b) => score(b) - score(a)).slice(0, 14);
let sel = [];
function renderStack() {
  $('#thumbs').innerHTML = opts.map(p => {
    const k = sel.indexOf(p.id);
    return `<button class="th ${k > -1 ? 'sel' : ''}" data-pick="${p.id}" type="button"><span class="sq">${VK.media(p)}</span><b>${esc(VK.shortName(p))}</b><span class="pr">${fmt(VK.unit(p))}</span>
      <span class="ck">${k > -1 ? k + 1 : '+'}</span></button>`;
  }).join('');
  const sum = sel.reduce((a, id) => a + VK.unit(C.byId.get(id)), 0);
  const ready = sel.length >= need;
  const disc = ready && stackPromo ? (stackPromo.type === 'pct' ? Math.round(sum * stackPromo.value / 100) : stackPromo.value) : 0;
  $('#buy').disabled = !ready;
  $('#buyLabel').textContent = ready ? 'Agregar stack al carrito' : `Elige ${need - sel.length} más`;
  $('#buyPrice').textContent = sel.length ? '· ' + fmt(sum - disc) : '';
  $('#buyOld').textContent = disc ? fmt(sum) : '';
}
$('#thumbs').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const id = +b.dataset.pick, k = sel.indexOf(id);
  if (k > -1) sel.splice(k, 1); else { sel.push(id); if (sel.length > need) sel.shift(); }
  renderStack();
});
$('#buy').onclick = () => {
  let ok = 0;
  for (const id of sel) if (VK.add(id, 1, $(`[data-pick="${id}"] .sq`))) ok++;
  if (ok) { sel = []; renderStack(); setTimeout(VK.openCart, 800); }
};
if (opts.length < need) $('#stack').style.display = 'none';
renderStack();

$('#others').innerHTML = C.categories.filter(x => x.slug !== cat.slug).map(x => `<a href="categoria.html#${x.slug}">${esc(x.name)}</a>`).join('');

document.addEventListener('vk:mode', () => { renderUnder(); renderGrid(); renderStack(); curStep = -1; onScroll(); });
VK.reveal();
})();
