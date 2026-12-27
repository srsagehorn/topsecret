/* OuterShell Chicago: interactive roof explorer on the Carlisle SynTec page.
   The layers spread apart as you scroll; clicking a layer opens a box right under it with every Carlisle type.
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
  const DATA = window.ROOF;
  let picked = null;

  const picks = {}; // the last product opened in each layer; the two buttons underneath carry them to roof-builder.html

  const rows = () => list.querySelectorAll('li[data-k]');
  const slot = el('li', 'roofx-slot'); // holds the box, right under the picked layer
  const intro = [...card.childNodes];

  // Light up one layer (hover, focus or the picked one)
  const light = k => {
    roof.classList.toggle('focus', !!k);
    [...roof.querySelectorAll('.layer'), ...rows()].forEach(n => n.classList.toggle('hot', n.dataset.k === k));
  };
  const choose = (k, product) => {
    picks[k] = product;
    if (k === 'mem') { // color the roof's top layer to match TPO, EPDM or PVC
      roof.dataset.mem = DATA.family(product);
      list.querySelector('[data-mem-label]').textContent = product;
    }
    // Overburden always arrives switched off; people turn it on over there if they need it
    const url = new URLSearchParams(Object.entries(picks).map(([key, name]) => [key, (key === 'over' ? 'off:' : '') + name]));
    section.querySelectorAll('[data-make]').forEach(a => { a.href = `roof-builder.html?type=${a.dataset.make}&${url}`; });
  };

  // Fill a box: one line per type. Clicking a line opens its description and link right under it;
  // the lines below move down, and whichever was open closes. The one opened is remembered for the two buttons.
  const ARROW = '<svg class="ext-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const fill = (box, k) => {
    const src = types.querySelector(`[data-for="${k}"]`);
    const rows = [];
    const toggle = row => {
      const open = row.btn.getAttribute('aria-expanded') !== 'true';
      const before = row.btn.getBoundingClientRect().top;
      rows.forEach(r => { const on = open && r === row; r.btn.setAttribute('aria-expanded', String(on)); r.panel.hidden = !on; });
      // If a line above just closed, keep the clicked one where it was on the screen
      const moved = row.btn.getBoundingClientRect().top - before;
      if (moved) scrollBy({ top: moved, behavior: 'instant' });
      if (open) choose(k, row.name);
    };
    const groups = [...src.querySelectorAll('ul')].map(ul => {
      const g = el('div', 'rc-types');
      if (ul.dataset.group) g.append(el('div', 'rc-g', ul.dataset.group));
      ul.querySelectorAll('li').forEach(item => {
        const name = item.querySelector('b').textContent, link = item.querySelector('a');
        const btn = el('button', '', name), panel = el('div', 'rc-open');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
        panel.append(el('p', '', item.querySelector('span').textContent));
        if (link) {
          const go = link.cloneNode(false);
          go.className = 'btn blue';
          go.textContent = link.dataset.cta || `See ${name} at ${/wausautile/.test(link.href) ? 'Wausau Tile' : 'Carlisle'}`;
          go.insertAdjacentHTML('beforeend', ' ' + ARROW);
          panel.append(go);
        }
        const row = { btn, panel, name };
        btn.addEventListener('click', () => toggle(row));
        rows.push(row);
        g.append(btn, panel);
      });
      return g;
    });
    box.replaceChildren(el('div', 'rc-k', src.querySelector('h3').textContent), el('p', '', src.querySelector('p').textContent), ...groups);
    const note = src.querySelector('.rc-note'); // a line that stays at the bottom of the box
    if (note) box.append(note.cloneNode(true));
    return rows.map(r => r.btn);
  };

  // Clicking a layer opens its box right under it and the layers below move down. Clicking it again closes it.
  const pick = k => {
    const row = list.querySelector(`[data-k="${k}"]`), before = row.getBoundingClientRect().top;
    picked = k === picked ? null : k;
    light(picked);
    rows().forEach(l => l.setAttribute('aria-expanded', String(l.dataset.k === picked)));
    if (picked) {
      fill(card, k);
      slot.append(card);
      row.after(slot);
    } else {
      slot.remove();
      card.replaceChildren(...intro);
      list.after(card);
    }
    // Keep the clicked layer where it was on the screen, then bring its box into view without pushing the layer under the menu bar
    scrollBy({ top: row.getBoundingClientRect().top - before, behavior: 'instant' });
    if (!picked) return;
    const top = row.getBoundingClientRect().top, head = document.querySelector('.site-header').offsetHeight;
    const by = Math.min(card.getBoundingClientRect().bottom + 20 - innerHeight, top - head - 10);
    if (by > 0 || top < head) scrollBy({ top: top < head ? top - head - 10 : by, behavior: reduce ? 'auto' : 'smooth' });
  };

  [...roof.querySelectorAll('.layer'), ...rows()].forEach(n => {
    n.addEventListener('mouseenter', () => light(n.dataset.k));
    n.addEventListener('focus', () => light(n.dataset.k));
    n.addEventListener('click', () => pick(n.dataset.k));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n.dataset.k); } });
  });
  [roof, list].forEach(n => n.addEventListener('mouseleave', () => light(picked)));
  card.addEventListener('mouseenter', () => light(picked));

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
