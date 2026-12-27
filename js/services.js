/* Services page: the buttons switch between architects, contractors and owners.
   services.html#contractors (or #owners, #architects) opens on that group. */
(function () {
  'use strict';
  const tabs = [...document.querySelectorAll('.svc-switch [role="tab"]')];
  const show = (tab, animate) => {
    tabs.forEach(t => {
      const on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panel.classList.toggle('on', on);
      panel.classList.toggle('switched', on && animate);
    });
  };
  const pick = tab => { show(tab, true); history.replaceState(null, '', '#' + tab.dataset.group); };
  const fromLink = () => { const t = tabs.find(x => '#' + x.dataset.group === location.hash); if (t) show(t, false); };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next); next.focus();
    });
  });
  addEventListener('hashchange', fromLink);
  fromLink();
})();

/* The drawings: hover, tap or tab to a part to see its name */
document.querySelectorAll('.svc-art').forEach(art => {
  'use strict';
  const tip = art.querySelector('.svc-tip'), parts = [...art.querySelectorAll('.part')];
  const hide = () => { tip.classList.remove('on'); parts.forEach(p => p.classList.remove('lit')); };
  const show = (part, x, y) => { // x and y are screen positions
    const name = part.dataset.label, box = art.getBoundingClientRect();
    tip.textContent = name;
    parts.forEach(p => p.classList.toggle('lit', p.dataset.label === name));
    const half = tip.offsetWidth / 2;
    const left = Math.max(half, Math.min(box.width - half, x - box.left)) - half;
    tip.style.transform = `translate(${left}px, ${y - box.top - tip.offsetHeight - 14}px)`;
    tip.classList.add('on');
  };
  const at = e => { const p = e.target.closest('.part'); if (p) show(p, e.clientX, e.clientY); else hide(); };
  art.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') at(e); });
  art.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
  document.addEventListener('click', e => { if (art.contains(e.target)) at(e); else hide(); });
  art.addEventListener('focusin', e => {
    if (!e.target.matches('.part:focus-visible')) return;
    const r = e.target.getBoundingClientRect();
    show(e.target, r.left + r.width / 2, r.top + r.height / 2);
  });
  art.addEventListener('focusout', hide);
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
});
