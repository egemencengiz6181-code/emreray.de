// E-RAIL — progressive enhancement. The site works without JavaScript.
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: solid after scrolling past the top */
  const hdr = $('[data-hdr]');
  if (hdr && !body.classList.contains('is-solid')) {
    const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 40);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* mobile menu */
  const burger = $('[data-burger]'), menu = $('[data-menu]');
  if (burger && menu) {
    const set = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      body.classList.toggle('menu-open', open);
    };
    burger.addEventListener('click', () => set(menu.hidden));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); burger.focus(); } });
    matchMedia('(min-width: 1101px)').addEventListener('change', (e) => e.matches && set(false));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
  }

  /* remember language choice for the root redirect */
  $$('.lang a[hreflang], .nf__langs a[hreflang]').forEach((a) =>
    a.addEventListener('click', () => { try { localStorage.setItem('erail-lang', a.hreflang); } catch (_) {} }));

  /* hero video: respect reduced motion */
  const video = $('[data-hero-video]');
  if (video && reduced) { video.removeAttribute('autoplay'); video.pause(); }

  /* number counters */
  const count = (el) => {
    const target = Number(el.dataset.count), nf = new Intl.NumberFormat(el.dataset.locale || 'de');
    if (reduced || !target) return;
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = nf.format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = nf.format(0);
    requestAnimationFrame(step);
  };

  /* reveal on scroll (+ start counters when visible) */
  const items = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      // gentle stagger for siblings that appear together
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 80}ms`;
      el.classList.add('is-in');
      $$('[data-count]', el).forEach(count);
      io.unobserve(el);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  /* services subnav: highlight the section in view */
  const subnav = $('[data-subnav]');
  if (subnav && 'IntersectionObserver' in window) {
    const links = $$('a[href^="#"]', subnav);
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-active'));
      const a = map.get(en.target.id);
      if (a) { a.classList.add('is-active'); a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' }); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* contact form → opens the visitor's mail app (no data stored on a server) */
  const form = $('[data-form]');
  if (form) {
    const fields = $$('[required]', form);
    const showErr = (el, on) => {
      const wrap = el.closest('.field, .check');
      wrap.classList.toggle('has-error', on);
      let msg = $('.err', wrap);
      if (on && !msg) { msg = document.createElement('span'); msg.className = 'err'; msg.id = `err-${el.name}`; wrap.appendChild(msg); }
      if (msg) msg.textContent = on ? el.dataset.err : '';
      on ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
      if (on) el.setAttribute('aria-describedby', `err-${el.name}`);
    };
    const valid = (el) => (el.type === 'checkbox' ? el.checked : el.checkValidity() && el.value.trim() !== '');
    fields.forEach((el) => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      if (el.closest('.has-error')) showErr(el, !valid(el));
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      fields.forEach((el) => { const bad = !valid(el); showErr(el, bad); if (bad && !first) first = el; });
      if (first) { first.focus(); return; }
      const d = new FormData(form), labels = {};
      $$('.field', form).forEach((f) => { const i = $('input, select, textarea', f); if (i) labels[i.name] = $('span', f).textContent; });
      const lines = ['name', 'company', 'email', 'phone', 'topic']
        .filter((k) => (d.get(k) || '').trim())
        .map((k) => `${labels[k]}: ${d.get(k).trim()}`);
      const text = `${lines.join('\n')}\n\n${d.get('message').trim()}`;
      const subject = `${form.dataset.subject}${d.get('topic') ? ` – ${d.get('topic')}` : ''}`;
      location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      const ok = $('.form__ok', form);
      if (ok) ok.hidden = false;
    });
  }
})();
