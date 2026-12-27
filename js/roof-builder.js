/* OuterShell Chicago: builds a quote request or a submittal PDF from the roof someone put together.
   Everything happens in the visitor's browser. Nothing they type is sent or saved anywhere.
   The submittal pulls the chosen pages out of Carlisle's own binder (js/roof-data.js says which pages). */
(function () {
  'use strict';
  const DATA = window.ROOF, form = document.getElementById('roofForm');
  if (!DATA || !form) return;
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/legacy/build/';
  const PDFLIB = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.esm.min.js';
  const $ = id => document.getElementById(id);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;

  // ---- What they chose on the Carlisle page: roof-builder.html?type=submittal&mem=Sure-Weld+TPO&over=off:Solar+panels ----
  const query = new URLSearchParams(location.search);
  let type = query.get('type') === 'quote' ? 'quote' : 'submittal';
  const build = {}, ticks = {}; // ticks remembers boxes someone changed by hand
  DATA.LAYERS.forEach(l => {
    const given = query.get(l.k) || '', product = given.replace(/^off:/, '');
    build[l.k] = { on: given ? !given.startsWith('off:') : !l.off, product: l.products.includes(product) ? product : l.def };
  });
  let adhesiveTouched = query.has('adh');
  if (!adhesiveTouched) build.adh.product = DATA.adhesiveFor(build.mem.product);

  // ---- The binder sections on offer, with their boxes ticked or not ----
  const groups = () => {
    const mem = build.mem.product;
    const layers = DATA.LAYERS.map(l => ({ id: l.k, name: l.name, product: build[l.k].product, on: build[l.k].on, sections: DATA.layerSections(l.k, build[l.k].product, mem) }));
    const all = [{ ...DATA.general(mem), on: true }, ...layers, ...DATA.otherGroups(mem).map(g => ({ ...g, on: true }))];
    all.forEach(g => {
      g.sections = g.sections.map(([title, from, to, on]) => {
        const key = `${g.id}|${title}|${from}`;
        return { title, from, to, key, on: key in ticks ? ticks[key] : !!on };
      });
    });
    return all;
  };
  // Pages in reading order. A page two sections share is only put in once.
  const plan = () => {
    const pages = [], place = new Map(), toc = [];
    groups().forEach(g => {
      const picked = g.on ? g.sections.filter(s => s.on) : [];
      if (!picked.length) return;
      toc.push({ name: g.name, product: g.product, sections: picked });
      picked.forEach(s => { for (let p = s.from; p <= s.to; p++) if (!place.has(p)) { place.set(p, pages.length); pages.push(p); } });
    });
    return { pages, place, toc, declined: DATA.LAYERS.filter(l => !build[l.k].on).map(l => l.name) };
  };

  // ---- Draw the form ----
  const box = s => {
    const input = el('input', { type: 'checkbox', checked: s.on });
    input.addEventListener('change', () => { ticks[s.key] = input.checked; summary(); });
    return el('label', { className: 'rb-tick' }, input, el('span', { textContent: s.title }), el('small', { textContent: plural(s.to - s.from + 1, 'page') }));
  };
  const boxes = g => {
    const wrap = el('div', { className: 'rb-ticks' }), all = el('button', { type: 'button', className: 'rb-all' });
    const label = () => { all.textContent = g.sections.every(s => (s.key in ticks ? ticks[s.key] : s.on)) ? 'Clear all' : 'Select all'; };
    all.addEventListener('click', () => {
      const on = all.textContent === 'Select all';
      g.sections.forEach((s, i) => { ticks[s.key] = on; wrap.querySelectorAll('input')[i].checked = on; });
      label();
      summary();
    });
    wrap.append(...g.sections.map(box));
    wrap.addEventListener('change', label);
    label();
    if (g.sections.length > 1) wrap.append(all);
    return wrap;
  };
  const opened = new Set();
  const draw = () => {
    const quote = type === 'quote', all = groups(), byId = id => all.find(g => g.id === id);
    document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
    document.querySelectorAll('[data-only]').forEach(n => { n.hidden = n.dataset.only !== type; });
    $('makeBtn').textContent = quote ? 'Create my quote request' : 'Create my submittal';

    $('layers').replaceChildren(...DATA.LAYERS.map(l => {
      const g = byId(l.k), b = build[l.k];
      const sw = el('button', { type: 'button', className: 'rl-switch', id: 'sw-' + l.k });
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', String(b.on));
      sw.setAttribute('aria-label', 'Include ' + l.name.toLowerCase());
      sw.addEventListener('click', () => { b.on = !b.on; draw(); $('sw-' + l.k).focus({ preventScroll: true }); });
      const card = el('div', { className: 'rb-layer' + (b.on ? '' : ' off') }, el('div', { className: 'rb-top' }, el('h3', { textContent: l.name }), el('span', { className: 'rb-state', textContent: b.on ? '' : 'Not included' }), sw));
      if (b.on) {
        const pick = el('select', { id: 'pick-' + l.k }, ...l.products.map(p => el('option', { textContent: p, selected: p === b.product })));
        pick.setAttribute('aria-label', l.name + ' product');
        pick.addEventListener('change', () => {
          b.product = pick.value;
          if (l.k === 'adh') adhesiveTouched = true;
          if (l.k === 'mem' && !adhesiveTouched) build.adh.product = DATA.adhesiveFor(pick.value);
          draw();
          $('pick-' + l.k).focus({ preventScroll: true });
        });
        card.append(el('div', { className: 'field' }, pick));
        if (!quote) card.append(boxes(g));
        if (!quote && l.k === 'over' && /paver|Pedestal|Lok-Down/.test(b.product)) card.append(el('p', { className: 'rb-note', textContent: "These are Carlisle's paver pages. Wausau Tile's own product sheets aren't in this binder, so ask us for those." }));
      }
      return card;
    }));

    if (!quote) {
      $('general').replaceChildren(boxes(byId('general')));
      $('others').replaceChildren(...DATA.otherGroups(build.mem.product).map(o => {
        const g = byId(o.id), d = el('details', { open: opened.has(o.id) }, el('summary', { textContent: g.name }), boxes(g));
        d.addEventListener('toggle', () => { if (d.open) opened.add(o.id); else opened.delete(o.id); });
        return d;
      }));
    }
    summary();
  };

  // ---- The running list on the right ----
  const summary = () => {
    const quote = type === 'quote', p = plan(), list = $('sumList');
    $('sumTitle').textContent = quote ? 'Your roof' : 'Your table of contents';
    if (quote) {
      list.replaceChildren(...DATA.LAYERS.map(l => el('li', { className: build[l.k].on ? '' : 'off' }, el('b', { textContent: l.name }), el('span', { textContent: build[l.k].on ? build[l.k].product : 'Not included' }))));
      $('sumCount').textContent = '';
    } else {
      list.replaceChildren(...p.toc.map(g => el('li', {}, el('b', { textContent: g.name }), el('span', { textContent: `${g.product ? g.product + ', ' : ''}${plural(g.sections.length, 'section')}` }))));
      $('sumCount').textContent = p.pages.length ? `${plural(p.pages.length, 'page')} from Carlisle's binder` : 'Nothing picked yet';
    }
    $('makeBtn').disabled = busy || (quote ? !DATA.LAYERS.some(l => build[l.k].on) : !p.pages.length);
    clearResult();
  };

  // ---- Guess a name from an email like jane.smith@company.com. Never replaces what someone typed. ----
  const NOT_NAMES = /^(info|sales|office|admin|contact|hello|team|support|mail|email|estimating|estimates|bids?|accounting|billing|service|projects?|roofing|roof|dept|the|no|reply|noreply|help|hr|jobs|careers|marketing|purchasing|orders)$/i;
  const guessName = email => {
    const parts = email.split('@')[0].split('+')[0].replace(/\d+/g, '').split(/[._-]+/).filter(Boolean);
    if (!email.includes('@') || parts.length < 2 || parts.length > 3 || parts.some(p => NOT_NAMES.test(p) || !/^[a-z]+$/i.test(p)) || parts[parts.length - 1].length < 2) return '';
    return parts.map(p => p.length === 1 ? p.toUpperCase() + '.' : p[0].toUpperCase() + p.slice(1).toLowerCase()).join(' ');
  };
  const f = form.elements;
  let guessed = '';
  f.email.addEventListener('input', () => {
    if (f.name.value && f.name.value !== guessed) return;
    guessed = guessName(f.email.value.trim());
    f.name.value = guessed;
    $('nameHint').hidden = !guessed;
  });
  f.name.addEventListener('input', () => { $('nameHint').hidden = true; });
  form.addEventListener('input', e => { if (e.target.name) clearResult(); });

  // ---- PDFs ----
  // The built-in PDF fonts only know Western characters, so anything else becomes a plain match or "?"
  const clean = t => String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').normalize('NFC').replace(/\s+/g, ' ').replace(/[^\x20-\x7e\xa1-\xff]/gu, ch => ({ '\u0141': 'L', '\u0142': 'l' })[ch] || ch.normalize('NFD').replace(/[^\x20-\x7e]/gu, '') || '?').trim();
  const details = () => ({ email: clean(f.email.value), name: clean(f.name.value), job: clean(f.job.value), notes: clean(f.notes.value) });
  const today = () => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // A small page writer on top of pdf-lib: Letter pages, black band with the logo, text that wraps
  const writer = async (P, doc) => {
    const [reg, bold] = [await doc.embedFont(P.StandardFonts.Helvetica), await doc.embedFont(P.StandardFonts.HelveticaBold)];
    const logo = await doc.embedPng(await (await fetch('assets/img/outershell-logo-plain.png')).arrayBuffer());
    const c = hex => P.rgb(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255));
    const W = 612, H = 792, M = 54, w = { reg, bold, c, W, H, M, made: [], y: 0, page: null };
    const wrap = (text, font, size, max) => {
      const lines = [];
      let line = '';
      text.split(' ').forEach(word => {
        while (font.widthOfTextAtSize(word, size) > max) { // one very long word
          let n = word.length;
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > max) n--;
          if (line) { lines.push(line); line = ''; }
          lines.push(word.slice(0, n));
          word = word.slice(n);
        }
        const next = line ? line + ' ' + word : word;
        if (font.widthOfTextAtSize(next, size) > max) { lines.push(line); line = word; } else line = next;
      });
      return line ? [...lines, line] : lines;
    };
    w.add = title => {
      w.page = doc.insertPage(w.made.length, [W, H]);
      w.made.push(w.page);
      const tall = w.made.length === 1, band = tall ? 130 : 56;
      w.page.drawRectangle({ x: 0, y: H - band, width: W, height: band, color: c('#000000') });
      const h = tall ? 96 : 40;
      w.page.drawImage(logo, { x: M, y: H - band + (band - h) / 2, height: h, width: h * logo.width / logo.height });
      w.y = H - band - 44;
      if (title) { w.page.drawText(title, { x: M, y: w.y, size: tall ? 24 : 18, font: bold, color: c('#111111') }); w.y -= 30; }
    };
    w.room = (need, title) => { if (w.y - need < 60) w.add(title); };
    w.text = (text, { size = 11, font = reg, color = '#222222', x = M, max = W - M - x, gap = 5, title } = {}) => {
      wrap(text, font, size, max).forEach(line => { w.room(size, title); w.page.drawText(line, { x, y: w.y, size, font, color: c(color) }); w.y -= size + gap; });
    };
    w.pair = (label, value) => {
      if (!value) return;
      w.room(18);
      w.page.drawText(label, { x: M, y: w.y, size: 11, font: bold, color: c('#555555') });
      w.text(value, { x: M + 120 });
      w.y -= 3;
    };
    w.line = () => { w.page.drawLine({ start: { x: M, y: w.y + 6 }, end: { x: W - M, y: w.y + 6 }, thickness: .7, color: c('#c9ced6') }); w.y -= 14; };
    w.who = d => { w.pair('Job', d.job); w.pair('Prepared for', d.name); w.pair('Email', d.email); w.pair('Date', today()); w.y -= 8; w.line(); };
    w.roof = () => {
      w.text('Roof layers, top to bottom', { size: 14, font: bold, gap: 10 });
      DATA.LAYERS.forEach(l => w.pair(clean(l.name), build[l.k].on ? clean(build[l.k].product) : 'Not included'));
    };
    return w;
  };

  const makeQuote = async d => {
    const P = await import(PDFLIB), doc = await P.PDFDocument.create(), w = await writer(P, doc);
    w.add('Quote request');
    w.who(d);
    w.roof();
    if (d.notes) { w.y -= 8; w.line(); w.text('Notes', { size: 14, font: w.bold, gap: 10 }); w.text(d.notes); }
    w.y -= 8;
    w.line();
    w.text('This is a request for pricing, not a price. Product choices should be confirmed for the project before ordering.', { size: 9.5, color: '#555555' });
    doc.setTitle(`Quote request: ${d.job}`);
    doc.setAuthor('OuterShell Chicago');
    return doc.save();
  };

  // Carlisle's binder is one big file, so it is loaded once and kept while this page is open
  let binder = null;
  const openBinder = status => binder || (binder = (async () => {
    const lib = await import(PDFJS + 'pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
    const task = lib.getDocument({ url: DATA.BINDER.url, disableRange: true });
    task.onProgress = ({ loaded, total }) => { const pct = Math.min(100, Math.round(loaded / (total || DATA.BINDER.mb * 1e6) * 100)); status(`Getting Carlisle's binder: ${pct}%`, pct * .9); };
    const pdf = await task.promise;
    if (pdf.numPages !== DATA.BINDER.pages) throw new Error('binder-changed');
    await pdf.getData(); // wait for all of it: pages can only be taken out once the whole file is here
    return pdf;
  })().catch(e => { binder = null; throw e; }));

  const makeSubmittal = async (d, status) => {
    const p = plan();
    const [P, pdf] = await Promise.all([import(PDFLIB), openBinder(status)]);
    status('Putting your pages together', 93);
    // Each stretch of pages is its own entry, so they stay in the order of the table of contents
    const stretches = [];
    p.pages.forEach(n => { const last = stretches[stretches.length - 1]; if (last && last[last.length - 1] === n - 2) last.push(n - 1); else stretches.push([n - 1]); });
    const bytes = await pdf.extractPages(stretches.map(includePages => ({ document: null, includePages })));
    if (!bytes) throw new Error('extract');
    const doc = await P.PDFDocument.load(bytes);
    if (doc.getPageCount() !== p.pages.length) throw new Error('page-count');
    status('Writing the table of contents', 97);

    const w = await writer(P, doc), links = [];
    w.add('Roofing submittal');
    w.who(d);
    w.roof();
    w.y -= 8;
    w.line();
    w.text(`Pages after the table of contents are from the ${DATA.BINDER.name}. Confirm product choices and current documents with Carlisle SynTec before submitting.`, { size: 9.5, color: '#555555' });

    const again = 'Table of contents, continued';
    w.add('Table of contents');
    p.toc.forEach(g => {
      w.room(56, again);
      w.y -= 6;
      w.text(clean(g.product ? `${g.name}: ${g.product}` : g.name), { size: 12, font: w.bold, color: '#0b4fd0', gap: 7, title: again });
      g.sections.forEach(s => {
        w.room(16, again);
        w.page.drawText(clean(s.title), { x: w.M + 12, y: w.y, size: 10.5, font: w.reg, color: w.c('#222222') });
        links.push({ page: w.page, y: w.y, to: p.place.get(s.from), from: w.M + 12 + w.reg.widthOfTextAtSize(clean(s.title), 10.5) });
        w.y -= 16;
      });
    });
    if (p.declined.length) { w.room(40, again); w.y -= 10; w.text(`Not included: ${p.declined.map(clean).join(', ')}`, { size: 10.5, color: '#555555', title: again }); }

    // Now that the front pages are counted, fill in the page numbers and make each line a link
    const front = w.made.length, pages = doc.getPages(), total = pages.length;
    links.forEach(l => {
      const num = String(front + l.to + 1), nx = w.W - w.M - w.reg.widthOfTextAtSize(num, 10.5);
      l.page.drawText(num, { x: nx, y: l.y, size: 10.5, font: w.reg, color: w.c('#222222') });
      for (let x = Math.ceil((l.from + 5) / 5) * 5; x < nx - 6; x += 5) l.page.drawText('.', { x, y: l.y, size: 9, font: w.reg, color: w.c('#9aa1ab') });
      const link = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [w.M, l.y - 4, w.W - w.M, l.y + 12], Border: [0, 0, 0], Dest: [pages[front + l.to].ref, 'XYZ', null, null, null] }));
      l.page.node.addAnnot(link);
    });
    pages.forEach((page, i) => {
      if (!i) return;
      const box = page.getCropBox(), text = `Submittal page ${i + 1} of ${total}`;
      page.drawText(text, { x: box.x + box.width - 20 - w.reg.widthOfTextAtSize(text, 7.5), y: box.y + 10, size: 7.5, font: w.reg, color: w.c('#444444') });
    });
    doc.setTitle(`Roofing submittal: ${d.job}`);
    doc.setAuthor('OuterShell Chicago');
    return doc.save();
  };

  // ---- Create button ----
  let busy = false, link = null;
  const status = (text, pct) => { $('makeStatus').textContent = text; $('makeBar').hidden = pct == null; if (pct != null) $('makeBar').value = pct; };
  function clearResult() {
    if (busy || !link) return;
    URL.revokeObjectURL(link);
    link = null;
    $('makeDone').hidden = true;
    status('');
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    clearResult();
    busy = true;
    $('rbFields').disabled = true; // the choices can't change halfway through
    $('makeBtn').disabled = true;
    const quote = type === 'quote', d = details();
    status(quote ? 'Making your quote request' : 'Starting', 2);
    try {
      const bytes = await (quote ? makeQuote(d) : makeSubmittal(d, status));
      link = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const a = $('makeLink');
      a.href = link;
      a.download = `${quote ? 'Quote request' : 'Submittal'} - ${f.job.value.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'roof'}.pdf`;
      $('makeSize').textContent = `${a.download} (${Math.max(.1, bytes.length / 1e6).toFixed(1)} MB)`;
      $('makeDone').hidden = false;
      status('Your PDF is ready.');
      a.focus();
    } catch (err) {
      console.error(err);
      status(err.message === 'binder-changed'
        ? 'Carlisle has updated its binder, so this tool needs an update too. Contact us and we will put your submittal together.'
        : "Sorry, that didn't work. Check your connection and try again, or contact us and we'll help.");
    }
    busy = false;
    $('rbFields').disabled = false;
    $('makeBtn').disabled = false;
  });
  document.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => {
    type = b.dataset.type;
    query.set('type', type);
    history.replaceState(null, '', '?' + query);
    draw();
  }));
  draw();
})();
