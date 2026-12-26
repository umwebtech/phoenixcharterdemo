/* Phoenix Charter LLC | Motion and interactive scenes (vanilla JS)
   Loads after main.js and reads its PHX settings. Everything animates with
   transforms, runs from one frame loop, and sleeps while it is off screen.  */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  if (!PHX.showSlots) document.documentElement.classList.add('phx-hide-slots');

  /* ---- One frame loop, shared by every scene ---- */
  const scenes = new Set();
  let last = 0, running = false;
  const frame = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    scenes.forEach((fn) => fn(dt, t));
    running = scenes.size > 0;
    if (running) requestAnimationFrame(frame);
  };
  const play = (fn, on) => {
    if (on) scenes.add(fn); else scenes.delete(fn);
    if (scenes.size && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  };
  const whenSeen = (el, cb, margin = '0px') => {
    const io = new IntersectionObserver((e) => cb(e[e.length - 1].isIntersecting), { rootMargin: margin });
    io.observe(el);
  };

  /* ---- Headlines: each word slides up in turn ---- */
  const splitWords = (el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/).map((w) => {
          if (!w.trim()) return document.createTextNode(w);
          const o = document.createElement('span'), s = document.createElement('span');
          o.className = 'w'; s.textContent = w; s.style.setProperty('--i', i++); o.append(s);
          return o;
        });
        n.replaceWith(...parts);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
  };
  if (!calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.35 });
    $$('[data-words]').forEach((el) => { splitWords(el); io.observe(el); });
  }
  /* cards: drop entrance delays once they have arrived, so hovers feel instant */
  $$('[data-reveal=curtain]').forEach((el) => new MutationObserver((_, mo) => {
    if (el.classList.contains('is-in')) { mo.disconnect(); setTimeout(() => el.classList.add('is-done'), 1700); }
  }).observe(el, { attributes: true, attributeFilter: ['class'] }));

  /* ---- Hero film: loads after the still image, sleeps off screen ---- */
  const film = $('.phx-film');
  if (film) {
    const v = $('video', film), btn = $('.phx-film-toggle', film.parentElement);
    let held = false;
    const light = navigator.connection?.saveData;
    if (!calm && !light) {
      const start = () => {
        v.src = innerWidth < 768 ? v.dataset.small : v.dataset.large;
        v.addEventListener('playing', () => film.classList.add('is-playing'), { once: true });
        whenSeen(film, (on) => { if (on && !held) v.play().catch(() => {}); else v.pause(); });
      };
      if (document.readyState === 'complete') start(); else addEventListener('load', start);
    } else btn.hidden = true;
    btn.addEventListener('click', () => {
      held = !held;
      btn.setAttribute('aria-pressed', String(held));
      btn.setAttribute('aria-label', held ? 'Play background film' : 'Pause background film');
      if (held) v.pause(); else v.play().catch(() => {});
    });
  }

  /* ---- Rotating words in the hero sentence ---- */
  const swap = $('.phx-swap');
  if (swap && !calm) {
    const w = [...swap.children];
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      const out = w[k]; k = (k + 1) % w.length;
      w.forEach((x) => x.classList.remove('is-off'));
      out.classList.replace('is-on', 'is-off'); w[k].classList.add('is-on');
    }, 2600);
  }

  /* ---- Swap pickup and destination ---- */
  $('.phx-ends button')?.addEventListener('click', (e) => {
    const a = $('#phx-from'), b = $('#phx-to');
    [a.value, b.value] = [b.value, a.value];
    e.currentTarget.classList.toggle('is-turned');
  });

  /* ---- Sliding text band: picks up speed as the visitor scrolls ---- */
  const band = $('.phx-band-track');
  if (band && !calm) {
    band.append(...[1, 2].map(() => { const c = band.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; }));
    let x = 0, boost = 0, y = scrollY;
    const run = (dt) => {
      boost += (Math.abs(scrollY - y) * 6 - boost) * 0.08; y = scrollY;
      const w = band.firstElementChild.offsetWidth;
      x = (x + (54 + Math.min(boost, 420)) * dt) % w;
      band.style.transform = `translate3d(${-x}px,0,0)`;
    };
    whenSeen(band, (on) => play(run, on));
  }

  /* ---- Scroll progress, image panning and parallax ---- */
  const bar = $('.phx-progress'), pans = $$('[data-pan]'), drifts = calm ? [] : $$('[data-drift]');
  const live = new Set();
  if (!calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))), { rootMargin: '15% 0px' });
    [...pans, ...drifts].forEach((el) => io.observe(el.hasAttribute('data-pan') ? el.parentElement : el));
  }
  const dock = $('.phx-dock'), hero = $('.phx-hero, .phx-banner'), final = $('.phx-final, .phx-cta') || $('.phx-footer'), writing = $('#contact-form');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
    pans.forEach((el) => {
      const box = el.parentElement;
      if (!live.has(box)) return;
      const r = box.getBoundingClientRect(), p = clamp((vh - r.top) / (vh + r.height));
      el.style.transform = `translate3d(0,${(-Math.max(0, el.offsetHeight - r.height) * p).toFixed(1)}px,0)`;
    });
    drifts.forEach((el) => {
      if (!live.has(el) || innerWidth < 992) { el.style.translate = 'none'; el._d = 0; return; }
      const r = el.getBoundingClientRect(), off = (r.top + r.height / 2 - vh / 2) - (el._d || 0);
      el._d = off * +el.dataset.drift;
      el.style.translate = `0 ${el._d.toFixed(1)}px`;
    });
    if (film && !calm && scrollY < hero.offsetHeight && innerWidth > 991) $('.phx-film-in', film).style.transform = `translate3d(0,${(scrollY * 0.16).toFixed(1)}px,0) scale(${(1 + scrollY * 0.00006).toFixed(4)})`;
    dock?.classList.toggle('is-up', scrollY > hero.offsetHeight * 0.9 && final.getBoundingClientRect().top > vh * 0.85
      && !(writing && writing.getBoundingClientRect().bottom > vh * 0.3));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
  ask();

  /* ---- Menu highlight follows the section in view ---- */
  const links = $$('.phx-nav > li > .nav-link[href^="#"], .phx-nav > li > .nav-link[data-spy]');
  const aim = (a) => a.dataset.spy || a.getAttribute('href');
  const spots = links.map((a) => $(aim(a))).filter((s) => s && s.tagName === 'SECTION');
  const spy = () => {
    if (!spots.length) return; // inner pages keep their own highlighted link
    const now = spots.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4 && s.getBoundingClientRect().bottom > innerHeight * 0.4).pop();
    const id = now ? '#' + now.id : scrollY < hero.offsetHeight ? '#main' : '';
    links.forEach((a) => {
      const on = aim(a) === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  let spyTimer;
  addEventListener('scroll', () => { if (!spyTimer) spyTimer = setTimeout(() => { spyTimer = 0; spy(); }, 120); }, { passive: true });
  spy();

  /* ---- Sliders: native scrolling, with buttons, dots and optional autoplay ---- */
  $$('[data-rail]').forEach((wrap) => {
    const rail = $('.phx-rail', wrap), [prev, next] = $$('[data-go]', wrap), dots = $('.phx-rail-dots', wrap), hold = $('[data-hold]', wrap);
    const kids = () => [...rail.children].filter((c) => c.offsetWidth);
    const step = () => { const k = kids(); return k[1] ? k[1].offsetLeft - k[0].offsetLeft : rail.clientWidth; };
    const pages = () => Math.max(1, Math.round((rail.scrollWidth - rail.clientWidth) / step()) + 1);
    const at = () => (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4 ? pages() - 1 : Math.round(rail.scrollLeft / step()));
    const go = (n) => rail.scrollTo({ left: n * step(), behavior: calm ? 'auto' : 'smooth' });
    const loop = wrap.hasAttribute('data-loop');
    const sync = () => {
      const n = pages(), i = at();
      if (dots.children.length !== n) dots.replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
      [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i));
      if (!loop) { prev.disabled = i === 0; next.disabled = i === n - 1; }
    };
    const move = (d) => { const n = pages(); go(loop ? (at() + d + n) % n : clamp(at() + d, 0, n - 1)); };
    prev.addEventListener('click', () => { stop(); move(-1); });
    next.addEventListener('click', () => { stop(); move(1); });
    rail.addEventListener('scroll', sync, { passive: true });
    rail.addEventListener('keydown', (e) => {
      if (e.target !== rail) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); move(-1); }
    });
    addEventListener('resize', sync);
    let timer, seen = false, off = !loop || calm || !PHX.reviewAutoplay;
    const tick = () => { clearInterval(timer); if (!off && seen) timer = setInterval(() => { if (!wrap.matches(':hover,:focus-within') && !document.hidden) move(1); }, PHX.reviewAutoplay); };
    function stop() { off = true; clearInterval(timer); hold?.setAttribute('aria-pressed', 'true'); hold?.setAttribute('aria-label', 'Play reviews'); }
    if (hold) {
      hold.hidden = off;
      hold.addEventListener('click', () => { if (off) { off = false; hold.setAttribute('aria-pressed', 'false'); hold.setAttribute('aria-label', 'Pause reviews'); tick(); } else stop(); });
    }
    if (loop) { whenSeen(rail, (on) => { seen = on; tick(); }); rail.addEventListener('pointerdown', stop); }
    sync();
  });

  /* ---- 360-degree coach viewer ---- */
  const stage = $('.phx-stage');
  if (stage) {
    const cv = $('canvas', stage), cx = cv.getContext('2d'), range = $('.phx-range', stage), N = 36;
    const shots = Array(N);
    let pos = 0, want = 0, spin = 0, touched = false, ready = 0, shown = -1, seen = false;
    const draw = () => {
      const k = ((Math.round(pos) % N) + N) % N;
      if (k === shown || !shots[k]?.complete || !shots[k].naturalWidth) return;
      shown = k;
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(shots[k], 0, 0, cv.width, cv.height);
      range.value = k;
      range.setAttribute('aria-valuetext', `${k * 10} degrees`);
      stage.style.setProperty('--turn', `${k * 10 - 13}deg`);
    };
    const turn = (dt) => {
      if (spin > 0 && !touched) { spin = Math.max(0, spin - dt / 4.2); const e = 1 - spin; pos = want = N * (e < 0.5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2); }
      else pos += (want - pos) * Math.min(1, dt * 11);
      draw();
    };
    let asked = false;
    whenSeen(stage, (on) => {
      if (!on || asked) return;
      asked = true;
      for (let i = 0; i < N; i++) {
        const im = new Image();
        im.onload = () => {
          if (i === 0) { draw(); $('img', stage).style.visibility = 'hidden'; }
          if (++ready === N && !calm && !touched) { spin = 1; play(turn, seen); }
        };
        im.src = `${stage.dataset.frames}${String(i).padStart(2, '0')}.webp`;
        shots[i] = im;
      }
    }, '700px');
    whenSeen(stage, (on) => { seen = on; play(turn, on); }, '-18% 0px');
    let x0 = null, p0 = 0;
    cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; p0 = pos; want = pos; touched = true; cv.setPointerCapture(e.pointerId); cv.classList.add('is-held'); });
    cv.addEventListener('pointermove', (e) => { if (x0 !== null) want = p0 - (e.clientX - x0) / stage.clientWidth * N * 1.15; });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { x0 = null; cv.classList.remove('is-held'); }));
    range.addEventListener('input', () => { touched = true; const c = ((want % N) + N) % N; want += +range.value - c; pos = want; draw(); });
  }

  /* ---- Richmond to Raleigh journey ---- */
  const trip = $('.phx-journey');
  if (trip) {
    const bus = $('.phx-bus', trip), wheels = $$('.phx-wheel', trip), base = $('.base', trip), line = $('.live', trip), dot = $('.phx-dot', trip), route = $('.phx-route', trip);
    const layers = [['.phx-near', 1], ['.phx-far', 0.34], ['.phx-dashes', 1.3]].map(([s, k]) => [$(s, trip), k]);
    let north = false, p = 0, goal = 0, road = 0, W = 0, B = 0, len = 0;
    const size = () => {
      W = trip.clientWidth; B = bus.clientWidth;
      const w = route.clientWidth, h = route.clientHeight;
      const d = `M12 ${h * 0.46} C ${w * 0.2} ${h * 0.02}, ${w * 0.32} ${h * 0.86}, ${w * 0.5} ${h * 0.44} S ${w * 0.8} ${h * 0.04}, ${w - 12} ${h * 0.46}`;
      base.setAttribute('d', d); line.setAttribute('d', d);
      len = line.getTotalLength();
      line.style.strokeDasharray = `${len} ${len}`;
      place();
    };
    function place() {
      bus.style.transform = `translate3d(${(W * 0.015 + p * (W * 0.97 - B)).toFixed(1)}px,0,0)`;
      line.style.strokeDashoffset = north ? -len * p : len * (1 - p);
      const q = line.getPointAtLength(len * p);
      dot.style.transform = `translate(${q.x}px,${q.y}px)`;
    }
    const drive = (dt) => {
      const r = trip.getBoundingClientRect(), s = clamp(((innerHeight - r.top) / (innerHeight + r.height) - 0.2) / 0.56);
      goal = north ? 1 - s : s;
      p += (goal - p) * Math.min(1, dt * 2.6);
      const dir = north ? -1 : 1;
      road += dir * dt * W * 0.2;
      layers.forEach(([el, k]) => { el.style.backgroundPosition = `${(-road * k).toFixed(1)}px 100%`; });
      const turn = (road + p * (W * 0.97 - B)) / (B * 0.0343) * 57.3;
      wheels.forEach((w) => { w.style.transform = `rotate(${(turn % 360).toFixed(1)}deg)`; });
      place();
    };
    $$('.phx-ways button').forEach((b) => b.addEventListener('click', () => {
      north = b.dataset.way === 'north';
      trip.dataset.way = b.dataset.way;
      $$('.phx-ways button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (calm) { p = north ? 0 : 1; place(); }
    }));
    addEventListener('resize', size);
    size();
    // Locations page: any two cities can be the start and the finish
    const from = $('#phx-route-from'), to = $('#phx-route-to');
    if (from && to) {
      const last = { from: from.value, to: to.value };
      const text = (el) => el.selectedOptions[0].textContent;
      const show = (changed) => {
        if (from.value === to.value) { // picking the same city twice trades places
          if (changed === from) to.value = last.from; else from.value = last.to;
        }
        last.from = from.value; last.to = to.value;
        const stops = $$('.phx-stop b', trip), a = from.selectedOptions[0].dataset.state, b = to.selectedOptions[0].dataset.state;
        stops[0].textContent = text(from); stops[1].textContent = text(to);
        $('.phx-city-a use', trip).setAttribute('href', `#sky-${from.value}`);
        $('.phx-city-b use', trip).setAttribute('href', `#sky-${to.value}`);
        $('.phx-line-mark', trip).textContent = a === b ? { VA: 'Virginia', NC: 'North Carolina' }[a] : `${a} | ${b}`;
        const line = `${text(from)} to ${text(to)}`;
        $('#phx-route-text').textContent = line;
        trip.setAttribute('aria-label', `Animated scene of a Phoenix Charter coach driving from ${line}`);
        if (!calm) { p = 0; place(); }
      };
      from.addEventListener('change', () => show(from));
      to.addEventListener('change', () => show(to));
      $('#phx-route-swap').addEventListener('click', () => { [from.value, to.value] = [to.value, from.value]; show(from); });
      show(from);
    }
    if (calm) { p = 0.5; place(); } else whenSeen(trip, (on) => play(drive, on));
  }

  /* ---- Locations map ---- */
  const atlas = $('.phx-atlas');
  if (atlas) {
    const picks = $$('[data-city]');
    const choose = (city) => {
      atlas.dataset.on = city;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.city === city)));
      $$('[data-route]', atlas).forEach((r) => r.classList.toggle('is-on', r.dataset.route === city));
      $$('[data-note]', atlas).forEach((n) => { n.hidden = n.dataset.note !== city; });
    };
    picks.forEach((b) => b.addEventListener('click', () => {
      choose(b.dataset.city);
      // on phones the list sits below the map, so bring the map back into view
      if (b.closest('.phx-cities') && innerWidth < 992) atlas.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }));
  }
})();
