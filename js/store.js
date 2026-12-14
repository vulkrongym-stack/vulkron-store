(() => { const mk = n => { try { const s = window[n], k = '__vk'; s.setItem(k, 1); s.removeItem(k); return s; } catch { const m = {};
  return { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; } };
  window.LSx = mk('localStorage'); window.SSx = mk('sessionStorage'); })();
/* VULKRON SUPPLEMENTS — núcleo de la tienda (catálogo, carrito, precios, navegación) */
(() => {
const VK = window.VK = {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
VK.$ = $; VK.$$ = $$;
VK.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
VK.fmt = n => '$' + Number(n || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 });
VK.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

VK.mark = (cls = '') => `<svg class="${cls}" viewBox="510 218 516 368" aria-hidden="true"><path class="bl" d="M522 228 682 332 746 540Z" fill="#F5F5F2"/><path class="bl r" d="M1014 228 854 332 790 540Z" fill="#F5F5F2"/><path class="dm" d="M768 228 798 340 768 575 738 340Z" fill="#F0041B"/></svg>`;
const ICON = {
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18l-1.8 9.2a2 2 0 0 1-2 1.8H6.8a2 2 0 0 1-2-1.8z"/><path d="m8 10 3-6M16 10l-3-6M9 14v3M12 14v3M15 14v3"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>',
  wa: '<svg viewBox="0 0 32 32"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.2c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.5-5.5-1.5l-.4-.2-4.1 1.3 1.3-4-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.8C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.2 16 26.2zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.7-.4z"/></svg>',
};
VK.icon = ICON;

/* ---------- API ---------- */
VK.api = async (url, opts = {}) => {
  const o = { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } };
  if (o.body && typeof o.body !== 'string') o.body = JSON.stringify(o.body);
  const r = await fetch(url, o);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Algo salió mal. Intenta de nuevo.'), { data: j, status: r.status });
  return j;
};

/* ---------- estado ---------- */
const S = VK.state = { catalog: null, cart: [], mode: 'publico' };
try { S.cart = JSON.parse(LSx.getItem('vk_cart') || '[]').filter(i => i && i.id && i.qty > 0); } catch { S.cart = []; }
S.mode = LSx.getItem('vk_mode') === 'socio' ? 'socio' : 'publico';

VK.load = async () => {
  const c = await fetch('catalog.json').then(r => { if (!r.ok) throw new Error('No se pudo cargar el catálogo.'); return r.json(); });
  c.byId = new Map(c.products.map(p => [p.id, p]));
  c.bySlug = new Map(c.products.map(p => [p.slug, p]));
  c.cat = new Map(c.categories.map(x => [x.slug, x]));
  S.catalog = c;
  // limpiar del carrito productos que ya no existen y ajustar a existencias
  S.cart = S.cart.filter(i => c.byId.has(i.id)).map(i => ({ id: i.id, qty: Math.min(i.qty, Math.max(0, c.byId.get(i.id).stock)) })).filter(i => i.qty > 0);
  saveCart();
  return c;
};
VK.catColor = p => S.catalog?.cat.get(p.category)?.color || '#F0041B';

/* ---------- precios ---------- */
VK.base = (p, mode = S.mode) => mode === 'socio' ? p.price_member : p.price_public;
VK.unit = (p, mode = S.mode) => { const b = VK.base(p, mode), d = +p.discount_pct || 0; return d > 0 ? Math.round(b * (1 - d / 100)) : b; };
VK.ask = p => !(p.price_public > 0);
VK.priceHTML = p => {
  if (VK.ask(p)) return `<div class="prices"><span class="now" style="font-size:.8em">Precio por WhatsApp</span></div>`;
  const other = S.mode === 'socio' ? 'publico' : 'socio';
  const d = +p.discount_pct || 0;
  return `<div class="prices"><span class="now">${VK.fmt(VK.unit(p))}</span>${d > 0 ? `<s>${VK.fmt(VK.base(p))}</s>` : ''}
    <span class="alt">${other === 'socio' ? 'Socio' : 'Público'} <b>${VK.fmt(VK.unit(p, other))}</b></span></div>`;
};
VK.modeLabel = () => S.mode === 'socio' ? (S.catalog?.settings.member_label || 'Socio Vulkron') : 'Precio público';
VK.setMode = m => {
  S.mode = m === 'socio' ? 'socio' : 'publico';
  LSx.setItem('vk_mode', S.mode);
  $$('.mode').forEach(b => { b.classList.toggle('on', S.mode === 'socio'); b.setAttribute('aria-pressed', S.mode === 'socio'); });
  renderCart();
  document.dispatchEvent(new CustomEvent('vk:mode', { detail: S.mode }));
};

/* ---------- carrito ---------- */
function saveCart() { LSx.setItem('vk_cart', JSON.stringify(S.cart)); }
VK.count = () => S.cart.reduce((a, i) => a + i.qty, 0);
VK.subtotal = (mode = S.mode) => S.cart.reduce((a, i) => { const p = S.catalog?.byId.get(i.id); return a + (p ? VK.unit(p, mode) * i.qty : 0); }, 0);
VK.autoPromo = (count = VK.count(), sub = VK.subtotal()) => {
  let best = null;
  for (const pr of S.catalog?.promotions || []) {
    if (!pr.automatic || count < (pr.min_items || 0) || sub < (pr.min_total || 0)) continue;
    const amt = pr.type === 'fixed' ? Math.min(pr.value, sub) : Math.round(sub * pr.value / 100);
    if (!best || amt > best.amount) best = { ...pr, amount: amt };
  }
  return best;
};
VK.nextPromo = (count = VK.count()) => (S.catalog?.promotions || []).filter(p => p.automatic && p.min_items > count).sort((a, b) => a.min_items - b.min_items)[0];
VK.add = (id, qty = 1, fromEl = null) => {
  const p = S.catalog?.byId.get(+id); if (!p) return;
  if (VK.ask(p)) { VK.toast('Pide el precio con el botón de WhatsApp'); return false; }
  const it = S.cart.find(i => i.id === p.id);
  const have = it ? it.qty : 0;
  if (have + qty > p.stock) { VK.toast(p.stock ? `Solo hay ${p.stock} en existencia` : 'Producto agotado'); return false; }
  if (it) it.qty += qty; else S.cart.push({ id: p.id, qty });
  saveCart(); renderCart();
  flyToCart(fromEl, p);
  VK.toast(`${p.name} agregado`);
  return true;
};
VK.setQty = (id, qty) => {
  const p = S.catalog?.byId.get(+id); const it = S.cart.find(i => i.id === +id); if (!it) return;
  it.qty = Math.max(0, Math.min(qty, p ? p.stock : qty));
  if (!it.qty) S.cart = S.cart.filter(i => i.id !== +id);
  saveCart(); renderCart();
  document.dispatchEvent(new CustomEvent('vk:cart'));
};
VK.clearCart = () => { S.cart = []; saveCart(); renderCart(); };

function flyToCart(fromEl, p) {
  const badge = $('#cartBtn');
  if (!fromEl || !badge || VK.reduce || !p.image) { bump(); return; }
  const r = fromEl.getBoundingClientRect(), t = badge.getBoundingClientRect();
  const img = document.createElement('img');
  img.src = p.image; img.className = 'fly';
  img.style.left = r.left + r.width / 2 - 35 + 'px'; img.style.top = r.top + r.height / 2 - 35 + 'px';
  document.body.appendChild(img);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    img.style.transform = `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(.2)`;
    img.style.opacity = '.3';
  }));
  setTimeout(() => { img.remove(); bump(); }, 760);
}
function bump() { const b = $('#badge'); if (!b) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

function renderCart() {
  const n = VK.count();
  $$('.badge').forEach(b => { b.textContent = n; b.classList.toggle('on', n > 0); });
  const box = $('#cartItems'); if (!box || !S.catalog) return;
  if (!S.cart.length) {
    box.innerHTML = `<div class="empty"><div class="disp">Tu carrito está vacío</div><p>Agrega suplementos para armar tu pedido.</p></div>`;
  } else {
    box.innerHTML = S.cart.map(i => {
      const p = S.catalog.byId.get(i.id); if (!p) return '';
      return `<div class="ci"><a class="th" href="producto.html#${p.slug}">${p.image ? `<img src="${p.image}" alt="">` : VK.mark()}</a>
        <div><h4>${VK.esc(p.name)}</h4><div class="pr">${VK.fmt(VK.unit(p))} c/u</div>
        <button class="rm" data-rm="${p.id}">Quitar</button></div>
        <div style="display:grid;justify-items:end;gap:6px"><div class="qty"><button data-dq="${p.id}" aria-label="Menos">−</button><span>${i.qty}</span><button data-iq="${p.id}" aria-label="Más">+</button></div>
        <b style="font-weight:500;font-size:14px">${VK.fmt(VK.unit(p) * i.qty)}</b></div></div>`;
    }).join('');
  }
  const sub = VK.subtotal(), promo = VK.autoPromo(), next = VK.nextPromo();
  $('#cartSub').textContent = VK.fmt(sub);
  $('#cartPromo').innerHTML = promo ? `<span>${VK.esc(promo.name)}</span><span>−${VK.fmt(promo.amount)}</span>` : '';
  $('#cartPromo').style.display = promo ? '' : 'none';
  $('#cartTotal').textContent = VK.fmt(sub - (promo?.amount || 0));
  $('#cartMode').textContent = VK.modeLabel();
  $('#cartHint').innerHTML = next && n ? `Agrega <b>${next.min_items - n} producto${next.min_items - n > 1 ? 's' : ''} más</b> y obtén ${next.type === 'pct' ? next.value + '%' : VK.fmt(next.value)} de descuento.` : '';
  $('#cartHint').style.display = next && n ? '' : 'none';
  $('#goCheckout').toggleAttribute('disabled', !n);
}
VK.renderCart = renderCart;
VK.openCart = () => { $('#drawer')?.classList.add('open'); $('#scrim')?.classList.add('open'); };
VK.closeCart = () => { $('#drawer')?.classList.remove('open'); $('#scrim')?.classList.remove('open'); };

/* ---------- toast ---------- */
let toastT;
VK.toast = msg => {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = `<i></i>${VK.esc(msg)}`;
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
};

/* ---------- media de producto ---------- */
VK.shortName = p => {
  let n = p.name.replace(/\b\d+(\.\d+)?\s?(LBS?|KG|GRS?|G|SERVS?|CAPS?|ML|OZ|PACK|UI)\b/gi, '').replace(/\s+/g, ' ').trim();
  const b = (p.brand || '').toUpperCase().split(' ')[0];
  if (b && n.startsWith(b + ' ') && n.split(' ').length > 2) n = n.slice(b.length + 1);
  return n.split(' ').slice(0, 5).join(' ');
};
VK.media = (p, eager = false) => p.image
  ? `<div class="mediabox"><div class="media"><img src="${p.image}" alt="${VK.esc(p.name)}" ${eager ? '' : 'loading="lazy"'} decoding="async"></div></div>`
  : `<div class="mediabox"><div class="media"><div class="ph" style="--pc:${VK.catColor(p)}">${VK.mark()}<b>${VK.esc(VK.shortName(p))}</b><small>${VK.esc(p.brand)}</small></div></div></div>`;

VK.askLink = p => VK.waLink(`Hola Vulkron Supplements, ¿qué precio y disponibilidad tiene ${p.name}?`);
VK.card = p => {
  const out = p.stock <= 0;
  const tags = [p.discount_pct > 0 ? `<span class="tag r">−${+p.discount_pct}%</span>` : '', p.is_new ? '<span class="tag">Nuevo</span>' : '',
    p.best_seller ? '<span class="tag r">Top ventas</span>' : '', out ? '<span class="tag o">Agotado</span>' : (p.stock <= 3 ? `<span class="tag o">Últimas ${p.stock}</span>` : '')].join('');
  return `<article class="pcard" style="--c:${VK.catColor(p)}" data-id="${p.id}">
    <a class="top" href="producto.html#${p.slug}" aria-label="${VK.esc(p.name)}"><div class="tags">${tags}</div>${VK.media(p)}</a>
    <div class="body"><span class="brand-n">${VK.esc(p.brand)}</span><a href="producto.html#${p.slug}"><h3 class="disp">${VK.esc(p.name)}</h3></a>
    <span class="meta">${VK.esc(p.subcategory)}${p.presentation ? ' · ' + VK.esc(p.presentation) : ''}</span>${VK.priceHTML(p)}</div>
    ${VK.ask(p) ? `<a class="add" href="${VK.askLink(p)}" target="_blank" rel="noopener" aria-label="Preguntar precio de ${VK.esc(p.name)} por WhatsApp">${ICON.wa}</a>` : `<button class="add" data-add="${p.id}" ${out ? 'disabled' : ''} aria-label="Agregar ${VK.esc(p.name)} al carrito">${ICON.plus}</button>`}</article>`;
};

/* color dominante de una imagen (para teñir fondos, como el carrusel de sabores) */
const tintCache = JSON.parse(SSx.getItem('vk_tint') || '{}');
VK.tint = url => new Promise(res => {
  if (!url) return res(null);
  if (tintCache[url]) return res(tintCache[url]);
  const img = new Image(); img.decoding = 'async';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 36;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 36, 36);
      const d = x.getImageData(0, 0, 36, 36).data;
      let r = 0, g = 0, b = 0, w = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
        const sat = mx ? (mx - mn) / mx : 0, wt = .05 + sat * sat * (mx / 255);
        r += d[i] * wt; g += d[i + 1] * wt; b += d[i + 2] * wt; w += wt;
      }
      if (!w) return res(null);
      const hex = '#' + [r, g, b].map(v => Math.round(v / w).toString(16).padStart(2, '0')).join('');
      tintCache[url] = hex; SSx.setItem('vk_tint', JSON.stringify(tintCache));
      res(hex);
    } catch { res(null); }
  };
  img.onerror = () => res(null);
  img.src = url;
});
VK.mix = (hex, to = '#0a0a0a', t = .5) => {
  const a = parseInt((hex || '#F0041B').slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (v, s) => (v >> s) & 255;
  return '#' + [16, 8, 0].map(s => Math.round(ch(a, s) * (1 - t) + ch(b, s) * t).toString(16).padStart(2, '0')).join('');
};

/* ---------- interacción global ---------- */
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) {
    e.preventDefault();
    const card = add.closest('.pcard');
    if (VK.add(+add.dataset.add, 1, card?.querySelector('.mediabox') || add) && card) { card.classList.remove('poke'); void card.offsetWidth; card.classList.add('poke'); }
    return;
  }
  const iq = e.target.closest('[data-iq]'); if (iq) { const it = S.cart.find(i => i.id === +iq.dataset.iq); if (it) VK.setQty(it.id, it.qty + 1); return; }
  const dq = e.target.closest('[data-dq]'); if (dq) { const it = S.cart.find(i => i.id === +dq.dataset.dq); if (it) VK.setQty(it.id, it.qty - 1); return; }
  const rm = e.target.closest('[data-rm]'); if (rm) { VK.setQty(+rm.dataset.rm, 0); return; }
  if (e.target.closest('#cartBtn')) { e.preventDefault(); VK.openCart(); return; }
  if (e.target.closest('#scrim') || e.target.closest('#closeCart')) { VK.closeCart(); return; }
  if (e.target.closest('.mode')) { VK.setMode(S.mode === 'socio' ? 'publico' : 'socio'); return; }
  if (e.target.closest('#menuBtn')) { $('#mega')?.classList.add('open'); document.body.classList.add('locked'); return; }
  if (e.target.closest('#closeMega') || e.target.closest('#mega a')) { $('#mega')?.classList.remove('open'); document.body.classList.remove('locked'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { VK.closeCart(); $('#mega')?.classList.remove('open'); document.body.classList.remove('locked'); } });

// inclinación 3D de las tarjetas
if (!VK.reduce && matchMedia('(hover:hover)').matches) {
  document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.pcard'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
  });
  document.addEventListener('pointerout', e => { const c = e.target.closest?.('.pcard'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
}

// aparición al hacer scroll
VK.reveal = () => {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
  $$('.rv:not(.in), .fade:not(.in)').forEach(el => io.observe(el));
};

/* ---------- estructura común (nav, menú, carrito, pie) ---------- */
VK.waLink = (text = '') => `https://wa.me/${(S.catalog?.settings.whatsapp || '524493967599').replace(/\D/g, '')}${text ? '?text=' + encodeURIComponent(text) : ''}`;

VK.mountChrome = ({ sections = [], float = false, announce = true } = {}) => {
  const c = S.catalog, st = c.settings;
  const nav = document.createElement('div');
  nav.innerHTML = `
  ${announce && st.announcement ? `<div class="ann">${VK.esc(st.announcement)}</div>` : ''}
  <header class="nav ${float ? 'float' : ''}" id="nav">
    <a class="brand" href="index.html" aria-label="Vulkron Supplements — inicio">${VK.mark()}<span><b>VULKRON</b><small>SUPPLEMENTS</small></span></a>
    ${sections.length ? `<nav class="pill" id="pill" aria-label="Secciones"><span class="hl" id="hl"></span>${sections.map((s, i) => `<a href="#${s.id}" data-s="${s.id}" class="${i ? '' : 'on'}">${s.label}</a>`).join('')}</nav>` : ''}
    <div class="acts">
      <button class="mode ${S.mode === 'socio' ? 'on' : ''}" type="button" aria-pressed="${S.mode === 'socio'}" title="Mostrar precios de socio"><span class="txt">Soy socio</span><span class="sw"></span></button>
      <button class="chip menu-btn" id="menuBtn" type="button" aria-label="Categorías">${ICON.menu}<span class="txt hide-sm">Categorías</span></button>
      <a class="chip ic" id="cartBtn" href="checkout.html" aria-label="Carrito">${ICON.cart}<span class="badge" id="badge">0</span></a>
    </div>
  </header>
  <div class="mega" id="mega" role="dialog" aria-label="Categorías">
    <header><a class="brand" href="index.html">${VK.mark()}<span><b>VULKRON</b><small>SUPPLEMENTS</small></span></a><button class="chip ic" id="closeMega" aria-label="Cerrar">${ICON.close}</button></header>
    <div class="mega-grid">${c.categories.map((x, i) => `<a href="categoria.html#${x.slug}" style="transition-delay:${i * 30}ms"><b class="disp">${VK.esc(x.name)}</b><span>${x.count} productos</span></a>`).join('')}
      <a href="index.html#top-ventas" style="transition-delay:${c.categories.length * 30}ms"><b class="disp red">Más vendidos</b><span>★</span></a>
      <a href="index.html#nuevos" style="transition-delay:${c.categories.length * 30 + 30}ms"><b class="disp red">Nuevos</b><span>+</span></a></div>
  </div>
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer" aria-label="Carrito">
    <header><h3 class="disp">Tu pedido</h3><button class="chip ic" id="closeCart" aria-label="Cerrar carrito">${ICON.close}</button></header>
    <div class="items" id="cartItems"></div>
    <footer>
      <div class="hint" id="cartHint" style="display:none"></div>
      <div class="tot sm"><span>Precio aplicado</span><span id="cartMode"></span></div>
      <div class="tot sm"><span>Subtotal</span><span id="cartSub"></span></div>
      <div class="tot sm" id="cartPromo" style="display:none"></div>
      <div class="tot"><span>Total estimado</span><b id="cartTotal">$0</b></div>
      <a class="cta big" id="goCheckout" href="checkout.html" style="justify-content:center">Finalizar pedido</a>
      <button class="mode ${S.mode === 'socio' ? 'on' : ''}" type="button" style="justify-content:space-between;width:100%"><span>Usar precio ${VK.esc(st.member_label)}</span><span class="sw"></span></button>
    </footer>
  </aside>
  <a class="wa-float" href="${VK.waLink('Hola Vulkron Supplements, tengo una duda sobre un producto.')}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>`;
  document.body.prepend(...nav.children);

  const foot = $('#foot');
  if (foot) foot.outerHTML = `<footer class="foot"><div class="wrap">
    <div class="grid">
      <div><a class="brand" href="index.html">${VK.mark()}<span><b>VULKRON</b><small>SUPPLEMENTS</small></span></a>
        <p style="margin-top:18px;max-width:320px">La tienda oficial de suplementos de Vulkron Gym. Precio especial para socios, entrega a domicilio o recolección en el gym.</p></div>
      <div><h4>Catálogo</h4>${c.categories.slice(0, 7).map(x => `<a href="categoria.html#${x.slug}">${VK.esc(x.name)}</a>`).join('')}</div>
      <div><h4>Más</h4>${c.categories.slice(7).map(x => `<a href="categoria.html#${x.slug}">${VK.esc(x.name)}</a>`).join('')}<a href="index.html#top-ventas">Más vendidos</a><a href="index.html#nuevos">Nuevos</a></div>
      <div><h4>Contacto</h4><a href="${VK.waLink()}" target="_blank" rel="noopener">WhatsApp ${VK.esc(st.whatsapp.replace(/^52/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'))}</a>
        <p>Recolección: ${VK.esc(st.pickup_place)}<br>${VK.esc(st.pickup_hours)}</p><p>${VK.esc(st.delivery_area)}</p></div>
    </div>
    <div class="big disp">VULKRON</div>
    <div class="legal"><span>© ${new Date().getFullYear()} Vulkron Supplements · Vulkron Gym</span><span>Los suplementos no sustituyen una alimentación equilibrada.</span></div>
  </div></footer>`;

  renderCart();
  if (sections.length) pillSpy(sections);
  if (float) {
    const n = $('#nav');
    const onS = () => n.classList.toggle('solid', scrollY > 40);
    addEventListener('scroll', onS, { passive: true }); onS();
  }
};

function pillSpy(sections) {
  const pill = $('#pill'), hl = $('#hl'); if (!pill) return;
  const links = $$('a', pill);
  const move = a => { hl.style.left = a.offsetLeft + 'px'; hl.style.width = a.offsetWidth + 'px'; links.forEach(l => l.classList.toggle('on', l === a)); };
  requestAnimationFrame(() => move(links[0]));
  document.fonts?.ready.then(() => move(links.find(l => l.classList.contains('on')) || links[0]));
  const onS = () => {
    let cur = links[0];
    for (const a of links) { const el = document.getElementById(a.dataset.s); if (el && el.getBoundingClientRect().top < innerHeight * .45) cur = a; }
    if (!cur.classList.contains('on')) move(cur);
  };
  addEventListener('scroll', onS, { passive: true });
}

/* ---------- intro con el logo ---------- */
VK.intro = (sub = '', key = 'vk_intro') => new Promise(res => {
  const el = $('#intro');
  if (!el) return res();
  if (SSx.getItem(key) || VK.reduce) { el.classList.add('gone'); document.body.classList.remove('locked'); return res(); }
  const wm = [...'VULKRON'].map((ch, i) => `<span style="animation-delay:${.85 + i * .06}s">${ch}</span>`).join('');
  el.innerHTML = `<div class="stamp">${VK.mark('mk')}<div class="wm disp">${wm}</div><div class="sub">SUPPLEMENTS</div>${sub ? `<div class="cat disp">${VK.esc(sub)}</div>` : ''}</div><div class="pct"><b id="pctN">00</b> / 100</div><button id="skip" type="button">Saltar</button>`;
  document.body.classList.add('locked');
  let done = false;
  const total = sub ? 2400 : 2200, t0 = performance.now(), pn = $('#pctN', el);
  const step = t => { if (done) return; const k = Math.min(1, (t - t0) / (total - 200)); pn.textContent = String(Math.round(100 * (1 - Math.pow(1 - k, 2.4)))).padStart(2, '0'); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  const end = () => { if (done) return; done = true; SSx.setItem(key, 1); el.classList.add('out'); document.body.classList.remove('locked'); setTimeout(() => el.classList.add('gone'), 1000); setTimeout(res, 380); };
  $('#skip', el).onclick = end;
  el.addEventListener('click', e => { if (!e.target.closest('#skip')) end(); });
  setTimeout(end, total);
});
})();
