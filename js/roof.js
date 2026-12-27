/* OuterShell Chicago: interactive roof explorer on the Carlisle SynTec page.
   The layers spread apart as you scroll; clicking a layer shows every Carlisle type for it.
   The types and descriptions live in carlisle-syntec.html (#roofTypes). */
(function () {
  'use strict';
  const roof = document.getElementById('roof');
  const section = document.getElementById('roof-system');
  const list = document.getElementById('roofList');
  const card = document.getElementById('roofCard');
  if (!roof || !section || !list || !card) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const types = document.getElementById('roofTypes');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  let picked = null;

  // Light up one layer (hover, focus or the picked one)
  const light = k => {
    roof.classList.toggle('focus', !!k);
    [...roof.querySelectorAll('.layer'), ...list.querySelectorAll('li')].forEach(n => n.classList.toggle('hot', n.dataset.k === k));
  };
  // Color the roof's top layer to match TPO, EPDM or PVC
  const setMem = (mem, name) => {
    roof.dataset.mem = mem;
    list.querySelector('[data-mem-label]').textContent = name;
  };

  // Fill a box: a button for every type, then the description of the chosen one
  const fill = (box, k, onMem) => {
    const src = types.querySelector(`[data-for="${k}"]`);
    const about = el('div', 'rc-about');
    const buttons = [];
    const choose = (item, btn, mem) => {
      buttons.forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
      const name = item.querySelector('b').textContent, link = item.querySelector('a');
      const p = el('p', '', item.querySelector('span').textContent + ' ');
      if (link) p.appendChild(Object.assign(link.cloneNode(true), { textContent: link.textContent + ' →' }));
      about.replaceChildren(el('div', 'rc-t', name), p);
      if (mem && onMem) onMem(mem, name);
    };
    about.append(el('p', '', src.querySelector('p').textContent));
    const groups = [...src.querySelectorAll('ul')].map(ul => {
      const g = el('div', 'rc-types');
      if (ul.dataset.group) g.append(el('span', 'rc-g', ul.dataset.group));
      ul.querySelectorAll('li').forEach(item => {
        const b = el('button', '', item.querySelector('b').textContent);
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => choose(item, b, ul.dataset.mem));
        buttons.push(b);
        g.append(b);
      });
      return g;
    });
    box.replaceChildren(el('div', 'rc-k', src.querySelector('h3').textContent), ...groups, about);
    const note = src.querySelector('.rc-note'); // a line that stays at the bottom of the box
    if (note) box.append(note.cloneNode(true));
    return buttons;
  };

  const pick = (k, still) => {
    picked = k;
    light(k);
    list.querySelectorAll('li').forEach(l => l.setAttribute('aria-pressed', String(l.dataset.k === k)));
    fill(card, k, setMem);
    // Bring the box fully into view if part of it is below the screen
    if (!still) card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };

  // The box fits whatever is in it. The column keeps room for the tallest version,
  // so the dark background stays one height and the page below never jumps.
  const side = card.parentNode;
  let measured = 0;
  const reserve = () => {
    if (side.clientWidth === measured) return;
    measured = side.clientWidth;
    const probe = card.cloneNode(false);
    probe.removeAttribute('id');
    probe.removeAttribute('aria-live');
    probe.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${card.offsetWidth}px`;
    side.append(probe);
    let tallest = 0;
    types.querySelectorAll('[data-for]').forEach(d => fill(probe, d.dataset.for).forEach(b => {
      b.click();
      tallest = Math.max(tallest, probe.offsetHeight);
    }));
    probe.remove();
    side.style.minHeight = Math.ceil(card.offsetTop - list.offsetTop + tallest) + 2 + 'px';
  };
  document.fonts.ready.then(() => { measured = 0; reserve(); });
  addEventListener('resize', reserve);
  // Phones start with Membrane open, so there is no big empty space under the short intro
  if (innerWidth <= 760) { pick('mem', true); }

  [...roof.querySelectorAll('.layer'), ...list.querySelectorAll('li')].forEach(n => {
    n.addEventListener('mouseenter', () => light(n.dataset.k));
    n.addEventListener('click', () => pick(n.dataset.k));
    n.addEventListener('focus', () => light(n.dataset.k));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n.dataset.k); } });
  });
  [roof, list].forEach(n => n.addEventListener('mouseleave', () => light(picked)));


  // Layers spread apart as the section moves up the screen.
  // Updates once per frame, and turns off the layers' easing while scrolling so they don't lag and jitter.
  let ticking = false, idle;
  const explode = () => {
    ticking = false;
    const r = section.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
    roof.style.setProperty('--gap', (reduce ? 54 : Math.round((6 + p * 52) * 2) / 2) + 'px');
  };
  const onScroll = () => {
    roof.classList.add('scrolling');
    clearTimeout(idle);
    idle = setTimeout(() => roof.classList.remove('scrolling'), 160);
    if (!ticking) { ticking = true; requestAnimationFrame(explode); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  explode();
})();
