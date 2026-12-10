/* OuterShell Chicago: interactive roof explorer on the Carlisle SynTec page.
   The layers spread apart as you scroll; hovering or tapping a layer shows its Carlisle product. */
(function () {
  'use strict';
  const roof = document.getElementById('roof');
  const section = document.getElementById('roof-system');
  const list = document.getElementById('roofList');
  const card = document.getElementById('roofCard');
  if (!roof || !section || !list || !card) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = 'https://www.carlislesyntec.com/en/Roofing-Products/';
  const MEMBRANES = {
    tpo:  ['Sure-Weld TPO', 'Heat-welded white membrane that reflects sunlight and keeps buildings cooler. Available up to 16 ft wide.', C + 'Membranes/TPO'],
    epdm: ['Sure-Seal EPDM', 'Synthetic rubber membrane with decades of proven performance in every climate.', C + 'Membranes/EPDM'],
    pvc:  ['Sure-Flex PVC', 'Heat-welded membrane with excellent chemical and grease resistance, ideal for restaurants and industrial roofs.', C + 'Membranes/PVC']
  };
  const LAYERS = {
    adh:   ['Adhesive', 'Flexible FAST · CAV-GRIP III', 'Low-rise foam and spray adhesives that bond each layer without fasteners.', C + 'Other-Components/Adhesives-Primers-Sealants'],
    cover: ['Cover board', 'SecurShield HD', 'High-density cover board that protects insulation from foot traffic and hail.', C + 'Other-Components/Insulation'],
    ins:   ['Insulation', 'InsulBase Polyiso', 'Polyiso insulation, flat or tapered for drainage, sized to meet energy code R-values.', C + 'Other-Components/Insulation'],
    avb:   ['Air & vapor barrier', 'VapAir Seal 725TR', 'Self-adhered barrier that stops air and moisture and doubles as a temporary roof during construction.', C + 'Other-Components/Air-and-Vapor-Barriers'],
    deck:  ['Roof deck', 'Steel or concrete', 'The structural deck, supplied by others. Every Carlisle system starts here.', '']
  };
  const info = k => k === 'mem' ? ['Membrane', ...MEMBRANES[roof.dataset.mem]] : LAYERS[k];

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const show = k => {
    roof.classList.toggle('focus', !!k);
    roof.querySelectorAll('.layer').forEach(l => l.classList.toggle('hot', l.dataset.k === k));
    list.querySelectorAll('li').forEach(l => l.classList.toggle('hot', l.dataset.k === k));
    if (!k) return;
    const [kind, name, desc, url] = info(k);
    const p = el('p', '', desc + ' ');
    if (url) {
      const a = el('a', '', 'View on carlislesyntec.com →');
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a);
    }
    card.replaceChildren(el('div', 'rc-k', kind), el('div', 'rc-t', name), p);
  };

  [...roof.querySelectorAll('.layer'), ...list.querySelectorAll('li')].forEach(n => {
    n.addEventListener('mouseenter', () => show(n.dataset.k));
    n.addEventListener('click', () => show(n.dataset.k));
    n.addEventListener('focus', () => show(n.dataset.k));
  });
  roof.addEventListener('mouseleave', () => show(null));
  list.addEventListener('mouseleave', () => show(null));

  document.querySelectorAll('.mem-toggle button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.mem-toggle button').forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    roof.dataset.mem = b.dataset.mem;
    list.querySelector('[data-mem-label]').textContent = MEMBRANES[b.dataset.mem][0];
    show('mem');
  }));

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
