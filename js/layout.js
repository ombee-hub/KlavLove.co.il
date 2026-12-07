/* Shared layout: promo bar, header, footer, cart drawer + helpers used by all pages */
(function () {
  const ANIMALS = {
    // subs = menu order + labels exactly as on klav-love.co.il
    dogs:    { name: 'כלבים',    title: 'מוצרים לכלבים',    file: 'dogs.html',    color: 'var(--red)',
               subs: ['מזון לכלבים בוגרים', 'מעדנים ושימורים לכלבים', 'מזון לגורי כלבים', 'חטיפים לכלבים', 'ציוד לכלבים', 'משחקים לכלבים', 'טיפוח כלבים'] },
    cats:    { name: 'חתולים',   title: 'מוצרים לחתולים',   file: 'cats.html',    color: 'var(--green)',
               subs: ['מזון לחתולים בוגרים', 'מעדנים ושימורים לחתולים', 'מזון לגורי חתולים', 'חטיפים לחתולים', 'ציוד לחתולים'] },
    birds:   { name: 'בעלי כנף', title: 'מוצרים לבעלי כנף', file: 'birds.html',   color: 'var(--yellow)',
               subs: ['מזון בעלי כנף', 'חטיפים בעלי כנף', 'ציוד בעלי כנף'] },
    rodents: { name: 'מכרסמים',  title: 'מוצרים למכרסמים',  file: 'rodents.html', color: 'var(--blue)',
               subs: ['מזון למכרסמים', 'חטיפים מכרסמים', 'ציוד למכרסמים'] },
  };

  const fmt = n => n.toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₪';
  // Local images are used as-is; remote Shopify CDN images get ?width= for on-the-fly resizing
  const img = (src, w) => !src ? '' : !/^https?:/.test(src) ? src : src + (src.includes('?') ? '&' : '?') + 'width=' + w;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = id => (window.PRODUCTS || []).find(p => String(p.id) === String(id));

  function card(p) {
    const a = p.cat[0] ? p.cat[0][0] : 'dogs';
    const price = p.max > p.price ? 'החל מ־' + fmt(p.price) : fmt(p.price);
    return `
      <article class="prod${p.a ? '' : ' prod--out'}" style="--c:${ANIMALS[a].color}">
        <a href="product.html?id=${p.id}" class="prod__img">
          <img src="${img(p.img[0], 400)}" alt="${esc(p.t)}" loading="lazy">
          ${p.a ? '' : '<span class="prod__tag">אזל מהמלאי</span>'}
        </a>
        <h3><a href="product.html?id=${p.id}">${esc(p.t)}</a></h3>
        <div class="prod__foot">
          <span class="price">${price}</span>
          ${p.a ? (p.v
            ? `<a class="add" href="product.html?id=${p.id}" aria-label="בחירת אפשרות">›</a>`
            : `<button class="add" data-add="${p.id}" aria-label="הוספה לסל">+</button>`) : ''}
        </div>
      </article>`;
  }

  /* ---------- Cart (localStorage, wrapped in try/catch) ---------- */
  const KEY = 'eyn-yahav-cart';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} render(); };

  function addToCart(id, variant = '', qty = 1) {
    const p = byId(id); if (!p) return;
    const v = p.v ? p.v.find(x => x.t === variant) : null;
    const line = cart.find(l => l.id === p.id && l.v === variant);
    if (line) line.q += qty;
    else cart.push({ id: p.id, v: variant, q: qty, p: v ? v.p : p.price });
    save(); openCart();
  }

  /* ---------- Markup ---------- */
  const page = document.body.dataset.page || '';
// Menu image per subcategory: an in-stock product photo from that subcategory
  const subImg = (a, s) => {
    const list = (window.PRODUCTS || []).filter(p => p.cat.some(c => c[0] === a && c[1] === s));
    const p = list.find(x => x.a) || list[0];
    return p ? p.img[0] : '';
  };
  const sub = new URLSearchParams(location.search).get('s') || '';
  const navItem = (key, a) => `
    <div class="nav__item" style="--c:${a.color}">
      <a href="${a.file}" class="nav__link${page === key ? ' is-active' : ''}">${a.name}</a>
      <button class="nav__toggle" aria-expanded="false" aria-label="תת־קטגוריות ${a.name}">
        <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="nav__menu">
        ${a.subs.map(s => `<a href="${a.file}?s=${encodeURIComponent(s)}" class="${page === key && sub === s ? 'is-on' : ''}">
          <span class="nav__thumb">${subImg(key, s) ? `<img src="${img(subImg(key, s), 200)}" alt="" loading="lazy">` : ''}</span>
          <span class="nav__label">${s}</span></a>`).join('')}
      </div>
    </div>`;

  const header = `
    <!-- Top bar + menu are one sticky unit -->
    <div class="site-top">
    <div class="promo"><div class="promo__track">
      <span class="promo__msg"><b>5% הנחה</b> למזמינים דרך האתר · ההנחה תופיע בקופה</span>
      <span class="promo__dot" aria-hidden="true"></span>
      <span class="promo__msg"><b>משלוחים חינם</b> בערבה התיכונה – מנאות הכיכר ועד פארן</span>
    </div></div>
    <!-- Header: logo on the right, menu right after it, icons on the left -->
    <header class="header">
      <div class="container header__inner">
        <button class="icon-btn burger" aria-label="תפריט" aria-expanded="false" aria-controls="nav">
          <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <a href="index.html" class="logo" aria-label="חנות חיות עין יהב – דף הבית">
          <img src="images/logo-emblem.webp" alt="" class="logo__emblem">
          <span class="logo__text"><b>חנות חיות</b><small>עין יהב</small></span>
        </a>
        <div class="header__start">
          <!-- Phone/tablet: this nav becomes the side drawer used on the studio's other sites -->
          <nav class="nav" id="nav" aria-label="ניווט ראשי">
            <div class="drawer-head">
              <a class="drawer-logo logo" href="index.html" aria-label="חנות חיות עין יהב – דף הבית">
                <img src="images/logo-emblem.webp" alt="" class="logo__emblem">
                <span class="logo__text"><b>חנות חיות</b><small>עין יהב</small></span>
              </a>
              <button class="drawer-x" type="button" aria-label="סגירת תפריט"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
            </div>
            <div class="drawer-tools">
              <form class="drawer-search" action="search.html" role="search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                <input type="search" name="q" placeholder="חיפוש מוצרים…" aria-label="חיפוש מוצרים">
              </form>
              <button type="button" class="drawer-cart" data-cart aria-label="סל קניות">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
                הסל שלי <span class="cart__count">0</span>
              </button>
            </div>
            <div class="drawer-links">
              ${Object.entries(ANIMALS).map(([k, a]) => navItem(k, a)).join('')}
              <a href="deals.html" class="nav__link${page === 'deals' ? ' is-active' : ''}" style="--c: var(--red)">מבצעים</a>
            </div>
            <div class="drawer-cta">
              <a href="contact.html" class="nav__cta${page === 'contact' ? ' is-active' : ''}">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>
                יצירת קשר
              </a>
              <div class="drawer-contact">
                <a href="tel:0532411774"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h3.5l1.8 4.5-2.3 1.5a11 11 0 0 0 6.5 6.5l1.5-2.3 4.5 1.8V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2Z"/></svg> <bdi dir="ltr">053-2411774</bdi></a>
                <a href="https://www.facebook.com/klavlove1" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg> פייסבוק</a>
              </div>
            </div>
          </nav>
          <div class="nav-scrim" hidden></div>
        </div>
        <div class="header__actions">
          <button class="icon-btn search-d" data-search aria-label="חיפוש">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>
          <button class="icon-btn cart" data-cart aria-label="סל קניות">
            <svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
            <span class="cart__count">0</span>
          </button>
        </div>
      </div>
      <form class="searchbar" action="search.html" hidden>
        <div class="container">
          <input type="search" name="q" placeholder="מה מחפשים? למשל: מזון לגורים, קולר, חול לחתול…" aria-label="חיפוש מוצרים">
          <button class="btn btn--primary" type="submit">חיפוש</button>
        </div>
      </form>
    </header>
    </div>`;

  const footer = `
    <footer class="footer">
      <div class="container footer__grid">
        <div>
          <a href="index.html" class="logo logo--light logo--lg" aria-label="חנות חיות עין יהב">
            <img src="images/logo-emblem.webp" alt="" class="logo__emblem">
            <span class="logo__text"><b>חנות חיות</b><small>עין יהב</small></span>
          </a>
          <p class="footer__about"><b>מזון, ציוד ואביזרים לבעלי חיים · ערבה</b>חנות החיות של הערבה, במתחם החנויות בעין יהב. מזון, חטיפים, ציוד ומשחקים לכלבים, לחתולים, לבעלי כנף ולמכרסמים – בחנות, או עד הבית עם משלוח חינם בערבה התיכונה, מנאות הכיכר ועד פארן.</p>
        </div>
        <div><h4>חנות</h4>${Object.entries(ANIMALS).map(([k, a]) => `<a href="${a.file}">${a.name}</a>`).join('')}<a href="deals.html">מבצעים</a></div>
        <div><h4>מידע נוסף</h4><a href="returns.html">מדיניות החזרות וביטול עסקאות</a><a href="contact.html">יצירת קשר</a></div>
        <div><h4>יצירת קשר</h4><a href="tel:0532411774">053-2411774</a><span>מתחם החנויות, עין יהב</span>
          <a href="https://www.facebook.com/klavlove1" target="_blank" rel="noopener">פייסבוק</a></div>
      </div>
      <div class="container footer__bottom">
        <span>© <bdi dir="ltr">2004–2026</bdi> כל הזכויות שמורות לחנות חיות עין יהב</span>
        <span class="footer__legal"><a href="accessibility.html">הצהרת נגישות</a><span class="footer__sep" aria-hidden="true"></span><a href="privacy.html">מדיניות פרטיות</a></span>
        <span class="credit">עיצוב ובנייה ע"י: <a href="https://ombee.co.il" target="_blank" rel="noopener" aria-label="OMBee – עיצוב גרפי ובניית אתרים"><img src="images/ombee-logo.webp" alt="OMBee" width="800" height="230" loading="lazy"></a></span>
      </div>
    </footer>
    <div class="drawer" hidden>
      <div class="drawer__scrim" data-close></div>
      <aside class="drawer__panel" role="dialog" aria-label="סל קניות">
        <div class="drawer__head"><h3>הסל שלי</h3><button class="icon-btn" data-close aria-label="סגירה">✕</button></div>
        <div class="drawer__body"></div>
        <div class="drawer__foot"></div>
      </aside>
    </div>`;

  document.getElementById('site-header').outerHTML = header;
  document.getElementById('site-footer').outerHTML = footer;

  /* ---------- Behaviour ---------- */
  const nav = document.getElementById('nav');
  const burger = document.querySelector('.burger');
  // Drawer menu (phone/tablet) — same behaviour as the studio's other sites
  const scrim = document.querySelector('.nav-scrim');
  const drawerX = nav.querySelector('.drawer-x');
  const setOpen = open => {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open);
    if (open) { scrim.hidden = false; requestAnimationFrame(() => drawerX.focus()); }
    else { setTimeout(() => { if (!document.body.classList.contains('nav-open')) scrim.hidden = true; }, 380); }
  };
  burger.addEventListener('click', () => setOpen(true));
  drawerX.addEventListener('click', () => { setOpen(false); burger.focus(); });
  scrim.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setOpen(false); burger.focus(); }
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  window.matchMedia('(min-width: 1101px)').addEventListener('change', e => e.matches && setOpen(false));
  // Dropdown toggles (tap on mobile / keyboard; desktop also opens on hover via CSS)
  nav.addEventListener('click', e => {
    const t = e.target.closest('.nav__toggle'); if (!t) return;
    const item = t.parentElement, open = !item.classList.contains('open');
    nav.querySelectorAll('.nav__item.open').forEach(i => { i.classList.remove('open'); i.querySelector('.nav__toggle').setAttribute('aria-expanded', false); });
    item.classList.toggle('open', open); t.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav__item')) nav.querySelectorAll('.nav__item.open').forEach(i => i.classList.remove('open'));
  });

  const sb = document.querySelector('.searchbar');
  document.querySelectorAll('[data-search]').forEach(b => b.addEventListener('click', () => {
    sb.hidden = !sb.hidden; if (!sb.hidden) sb.querySelector('input').focus();
  }));

  const drawer = document.querySelector('.drawer');
  const openCart = () => { drawer.hidden = false; document.body.style.overflow = 'hidden'; };
  const closeCart = () => { drawer.hidden = true; document.body.style.overflow = ''; };
  document.querySelectorAll('[data-cart]').forEach(b => b.addEventListener('click', () => { document.body.classList.remove('nav-open'); openCart(); }));
  drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCart(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

  function render() {
    const count = cart.reduce((s, l) => s + l.q, 0);
    document.querySelectorAll('.cart__count').forEach(c => { c.textContent = count; });
    const body = drawer.querySelector('.drawer__body');
    const foot = drawer.querySelector('.drawer__foot');
    if (!cart.length) {
      body.innerHTML = '<p class="drawer__empty">הסל ריק כרגע 🐾</p>';
      foot.innerHTML = '<a href="index.html#categories" class="btn btn--ghost">המשך לקניות</a>';
      return;
    }
    body.innerHTML = cart.map((l, i) => {
      const p = byId(l.id); if (!p) return '';
      return `<div class="line">
        <img src="${img(p.img[0], 120)}" alt="">
        <div class="line__info"><a href="product.html?id=${p.id}">${esc(p.t)}</a>${l.v ? `<small>${esc(l.v)}</small>` : ''}
          <div class="qty"><button data-q="${i}" data-d="-1" aria-label="הפחתה">−</button><span>${l.q}</span><button data-q="${i}" data-d="1" aria-label="הוספה">+</button></div>
        </div>
        <b>${fmt(l.p * l.q)}</b>
      </div>`;
    }).join('');
    const sum = cart.reduce((s, l) => s + l.p * l.q, 0);
    foot.innerHTML = `
      <div class="sum"><span>סה״כ</span><b>${fmt(sum)}</b></div>
      <div class="sum sum--disc"><span>5% הנחת אתר</span><b>−${fmt(sum * .05)}</b></div>
      <button class="btn btn--primary" onclick="alert('כאן יתחבר תהליך התשלום של החנות')">לקופה · ${fmt(sum * .95)}</button>`;
  }
  drawer.addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const l = cart[+b.dataset.q]; l.q += +b.dataset.d;
    if (l.q <= 0) cart.splice(+b.dataset.q, 1);
    save();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    addToCart(b.dataset.add);
  });
  render();

  window.Site = { ANIMALS, fmt, img, esc, card, byId, addToCart };
})();
