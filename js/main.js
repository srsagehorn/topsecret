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
  const video = document.querySelector('.hero-video video'), still = document.querySelector('.hero-still');
  const onScroll = () => {
    const y = scrollY;
    if (header && header.classList.contains('over-video')) header.classList.toggle('solid', y > 60);
    // Phone call bar: Home only, until the visitor starts scrolling
    if (callBar) callBar.classList.toggle('show', y < 40);
    // Skyline moves a little slower than the page
    if (video && !reduce && y < 900) [video, still].forEach(el => { if (el) el.style.transform = `translateY(${y * 0.35}px) scale(1.2)`; });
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

  // ---- Contact form: opens an email to Chris, filled in, in the visitor's own email app. They press send; the site sends nothing. ----
  const form = document.getElementById('contactForm');
  if (form) {
    // A "Request a quote" link can pick the product line: contact.html?product=Carlisle+SynTec
    const wanted = new URLSearchParams(location.search).get('product');
    const option = [...form.elements.product_line.options].find(o => o.text === wanted);
    if (option) option.selected = true;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const v = name => form.elements[name].value.trim();
      const lines = [v('message'), '', 'Name: ' + v('name')];
      [['Company', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['Product line', 'product_line']].forEach(([label, name]) => { if (v(name)) lines.push(label + ': ' + v(name)); });
      const thanks = form.nextElementSibling, mail = thanks.querySelector('.form-mail');
      mail.href = mail.href.split('?')[0] + '?subject=' + encodeURIComponent('Website message from ' + v('name'))
        + '&body=' + encodeURIComponent(lines.join('\n').replace(/\r?\n/g, '\r\n'));
      form.classList.add('sent');
      thanks.setAttribute('tabindex', '-1');
      thanks.focus();
      mail.click();
    });
    // What they typed stays put, in case no email app opened
    document.querySelector('.form-back').addEventListener('click', () => { form.classList.remove('sent'); form.elements.message.focus(); });
  }
})();

/* Product cards: open a box with a short description, a link to the manufacturer and a Contact us button.
   The text lives on each card in the page (data-more and data-points). */
(function () {
  'use strict';
  const cards = document.querySelectorAll('.card.prod[data-more]');
  if (!cards.length || !window.HTMLDialogElement) return;
  const box = document.createElement('dialog');
  box.className = 'prod-box';
  box.setAttribute('aria-labelledby', 'prodBoxTitle');
  box.innerHTML = `
    <button class="pb-close" type="button" aria-label="Close">×</button>
    <div class="pb-img"><img alt=""></div>
    <div class="pb-body">
      <div class="eyebrow"></div>
      <h2 id="prodBoxTitle"></h2>
      <p></p>
      <ul></ul>
      <div class="pb-btns"><a class="btn blue" href="contact.html">Contact us</a><a class="btn pb-site" target="_blank" rel="noopener"></a></div>
    </div>`;
  document.body.appendChild(box);
  const $ = sel => box.querySelector(sel);
  const arrow = ' <svg class="ext-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4.5 3H9v4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  cards.forEach(card => card.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // still opens the site in a new tab
    e.preventDefault();
    const img = card.querySelector('img');
    $('.pb-img img').src = img.currentSrc || img.src;
    $('.pb-img img').alt = img.alt;
    $('.eyebrow').textContent = document.querySelector('h1').textContent;
    $('h2').textContent = card.querySelector('h3').textContent;
    $('p').textContent = card.dataset.more;
    $('ul').replaceChildren(...card.dataset.points.split('|').map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('.pb-site').href = card.href;
    $('.pb-site').innerHTML = 'See it on ' + new URL(card.href).hostname.replace(/^www\./, '') + arrow;
    box.showModal();
    box.scrollTop = 0;
    document.documentElement.classList.add('box-open');
  }));
  $('.pb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); }); // click outside the box
  box.addEventListener('close', () => document.documentElement.classList.remove('box-open'));
})();

/* Background video files (Home, Wausau): never show a play button.
   Phones can block autoplay (Low Power Mode does). Until the video is really playing, a still picture
   or plain black covers it, and the first tap anywhere starts it. */
// Start a video on the exact frame its still photo shows: once it can play, hold it on that frame (at = its time in seconds),
// fade it in over the still, then let it run. Returns a check for "is it being held right now?".
function startOnStill(file, at, reveal) {
  let state = 'waiting';
  return {
    held: () => state === 'held',
    begin: () => {
      if (state !== 'waiting') return state === 'held';
      state = 'held';
      file.pause();
      file.addEventListener('seeked', () => {
        reveal();
        setTimeout(() => { state = 'running'; file.play().catch(() => {}); }, 800);
      }, { once: true });
      file.currentTime = at;
      return true;
    }
  };
}
function quietVideo(file, onPlay, onStop, inUse) {
  'use strict';
  const start = () => { if (file.paused && (!inUse || inUse())) file.play().catch(() => {}); };
  file.muted = true;
  file.addEventListener('playing', onPlay);
  file.addEventListener('pause', onStop);
  ['touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, start, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('pageshow', start);
  // If a clip fails to load, ask for it once more before giving up on it
  const tried = new Set();
  const again = () => {
    const src = file.currentSrc || file.src;
    if ((file.networkState !== 3 && !file.error) || !src || src.includes('again=') || tried.has(src)) return;
    tried.add(src);
    file.src = src + '?again=' + Date.now();
    file.load();
    start();
  };
  file.addEventListener('error', () => setTimeout(again), true);
  again(); // it may have failed before this script ran
  if (!file.paused && file.readyState > 2) onPlay();
  start();
}
(function () {
  'use strict';
  const hero = document.querySelector('.hero-video'), file = hero && hero.querySelector('video');
  if (!file) return;
  const first = startOnStill(file, 1, () => hero.classList.add('playing'));
  quietVideo(file, () => { if (!first.begin()) hero.classList.add('playing'); }, () => { if (!first.held()) hero.classList.remove('playing'); }, () => !first.held());
})();

/* Product pages: quiet video behind the title block.
   Carlisle and Drexel stream from the manufacturers' own Vidyard accounts (data-vidyard = video id,
   data-clips = the stretches to play, in seconds, data-speed = 1 is normal,
   data-slow + data-slow-speed = stretches to play slower still). Wausau plays free Pexels clips from assets/video, one after another (data-reel).
   A still of the first frame (.ph-still) shows until the video is playing, or for good for visitors who ask for less motion. */
(function () {
  'use strict';
  const holder = document.querySelector('.ph-video:not(.ph-still)'), still = document.querySelector('.ph-still');
  if (!holder || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const show = () => {
    holder.classList.remove('cut');
    if (holder.classList.contains('on')) return;
    holder.classList.add('on');
    setTimeout(() => still.classList.toggle('behind', holder.classList.contains('on')), 700); // the video covers it by now
  };
  const hide = () => { still.classList.remove('behind'); holder.classList.remove('on'); };

  const file = holder.querySelector('video');
  if (file) {
    // Play the clips named in data-reel one after another, around and around.
    // plaza:10 means that clip stops at 10 seconds.
    // The next clip loads in a second player while the current one is on screen.
    const names = holder.dataset.reel.split(','), size = matchMedia('(max-width: 800px)').matches ? 320 : 540;
    const spare = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
    let front = file, back = spare, at = 0, queued = -1;
    const part = (i, n) => names[i % names.length].split(':')[n];
    const loadNext = () => { queued = at; back.src = `assets/video/${part(at + 1, 0)}-${size}.mp4`; back.load(); };
    const swap = () => {
      [front, back] = [back, front];
      at = (at + 1) % names.length;
      front.style.zIndex = 1;
      back.style.zIndex = 0;
      front.play().catch(() => {});
    };
    const opening = startOnStill(file, 0, () => { file.classList.add('front'); show(); });
    [file, spare].forEach(v => {
      quietVideo(v, () => {
        if (v !== front || (v === file && opening.begin())) return;
        const first = queued < 0;
        v.classList.add('front');
        show();
        if (queued !== at) setTimeout(() => { back.classList.remove('front'); loadNext(); }, first ? 2500 : 1000);
      }, () => { if (v === front && !v.ended && !opening.held()) hide(); }, () => v === front && !opening.held());
      v.addEventListener('ended', () => { if (v === front) swap(); });
      v.addEventListener('timeupdate', () => { if (v === front && queued === at && v.currentTime >= (+part(at, 1) || Infinity)) swap(); });
      // A clip that won't load is skipped
      v.addEventListener('error', () => { if (v === back && names.length > 2 && v.src.includes('again=')) { names.splice((at + 1) % names.length, 1); at = Math.min(at, names.length - 1); loadNext(); } });
    });
    holder.append(spare);
    return;
  }

  const id = holder.dataset.vidyard, speed = +holder.dataset.speed || 1, slowSpeed = +holder.dataset.slowSpeed || speed;
  const ranges = text => text.split(',').map(c => c.split('-').map(Number));
  const clips = ranges(holder.dataset.clips || '0-Infinity'), slow = holder.dataset.slow ? ranges(holder.dataset.slow) : [];
  // Starts muted, without controls, right at the first clip, so the manufacturer's logo intro is skipped from the start.
  // This player always shows subtitles when muted, along its bottom edge; .ph-frame iframe in styles.css keeps them out of view.
  holder.innerHTML = `<div class="ph-frame"><img class="vidyard-player-embed" src="${still.firstElementChild.src}" data-uuid="${id}" data-v="4" data-type="inline" data-muted="1" data-autoplay="1" data-hidden_controls="1" data-second="${clips[0][0]}" data-disable_analytics="1" alt=""></div>`;
  window.onVidyardAPI = v => v.api.addReadyListener((_, player) => {
    if (player.uuid !== id) return;
    // Hold the opening frame before running, except on phones and tablets, where pausing and skipping back isn't reliable
    let opening = matchMedia('(hover: hover)').matches ? 'waiting' : 'running';
    let clip = 0, rate = 1, last = -1, ran = 0, asked = Date.now(), tries = 0, stopped = false;
    const pace = now => {
      const want = slow.some(([a, b]) => now >= a && now < b) ? slowSpeed : speed;
      if (want !== rate) player.setPlaybackSpeed(rate = want);
    };
    // Dip to black, move to a clip, and come back once it is really playing, so skipped parts never show
    const jump = to => {
      clip = to;
      asked = Date.now();
      ran = 0;
      holder.classList.add('cut');
      setTimeout(() => player.seek(clips[clip][0]), holder.classList.contains('on') ? 260 : 0);
    };
    player.on('timeupdate', t => {
      const now = typeof t === 'number' ? t : player.currentTime(), [from, to] = clips[clip];
      if (opening === 'held' || stopped) return;
      pace(now);
      const step = now - last;
      last = now;
      if (now < from - 0.3 || now >= to) {
        // Reached the end of this clip: on to the next. Anywhere else (like the logo intro) is covered at once.
        if (!asked && now >= to && now < to + 2) jump((clip + 1) % clips.length);
        else if (!asked) jump(clip);
        return;
      }
      // Only count it as playing when the time moves forward by itself
      ran = step > 0 && step < 1.5 ? ran + step : 0;
      if (ran < 0.2) return;
      asked = tries = 0;
      if (opening === 'waiting') {
        // First time: hold on the frame the still shows, fade in over it, then run
        opening = 'held';
        player.pause();
        player.seek(from);
        setTimeout(show, 350);
        setTimeout(() => { opening = 'running'; last = -1; ran = 0; player.play(); }, 1150);
      } else show();
    });
    // If a phone hasn't got to the clip yet, ask again, waiting a little longer each time. After six tries keep the still photo.
    const watch = setInterval(() => {
      if (!asked || document.hidden || Date.now() - asked < 2500 + tries * 1500) return;
      hide();
      if (++tries > 6) { stopped = true; clearInterval(watch); player.pause(); return; }
      player.play();
      jump(clip);
    }, 500);
    player.play();
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://play.vidyard.com/embed/v4.js';
  document.head.appendChild(s);
})();

/* YouTube videos: nothing loads from YouTube's player until someone clicks a video, then it plays right on the page.
   Without JavaScript, or with ctrl/cmd-click, the link opens YouTube. */
(function () {
  'use strict';
  document.querySelectorAll('a.yt').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // One at a time: put the cover back on any other video that is playing
    document.querySelectorAll('.yt-live').forEach(live => live.replaceWith(live.cover));
    const live = document.createElement('div'), frame = document.createElement('iframe');
    live.className = 'yt yt-live';
    live.cover = a;
    live.innerHTML = a.innerHTML;
    frame.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
    // Subtitles stay off, even when YouTube would turn them on by itself
    const tell = message => frame.contentWindow && frame.contentWindow.postMessage(JSON.stringify(message), 'https://www.youtube-nocookie.com');
    const noSubtitles = () => ['captions', 'cc'].forEach(name => tell({ event: 'command', func: 'unloadModule', args: [name] }));
    frame.addEventListener('load', () => { tell({ event: 'listening', id: 1, channel: 'widget' }); [300, 1000, 2000, 4000].forEach(ms => setTimeout(noSubtitles, ms)); });
    frame.title = a.dataset.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    live.querySelector('.yt-img').replaceChildren(frame);
    a.replaceWith(live);
    frame.focus();
  }));
})();

/* Contact form drop-down: a clean list for people using a mouse. The real <select> stays in the page and keeps the
   answer; phones and tablets show it and use their own picker. */
(function () {
  'use strict';
  const select = document.querySelector('#contactForm select[name="product_line"]');
  if (!select) return;
  const name = select.closest('.field').querySelector('span').textContent;
  const opts = [...select.options];
  const dd = document.createElement('div');
  dd.className = 'dd';
  dd.innerHTML = `<button class="dd-btn" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="ddList"><b></b><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="dd-list" id="ddList" role="listbox" hidden></div>`;
  const btn = dd.querySelector('.dd-btn'), text = dd.querySelector('b'), list = dd.querySelector('.dd-list');
  list.setAttribute('aria-label', name);
  const items = opts.map((o, i) => {
    const el = document.createElement('div');
    el.className = 'dd-item'; el.id = 'ddItem' + i; el.setAttribute('role', 'option'); el.textContent = o.text;
    list.append(el);
    return el;
  });
  let at = 0;
  const mark = i => { at = i; items.forEach((el, n) => el.classList.toggle('at', n === i)); btn.setAttribute('aria-activedescendant', items[i].id); };
  const sync = () => {
    text.textContent = opts[select.selectedIndex].text;
    btn.setAttribute('aria-label', name + ': ' + text.textContent);
    items.forEach((el, n) => el.setAttribute('aria-selected', String(n === select.selectedIndex)));
  };
  const show = open => {
    list.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) mark(select.selectedIndex); else btn.removeAttribute('aria-activedescendant');
  };
  const pick = i => { select.selectedIndex = i; select.dispatchEvent(new Event('change', { bubbles: true })); show(false); };
  btn.addEventListener('click', e => { e.preventDefault(); show(list.hidden); });
  btn.addEventListener('blur', () => show(false));
  list.addEventListener('mousedown', e => e.preventDefault()); // keeps focus on the button while choosing
  list.addEventListener('mousemove', e => { const i = items.indexOf(e.target); if (i >= 0 && i !== at) mark(i); });
  list.addEventListener('click', e => { e.preventDefault(); const i = items.indexOf(e.target); if (i >= 0) pick(i); });
  btn.addEventListener('keydown', e => {
    const open = !list.hidden, k = e.key, last = items.length - 1;
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (!open) show(true); else mark(Math.max(0, Math.min(last, at + (k === 'ArrowDown' ? 1 : -1)))); }
    else if (open && (k === 'Home' || k === 'End')) { e.preventDefault(); mark(k === 'Home' ? 0 : last); }
    else if (open && (k === 'Enter' || k === ' ')) { e.preventDefault(); pick(at); }
    else if (open && k === 'Escape') { e.preventDefault(); show(false); }
    else if (k.length === 1 && k !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const i = opts.findIndex(o => o.text.toLowerCase().startsWith(k.toLowerCase()));
      if (i >= 0) { if (!open) show(true); mark(i); }
    }
  });
  select.addEventListener('change', sync);
  select.form.addEventListener('reset', () => setTimeout(sync));
  select.after(dd);
  select.classList.add('has-dd');
  sync();
})();
