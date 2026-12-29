/* ═══ Страница каталога: разделы, поиск, сортировка, подгрузка ═══ */
(() => {
  const PAGE = 24, side = $('#side'), grid = $('#pg'), q = $('#q'), so = $('#so'), pr = $('#pr');
  const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[×*]/g, 'х').replace(/x/g, 'х').replace(/,/g, '.').replace(/шпатл/g, 'шпакл');
  P.forEach(p => p.s = norm([p.n, p.d, p.tags || '', CATS[p.c][0], ...p.v.map(v => v.t)].join(' ')));
  const minP = p => Math.min(...p.v.map(v => v.p || Infinity));
  const cache = new Map();
  let cat = 'all', list = [], shown = 0;

  const params = new URLSearchParams(location.search); q.value = params.get('q') || '';
  const fromHash = () => { const h = location.hash.slice(1); cat = CATS[h] ? h : 'all'; };
  fromHash();

  side.innerHTML = [['all', 'Все товары', P.length], ...Object.entries(CATS).map(([k, [n]]) => [k, n, P.filter(p => p.c === k).length])]
    .map(([k, n, c]) => `<button data-k="${k}">${n}<em>${c}</em></button>`).join('');
  $('#pile').innerHTML = [['bag', '#e9e6df', '#d4500a', 3], ['door', '#b98554'], ['bucket', '#f1f1ee', '#d4500a'], ['sheets', 4, 8, '#d8ae6c', 'osb']].map((a, i) => `<div class="asm" style="--k:${i};--w:${i * 160}ms">${ISO.svg(a)}</div>`).join('');

  const get = (p, i) => { let c = cache.get(p.id); if (!c) cache.set(p.id, c = card(p)); c.style.setProperty('--w', i * 40 + 'ms'); return c; };
  function more() { const next = list.slice(shown, shown + PAGE); next.forEach((p, i) => grid.append(get(p, i))); shown += next.length; }

  function run() {
    /* запоминаем, где стояли карточки, чтобы плавно передвинуть их на новые места */
    const old = calm ? new Map() : new Map([...grid.children].filter(c => c.dataset.id).map(c => [c, c.getBoundingClientRect()]).filter(([, r]) => r.bottom > 0 && r.top < innerHeight));
    const words = norm(q.value.trim()).split(/\s+/).filter(Boolean);
    list = P.filter(p => (cat === 'all' || p.c === cat) && (!pr.checked || minP(p) < Infinity) && words.every(w => p.s.includes(w)));
    if (words.length) list.sort((a, b) => norm(b.n).includes(words[0]) - norm(a.n).includes(words[0]));
    if (so.value === 'asc') list.sort((a, b) => { const x = minP(a), y = minP(b); return x === y ? 0 : x - y; });
    if (so.value === 'desc') list.sort((a, b) => { const f = p => minP(p) === Infinity ? -1 : minP(p); return f(b) - f(a); });
    $$('button', side).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === cat));
    const sku = list.reduce((s, p) => s + p.v.length, 0);
    $('#rc').textContent = list.length ? `${fmt(list.length)} ${plural(list.length, 'товар', 'товара', 'товаров')}, ${fmt(sku)} ${plural(sku, 'размер и марка', 'размера и марки', 'размеров и марок')}` : '';
    shown = 0; grid.replaceChildren();
    if (list.length) more();
    else {
      grid.innerHTML = `<div class="none">Не нашли такой товар на сайте. Напишите нам, проверим на складе.<br><a class="btn" target="_blank" rel="noopener">Спросить в WhatsApp</a></div>`;
      $('.none a').href = waLink('Здравствуйте! Есть ли у вас: ' + q.value.trim() + '?');
    }
    [...grid.children].forEach(c => {
      const a = old.get(c); c.style.animation = a ? 'none' : ''; if (!a) return;
      const b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) c.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 550, easing: 'cubic-bezier(.2,.8,.1,1)' });
    });
  }

  side.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    cat = b.dataset.k; q.value = ''; history.replaceState(null, '', location.pathname + (cat === 'all' ? '' : '#' + cat)); run();
    const y = $('.shopgrid').getBoundingClientRect().top + scrollY - 68; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' });
    if (innerWidth <= 900) side.scrollTo({ left: b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  };
  let tm; q.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { if (q.value.trim()) cat = 'all'; run(); }, 140); };
  so.onchange = pr.onchange = run;
  addEventListener('hashchange', () => { if (location.hash !== '#contacts') { fromHash(); run(); } });
  /* после подгрузки наблюдаем заново: иначе, если конец списка всё ещё рядом, событие не повторится */
  const io = new IntersectionObserver(a => { if (!a[a.length - 1].isIntersecting || shown >= list.length) return; more(); io.unobserve($('#more')); io.observe($('#more')); }, { rootMargin: '700px' });
  io.observe($('#more'));
  run();
})();
