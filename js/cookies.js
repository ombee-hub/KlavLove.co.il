/* ──────────────────────────────────────────────
   חנות חיות עין יהב — באנר עוגיות (Cookie Consent)
   רחב, בתחתית המסך, בצבעי האתר: שחור עם פס בצבעי הלוגו.
   מוצג רק בדף הבית, ומופיע מחדש בכל כניסה חדשה לאתר
   (נשמר ב-sessionStorage — לא חוזר תוך אותה גלישה לאחר בחירה).
────────────────────────────────────────────── */
(function () {
  "use strict";
  var KEY = 'klav-cookie';

  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  var COOKIE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5h.01"/><path d="M16 15.5h.01"/><path d="M12 12h.01"/><path d="M7 14h.01"/><path d="M17 9h.01"/></svg>';

  var style = document.createElement('style');
  style.textContent = `
.klav-cookie{position:fixed;left:50%;bottom:18px;z-index:9998;direction:rtl;
  width:calc(100% - 44px);max-width:880px;
  font-family:'Assistant',sans-serif;color:#fff;
  background:linear-gradient(120deg,#111111 0%,#262626 100%);
  border:1px solid rgba(245,217,10,.4);border-top:0;overflow:hidden;border-radius:14px;
  box-shadow:0 16px 46px rgba(17,17,17,.45);
  transform:translate(-50%,170%);transition:transform .45s cubic-bezier(.4,0,.2,1)}
.klav-cookie::before{content:"";position:absolute;inset:0 0 auto;height:4px;background:linear-gradient(90deg,#2f5bd3 0 25%,#e0262b 0 50%,#23a538 0 75%,#f5d90a 0)}
.klav-cookie.show{transform:translate(-50%,0)}
.klav-cookie-in{max-width:960px;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:16px;
  padding:10px 22px;flex-wrap:wrap}
.klav-cookie-ico{flex:none;display:flex;align-items:center;justify-content:center;color:#f5d90a}
.klav-cookie-ico svg{width:26px;height:26px}
.klav-cookie-txt{flex:0 1 auto;min-width:0;font-size:13.5px;line-height:1.5;color:#e8e2d6}
.klav-cookie-txt b{color:#fff;font-weight:700}
.klav-cookie-txt a{color:#f5d90a;font-weight:700;text-decoration:underline;text-underline-offset:2px}
.klav-cookie-txt a:hover{color:#ffe55c}
.klav-cookie-actions{flex:none;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.klav-cookie-btn{font-family:'Assistant',sans-serif;font-weight:700;font-size:13.5px;cursor:pointer;
  border-radius:8px;padding:8px 18px;border:1.6px solid transparent;transition:transform .2s,box-shadow .2s,background .2s,color .2s}
.klav-cookie-btn:focus-visible{outline:3px solid #f5d90a;outline-offset:2px}
.klav-cookie-accept{background:#f5d90a;color:#111111;box-shadow:0 6px 18px rgba(245,217,10,.25)}
.klav-cookie-accept:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(245,217,10,.4)}
.klav-cookie-reject{background:transparent;color:#e8e2d6;border-color:rgba(255,255,255,.28)}
.klav-cookie-reject:hover{background:rgba(255,255,255,.1);border-color:#2f5bd3;color:#fff}
@media(max-width:620px){
  .klav-cookie-in{gap:14px;padding:16px}
  .klav-cookie-ico{display:none}
  .klav-cookie-actions{width:100%}
  .klav-cookie-btn{flex:1 1 auto;text-align:center}
}
/* keep clear of the accessibility button (bottom-left) when the banner spans the screen */
@media(max-width:1000px){.klav-cookie{bottom:86px}}
@media(prefers-reduced-motion:reduce){.klav-cookie{transition:none}}
`;
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.className = 'klav-cookie';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-live', 'polite');
  bar.setAttribute('aria-label', 'הודעת שימוש בעוגיות');
  bar.innerHTML = `
<div class="klav-cookie-in">
  <div class="klav-cookie-ico">${COOKIE_ICON}</div>
  <div class="klav-cookie-txt">
    אתר זה משתמש בעוגיות (Cookies) כדי לשפר את חוויית הגלישה שלך. לפרטים נוספים ניתן לעיין ב<a href="page.html?p=privacy">מדיניות הפרטיות</a>.
  </div>
  <div class="klav-cookie-actions">
    <button type="button" class="klav-cookie-btn klav-cookie-accept">מאשר/ת</button>
    <button type="button" class="klav-cookie-btn klav-cookie-reject">ביטול</button>
  </div>
</div>`;

  function mount() {
    document.body.appendChild(bar);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bar.classList.add('show'); });
    });

    function choose(val) {
      try { sessionStorage.setItem(KEY, val); } catch (e) {}
      bar.classList.remove('show');
      setTimeout(function () { bar.remove(); }, 450);
    }
    bar.querySelector('.klav-cookie-accept').addEventListener('click', function () { choose('all'); });
    bar.querySelector('.klav-cookie-reject').addEventListener('click', function () { choose('essential'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
