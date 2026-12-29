/* ═══ Главная страница ═══ */

const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);

/* ── Дом, который строится по прокрутке ── */
(() => {
  const STAGES = [
    ['Фундамент', 'Вяжем арматуру и заливаем плиту.', ['metal', 'mix', 'blocks']],
    ['Стены', 'Кладём газоблок ряд за рядом, оставляем проёмы.', ['blocks', 'mix', 'tools']],
    ['Полы', 'OSB на черновой пол, сверху подложка и ламинат.', ['plates', 'floor', 'fast']],
    ['Гипсокартон', 'Профиль, листы, шпаклёвка и покраска.', ['ceiling', 'mix', 'paint']],
    ['Кровля', 'Стропила, обрешётка и кровельный лист.', ['lumber', 'roof', 'insul']],
    ['Фасад и двери', 'Вагонка, окна, дверь и крыльцо. Дом готов.', ['doors', 'lumber', 'paint']]
  ];
  $('#steps').innerHTML = STAGES.map(([n, d, c]) => `<li><b>${n}</b><div><div>${d}<div class="links">${c.map(k => `<a href="catalog.html#${k}">${CATS[k][0]}</a>`).join('')}</div></div></div></li>`).join('');

  const wrap = $('#build'), hero = $('#hero'), works = $('#works'), li = $$('#steps li'), HERO = .9;
  const h = House($('#house'));
  if (!h) {
    /* без WebGL показываем стопку листов и обычный список этапов */
    wrap.classList.add('flat'); works.remove(); $('.hint').remove();
    const s = document.createElement('div'); s.className = 'stack asm'; s.innerHTML = ISO.svg(['sheets', 8, 10, '#d8ae6c', 'osb']); $('#house').replaceWith(s);
    return;
  }
  /* камера по этапам: [поворот, наклон, отдаление] */
  const CAM = [[.62, .34, 1], [.35, .42, .96], [-.3, .72, .92], [-.45, .86, .86], [.15, .62, .9], [.5, .4, .96], [.42, .3, .94]];
  let SP, size, s, intro = 0, t0 = 0, mx = 0, my = 0, px = 0, py = 0, stage = -2, on = true, plot, prev = performance.now();
  const colors = () => { plot = getComputedStyle(root).getPropertyValue('--bg').trim() === '#171717' ? [.25, .25, .24] : [.9, .88, .83]; };
  const fit = () => {
    if (size === innerWidth) return; size = innerWidth;
    SP = size < 900 ? .62 : .85; wrap.style.height = (HERO + 6 * SP + .35 + 1) * 100 + 'vh';
  };
  colors(); fit(); s = scrollY / innerHeight;
  document.addEventListener('theme', colors); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', colors);
  addEventListener('resize', fit);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const wait = calm ? 0 : root.classList.contains('seen') ? 150 : 1250;
  function ui(t, h0) {
    hero.style.transform = `translateY(${-h0 * 30}vh)`; hero.style.opacity = clamp(1 - h0 * 1.7); hero.style.visibility = h0 > .6 ? 'hidden' : '';
    $('.hint').style.opacity = h0 > .05 ? 0 : 1;
    const i = h0 < 1 ? -1 : Math.min(5, Math.floor(t));
    if (i !== stage) { stage = i; works.classList.toggle('on', i >= 0); li.forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('done', k < i); }); if (i >= 0) $('h2', works).classList.add('in'); }
    if (i >= 0) li.forEach((e, k) => e.style.setProperty('--p', clamp(t - k).toFixed(3)));
  }
  function loop(now) {
    if (!on) return;
    if (!t0) t0 = now;
    const target = scrollY / innerHeight, dt = Math.min(1000, now - prev); prev = now; s = calm ? target : lerp(s, target, 1 - Math.exp(-dt * .0085));
    intro = calm ? 6.5 : clamp((now - t0 - wait) / 3000) * 6.5;
    const h0 = clamp(s / HERO), t = clamp((s - HERO) / SP, 0, 6);
    ui(t, h0);
    const i = Math.min(5, Math.floor(t)), k = ease(t - i), A = CAM[i], B = CAM[i + 1], mob = innerWidth < 900, as = innerWidth / innerHeight;
    px = lerp(px, calm || !fine ? 0 : mx, .06); py = lerp(py, calm || !fine ? 0 : my, .06);
    const sway = calm ? 0 : Math.sin(now * .0004) * .09, base = mob ? 43 / Math.min(1, as) * .98 : Math.max(46, 80 / as);
    h.frame({
      t: h0 < 1 ? (h0 > .02 && s > .02 ? Math.max(intro, 6.5 * clamp(h0 * 8)) : intro) : t, e: h0 < 1 ? h0 : 0,
      yaw: lerp(A[0], B[0], k) + sway + px * .3 - (h0 < 1 ? (1 - h0) * .12 : 0), pitch: lerp(A[1], B[1], k) + py * .12,
      dist: base * lerp(A[2], B[2], k), shift: mob ? 0 : .43, lift: mob ? lerp(-.42, .2, clamp(h0 * 1.4)) : -.04, plot
    });
    requestAnimationFrame(loop);
  }
  new IntersectionObserver(a => { const v = a[a.length - 1].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(loop); } else on = v; }).observe(wrap);
  requestAnimationFrame(loop);
})();

/* ── Поиск: подсказки печатаются сами ── */
(() => {
  const el = $('#hq'), W = ['саморез 3,5×35', 'гипсокартон', 'OSB 9 мм', 'кабель 3×2,5', 'краска фасадная', 'ламинат 33 класс'];
  if (calm) { el.placeholder = 'Найти товар'; return; }
  let w = 0, c = 0, back = false;
  (function type() {
    const s = W[w]; c += back ? -1 : 1; el.placeholder = 'Найти: ' + s.slice(0, c);
    let d = back ? 28 : 75; if (!back && c === s.length) { back = true; d = 1700; } else if (back && !c) { back = false; w = (w + 1) % W.length; d = 250; }
    setTimeout(type, d);
  })();
})();

/* ── Бегущие строки: наклоняются от скорости прокрутки ── */
const words = Object.values(CATS).map(c => c[0]).join(' / ') + ' / ';
$('#band').innerHTML = `<span>${words.repeat(2)}</span>`;
$('#band2').innerHTML = `<span>${'Оптовые цены / Доставка по городу / Ежедневно с 8:00 до 18:00 / '.repeat(6)}</span>`;
if (!calm) {
  let y = scrollY, tm;
  addEventListener('scroll', () => { const v = clamp((scrollY - y) * .35, -16, 16); y = scrollY; $$('.band').forEach(b => b.style.setProperty('--sk', -v + 'deg')); clearTimeout(tm); tm = setTimeout(() => $$('.band').forEach(b => b.style.setProperty('--sk', '0deg')), 90); }, { passive: true });
}

/* ── Плитки разделов ── */
(() => {
  const box = $('#tiles'), sku = P.reduce((s, p) => s + p.v.length, 0);
  box.innerHTML = Object.entries(CATS).map(([k, [n, art]], i) => { const c = P.filter(p => p.c === k).length; return `<a class="tile rv" style="--d:${i % 5 * 70}ms;--w:${i % 5 * 70 + 150}ms" href="catalog.html#${k}"><div class="pic">${ISO.svg(art)}</div><div><b>${n}</b><small>${c} ${plural(c, 'товар', 'товара', 'товаров')}</small></div></a>`; }).join('')
    + `<a class="tile all rv" style="--d:280ms" href="catalog.html"><b>Весь каталог</b><small>${fmt(P.length)} ${plural(P.length, 'товар', 'товара', 'товаров')}, ${fmt(sku)} ${plural(sku, 'позиция', 'позиции', 'позиций')}</small></a>`;
  $$('.tile', box).forEach(t => { seen.observe(t); new IntersectionObserver((a, o) => { if (a[0].isIntersecting) { t.classList.add('asm'); o.disconnect(); } }, { threshold: .2 }).observe(t); });
})();

/* ── Хиты: лента едет вбок, пока страница прокручивается ── */
(() => {
  const sec = $('#hits'), track = $('#track');
  P.filter(p => p.hit).forEach((p, i) => track.append(card(p, i % 5)));
  let run = 0;
  const fit = () => {
    const pin = innerWidth > 900 && innerHeight > 620 && !calm; sec.classList.toggle('pinned', pin); track.style.transform = '';
    run = pin ? track.scrollWidth - innerWidth : 0; sec.style.height = run > 0 ? innerHeight + run + 'px' : ''; move();
  };
  const move = () => { if (run > 0) track.style.transform = `translateX(${-clamp(-sec.getBoundingClientRect().top, 0, run)}px)`; };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', fit); fit(); document.fonts?.ready.then(fit);
})();

/* ── Конструкции по слоям ── */
(() => {
  /* [название, пояснение, цвет, толщина, ключ товара «название|вариант»] изнутри наружу */
  const L = {
    'Стена': [['Газоблок', 'Несущая стена', '#e6e2d8', 34, 'Газоблок D500|300×300×600'], ['Профиль 60×27', 'Каркас под листы, шаг 60 см', '#aab4ba', 6, 'Профиль потолочный CD 60×27|0,40 мм'], ['Минеральная вата', 'Тепло и тишина', '#e0bb47', 18, 'Минеральная вата в плитах|50 мм'], ['Гипсокартон 12,5 мм', 'Ровная поверхность', '#dcdedb', 7, 'Гипсокартон стеновой|12,5 мм'], ['Шпаклёвка', 'Швы и финишный слой', '#f7f5ef', 3, 'Шпаклёвка финишная|Exclusive 20 кг'], ['Краска', 'Интерьерная, моющаяся', '#d4500a', 3, 'Краска интерьерная|14 кг']],
    'Пол': [['Лаги', 'Брус 50×100 мм', '#cf9f5c', 22, 'Брус обрезной|50×100 мм'], ['Базальтовая вата', 'Между лагами', '#a39a86', 16, 'Базальтовая вата|50 мм'], ['OSB 18 мм', 'Черновой пол', '#d8ae6c', 9, 'OSB-3|18 мм'], ['Подложка', '3 мм, гасит шаги', '#cfdad6', 4, 'Подложка под ламинат|3 мм, Кыргызстан'], ['Ламинат', '33 класс, замковый', '#a9774a', 7, 'Ламинат 33 класс, 8 мм|Дуб Этери']],
    'Крыша': [['Пароизоляция', 'Не пускает влагу из дома', '#b8cbd8', 3, 'Пароизоляция|70 м²'], ['Стропила', 'Брус 50×100 мм', '#cf9f5c', 24, 'Брус обрезной|50×100 мм'], ['Базальтовая вата', 'Между стропилами', '#a39a86', 18, 'Базальтовая вата|100 мм'], ['Мембрана', 'Защита от ветра и воды', '#eceeed', 3, 'Ветро-влагозащитная мембрана|70 м²'], ['Обрешётка', 'Доска 25×100 мм', '#dcb479', 8, 'Доска обрезная|25×100 мм'], ['Металлочерепица', 'Полимерное покрытие', '#a8432a', 6, 'Металлочерепица|Коричневая']]
  };
  const tabs = $('#ltabs'), list = $('#llist'), host = $('#lsvg'), lr = $('#lr'); let cur = 'Стена', auto = !calm;
  tabs.innerHTML = Object.keys(L).map(k => `<button data-t="${k}">${k}</button>`).join('');
  const beams = (box, c, n, w, t) => many(n, i => box(i * (170 - w) / (n - 1), 0, 0, w, 150, t, c)).join('');
  function draw() {
    const A = L[cur], wall = cur === 'Стена'; let z = 0;
    host.innerHTML = ISO.scene(({ box, quad, tone, pj }) => {
      const out = A.map(([n, , c, t], i) => {
        let g;
        if (wall) {
          const x = z, lines = (ys, zs) => ys.map(y => quad([[x + t, y, 0], [x + t, y, 170]], 'none')).join('') + zs.map(h => quad([[x + t, 0, h], [x + t, 150, h]], 'none')).join('');
          g = i === 1 ? many(4, k => box(x, k * 46, 0, t, 12, 170, c, .95)).join('') : box(x, 0, 0, t, 150, 170, c, .97) + (i === 0 ? lines([], [34, 68, 102, 136]) + many(5, r => many(3, k => quad([[x + t, 25 + k * 50 - r % 2 * 25, r * 34], [x + t, 25 + k * 50 - r % 2 * 25, r * 34 + 34]], 'none')).join('')).join('') : i === 3 ? lines([75], []) : '');
        } else if (/Лаги|Стропила/.test(n)) g = beams(box, c, 4, 14, t);
        else if (n === 'Обрешётка') g = many(5, k => box(0, k * 33, 0, 170, 17, t, c)).join('');
        else if (n === 'Ламинат') g = many(6, k => box(0, k * 25, 0, 170, 24, t, tone(c, k % 2 ? .92 : 1.05))).join('');
        else if (n === 'Металлочерепица') g = many(10, k => box(k * 17, 0, 0, 10, 150, t, c) + box(k * 17 + 10, 0, 0, 7, 150, t - 3, tone(c, .85))).join('');
        else g = box(0, 0, 0, 170, 150, t, c);
        const o = wall ? 0 : z; z += t; return wall ? g : `<g transform="translate(0 ${-o})">${g}</g>`;
      });
      /* место для раздвинутых слоёв */
      if (wall) { pj([z + 245, 150, 0]); pj([z + 245, 0, 0]); } else { pj([0, 0, z + 190]); }
      return out;
    }, 'layers');
    $$('.layers > g', host).forEach((g, i) => { g.dataset.i = i; });
    list.innerHTML = A.map(([n, d, c], i) => `<li><button data-i="${i}" style="--i:${i};--c:${c}"><i></i><span><b>${n}</b><small>${d}</small></span><strong>Открыть товар</strong></button></li>`).join('');
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === cur)); open();
  }
  function open() {
    const k = lr.value / 100, wall = cur === 'Стена', gs = $$('.layers > g', host); lr.style.setProperty('--v', lr.value + '%');
    gs.forEach((g, i) => { const d = i * k * (wall ? 48 : 36); g.style.translate = wall ? `${d * .866}px ${d * .5}px` : `0 ${-d}px`; });
  }
  const mark = i => { $$('button', list).forEach((b, k) => b.classList.toggle('on', k === i)); $$('.layers > g', host).forEach((g, k) => g.classList.toggle('on', k === i)); host.classList.toggle('dim', i >= 0); };
  const show = i => { const f = lookup(L[cur][i][4]); if (f) openView(f.p, f.v); };
  const idx = (e, sel) => { const g = e.target.closest(sel); return g ? +g.dataset.i : -1; };
  tabs.onclick = e => { const b = e.target.closest('button'); if (b) { cur = b.dataset.t; draw(); mark(-1); play(); } };
  lr.oninput = () => { auto = false; open(); };
  list.onpointerover = e => mark(idx(e, '[data-i]')); list.onpointerleave = () => mark(-1); list.onfocusin = e => mark(idx(e, '[data-i]')); list.onfocusout = () => mark(-1);
  list.onclick = e => { const i = idx(e, '[data-i]'); if (i >= 0) show(i); };
  host.onpointerover = e => mark(idx(e, '.layers > g')); host.onpointerleave = () => mark(-1); host.onclick = e => { const i = idx(e, '.layers > g'); if (i >= 0) show(i); };
  function play() { if (calm) { lr.value = 80; return open(); } lr.value = 0; open(); setTimeout(() => { lr.value = 85; open(); }, 450); }
  draw();
  new IntersectionObserver((a, o) => { if (a[0].isIntersecting) { o.disconnect(); if (auto || calm) play(); } }, { threshold: .45 }).observe(host);
})();

/* ── Калькулятор комнаты ── */
(() => {
  const val = i => +$('#' + i).value, off = new Set(), shown = {};
  const num = (el, to, id) => {
    const from = shown[id] ?? 0; shown[id] = to; cancelAnimationFrame(el.raf); if (calm) return void (el.textContent = fmt(to));
    const t0 = performance.now(); (function f(t) { const k = clamp((t - t0) / 450); el.textContent = fmt(lerp(from, to, 1 - (1 - k) ** 3)); if (k < 1) el.raf = requestAnimationFrame(f); })(t0);
  };
  /* [ключ товара, пояснение, расчёт] fl — пол, wl — стены, pr — периметр, h — высота */
  const M = [
    ['OSB-3|18 мм', 'Черновой пол', r => r.fl * 1.1 / 3.125], ['Подложка под ламинат|3 мм, Кыргызстан', 'Под ламинат', r => r.fl * 1.1 / 10], ['Ламинат 33 класс, 8 мм|Дуб Этери', 'Чистовой пол', r => r.fl * 1.1],
    ['Гипсокартон стеновой|12,5 мм', 'Стены в один слой', r => r.wl * 1.1 / 3], ['Профиль потолочный CD 60×27|0,40 мм', 'Стойки через 60 см', r => Math.ceil(r.pr / .6) * r.h / 3], ['Профиль направляющий|0,38 мм', 'По полу и потолку', r => r.pr * 2 / 3], ['Шпаклёвка финишная|Exclusive 20 кг', 'Около 1,2 кг на м²', r => r.wl * 1.2 / 20]
  ].map(([k, d, f]) => ({ k, d, f, ...lookup(k) }));
  $('#out').innerHTML = M.map((m, i) => `<label class="mat"><input type="checkbox" checked data-i="${i}"><span>${esc(m.p.n)}<small>${m.d}${m.label ? ', ' + esc(m.label) : ''}</small></span><b><i></i> <small></small></b></label>`).join('');
  const outs = $$('#out b i'), units = $$('#out b small'); let D = null, raf;

  function room({ L, W, H }) {
    const k = 40, l = L * k, w = W * k, h = H * k;
    $('#room').innerHTML = ISO.scene(({ box, quad, pj }) => {
      const seams = (n, f) => many(Math.max(0, Math.ceil(n / 48) - 1), i => f((i + 1) * 48));
      const lab = (p, t, dx = 0, dy = 0) => { const [x, y] = pj(p); return `<text x="${x + dx}" y="${y + dy}" text-anchor="middle" font-size="13">${t}</text>`; };
      const wx = Math.min(l * .36, 70), dy = Math.min(w * .3, 34);
      return [
        box(-7, -7, -7, l + 7, w + 7, 7, '#8f8b82') + quad([[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]], '#b27a47') + many(Math.floor(w / 9), i => quad([[0, i * 9, 0], [l, i * 9, 0]], 'none')).join('') + many(Math.floor(w / 9), i => many(Math.ceil(l / 55), j => { const x = j * 55 + i % 3 * 18; return x < l ? quad([[x, i * 9, 0], [x, Math.min(w, i * 9 + 9), 0]], 'none') : ''; }).join('')).join(''),
        box(-7, 0, 0, 7, w, h, '#e6e3db') + seams(w, y => quad([[0, y, 0], [0, y, h]], 'none')).join('') + quad([[0, w * .5 - dy / 2, 0], [0, w * .5 + dy / 2, 0], [0, w * .5 + dy / 2, Math.min(82, h * .8)], [0, w * .5 - dy / 2, Math.min(82, h * .8)]], '#8a4a22'),
        box(-7, -7, 0, l + 7, 7, h, '#dcd8ce') + seams(l, x => quad([[x, 0, 0], [x, 0, h]], 'none')).join('') + quad([[l * .5 - wx / 2, 0, h * .36], [l * .5 + wx / 2, 0, h * .36], [l * .5 + wx / 2, 0, h * .8], [l * .5 - wx / 2, 0, h * .8]], '#a9cfdc') + quad([[l * .5, 0, h * .36], [l * .5, 0, h * .8]], 'none'),
        lab([l / 2, w, 0], L.toFixed(1).replace('.', ',') + ' м', -16, 26) + lab([l, w / 2, 0], W.toFixed(1).replace('.', ',') + ' м', 20, 26) + lab([l, 0, h / 2], H.toFixed(1).replace('.', ',') + ' м', 30, 0) + (pj([l + 45, w, -30]), pj([l, w + 45, -30]), pj([l + 60, 0, 0]), '')
      ];
    }).replace(/stroke-width="[^"]+"/, 'stroke-width="1"');
  }
  function run() {
    const d = { L: val('L'), W: val('W'), H: val('H') }, O = val('O');
    ['L', 'W', 'H', 'O'].forEach(i => { const e = $('#' + i); $('#o' + i).textContent = String(+e.value).replace('.', ',') + (i === 'O' ? ' м²' : ' м'); e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min) * 100 + '%'); });
    const pr = 2 * (d.L + d.W), r = { fl: d.L * d.W, pr, h: d.H, wl: Math.max(0, pr * d.H - O) }; let sum = 0;
    M.forEach((m, i) => { m.q = Math.ceil(m.f(r) - 1e-9); num(outs[i], m.q, i); units[i].textContent = unit(m.q, m.p.u); if (!off.has(i)) sum += m.q * m.price; });
    num($('#total'), sum, 'sum'); $('#add').disabled = off.size === M.length; $('#add').textContent = 'Добавить всё в корзину';
    /* комната плавно меняет размеры */
    if (!D || calm) { D = d; return room(d); }
    const a = D, t0 = performance.now(); cancelAnimationFrame(raf);
    (function f(t) { const k = 1 - (1 - clamp((t - t0) / 380)) ** 3; D = { L: lerp(a.L, d.L, k), W: lerp(a.W, d.W, k), H: lerp(a.H, d.H, k) }; room(D); if (k < 1) raf = requestAnimationFrame(f); })(t0);
  }
  ['L', 'W', 'H', 'O'].forEach(i => $('#' + i).oninput = run);
  $('#out').onchange = e => { const i = +e.target.dataset.i; e.target.checked ? off.delete(i) : off.add(i); run(); };
  $('#add').onclick = () => { M.forEach((m, i) => { if (!off.has(i) && m.q) putCart(m.k, m.q); }); fly($('#room .iso')); $('#add').textContent = 'Добавлено в корзину'; };
  run();
})();

/* ── Доставка: машина едет от склада к дому ── */
(() => {
  const li = $$('#hsteps li'), GO = 400;
  $('#scene').innerHTML = ISO.scene(({ box, quad, loft, ci, SH }) => {
    const crate = (x, y, z, w, d, h, c) => `<g class="cg">${box(x, y, z, w, d, h, c)}</g>`;
    const hx = 520, roof = '#c9480c';
    return [
      quad([[-70, 58, -7], [720, 58, -7], [720, 150, -7], [-70, 150, -7]], '#6b6d6e') + many(13, i => quad([[-50 + i * 60, 101, -7], [-20 + i * 60, 101, -7], [-20 + i * 60, 105, -7], [-50 + i * 60, 105, -7]], '#f4f1e8')).join(''),
      box(-60, -130, -7, 190, 130, 110, '#e6e2d8') + quad([[-30, 0, -7], [60, 0, -7], [60, 0, 66], [-30, 0, 66]], '#3c4043') + many(5, i => quad([[-30, 0, 5 + i * 12], [60, 0, 5 + i * 12]], 'none')).join('') + quad([[76, 0, -7], [106, 0, -7], [106, 0, 52], [76, 0, 52]], '#8a4a22') + box(-68, -138, 103, 206, 146, 12, roof),
      `<g transform="translate(246.8 42.5)">${SH.sheets(4, 6, '#d8ae6c').join('')}</g>`,
      box(hx, -110, -7, 150, 110, 88, '#e9d3a7') + quad([[hx + 18, 0, -7], [hx + 48, 0, -7], [hx + 48, 0, 52], [hx + 18, 0, 52]], '#8a4a22') + quad([[hx + 74, 0, 24], [hx + 128, 0, 24], [hx + 128, 0, 60], [hx + 74, 0, 60]], '#a9cfdc') + quad([[hx + 101, 0, 24], [hx + 101, 0, 60]], 'none') + quad([[hx + 150, -84, 24], [hx + 150, -30, 24], [hx + 150, -30, 60], [hx + 150, -84, 60]], '#8fbccb')
      + quad([[hx + 150, -110, 81], [hx + 150, 0, 81], [hx + 150, -55, 132]], '#d8bf8e') + quad([[hx - 10, -55, 136], [hx + 160, -55, 136], [hx + 160, 10, 74], [hx - 10, 10, 74]], roof) + many(8, i => quad([[hx + 10 + i * 20, -55, 136], [hx + 10 + i * 20, 10, 74]], 'none')).join(''),
      `<g id="mv"><g id="rig"><g transform="translate(${-74 * .866} ${74 * .5})">${SH.truck().join('')}${crate(0, 6, 17, 40, 44, 26, '#d8ae6c')}${crate(44, 6, 17, 42, 44, 18, '#e9e6df')}${crate(44, 6, 35, 42, 44, 18, '#d9b63f')}${crate(2, 8, 43, 36, 40, 14, '#a9774a')}</g></g></g>`
    ];
  });
  const mv = $('#mv'), cg = $$('#scene .cg'), sec = $('#how'); let last = -1, pos = 0, aim = 0, raf = 0;
  const step = () => { pos = calm ? aim : lerp(pos, aim, .09); mv.setAttribute('transform', `translate(${pos * .866} ${pos * .5})`); raf = Math.abs(aim - pos) > .3 ? requestAnimationFrame(step) : 0; };
  const move = () => {
    const r = $('#scene').getBoundingClientRect(), p = clamp((innerHeight * .92 - r.top) / (innerHeight * .62)); if (p === last) return; last = p;
    cg.forEach((g, i) => g.classList.toggle('on', p > .04 + i * .07));
    aim = clamp((p - .34) / .66) * GO; if (!raf) raf = requestAnimationFrame(step);
    li.forEach((e, i) => e.classList.toggle('on', p >= [.05, .3, .6, .95][i]));
  };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
})();

/* ── Счётчики ── */
$$('[data-to]').forEach(el => new IntersectionObserver((a, o) => {
  if (!a[0].isIntersecting || calm) return; o.disconnect();
  const to = +el.dataset.to, s = el.dataset.s || '', t0 = performance.now();
  (function f(t) { const k = clamp((t - t0) / 1500); el.textContent = fmt(to * (1 - (1 - k) ** 3)) + (k === 1 ? s : ''); if (k < 1) requestAnimationFrame(f); })(t0);
}, { threshold: .5 }).observe(el));
