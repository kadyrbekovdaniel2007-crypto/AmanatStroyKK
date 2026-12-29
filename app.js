/* ═══ Общий код обеих страниц: шапка, корзина, карточки, эффекты ═══ */

const CFG = {
  phone: '996775853838', phoneText: '+996 775 853 838', mail: 'info@stroymat.kg',
  address: 'г. Кызыл-Кия, ул. Асаналиева, 5/6е',
  map: 'https://2gis.kg/bishkek/geo/70030076913990963/72.136902,40.269518',
  open: 8, close: 18
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
const UNITS = { 'лист': ['лист', 'листа', 'листов'], 'рулон': ['рулон', 'рулона', 'рулонов'], 'мешок': ['мешок', 'мешка', 'мешков'], 'баллон': ['баллон', 'баллона', 'баллонов'], 'туба': ['туба', 'тубы', 'туб'], 'ведро': ['ведро', 'ведра', 'вёдер'], 'банка': ['банка', 'банки', 'банок'], 'канистра': ['канистра', 'канистры', 'канистр'], 'бутылка': ['бутылка', 'бутылки', 'бутылок'], 'пачка': ['пачка', 'пачки', 'пачек'], 'пара': ['пара', 'пары', 'пар'], 'карта': ['карта', 'карты', 'карт'], 'секция': ['секция', 'секции', 'секций'] };
const unit = (q, u) => UNITS[u] ? plural(q, ...UNITS[u]) : u;
const waLink = t => `https://wa.me/${CFG.phone}?text=${encodeURIComponent(t)}`;
const hour = () => new Date(Date.now() + 216e5).getUTCHours(); // Бишкек, UTC+6

/* ── Товары и корзина. Ключ: «название|вариант» ── */
P.forEach((p, i) => p.id = i);
const byName = new Map(P.map(p => [p.n, p]));
const keyOf = (p, v) => p.n + '|' + p.v[v].t;
const lookup = k => { const [n, t] = k.split('|'), p = byName.get(n), v = p ? p.v.findIndex(x => x.t === t) : -1; return v < 0 ? null : { p, v, price: p.v[v].p, label: t }; };
const cart = new Map(mem.get('am-cart2', []).filter(([k, q]) => lookup(k) && q > 0));

function putCart(k, q) {
  if (q > 0) cart.set(k, q); else cart.delete(k);
  mem.set('am-cart2', [...cart]); drawCart();
}
const cartSum = () => [...cart].reduce((s, [k, q]) => s + lookup(k).price * q, 0);
const cartAsk = () => [...cart].filter(([k]) => !lookup(k).price).length;

/* ── Каркас страницы ── */
const LOGO = '<svg viewBox="0 0 34 34" fill="var(--bg)" stroke="var(--o)" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + [22, 16, 10].map((y, i) => `<g style="--i:${i}"><path d="M17 ${y - 7}L31 ${y}L17 ${y + 7}L3 ${y}Z"/></g>`).join('') + '</svg>';
const onCatalog = !!$('.shop');
const HOME = onCatalog ? 'index.html' : '';
const isOpen = hour() >= CFG.open && hour() < CFG.close;
const openText = isOpen ? `Сейчас открыто, работаем до ${CFG.close}:00` : `Сейчас закрыто, откроемся в ${CFG.open}:00`;

$('#top').outerHTML = `<div id="bar"></div><header class="nav" id="nav"><a class="logo" href="index.html">${LOGO}АманатСтрой</a>
<nav aria-label="Меню"><a href="catalog.html"${onCatalog ? ' class="on"' : ''}>Каталог</a><a href="${HOME}#layers">Конструкции</a><a href="${HOME}#calc">Калькулятор</a><a href="${HOME}#how">Как заказать</a><a href="#contacts">Контакты</a></nav>
<div class="acts"><button class="ib" id="th" aria-label="Сменить тему"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/></svg></button>
<button class="ib" id="cartbtn" aria-label="Открыть корзину"><svg viewBox="0 0 24 24"><path d="M2 4h3l2.5 11.5h11L21 7H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span id="n"></span></button>
<a class="btn call" href="tel:+${CFG.phone}">Позвонить</a>
<button class="ib burger" id="bg" aria-label="Меню"><svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button></div></header>`;

$('#contacts').innerHTML = `<div class="fc"><div class="rv"><h3>Телефон и WhatsApp</h3><a class="tel" href="tel:+${CFG.phone}">${CFG.phoneText}</a><br><a class="btn" target="_blank" rel="noopener" href="${waLink('Здравствуйте! Хочу спросить про стройматериалы.')}">Написать в WhatsApp</a></div>
<div class="rv" style="--d:.12s"><h3>Адрес</h3><p>${CFG.address}</p><a target="_blank" rel="noopener" href="${CFG.map}">Открыть в 2ГИС</a></div>
<div class="rv" style="--d:.24s"><h3>Часы работы</h3><p>Ежедневно с ${CFG.open}:00 до ${CFG.close}:00</p><p class="now${isOpen ? '' : ' closed'}" style="font-size:15px;font-weight:400">${openText}</p><h3 style="margin-top:22px">Почта</h3><a href="mailto:${CFG.mail}">${CFG.mail}</a></div></div>
<div class="mark" aria-hidden="true">${[...'АМАНАТСТРОЙ'].map((c, i) => `<span style="--c:${i}">${c}</span>`).join('')}</div>`;
$$('[data-open]').forEach(e => { e.textContent = openText; e.classList.toggle('closed', !isOpen); });

document.body.insertAdjacentHTML('beforeend', `<div id="cur"></div><button id="mini"></button><div id="veil"></div>
<aside id="drawer" role="dialog" aria-modal="true" aria-labelledby="title">
<div class="bar"><b id="title"></b><button class="ib" id="x" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<svg id="road" viewBox="0 0 300 50" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 45H300" stroke-dasharray="8 6"/><g id="truck"><path d="M4 36V10H40V36ZM40 20H54L64 30V36H40"/><circle cx="16" cy="39" r="6" stroke-dasharray="7 3"/><circle cx="52" cy="39" r="6" stroke-dasharray="7 3"/></g></svg>
<div class="step"><div id="items"></div><div id="empty"><p>Корзина пустая. Добавьте товары из каталога или посчитайте комнату.</p><br><button class="btn" id="again">Повторить прошлый заказ</button></div></div>
<div class="step"><div class="chips">${[['Доставка по Кызыл-Кие', 'Доставка по Кызыл-Кие'], ['Доставка за город', 'За город, условия уточним'], ['Самовывоз', 'Самовывоз: ул. Асаналиева, 5/6е']].map(([v, t], i) => `<label><input type="radio" name="way" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div>
<div id="addr"><label>Куда доставить<input class="fld" id="street" placeholder="Село, улица, дом, ориентир"></label><button class="btn ghost" id="geo">Прикрепить моё местоположение</button></div>
<label>День<select class="fld" id="day"><option>Сегодня</option><option>Завтра</option></select></label><label>Удобное время<select class="fld" id="time"><option data-end="12">8:00–12:00</option><option data-end="15">12:00–15:00</option><option data-end="18">15:00–18:00</option></select></label></div>
<div class="step"><label>Ваше имя<input class="fld" id="name" autocomplete="name"></label><label>Телефон<input class="fld" id="phone" type="tel" autocomplete="tel" placeholder="+996"></label><label>Комментарий<input class="fld" id="note"></label><p id="done" hidden>Откроется WhatsApp. Нажмите там «Отправить», и мы подтвердим цену и наличие.</p></div>
<div class="tot" id="tot"></div>
<div class="bar"><button class="btn ghost" id="back">Назад</button><button class="btn" id="next"></button><a class="btn" id="send" href="#" target="_blank" rel="noopener">Отправить в WhatsApp</a></div></aside>
<dialog id="view" aria-label="Товар"></dialog>`);

$('#th').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('am-theme', root.dataset.theme); } catch {}
  document.dispatchEvent(new Event('theme'));
};
$('#bg').onclick = () => root.classList.toggle('menu');
$$('#nav nav a').forEach(a => a.addEventListener('click', () => root.classList.remove('menu')));

/* ── Карточка ── */
const priceHTML = (p, v) => p.v[v].p ? `<div class="price">от ${fmt(p.v[v].p)} <small>сом / ${p.u}</small></div>` : `<div class="price ask">Цена по запросу</div>`;
const qtyHTML = (q = 1) => `<div class="qty"><button data-q="-1" aria-label="Меньше">−</button><input type="number" min="1" value="${q}" aria-label="Количество"><button data-q="1" aria-label="Больше">+</button></div>`;
function card(p, i = 0) {
  const el = document.createElement('article');
  el.className = 'card asm'; el.dataset.id = p.id; el.style.setProperty('--w', i * 45 + 'ms');
  el.innerHTML = `<button class="pic" data-view aria-label="Открыть: ${esc(p.n)}">${ISO.svg(p.art)}</button><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p>
${p.v.length > 1 ? `<select aria-label="Размер или марка">${p.v.map((v, k) => `<option value="${k}">${esc(v.t)}</option>`).join('')}</select>` : `<div class="opt">${esc(p.v[0].t)}</div>`}
${priceHTML(p, 0)}<div class="buy">${qtyHTML()}<button class="btn" data-add>В корзину</button></div>`;
  return el;
}
const pick = box => ({ p: P[box.dataset.id], v: +(box.dataset.v || $('select', box)?.value || 0) });
const qtyOf = box => Math.max(1, Math.floor($('.qty input', box).value) || 1);

function openView(p, v = 0) {
  const d = $('#view'); d.dataset.id = p.id; d.dataset.v = v;
  d.innerHTML = `<button class="ib close" data-close aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="vw"><div class="pic">${ISO.svg(p.art)}</div><div class="vi"><h3>${esc(p.n)}</h3><p>${esc(p.d || CATS[p.c][0])}</p>
${p.v.length > 1 ? `<div class="vars" role="group" aria-label="Размер или марка">${p.v.map((x, k) => `<button data-var="${k}" aria-pressed="${k === v}">${esc(x.t)}</button>`).join('')}</div>` : `<b>${esc(p.v[0].t)}</b>`}
${priceHTML(p, v)}<div class="buy">${qtyHTML()}<button class="btn" data-add>В корзину</button></div><a class="ask-link" target="_blank" rel="noopener">Спросить о товаре в WhatsApp</a></div></div>`;
  askLink(d); if (!d.open) d.showModal();
}
const askLink = d => { const { p, v } = pick(d); $('.ask-link', d).href = waLink(`Здравствуйте! Есть ли в наличии: ${p.n}${p.v[v].t ? ', ' + p.v[v].t : ''}? Какая цена?`); };
const swapPrice = (box, p, v) => { const t = document.createElement('div'); t.innerHTML = priceHTML(p, v); const n = t.firstChild; n.classList.add('tick'); $('.price', box).replaceWith(n); };

document.addEventListener('change', e => { const c = e.target.closest('.card'); if (c && e.target.matches('select')) { const { p, v } = pick(c); swapPrice(c, p, v); } });
document.addEventListener('click', e => {
  const t = e.target, box = t.closest('.card,#view');
  if (t.id === 'view') { const r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close(); return; }
  if (!box) return;
  if (t.closest('[data-close]')) return $('#view').close();
  if (t.closest('[data-view]')) { const { p, v } = pick(box); return openView(p, v); }
  const vr = t.closest('[data-var]');
  if (vr) { box.dataset.v = vr.dataset.var; $$('[data-var]', box).forEach(b => b.setAttribute('aria-pressed', b === vr)); const { p, v } = pick(box); swapPrice(box, p, v); return askLink(box); }
  const q = t.closest('[data-q]');
  if (q) { $('.qty input', box).value = Math.max(1, qtyOf(box) + +q.dataset.q); return; }
  const a = t.closest('[data-add]');
  if (a) {
    const { p, v } = pick(box), k = keyOf(p, v);
    putCart(k, (cart.get(k) || 0) + qtyOf(box)); fly($('.iso', box));
    a.textContent = 'Добавлено'; a.classList.add('ok'); clearTimeout(a.tm);
    a.tm = setTimeout(() => { a.textContent = 'В корзину'; a.classList.remove('ok'); }, 1400);
  }
});

/* рисунок товара летит в корзину */
function fly(src) {
  const c = $('#cartbtn'), n = $('#n');
  const bump = () => { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); };
  if (calm || !src) return bump();
  $('#nav').classList.remove('up');
  const r = src.getBoundingClientRect(), f = document.createElement('div'), host = $('#view').open ? $('#view') : document.body;
  f.className = 'fly'; f.append(src.cloneNode(true)); f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; host.append(f);
  const x = innerWidth - r.left - r.width / 2 - (innerWidth - c.getBoundingClientRect().left - 22), y = 34 - r.top - r.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${x * .35}px,${y * .35 - 90}px) scale(.8) rotate(-14deg)`, offset: .4 }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(20deg)`, opacity: .5 }], { duration: 850, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => { f.remove(); bump(); };
}

/* ── Корзина и оформление ── */
let stepNo = 0, geo = '';
function drawCart() {
  const el = $('#items');
  $$('.it', el).forEach(r => { if (!cart.has(r.dataset.k) && !r.classList.contains('bye')) { r.classList.add('bye'); setTimeout(() => r.remove(), 350); } });
  cart.forEach((q, k) => {
    const { p, price, label } = lookup(k);
    let r = $$('.it:not(.bye)', el).find(x => x.dataset.k === k);
    if (!r) {
      r = document.createElement('div'); r.className = 'it'; r.dataset.k = k;
      r.innerHTML = `<div class="pic">${ISO.svg(p.art)}</div><b>${esc(p.n)}<small>${label ? esc(label) + '<br>' : ''}<span class="lp"></span></small></b><div class="qty"><button data-a="-1" aria-label="Меньше">−</button><input type="number" min="1" aria-label="Количество, ${esc(p.u)}"><button data-a="1" aria-label="Больше">+</button></div>`;
      el.append(r);
    }
    $('.qty input', r).value = q;
    $('.lp', r).textContent = price ? `${fmt(q)} ${unit(q, p.u)} · от ${fmt(price * q)} сом` : `${fmt(q)} ${unit(q, p.u)} · цена по запросу`;
  });
  const s = cartSum(), a = cartAsk();
  $('#n').textContent = cart.size || '';
  $('#tot').hidden = !cart.size;
  $('#tot').innerHTML = s ? `<span>Итого${a ? `<br><small>и ещё ${a} ${plural(a, 'товар', 'товара', 'товаров')} по запросу</small>` : ''}</span><b>от ${fmt(s)} сом</b>` : `<span>Цену назовём в ответ на заявку</span>`;
  $('#mini').textContent = `Корзина: ${cart.size} ${plural(cart.size, 'товар', 'товара', 'товаров')}`;
  $('#mini').classList.toggle('on', cart.size > 0);
  $('#next').disabled = !cart.size; $('#empty').hidden = cart.size > 0; $('#again').hidden = !mem.get('am-last2', []).length;
}
function setStep(i) {
  stepNo = i; $$('.step').forEach((e, k) => e.classList.toggle('on', k === i));
  $('#truck').style.translate = [0, 115, 230][i] + 'px'; $('#road').classList.add('go'); setTimeout(() => $('#road').classList.remove('go'), 800);
  $('#back').hidden = !i; $('#next').hidden = i === 2; $('#send').hidden = i !== 2;
  $('#next').textContent = i ? 'Дальше' : 'Оформить'; $('#title').textContent = ['Корзина', 'Доставка', 'Контакты'][i];
}
let lastFocus;
function openCart(v) {
  if (v === root.classList.contains('open')) return;
  root.classList.toggle('open', v);
  if (v) { lastFocus = document.activeElement; setStep(0); setTimeout(() => $('#x').focus(), 100); } else lastFocus?.focus();
}
const shake = id => { const e = $('#' + id); e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); e.focus(); };
$('#cartbtn').onclick = $('#mini').onclick = () => openCart(true);
$('#x').onclick = $('#veil').onclick = () => openCart(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { openCart(false); root.classList.remove('menu'); }
  if (e.key === 'Tab' && root.classList.contains('open')) {
    const f = $$('button,a,input,select', $('#drawer')).filter(x => x.offsetParent && !x.disabled), a = document.activeElement;
    if (e.shiftKey ? a === f[0] : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
  }
});
$('#items').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { const k = b.closest('.it').dataset.k; putCart(k, (cart.get(k) || 0) + +b.dataset.a); } };
$('#items').onchange = e => { const r = e.target.closest('.it'); putCart(r.dataset.k, Math.max(0, Math.floor(e.target.value) || 0)); };
$('#again').onclick = () => mem.get('am-last2', []).forEach(([k, q]) => lookup(k) && putCart(k, q));
const way = () => $('[name=way]:checked').value;
$$('[name=way]').forEach(r => r.onchange = () => $('#addr').hidden = way() === 'Самовывоз');
function slots() {
  const h = hour(), d = $('#day'), t = $('#time');
  d.options[0].disabled = h >= 17; if (h >= 17) d.value = 'Завтра';
  [...t.options].forEach(o => o.disabled = d.value === 'Сегодня' && h >= o.dataset.end - 1);
  if (t.selectedIndex < 0 || t.selectedOptions[0].disabled) t.selectedIndex = [...t.options].findIndex(o => !o.disabled);
}
$('#day').onchange = slots; slots();
$('#next').onclick = () => { if (stepNo === 1 && way() !== 'Самовывоз' && !$('#street').value.trim() && !geo) return shake('street'); setStep(stepNo + 1); };
$('#back').onclick = () => setStep(stepNo - 1);
$('#geo').onclick = () => {
  const b = $('#geo'), fail = () => b.textContent = 'Не получилось, впишите адрес';
  if (!navigator.geolocation) return fail();
  b.textContent = 'Определяем…';
  navigator.geolocation.getCurrentPosition(p => { geo = 'https://maps.google.com/?q=' + p.coords.latitude.toFixed(5) + ',' + p.coords.longitude.toFixed(5); b.textContent = 'Точка на карте добавлена'; }, fail, { timeout: 8000 });
};
function orderText() {
  const s = cartSum(), v = id => $('#' + id).value.trim();
  return ['Здравствуйте! Заказ с сайта:',
    ...[...cart].map(([k, q]) => { const { p, label, price } = lookup(k); return `• ${p.n}${label ? ', ' + label : ''}: ${q} ${unit(q, p.u)}${price ? ` (от ${fmt(price * q)} сом)` : ''}`; }),
    s && `Итого по ценам сайта: от ${fmt(s)} сом`, 'Получение: ' + way(), way() !== 'Самовывоз' && ('Адрес: ' + v('street') + ' ' + geo).trim(),
    'Когда: ' + $('#day').value + ', ' + $('#time').value, 'Имя: ' + v('name'), 'Телефон: ' + v('phone'), v('note') && 'Комментарий: ' + v('note'),
    'Подтвердите, пожалуйста, цену и наличие.'].filter(Boolean).join('\n');
}
$('#send').onclick = e => {
  const bad = $('#name').value.trim().length < 2 ? 'name' : $('#phone').value.replace(/\D/g, '').length < 9 ? 'phone' : !cart.size ? 'x' : '';
  if (bad) { e.preventDefault(); return shake(bad); }
  $('#send').href = waLink(orderText()); mem.set('am-last2', [...cart]); $('#done').hidden = false;
};
setStep(0); drawCart();

/* ── Появление при прокрутке ── */
$$('h1,h2').forEach(h => {
  const t = $$('em', h).map(e => e.textContent).join(' '); h.setAttribute('aria-label', t); let c = 0;
  $$('em', h).forEach(e => { e.setAttribute('aria-hidden', 'true'); e.innerHTML = [...e.textContent].map(x => x === ' ' ? ' ' : `<u style="--c:${c++}">${x}</u>`).join(''); });
});
const seen = new IntersectionObserver(a => a.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
$$('h2,.rv').forEach(e => seen.observe(e));
new IntersectionObserver((a, o) => a[0].isIntersecting && ($('.mark').classList.add('in'), o.disconnect())).observe($('.fc'));
setTimeout(() => $$('h1').forEach(h => h.classList.add('in')), root.classList.contains('seen') || calm ? 60 : 1350);

/* ── Прокрутка: полоса и шапка ── */
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; $('#bar').style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - innerHeight)})`;
  if (Math.abs(y - lastY) > 6) { $('#nav').classList.toggle('up', y > lastY && y > 300 && !root.classList.contains('menu')); lastY = y; }
}, { passive: true });

/* ── Курсор, магнитные кнопки, наклон карточек ── */
if (!calm && fine) {
  let last; const cur = $('#cur');
  addEventListener('pointermove', e => {
    cur.style.opacity = 1; cur.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    const hot = e.target.closest?.('a,button,select,input,label,#lsvg g'), t = e.target.closest?.('.card,.btn');
    cur.classList.toggle('big', !!hot);
    if (last && last !== t) { last.style.transform = ''; last.style.translate = ''; } last = t; if (!t) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    if (t.matches('.card')) t.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`; else t.style.translate = x * 9 + 'px ' + y * 7 + 'px';
  }, { passive: true });
  root.addEventListener('pointerleave', () => cur.style.opacity = 0);
}
