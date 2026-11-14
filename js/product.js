/* Product detail page: ?id= */
(function () {
  const { ANIMALS, fmt, img, esc, card, byId, addToCart } = Site;
  const p = byId(new URLSearchParams(location.search).get('id'));
  const root = document.getElementById('pdp');

  if (!p) {
    root.innerHTML = `<div class="empty"><h1>המוצר לא נמצא</h1><p><a class="btn btn--primary" href="index.html">לדף הבית</a></p></div>`;
    return;
  }

  const [a, s] = p.cat[0] || ['dogs', ''];
  const animal = ANIMALS[a];
  document.title = p.t + ' | חנות חיות עין יהב';
  document.body.dataset.page = a;
  document.querySelectorAll('.nav__link').forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === animal.file));

  const variants = p.v || [];
  let current = variants.find(v => v.a) || variants[0] || null;
  let qty = 1;

  root.innerHTML = `
    <nav class="crumbs" aria-label="פירורי לחם">
      <a href="index.html">דף הבית</a> / <a href="${animal.file}">${animal.name}</a>
      ${s ? ` / <a href="${animal.file}?s=${encodeURIComponent(s)}">${esc(s)}</a>` : ''}
    </nav>
    <div class="pdp" style="--c:${animal.color}">
      <div class="pdp__gallery">
        <div class="pdp__main"><img id="main-img" src="${img(p.img[0], 900)}" alt="${esc(p.t)}"></div>
        ${p.img.length > 1 ? `<div class="pdp__thumbs">${p.img.map((src, i) =>
          `<button data-img="${i}" class="${i ? '' : 'is-on'}"><img src="${img(src, 160)}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="pdp__info">
        <span class="pdp__animal">${animal.name}${s ? ' · ' + esc(s) : ''}</span>
        <h1>${esc(p.t)}</h1>
        <div class="pdp__price"><span id="price"></span><small>5% הנחה נוספת בקופה באתר</small></div>
        ${variants.length ? `<fieldset class="variants"><legend>בחירת אפשרות</legend>${variants.map((v, i) =>
          `<button type="button" data-v="${i}" ${v.a ? '' : 'disabled'}>${esc(v.t)}</button>`).join('')}</fieldset>` : ''}
        <div class="pdp__buy">
          <div class="qty qty--lg"><button data-step="-1" aria-label="הפחתה">−</button><span id="qty">1</span><button data-step="1" aria-label="הוספה">+</button></div>
          <button class="btn btn--primary" id="buy"></button>
        </div>
        <ul class="pdp__perks">
          <li><b>משלוח חינם</b> בערבה התיכונה – מנאות הכיכר ועד פארן</li>
          <li><b>איסוף עצמי</b> ממתחם החנויות בעין יהב</li>
          <li><b>שאלה על המוצר?</b> <a href="tel:0532411774">053-2411774</a></li>
        </ul>
        ${p.d ? `<div class="pdp__desc"><h3>תיאור המוצר</h3>${esc(p.d).split('\n').map(l => `<p>${l}</p>`).join('')}</div>` : ''}
      </div>
    </div>`;

  function update() {
    const price = current ? current.p : p.price;
    const cmp = current ? current.c : null;
    const avail = current ? current.a : p.a;
    document.getElementById('price').innerHTML = fmt(price) + (cmp && cmp > price ? ` <s>${fmt(cmp)}</s>` : '');
    root.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('is-on', variants[+b.dataset.v] === current));
    const buy = document.getElementById('buy');
    buy.disabled = !avail;
    buy.textContent = avail ? `הוספה לסל · ${fmt(price * qty)}` : 'אזל מהמלאי';
    document.getElementById('qty').textContent = qty;
  }

  root.addEventListener('click', e => {
    const v = e.target.closest('[data-v]');
    if (v) { current = variants[+v.dataset.v]; update(); }
    const st = e.target.closest('[data-step]');
    if (st) { qty = Math.max(1, qty + +st.dataset.step); update(); }
    const th = e.target.closest('[data-img]');
    if (th) {
      document.getElementById('main-img').src = img(p.img[+th.dataset.img], 900);
      root.querySelectorAll('[data-img]').forEach(b => b.classList.toggle('is-on', b === th));
    }
    if (e.target.id === 'buy') addToCart(p.id, current ? current.t : '', qty);
  });
  update();

  // Related: same animal + subcategory
  const rel = (window.PRODUCTS || []).filter(x => x.id !== p.id && x.a && x.cat.some(c => c[0] === a && c[1] === s)).slice(0, 4);
  if (rel.length) {
    document.getElementById('related').innerHTML = rel.map(card).join('');
    document.getElementById('related-more').href = `${animal.file}?s=${encodeURIComponent(s)}`;
    document.getElementById('related-wrap').hidden = false;
  }
})();
