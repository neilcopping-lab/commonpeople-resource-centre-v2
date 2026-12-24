{
  const top = document.querySelector('.top');
  const onScroll = () => {
    if (top) top.classList.toggle('scrolled', scrollY > 8);
    const t = document.querySelector('.totop');
    if (t) {
      t.classList.toggle('show', scrollY > 600);
      const h = document.documentElement.scrollHeight - innerHeight;
      const c = t.querySelector('circle.p');
      if (c && h > 0) c.style.strokeDashoffset = String(176 - 176 * (scrollY / h));
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = document.querySelector('.burger'), menu = document.querySelector('.menu');
  if (burger && menu) burger.addEventListener('click', () => {
    const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  document.querySelectorAll('.dd>button').forEach(b => {
    b.addEventListener('click', e => {
      e.stopPropagation();
      const d = b.parentElement, o = !d.classList.contains('open');
      document.querySelectorAll('.dd.open').forEach(x => x.classList.remove('open'));
      d.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  });
  document.addEventListener('click', () => document.querySelectorAll('.dd.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.dd.open').forEach(x => x.classList.remove('open')); });

  const tt = document.querySelector('.totop');
  if (tt) tt.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = el => {
    const end = parseFloat(el.dataset.to), pre = el.dataset.pre || '', dur = 1200; let s = null;
    if (reduce) { el.textContent = pre + end; return; }
    const step = ts => { s = s || ts; const p = Math.min(1, (ts - s) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3))); el.textContent = pre + v; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-to]').forEach(count);
      io.unobserve(e.target);
    }), { threshold: .15 });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
  } else document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));

  const tabs = document.querySelectorAll('.tabs [role=tab]');
  const select = b => {
    tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.tabpanel').forEach(p => { p.hidden = p.id !== b.getAttribute('aria-controls'); });
    const img = document.querySelector('.fix .shot img');
    if (img && b.dataset.img) { img.src = b.dataset.img; img.alt = b.dataset.alt || ''; }
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); select(n);
    });
  });
}
