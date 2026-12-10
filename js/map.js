/* OuterShell Chicago: territory map on the home page.
   Draws Illinois + Indiana counties and lights up the counties OuterShell covers,
   in a wave outward from Chicago when the map scrolls into view.
   To change the territory, edit the county lists below. */
(function () {
  'use strict';
  const COVERED = {
    '17': ['Stephenson', 'Winnebago', 'Boone', 'McHenry', 'Lake', 'Ogle', 'DeKalb', 'Kane', 'DuPage', 'Cook', 'Lee', 'Bureau',
           'LaSalle', 'Putnam', 'Marshall', 'Kendall', 'Grundy', 'Will', 'Kankakee', 'Livingston', 'Woodford', 'Iroquois', 'Ford'], // Illinois
    '18': ['Lake', 'Porter', 'LaPorte'] // Indiana
  };
  const svgEl = document.getElementById('terrMap');
  if (!svgEl || !window.d3 || !window.topojson) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => s.toLowerCase().replace(/[^a-z]/g, '');
  const covered = new Set(Object.entries(COVERED).flatMap(([st, names]) => names.map(n => st + norm(n))));
  let drawn = false, visible = false;

  const light = () => {
    if (!drawn || !visible) return;
    const c = svgEl.querySelector('.city');
    const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy');
    svgEl.querySelectorAll('.county.in').forEach(p => {
      const b = p.getBBox();
      const d = Math.hypot(b.x + b.width / 2 - cx, b.y + b.height / 2 - cy);
      setTimeout(() => p.classList.add('lit'), reduce ? 0 : 150 + d * 9);
    });
  };
  document.addEventListener('territory:visible', () => { visible = true; light(); });

  d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json').then(us => {
    const counties = topojson.feature(us, us.objects.counties).features.filter(f => /^1[78]/.test(f.id));
    const states = topojson.feature(us, us.objects.states).features.filter(f => f.id === '17' || f.id === '18');
    const svg = d3.select(svgEl);
    const proj = d3.geoTransverseMercator().rotate([88, -40]).fitExtent([[16, 16], [504, 744]], { type: 'FeatureCollection', features: states });
    const path = d3.geoPath(proj);
    const tip = document.getElementById('terrTip');
    const isIn = f => covered.has(f.id.slice(0, 2) + norm(f.properties.name));

    svg.append('g').selectAll('path').data(counties).join('path')
      .attr('d', path)
      .attr('class', f => 'county' + (isIn(f) ? ' in' : ''))
      .on('mousemove', (e, f) => {
        const box = svgEl.parentNode.getBoundingClientRect();
        tip.textContent = f.properties.name + ' County, ' + (f.id.startsWith('17') ? 'IL' : 'IN');
        tip.style.left = (e.clientX - box.left + 12) + 'px';
        tip.style.top = (e.clientY - box.top + 12) + 'px';
        tip.style.opacity = 1;
      })
      .on('mouseleave', () => { tip.style.opacity = 0; });

    const stateG = svg.append('g');
    stateG.selectAll('path').data(states).join('path').attr('d', path).attr('class', 'state');
    const label = (txt, lonlat) => { const [x, y] = proj(lonlat); svg.append('text').attr('x', x).attr('y', y).attr('text-anchor', 'middle').attr('class', 'st-label').text(txt); };
    // centered across each state's width at this latitude
    label('ILLINOIS', [-89.2, 39.4]);
    label('INDIANA', [-86.3, 39.4]);

    const [cx, cy] = proj([-87.63, 41.88]);
    svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 5).attr('class', 'city');
    svg.append('text').attr('x', cx - 10).attr('y', cy + 4).attr('class', 'city-label').attr('text-anchor', 'end').text('Chicago');

    // Crop the drawing area to the two states so there is no empty band above or below
    const bb = stateG.node().getBBox(), pad = 6;
    svgEl.setAttribute('viewBox', [bb.x - pad, bb.y - pad, bb.width + pad * 2, bb.height + pad * 2].join(' '));

    drawn = true;
    light();
  }).catch(() => { svgEl.closest('.terr-map').style.display = 'none'; });
})();
