/* Product listing — used by search.html (search results) and by each animal page (dogs/cats/birds/rodents.html).
   Animal pages set <body data-animal="dogs">. Filters: subcategory (?s=), search (?q=), sort, in-stock. */
(function () {
  const P = window.PRODUCTS || [];
  const { ANIMALS, card, esc, img } = Site;
  const fixed = document.body.dataset.animal || '';
  const file = fixed ? ANIMALS[fixed].file : 'search.html';
  const params = new URLSearchParams(location.search);
  const PAGE = 24;
  const state = { a: fixed, s: params.get('s') || '', q: params.get('q') || '', sort: 'new', instock: false, shown: PAGE };
  const $ = id => document.getElementById(id);
  $('q').value = state.q;

  const inAnimal = p => !state.a || p.cat.some(c => c[0] === state.a);
  // Subcategories in the store's menu order (ANIMALS[a].subs); empty ones are skipped
  const subsOf = a => {
    const subs = {};
    (ANIMALS[a].subs || []).forEach(s => { subs[s] = []; });
    P.forEach(p => p.cat.forEach(([x, s]) => { if (x === a) (subs[s] ||= []).push(p); }));
    Object.keys(subs).forEach(k => { if (!subs[k].length) delete subs[k]; });
    return subs;
  };

  function syncUrl() {
    const u = new URLSearchParams();
    if (state.s) u.set('s', state.s);
    if (state.q) u.set('q', state.q);
    history.replaceState(null, '', file + (u.toString() ? '?' + u : ''));
  }

  // Animal pages: subcategory tiles with product count + a product photo
  if (fixed && $('subcats')) {
    const subs = subsOf(fixed);
    $('subcats').innerHTML = Object.entries(subs).map(([s, list]) => {
      const pic = (list.find(p => p.a) || list[0]).img[0];
      return `<button class="subcat" data-s="${esc(s)}">
        <span class="subcat__img"><img src="${img(pic, 240)}" alt="" loading="lazy"></span>
        <b>${esc(s)}</b><small>${list.length} מוצרים</small>
      </button>`;
    }).join('');
    $('animal-count').textContent = P.filter(inAnimal).length;
  }

  function chips() {
    if (!state.a) { $('chips').innerHTML = ''; return; }
    const subs = subsOf(state.a);
    $('chips').innerHTML = [['', 'הכל'], ...Object.keys(subs).map(s => [s, s])].map(([k, label]) => `
      <button class="chip${state.s === k ? ' is-on' : ''}" data-s="${esc(k)}">${esc(label)}${k ? ` <small>${subs[k].length}</small>` : ''}</button>`).join('');
    document.querySelectorAll('.subcat').forEach(b => b.classList.toggle('is-on', b.dataset.s === state.s));
  }

  function list() {
    const q = state.q.trim().toLowerCase();
    const r = P.filter(p =>
      (!state.a || p.cat.some(c => c[0] === state.a && (!state.s || c[1] === state.s))) &&
      (!state.instock || p.a) &&
      (!q || p.t.toLowerCase().includes(q) || p.d.toLowerCase().includes(q)));
    const by = {
      new: (x, y) => (y.a - x.a) || y.u.localeCompare(x.u),
      low: (x, y) => x.price - y.price,
      high: (x, y) => y.price - x.price,
      az: (x, y) => x.t.localeCompare(y.t, 'he'),
    }[state.sort];
    return r.sort(by);
  }

  function render() {
    if (!fixed) {
      const title = state.q ? `תוצאות חיפוש: "${state.q}"` : 'חיפוש מוצרים';
      $('shop-title').textContent = title;
      $('crumb').textContent = title;
      document.title = title + ' | חנות חיות עין יהב';
    } else {
      $('list-title').textContent = state.s || 'כל הקטגוריות';
      document.title = (state.s ? state.s + ' · ' : '') + ANIMALS[fixed].title + ' | חנות חיות עין יהב';
    }
    const r = list();
    $('grid').innerHTML = r.slice(0, state.shown).map(card).join('');
    $('count').textContent = r.length + ' מוצרים';
    $('empty').hidden = r.length > 0;
    $('more').hidden = r.length <= state.shown;
    chips(); syncUrl();
  }

  const pickSub = (s, scroll) => {
    state.s = s; state.shown = PAGE; render();
    if (scroll) $('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('chips').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) pickSub(b.dataset.s); });
  if ($('subcats')) $('subcats').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) pickSub(b.dataset.s, true); });
  let t;
  $('q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value; state.shown = PAGE; render(); }, 180); });
  $('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('instock').addEventListener('change', e => { state.instock = e.target.checked; state.shown = PAGE; render(); });
  $('more').addEventListener('click', () => { state.shown += PAGE; render(); });

  render();
})();
