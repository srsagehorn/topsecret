/* OuterShell Chicago: territory map on the home page and at the bottom of each product page
   (data-show on the map picks the territory there).
   Draws Illinois + Indiana counties and lights up the counties OuterShell covers,
   in a wave outward from Chicago when the map scrolls into view.
   The buttons next to the map switch between the territories below and replay the wave.
   To change a territory, edit its county lists ('ALL' = the whole state). */
(function () {
  'use strict';
  const NORTH = {
    '17': ['Stephenson', 'Winnebago', 'Boone', 'McHenry', 'Lake', 'Ogle', 'DeKalb', 'Kane', 'DuPage', 'Cook', 'Lee', 'Bureau',
           'LaSalle', 'Putnam', 'Marshall', 'Kendall', 'Grundy', 'Will', 'Kankakee', 'Livingston', 'Woodford', 'Iroquois', 'Ford'], // Illinois
    '18': ['Lake', 'Porter', 'LaPorte'] // Indiana
  };
  const north = maker => ({
    title: 'Northern Illinois & Northwest Indiana',
    label: `Map of OuterShell's ${maker} territory: 23 counties in northern Illinois and Lake, Porter and LaPorte counties in northwest Indiana`,
    counties: NORTH
  });
  const TERRITORIES = {
    carlisle: north('Carlisle SynTec'),
    wausau: {
      title: 'Northern Illinois',
      label: "Map of OuterShell's Wausau Tile territory: 21 counties in northern Illinois",
      counties: {
        '17': ['Boone', 'Bureau', 'Carroll', 'Cook', 'DeKalb', 'DuPage', 'Grundy', 'Henry', 'Jo Daviess', 'Kane', 'Kendall', 'Lake', 'LaSalle', 'Lee',
               'McHenry', 'Ogle', 'Rock Island', 'Stephenson', 'Whiteside', 'Will', 'Winnebago']
      }
    },
    drexel: north('Drexel Metals'),
    anchor: north('Anchor Products')
  };
  /* Distributors shown when a "... distributor locations" button is clicked.
     at: [longitude, latitude]; nudge (optional): moves a logo a few pixels [right, down] so close neighbors don't overlap. */
  const ABC = { name: 'ABC Supply', logo: 'abc' }, BONE = { name: 'Bone Roofing Supply', logo: 'bone' }, JJ = { name: 'JJ Superior Metal', logo: 'jj' };
  const DISTRIBUTORS = {
    carlisle: {
      title: 'Carlisle distributors', width: 185, shift: [0, 17],
      places: [
        { ...ABC, town: 'Machesney Park', address: '7167 Greenlee Dr, Machesney Park, IL 61011', phone: '(815) 637-6977', at: [-88.96147, 42.37426] },
        { ...ABC, town: 'Rockford', address: '2020 Harrison Ave, Rockford, IL 61104', phone: '(815) 398-0785', at: [-89.06547, 42.23963] },
        { ...ABC, town: 'Mundelein', address: '930 S Lake St, Mundelein, IL 60060', phone: '(847) 949-2440', at: [-87.9946, 42.2504] },
        { ...ABC, town: 'Chicago', address: '1760 N Kingsbury St, Chicago, IL 60614', phone: '(312) 725-1066', at: [-87.65716, 41.91419], nudge: [6, -8] },
        { ...ABC, town: 'Cicero', address: '1600 S Laramie Ave, Cicero, IL 60804', phone: '(708) 222-8222', at: [-87.7542, 41.8585], nudge: [-2, 7] },
        { ...ABC, town: 'Alsip', address: '12601 S Springfield Ave, Alsip, IL 60803', phone: '(708) 396-1414', at: [-87.7157, 41.6646] },
        { ...ABC, town: 'Aurora', address: '1000 Rathbone Ave, Aurora, IL 60506', phone: '(630) 844-1700', at: [-88.3409, 41.7473] },
        { ...ABC, town: 'Manteno', address: '100 S Spruce St, Manteno, IL 60950', phone: '(815) 468-7041', at: [-87.858349, 41.250328] },
        { ...BONE, town: 'Villa Park', address: '880 N Addison Rd, Villa Park, IL 60181', phone: '(630) 628-8170', at: [-87.99028, 41.90693] }
      ]
    },
    drexel: {
      title: 'Drexel distributor', width: 105, shift: [0, 0],
      places: [
        { ...JJ, town: 'Hillside', address: '4302 Warren Ave, Hillside, IL 60162', phone: '(708) 544-3757', at: [-87.89069, 41.87952] }
      ]
    }
  };
  const svgEl = document.getElementById('terrMap');
  if (!svgEl || !window.d3 || !window.topojson) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => s.toLowerCase().replace(/[^a-z]/g, '');
  const covers = (key, f) => {
    const list = TERRITORIES[key].counties[f.id.slice(0, 2)];
    return list === 'ALL' || (!!list && list.some(n => norm(n) === norm(f.properties.name)));
  };
  let current = svgEl.dataset.show || 'carlisle', drawn = false, visible = false, timers = [];
  // Each manufacturer's counties, map key and button take its logo color (see "Territory colors" in styles.css)
  const paint = () => { svgEl.closest('.territory').dataset.maker = current; };
  paint();
  let dist = null; // 'carlisle' or 'drexel' while the map is zoomed in on distributors
  let frame = () => {}; // set once the map is drawn: hides or shows Indiana, centers, zooms and places the pins

  // Mark the current territory's counties, then light them in a wave outward from Chicago
  const light = () => {
    if (!drawn) return;
    timers.forEach(clearTimeout);
    timers = [];
    const wave = [];
    svgEl.querySelectorAll('.county').forEach(p => {
      const on = covers(current, p.__data__);
      p.style.transition = 'none'; // go dark at once, no fade, so the wave always starts from an empty map
      p.classList.remove('lit');
      p.classList.toggle('in', on);
      if (!on) return;
      const b = p.getBBox();
      wave.push({ p, x: b.x + b.width / 2, y: b.y + b.height / 2 });
    });
    svgEl.getBoundingClientRect(); // apply the dark map before the fades come back
    getComputedStyle(wave[0].p).fill;
    svgEl.querySelectorAll('.county').forEach(p => { p.style.transition = ''; });
    const city = svgEl.querySelector('.city');
    const cx = +city.getAttribute('cx'), cy = +city.getAttribute('cy');
    wave.forEach(w => { w.d = Math.hypot(w.x - cx, w.y - cy); });
    svgEl.classList.toggle('il-all', visible && TERRITORIES[current].counties['17'] === 'ALL');
    frame();
    if (!visible) return;
    const speed = Math.min(9, 1800 / Math.max(...wave.map(w => w.d))); // ms per map unit, 1.8s at most
    wave.forEach(({ p, d }) => {
      if (reduce) p.classList.add('lit');
      else timers.push(setTimeout(() => p.classList.add('lit'), 150 + d * speed));
    });
  };

  const buttons = document.querySelectorAll('[data-territory]');
  const distButtons = document.querySelectorAll('[data-dist]');
  const pinsEl = document.getElementById('terrPins'), infoEl = document.getElementById('terrInfo'), backEl = document.getElementById('terrBack');
  const title = document.getElementById('terrTitle');

  const showDist = key => {
    dist = key;
    distButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dist === key)));
    title.textContent = key ? DISTRIBUTORS[key].title : TERRITORIES[current].title;
    backEl.hidden = !key;
    infoEl.hidden = true;
  };
  buttons.forEach(btn => btn.addEventListener('click', () => {
    current = btn.dataset.territory;
    paint();
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    svgEl.setAttribute('aria-label', TERRITORIES[current].label);
    // Show this manufacturer's distributor button; with none (Wausau, Anchor) keep its space so nothing jumps
    const has = !!DISTRIBUTORS[current];
    document.getElementById('terrDist').classList.toggle('off', !has);
    if (has) distButtons.forEach(b => { b.hidden = b.dataset.dist !== current; });
    showDist(null);
    visible = true;
    light();
  }));
  distButtons.forEach(btn => btn.addEventListener('click', () => {
    showDist(btn.dataset.dist === dist ? null : btn.dataset.dist);
    frame();
    // On phones the map sits above the buttons: bring it into view if it has scrolled off
    const top = svgEl.getBoundingClientRect().top, head = document.querySelector('.site-header').offsetHeight;
    if (dist && top < head) svgEl.closest('.territory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
  backEl.addEventListener('click', () => { const b = document.querySelector(`[data-dist="${dist}"]`); showDist(null); frame(); b.focus({ preventScroll: true }); });

  // Directions open in Apple Maps on iPhone, iPad and Mac, and in Google Maps on everything else.
  // On iPhone and iPad the link has no new tab, so the Maps app opens without leaving an empty one behind.
  const directions = place => {
    const apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
    const handheld = apple && navigator.maxTouchPoints > 1; // iPads say they are Macs, but only they have a touch screen
    const url = apple
      ? 'https://maps.apple.com/?daddr=' + encodeURIComponent(place.address)
      : 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(place.name + ', ' + place.address);
    return `<a href="${url}"${handheld ? '' : ' target="_blank"'} rel="noopener">Directions</a>`;
  };
  const showInfo = (place, pin) => {
    pinsEl.querySelectorAll('.pin').forEach(p => p.setAttribute('aria-pressed', String(p === pin)));
    infoEl.innerHTML = `<strong>${place.name}, ${place.town}</strong><span>${place.address}</span>
      <span class="ti-links"><a href="tel:${place.phone.replace(/\D/g, '')}">${place.phone}</a>${directions(place)}</span>`;
    infoEl.hidden = false;
  };
  document.addEventListener('territory:visible', () => { visible = true; light(); });

  d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json').then(us => {
    const counties = topojson.feature(us, us.objects.counties).features.filter(f => /^1[78]/.test(f.id));
    const states = topojson.feature(us, us.objects.states).features.filter(f => f.id === '17' || f.id === '18');
    const svg = d3.select(svgEl);
    const proj = d3.geoTransverseMercator().rotate([88, -40]).fitExtent([[16, 16], [504, 744]], { type: 'FeatureCollection', features: states });
    const path = d3.geoPath(proj);
    const tip = document.getElementById('terrTip');

    svg.append('g').selectAll('path').data(counties).join('path')
      .attr('d', path)
      .attr('class', f => 'county' + (f.id.startsWith('18') ? ' in-state' : ''))
      .on('mousemove', (e, f) => {
        const box = svgEl.parentNode.getBoundingClientRect();
        tip.textContent = f.properties.name + ' County, ' + (f.id.startsWith('17') ? 'IL' : 'IN');
        tip.style.left = (e.clientX - box.left + 12) + 'px';
        tip.style.top = (e.clientY - box.top + 12) + 'px';
        tip.style.opacity = 1;
      })
      .on('mouseleave', () => { tip.style.opacity = 0; });

    const stateG = svg.append('g');
    stateG.selectAll('path').data(states).join('path').attr('d', path).attr('class', f => 'state' + (f.id === '18' ? ' in-state' : ''));
    const label = (txt, lonlat) => { const [x, y] = proj(lonlat); svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle').attr('class', 'st-label st-' + txt.toLowerCase() + (txt === 'INDIANA' ? ' in-state' : '')).text(txt); };
    // centered across each state's width at this latitude
    label('ILLINOIS', [-89.2, 39.4]);
    label('INDIANA', [-86.3, 39.4]);

    const [cx, cy] = proj([-87.63, 41.88]);
    svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 5).attr('class', 'city');
    svg.append('text').attr('x', cx - 10).attr('y', cy + 4).attr('class', 'city-label').attr('text-anchor', 'end').text('Chicago');

    // Crop the drawing area to the two states so there is no empty band above or below
    const bb = stateG.node().getBBox(), pad = 6;
    const w = bb.width + pad * 2, h = bb.height + pad * 2;
    const il = stateG.selectAll('path').filter(f => f.id === '17').node().getBBox();
    const both = bb.x - pad, ilOnly = il.x + il.width / 2 - w / 2; // left edge of the view: both states, or Illinois centered
    svgEl.setAttribute('viewBox', [both, bb.y - pad, w, h].join(' '));
    // Put each distributor's logo on its spot, placed for the zoomed-in view; clicking it shows the address
    const placePins = view => {
      pinsEl.hidden = !dist;
      pinsEl.replaceChildren(...(dist ? DISTRIBUTORS[dist].places : []).map((p, i) => {
        const [x, y] = proj(p.at);
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'pin pin-' + p.logo;
        pin.setAttribute('aria-pressed', 'false');
        pin.setAttribute('aria-label', `${p.name}, ${p.town}: show address`);
        pin.style.cssText = `left:${(x - view[0]) / view[2] * 100}%;top:${(y - view[1]) / view[3] * 100}%;margin:${p.nudge ? `${p.nudge[1]}px 0 0 ${p.nudge[0]}px` : 0};animation-delay:${reduce ? 0 : 600 + i * 70}ms`;
        pin.innerHTML = '<b></b>';
        pin.addEventListener('click', () => showInfo(p, pin));
        return pin;
      }));
    };
    frame = () => {
      const only = !TERRITORIES[current].counties['18'];
      let view = [only ? ilOnly : both, bb.y - pad, w, h];
      if (dist) {
        const d = DISTRIBUTORS[dist], pts = d.places.map(p => proj(p.at));
        const mid = i => (Math.min(...pts.map(p => p[i])) + Math.max(...pts.map(p => p[i]))) / 2;
        const vh = d.width * h / w;
        view = [mid(0) - d.width / 2 + d.shift[0], mid(1) - vh / 2 + d.shift[1], d.width, vh];
      }
      const terr = svgEl.closest('.territory');
      terr.classList.toggle('il-only', only);
      terr.classList.toggle('zoomed', !!dist);
      placePins(view);
      svg.transition().duration(reduce ? 0 : 700).attr('viewBox', view.join(' '));
    };

    drawn = true;
    light();
  }).catch(() => { svgEl.closest('.terr-map').style.display = 'none'; });
})();
