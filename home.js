(() => {
  const home = document.querySelector('.home'); if (!home) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = window.BG_PRODUCTS || [], K = window.BG_KITS || [];
  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const byId = id => P.find(p => p.id === id);
  const cheapest = p => p.v.filter(v => v[2] != null).sort((a, b) => a[2] - b[2])[0];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  requestAnimationFrame(() => home.classList.add('ready'));

  // Preços vindos do catálogo
  document.querySelectorAll('.h-price[data-id]').forEach(el => {
    const p = byId(el.dataset.id), v = p && cheapest(p);
    el.innerHTML = v ? `A partir de <b>${brl(v[2])}</b> no Pix${v[3] ? ` <small>ou 12x de ${brl(v[3] / 12)}</small>` : ''}` : '';
  });
  // Menor preço de cada categoria
  document.querySelectorAll('.h-cat[data-cats]').forEach(el => {
    const cats = el.dataset.cats.split(',');
    const list = P.filter(p => cats.includes(p.cat));
    const min = list.map(cheapest).filter(Boolean).sort((a, b) => a[2] - b[2])[0];
    el.querySelector('.h-cat-price').innerHTML = min ? `${list.length} modelos · a partir de <b>${brl(min[2])}</b> no Pix` : '';
  });
  document.querySelectorAll('.h-kit[data-kit]').forEach(el => {
    const k = K.find(x => x.id === el.dataset.kit); if (!k) return;
    let pix = 0, desc = 0;
    for (const it of k.itens) {
      if (it.acc) { pix += it.pix; desc += it.pix * k.desc; continue; }
      const list = (it.ids ? it.ids.map(byId) : P.filter(p => p.cat === it.cat)).filter(Boolean);
      const best = list.map(cheapest).filter(Boolean).sort((a, b) => a[2] - b[2])[0]; if (!best) continue;
      pix += best[2]; desc += best[4] != null ? Math.min(best[2] * k.desc, best[4]) : best[2] * k.desc;
    }
    el.querySelector('.h-kit-price').innerHTML = `A partir de <b>${brl(pix - desc)}</b> no Pix · economize ${Math.round(k.desc * 100)}%`;
  });

  // Cartões animam quando aparecem
  const cards = document.querySelectorAll('.h-kit, .h-cat');
  if (reduce || !('IntersectionObserver' in window)) cards.forEach(k => k.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .3 });
    cards.forEach(k => io.observe(k));
  }
  if (reduce) return;

  const hero = document.querySelector('.h-hero');
  const items = [...document.querySelectorAll('.h-it')];
  const launch = document.querySelector('.h-launch');
  const slides = [...document.querySelectorAll('.h-slide')];
  const shots = [...document.querySelectorAll('.h-shot')];
  const dots = [...document.querySelectorAll('.h-dots span')];
  const N = slides.length;
  const colorImgs = [...document.querySelectorAll('.h-colors img')];
  const colorName = document.querySelector('.h-color');
  const ring = document.querySelector('.h-ring');
  let cur = -1, curColor = -1, ticking = false;

  function frame() {
    ticking = false;
    // abertura: produtos se afastam em profundidades diferentes
    const hr = hero.getBoundingClientRect();
    const hp = clamp(-hr.top / Math.max(1, hr.height));
    items.forEach(it => it.style.setProperty('--sy', `${hp * -160 * parseFloat(getComputedStyle(it).getPropertyValue('--px') || 0)}px`));
    // destaques
    const lr = launch.getBoundingClientRect();
    const lp = clamp(-lr.top / Math.max(1, launch.offsetHeight - innerHeight));
    const idx = Math.min(N - 1, Math.floor(lp * N));
    if (idx !== cur) {
      cur = idx;
      slides.forEach((s, i) => s.classList.toggle('is-on', i === idx));
      shots.forEach((s, i) => s.classList.toggle('is-on', i === idx));
      dots.forEach((d, i) => d.classList.toggle('is-on', i === idx));
    }
    // cores do iPhone 18 Pro trocam no primeiro trecho
    const local = clamp(lp * N);
    const ci = Math.min(colorImgs.length - 1, Math.floor(local * colorImgs.length));
    if (ci !== curColor && colorImgs.length) {
      curColor = ci;
      colorImgs.forEach((im, i) => im.classList.toggle('is-on', i === ci));
      colorName.textContent = colorImgs[ci].dataset.c;
    }
    const seg = (lp * N) % 1;
    shots[idx].querySelectorAll('img').forEach(im => im.style.setProperty('--rot', `${(seg - .5) * -8}deg`));
    ring.style.setProperty('--ring', (0.9 + Math.sin(seg * Math.PI) * 0.18).toFixed(3));
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); frame();
})();
