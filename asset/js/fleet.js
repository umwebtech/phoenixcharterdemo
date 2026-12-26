/* Phoenix Charter LLC | Our Fleet behavior (vanilla JS, loads after main.js and experience.js)
   Coach finder and cabin plan. The 360-degree viewer is shared with the homepage (experience.js). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

  /* Coach finder: smallest coach that seats the group, or the type that meets a special need */
  const store = $('#phx-coach-data');
  if (store) {
    const coaches = JSON.parse(store.textContent), by = (k) => coaches.find((c) => c.key === k);
    const range = $('#phx-people'), out = $('#phx-people-out'), text = $('#phx-finder-text'), img = $('.phx-finder-img img'), link = $('#phx-finder-link'), needs = $$('[data-need]');
    const BIG = 56;
    let need = 'any', wait;
    const pick = (n) => {
      const full = by('full');
      if (need === 'access' && by('access')) return { c: by('access'), title: 'Accessible Coach', why: 'Tell us how many riders use wheelchairs. The seat count depends on how many wheelchair spaces you need.' };
      if (need === 'executive' && by('executive')) return { c: by('executive'), title: n > 30 ? 'Executive Coaches' : 'Executive Coach', why: 'Three seats in each row instead of four. Seat counts vary by layout, so we will confirm how many coaches you need.' };
      if (need === 'electric' && by('electric')) { const k = Math.ceil(n / BIG); return { c: by('electric'), title: k > 1 ? `${k} Electric Coaches` : 'Electric Coach', why: 'Up to 56 seats in each coach. Tell us your route so charging stops can be checked first.' }; }
      if (n > BIG) {
        const k = Math.ceil(n / BIG), deck = by('double');
        return { c: full, title: `${k} Full-Size Coaches`, why: `Up to ${k * BIG} seats in total.${deck && n <= deck.max ? ' One double-deck coach, with up to 81 seats, could also carry everyone.' : ''}` };
      }
      const c = ['small', 'compact', 'mid', 'full'].map(by).filter((x) => x && x.max >= n)[0] || full, free = c.max - n;
      return { c, title: c.name, why: `Seats up to ${c.max}. ${free === 0 ? 'That uses every seat, so ask us about a larger coach too.' : `That leaves ${free} ${free === 1 ? 'seat' : 'seats'} free.`}` };
    };
    const show = () => {
      const n = +range.value, p = pick(n);
      out.textContent = n;
      range.setAttribute('aria-valuetext', `${n} people`);
      link.href = `#${p.c.id}`;
      if (!img.src.endsWith(`${p.c.img}.webp`)) { img.src = `assets/img/${p.c.img}.webp`; img.alt = p.c.alt; img.classList.remove('is-new'); void img.offsetWidth; img.classList.add('is-new'); }
      // wait for the slider to rest before the suggestion is read out
      const h = $('h3', text), w = $('.phx-finder-why', text);
      clearTimeout(wait);
      wait = setTimeout(() => { if (h.textContent !== p.title) h.textContent = p.title; if (w.textContent !== p.why) w.textContent = p.why; }, 60);
    };
    range.addEventListener('input', show);
    needs.forEach((b) => b.addEventListener('click', () => { need = b.dataset.need; press(needs, b); show(); }));
    show();
  }

  /* Cabin plan: switch layouts and light up one part at a time */
  const cabin = $('.phx-cabin');
  if (cabin) {
    const tabs = $$('[data-plan]', cabin), plans = $$('[data-cabin]', cabin), spots = $$('[data-spot]', cabin), text = $('#phx-spot-text');
    const open = () => plans.find((p) => !p.hidden);
    const light = (key) => {
      const b = spots.find((s) => s.dataset.spot === key);
      if (!b) return;
      press(spots, b);
      $$('[data-part]', cabin).forEach((g) => g.classList.toggle('is-on', g.dataset.part === key));
      text.textContent = $(`[data-part="${key}"]`, open()) ? b.dataset.text : `This sample layout does not show that part. ${b.dataset.text}`;
    };
    const now = () => spots.find((s) => s.getAttribute('aria-pressed') === 'true').dataset.spot;
    tabs.forEach((b) => b.addEventListener('click', () => {
      press(tabs, b);
      plans.forEach((p) => { p.hidden = p.dataset.cabin !== b.dataset.plan; });
      light(b.dataset.plan === 'access' ? 'wheelchair' : now() === 'wheelchair' ? 'seats' : now());
    }));
    spots.forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.spot === 'wheelchair' && open().dataset.cabin !== 'access') { tabs.find((t) => t.dataset.plan === 'access').click(); return; }
      light(b.dataset.spot);
    }));
    $$('[data-part]', cabin).forEach((g) => g.addEventListener('click', () => light(g.dataset.part)));
    light('seats');
  }
})();
