/* OuterShell Chicago: shared behavior for every page */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page;

  // ---- Footer year ----
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---- Phone menu (☰) ----
  const menu = document.getElementById('mobileMenu');
  const burger = document.querySelector('.burger');
  if (menu && burger) {
    const setMenu = open => {
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      if (open) menu.querySelector('.mm-close').focus(); else burger.focus({ preventScroll: true });
    };
    burger.addEventListener('click', () => setMenu(true));
    menu.querySelector('.mm-close').addEventListener('click', () => setMenu(false));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });
  }

  // ---- Home: header turns solid after scrolling past the top of the video ----
  const header = document.getElementById('siteHeader');
  const callBar = document.querySelector('.call-bar');
  const video = document.querySelector('.hero-video video');
  const onScroll = () => {
    const y = scrollY;
    if (header && header.classList.contains('over-video')) header.classList.toggle('solid', y > 60);
    // Phone call bar: Home only, until the visitor starts scrolling
    if (callBar) callBar.classList.toggle('show', y < 40);
    // Skyline moves a little slower than the page
    if (video && !reduce && y < 900) video.style.transform = `translateY(${y * 0.35}px) scale(1.2)`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Fade sections in as they scroll into view ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in-view');
      io.unobserve(en.target);
    }), { threshold: 0.2 });
    reveals.forEach(el => io.observe(el));

    // Territory map: start the county wave only once most of the map is on screen
    const map = document.querySelector('.terr-map');
    if (map) {
      const mapIO = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        mapIO.disconnect();
        document.dispatchEvent(new Event('territory:visible'));
      }), { threshold: 0.55 });
      mapIO.observe(map);
    }
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
    document.dispatchEvent(new Event('territory:visible'));
  }

  // ---- Contact form: NOT CONNECTED. Shows a thank-you message and sends nothing. ----
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.classList.add('sent');
      form.reset();
      const thanks = form.nextElementSibling;
      if (thanks) { thanks.setAttribute('tabindex', '-1'); thanks.focus(); }
    });
  }
})();

/* Team cards: tap to open on phones (hover does it on computers) */
(function () {
  'use strict';
  const cards = document.querySelectorAll('.tcard');
  if (!cards.length) return;
  const toggle = card => {
    const open = !card.classList.contains('open');
    cards.forEach(c => { c.classList.remove('open'); c.setAttribute('aria-expanded', 'false'); });
    if (open) { card.classList.add('open'); card.setAttribute('aria-expanded', 'true'); }
  };
  cards.forEach(card => {
    card.addEventListener('click', e => { if (!e.target.closest('a')) toggle(card); });
    card.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); toggle(card); } });
  });
})();
