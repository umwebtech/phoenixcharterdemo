/* Phoenix Charter LLC | Blog behavior (vanilla JS, loads after main.js and experience.js)
   Blog page: topic filter and search. Article pages: contents list and share buttons. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const toast = $('.phx-toast');
  let timer;
  const notify = (text) => {
    toast.textContent = text;
    toast.classList.add('is-open');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-open'), 4500);
  };

  /* Blog page: filter by topic, by search words, or both */
  const list = $('.phx-posts');
  if (list) {
    const posts = $$('[data-post]', list), pills = $$('[data-topic]'), find = $('#phx-find'), found = $('#phx-found');
    let topic = 'all';
    const show = () => {
      const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
      const on = posts.filter((p) => (topic === 'all' || p.dataset.post === topic) && words.every((w) => p.dataset.find.includes(w)));
      const narrowed = topic !== 'all' || words.length > 0;
      posts.forEach((p) => {
        const keep = on.includes(p);
        if (keep && p.hidden) p.classList.add('is-back');
        p.hidden = !keep;
        // anything brought back by a filter shows at once instead of waiting for a scroll
        if (keep && narrowed) $$('[data-reveal]', p).forEach((el) => el.classList.add('is-in'));
      });
      $('[data-always]', list).hidden = on.length === 0;
      $('.phx-none', list).hidden = on.length > 0;
      if (narrowed) $$('[data-always] [data-reveal]', list).forEach((el) => el.classList.add('is-in'));
      pills.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
      found.textContent = narrowed ? `${on.length} ${on.length === 1 ? 'article' : 'articles'} found` : '';
    };
    pills.forEach((b) => b.addEventListener('click', () => { topic = b.dataset.topic; show(); }));
    find.addEventListener('input', show);
    find.form.addEventListener('submit', (e) => { e.preventDefault(); show(); });
    $('[data-clear]', list).addEventListener('click', () => { topic = 'all'; find.value = ''; show(); find.focus(); });
    // links such as blog.html#topic-school open the page with that topic chosen
    const fromHash = () => {
      const key = location.hash.replace('#topic-', '');
      if (pills.some((b) => b.dataset.topic === key)) { topic = key; show(); $('#articles').scrollIntoView(); }
    };
    addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* Article pages */
  const article = $('#article');
  if (!article) return;

  // contents list: closed on small screens, current section marked while reading
  const toc = $('.phx-toc'), wide = matchMedia('(min-width: 992px)');
  const fit = () => { toc.open = wide.matches; };
  wide.addEventListener('change', fit);
  fit();
  $('summary', toc).addEventListener('click', (e) => { if (wide.matches) e.preventDefault(); });
  const links = $$('a', toc), heads = links.map((a) => document.getElementById(a.hash.slice(1)));
  links.forEach((a) => a.addEventListener('click', () => { if (!wide.matches) toc.open = false; }));

  // the header's own bar shows reading progress; this marks the current heading
  let queued = false;
  const read = () => {
    queued = false;
    let at = -1;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 170) at = i; });
    if (article.getBoundingClientRect().bottom < innerHeight * 0.9) at = heads.length - 1;
    links.forEach((a, i) => { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  read();

  // share buttons need the live address, so they stay off until PHX.siteUrl is set
  $$('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    if (!PHX.siteUrl) return notify('Sharing turns on once the website is live.');
    const url = PHX.siteUrl.replace(/\/$/, '') + '/' + location.pathname.split('/').pop();
    if (b.dataset.share === 'copy') {
      try { await navigator.clipboard.writeText(url); notify('Link copied.'); } catch { notify(url); }
      return;
    }
    const to = { facebook: 'https://www.facebook.com/sharer/sharer.php?u=', linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' }[b.dataset.share];
    open(to + encodeURIComponent(url), '_blank', 'noopener');
  }));
})();
