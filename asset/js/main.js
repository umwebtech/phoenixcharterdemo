/* Phoenix Charter LLC | Homepage behavior (vanilla JS, needs bootstrap.bundle)
   ---------------------------------------------------------------------------
   SETTINGS: paste live values here. While a value is empty, that action stays
   disabled and shows the visitor a short notice instead.                     */
const PHX = {
  quoteUrl: '',        // third-party booking URL for every "Request a Quote" button
  videoUrl: 'assets/video/phoenix-charter-film.mp4', // or an embed URL (YouTube, Vimeo)
  contactEndpoint: '', // URL that receives the Contact Us form (POST)
  mapUrl: '',          // Google Maps embed URL for the Contact page, once the address is confirmed
  newsletterEndpoint: '', // URL that receives newsletter sign-ups (POST)
  siteUrl: '',         // live website address, for example https://www.example.com. Turns on the blog share buttons
  showSlots: true,     // false hides every "to be added" credential, partner and review slot
  reviewAutoplay: 7000 // milliseconds between reviews, 0 turns autoplay off
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Toast notice */
  const toast = $('.phx-toast');
  let timer;
  const notify = (text) => {
    toast.textContent = text;
    toast.classList.add('is-open');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-open'), 4500);
  };

  /* Request a Quote: redirect stays off until PHX.quoteUrl is set */
  const requestQuote = () => {
    if (PHX.quoteUrl) window.location.assign(PHX.quoteUrl);
    else notify('Online quote requests are opening soon.');
  };
  $$('[data-quote]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); requestQuote(); }));

  /* Forms */
  const valid = (form) => {
    let first;
    $$('[required]', form).forEach((f) => {
      const ok = f.checkValidity();
      f.classList.toggle('is-invalid', !ok);
      f.setAttribute('aria-invalid', String(!ok));
      const note = document.getElementById(f.id + '-error');
      if (note) note.textContent = ok ? '' : f.validity.typeMismatch ? 'Please enter a valid email address.' : 'Please fill in this field.';
      if (!ok && !first) first = f;
    });
    first?.focus();
    return !first;
  };
  $$('form').forEach((form) => form.addEventListener('input', (e) => {
    if (e.target.checkValidity?.()) { e.target.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); const note = document.getElementById(e.target.id + '-error'); if (note) note.textContent = ''; }
  }));
  const wire = (form, endpoint, done, pending) => form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!valid(form)) return notify('Please complete the highlighted fields.');
    if (!endpoint) return notify(pending);
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(form) });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      notify(done);
    } catch { notify('Something went wrong. Please try again.'); }
  });
  $('#phx-quote-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (valid(e.target)) requestQuote(); else notify('Please complete the highlighted fields.');
  });
  wire($('#phx-contact-form'), PHX.contactEndpoint, 'Thank you. Your inquiry has been sent.', 'Online inquiries are opening soon. Your message was not sent.');
  wire($('#phx-newsletter-form'), PHX.newsletterEndpoint, 'Thank you for subscribing.', 'Newsletter sign-up is opening soon.');

  /* Trip date cannot be in the past (uses the visitor's local date) */
  const date = $('#phx-date');
  if (date) {
    const n = new Date();
    date.min = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  }

  /* Links and pages that are not live yet */
  $$('[data-soon]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); notify(el.dataset.soon); }));

  /* Contact page map: the drawn map stays until a Google Maps embed URL is set */
  const map = $('.phx-map');
  if (map && PHX.mapUrl) {
    const el = document.createElement('iframe');
    Object.assign(el, { src: PHX.mapUrl, title: 'Phoenix Charter location', loading: 'lazy', referrerPolicy: 'no-referrer-when-downgrade' });
    map.replaceChildren(el);
  }

  /* Video lightbox */
  const video = $('#phx-video-modal');
  video?.addEventListener('show.bs.modal', () => {
    if (!PHX.videoUrl) return;
    const file = /\.mp4($|\?)/.test(PHX.videoUrl);
    const el = document.createElement(file ? 'video' : 'iframe');
    el.src = PHX.videoUrl;
    if (file) { el.controls = true; el.autoplay = true; el.muted = true; el.playsInline = true; } else { el.allow = 'autoplay; fullscreen'; el.title = 'Phoenix Charter video'; }
    $('.phx-video-frame', video).replaceChildren(el);
  });
  video?.addEventListener('hidden.bs.modal', () => { if (PHX.videoUrl) $('.phx-video-frame', video).replaceChildren(); });

  /* Header shadow, plus closing the mobile menu after a jump */
  const header = $('.phx-header');
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const menu = $('#phx-menu');
  $$('a[href^="#"]:not([data-bs-toggle="dropdown"])', menu).forEach((a) => a.addEventListener('click', () => {
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

  /* Scroll reveals */
  const items = $$('[data-reveal]');
  if (!('IntersectionObserver' in window)) return items.forEach((el) => el.classList.add('is-in'));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    io.unobserve(en.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => io.observe(el));
})();
