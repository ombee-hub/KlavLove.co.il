/* Homepage: "hot products" = most recently updated in-stock items, plus product counts on category cards */
(function () {
  const P = window.PRODUCTS || [];
  // 2 newest in-stock items per animal, one brand at most once, interleaved
  const fresh = P.filter(p => p.a).sort((a, b) => b.u.localeCompare(a.u));
  const seen = new Set(), per = {};
  const hot = [];
  for (const round of [0, 1]) for (const a of Object.keys(Site.ANIMALS)) {
    const p = fresh.find(x => x.cat[0] && x.cat[0][0] === a && !seen.has(x.id) && !seen.has(x.t.split(' ')[0]));
    if (p) { seen.add(p.id); seen.add(p.t.split(' ')[0]); hot.push(p); }
  }
  document.getElementById('hot').innerHTML = hot.map(Site.card).join('');

  // Customer club signup (demo — will connect to the store's mailing list)
  const club = document.getElementById('club-form');
  club.addEventListener('submit', e => {
    e.preventDefault();
    const input = club.querySelector('input');
    const msg = club.querySelector('.club__msg');
    if (!input.checkValidity() || !input.value.trim()) {
      club.className = 'club__form is-error';
      msg.textContent = 'נא להזין כתובת דואר אלקטרוני תקינה';
      input.focus();
      return;
    }
    club.className = 'club__form is-done';
    club.querySelector('.club__field').hidden = true;
    msg.textContent = 'תודה! נרשמתם למועדון הלקוחות 💛';
  });
  club.querySelector('input').addEventListener('input', () => {
    if (club.classList.contains('is-error')) { club.className = 'club__form'; club.querySelector('.club__msg').textContent = ''; }
  });

})();
