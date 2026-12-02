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
  // números contando
  const why=document.querySelectorAll('.h-why-it');
  const count=el=>{const n=+el.dataset.count,t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)};
  if('IntersectionObserver' in window){const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(c=>reduce||count(c));io2.unobserve(e.target)}}),{threshold:.4});why.forEach(w=>io2.observe(w))}else why.forEach(w=>w.classList.add('in'));
  // títulos dos destaques palavra por palavra
  document.querySelectorAll('.h-slide h2').forEach(h=>{h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" style="--i:${i}">${w}</span>`).join(' ')});
  if (reduce) return;

  // inclinação 3D + brilho nos cartões de categoria
  const fine=matchMedia('(pointer:fine)').matches;
  if(fine) document.querySelectorAll('.h-cat').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      c.style.setProperty('--ty',`${(x-.5)*8}deg`);c.style.setProperty('--tx',`${(.5-y)*6}deg`);c.style.setProperty('--gx',`${x*100}%`);c.style.setProperty('--gy',`${y*100}%`)});
    c.addEventListener('pointerleave',()=>{c.style.setProperty('--ty','0deg');c.style.setProperty('--tx','0deg')});
  });
  // abertura: flutuação contínua + parallax do mouse
  let mx=0,my=0,tmx=0,tmy=0;
  if(fine) addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});
  const hItems=[...document.querySelectorAll('.h-it')].map((el,i)=>({el,depth:parseFloat(el.style.getPropertyValue('--px'))||0,ph:i*1.3}));
  const loop=t=>{mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;const s=t/1000;
    hItems.forEach(o=>{const d=Math.abs(o.depth)+.4;o.el.style.setProperty('--fy',`${Math.sin(s*.9+o.ph)*8*d}px`);o.el.style.setProperty('--fr',`${Math.sin(s*.6+o.ph)*1.2}deg`);o.el.style.setProperty('--mx',`${mx*-30*o.depth}px`);o.el.style.setProperty('--my',`${my*-20*o.depth}px`)});
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);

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
    items.forEach(it => it.style.setProperty('--sy', `${hp * -160 * (parseFloat(it.style.getPropertyValue('--px')) || 0)}px`));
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
