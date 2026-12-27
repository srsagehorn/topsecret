/* OuterShell Chicago: roof layers, their products, and where each one is in Carlisle's binder.
   Used by js/roof.js (Carlisle page) and js/roof-builder.js (quote and submittal page).

   Page numbers are PDF pages of the August 2026 "Carlisle Membranes Digital Binder" (1,351 pages).
   If Carlisle publishes a new binder, the page numbers below must be updated too.
   A section is [title, first page, last page, on by default]. */
window.ROOF = (() => {
  'use strict';
  const BINDER = {
    url: 'https://ccm-p-001.sitecorecontenthub.cloud/api/public/content/251ace9b3e434cdb8a81ed475e7f1c25?v=5f7c83fa',
    name: 'Carlisle Membranes Digital Binder, August 2026',
    pages: 1351,
    mb: 86
  };

  // Top of the roof to the bottom. off: true = not included unless someone turns it on.
  const LAYERS = [
    { k: 'over', name: 'Overburden', off: true, def: 'Concrete roof pavers', products: ['Concrete roof pavers', 'Ipe wood pavers', 'Pedestal system', 'Lok-Down wind uplift', 'Traditional roof garden', 'Modular roof garden', 'Solar panels', 'Walkway pads'] },
    { k: 'mem', name: 'Membrane', def: 'Sure-Weld TPO', products: ['Sure-Weld TPO', 'Sure-Weld SAT', 'FleeceBACK TPO', 'Sure-Seal EPDM', 'Sure-Tough EPDM', 'Sure-White EPDM', 'FleeceBACK EPDM', 'Sure-Flex PVC', 'Sure-Flex KEE HP', 'FleeceBACK PVC', 'Sure-Flex FRS', 'KEE HP FleeceBACK'] },
    { k: 'adh', name: 'Adhesive', def: 'CAV-GRIP III', products: ['CAV-GRIP III', 'CAV-GRIP PVC', 'Flexible FAST', 'HydroBond', 'Sure-Weld TPO Bonding Adhesive', 'Low-VOC Bonding Adhesive', 'Sure-Flex PVC Low-VOC Bonding Adhesive', '1168 Low-VOC PVC Bonding Adhesive'] },
    { k: 'cover', name: 'Cover board', def: 'SecurShield HD', products: ['SecurShield HD', 'SecurShield HD Plus', 'SecurShield HD Composite', 'InsulBase HD', 'StormBase', 'SECUROCK Weather Defense', 'DEXcell FA VSH', 'DensDeck StormX Prime', 'EcoStorm VSH'] },
    { k: 'ins', name: 'Insulation', def: 'InsulBase polyiso', products: ['InsulBase polyiso', 'SecurShield polyiso', 'ThermaThin 7', 'Polyiso Eco', 'Tapered polyiso', 'Non-halogenated (NH)', 'EPS', 'XPS', 'ADVANC-R panels'] },
    { k: 'avb', name: 'Air & vapor barrier', def: 'VapAir Seal 725TR', products: ['VapAir Seal 725TR', 'VapAir Seal TR Plus', 'VapAir Seal MD', 'SureMB 70 SA', 'SureMB 90', 'SureMB 90TG / 120TG'] },
    { k: 'deck', name: 'Roof deck', def: 'Steel', products: ['Steel', 'Structural concrete', 'Wood'] }
  ];

  // Which part of the binder a membrane belongs to
  const family = mem => /EPDM/.test(mem) ? 'epdm' : /TPO|Sure-Weld/.test(mem) ? 'tpo' : 'pvc';
  const system = mem => /FleeceBACK/.test(mem) ? 'fb' : family(mem);
  const adhesiveFor = mem => system(mem) === 'fb' ? 'Flexible FAST' : family(mem) === 'pvc' ? 'CAV-GRIP PVC' : 'CAV-GRIP III';

  // Sections that follow one another: [title, first page], ending on the last page given
  const run = (end, ...items) => items.map(([title, from], i) => [title, from, (items[i + 1] ? items[i + 1][1] : end + 1) - 1, false]);

  const SYSTEMS = {
    epdm: {
      name: 'EPDM',
      general: [['Description and design considerations', 9, 12, true], ['Quality assurance and submittals', 12, 13, true], ['Warranty and warranty tables', 13, 34, true], ['Job conditions, delivery and storage', 35, 36, true]],
      mem: [['EPDM membranes', 37, 40, true], ['Membrane placement and securement', 59, 68, true], ['Flashings', 68, 69, true]],
      adh: [['Adhesives, primers and related materials', 46, 48, true], ['Insulation adhesive', 49, 50, true]], bead: 25,
      cover: [['Cover boards and slip sheets', 44, 46, true]], ins: [['Insulation and underlayments', 40, 43, true]], attach: [56, 59],
      avb: [['Vapor and air barrier', 50, 51, true]], deck: [['Roof deck and substrate criteria', 53, 56, true]],
      walk: [['Roof walkways', 53, 53], ['Installing roof walkways', 69, 69]],
      details: run(186, ['Ballasted roofs', 95], ['Mechanically fastened roofs', 97], ['Metal edges and gravel stops', 112], ['Membrane splices', 119], ['Expansion joints', 125], ['Curb flashing', 132], ['Drains', 137], ['Pipe flashing', 142], ['Terminations', 150], ['Parapet and curb flashing', 153], ['Tie-ins', 158], ['Inside and outside corners', 164], ['Sealant pockets', 173], ['Through-wall scuppers', 179], ['Lightning rods', 182], ['Valley', 184], ['Sleeper', 185], ['I-beam penetration', 186]),
      extra: [['Ballast criteria', 71, 74], ['25 and 30-year warranty design enhancements', 75, 90]]
    },
    tpo: {
      name: 'TPO',
      general: [['Description and design considerations', 189, 191, true], ['Quality assurance and submittals', 191, 193, true], ['Warranty and warranty tables', 193, 212, true], ['Job conditions, delivery and storage', 213, 214, true]],
      mem: [['TPO membranes', 215, 217, true], ['Membrane placement and securement', 238, 242, true], ['Heat welding and repairs', 242, 244, true], ['Flashings', 244, 247, true]],
      adh: [['Adhesives, primers and related materials', 224, 227, true], ['Insulation adhesive', 228, 229, true]], bead: 205,
      cover: [['Cover boards and slip sheets', 222, 224, true]], ins: [['Insulation and underlayments', 217, 221, true]], attach: [235, 238],
      avb: [['Vapor and air barrier', 229, 230, true]], deck: [['Roof deck and substrate criteria', 233, 235, true]],
      walk: [['Roof walkways', 232, 232], ['Installing roof walkways', 247, 247]],
      details: run(366, ['Mechanically fastened roofs', 299], ['Metal edges and gravel stops', 304], ['Membrane splices', 309], ['Expansion joints', 311], ['Curb flashing', 317], ['Drains', 321], ['Pipe flashing', 326], ['Terminations', 333], ['Parapet flashing', 336], ['Tie-ins', 343], ['Inside and outside corners', 349], ['Sealant pockets', 356], ['Through-wall scuppers', 358], ['Lightning rods', 361], ['Sleeper', 363], ['Contour Rib accessories', 364]),
      extra: [['Induction welding attachment (RhinoBond / Isoweld)', 249, 266], ['TPO flashing with Sure-White EPDM products', 267, 284], ['16 ft wide mechanically fastened systems', 285, 296]]
    },
    pvc: {
      name: 'PVC / KEE HP',
      general: [['Description and design considerations', 369, 371, true], ['Quality assurance and submittals', 371, 373, true], ['Warranty and warranty tables', 373, 393, true], ['Job conditions, delivery and storage', 394, 394, true]],
      mem: [['PVC and KEE HP membranes', 395, 399, true], ['Membrane placement and securement', 420, 424, true], ['Heat welding and repairs', 424, 426, true], ['Flashings', 426, 428, true]],
      adh: [['Adhesives, primers and related materials', 406, 409, true], ['Insulation adhesive', 410, 410, true]], bead: 385,
      cover: [['Cover boards and slip sheets', 404, 406, true]], ins: [['Insulation and underlayments', 399, 403, true]], attach: [417, 420],
      avb: [['Vapor and air barrier', 410, 411, true]], deck: [['Roof deck and substrate criteria', 415, 417, true]],
      walk: [['Roof walkways', 413, 414], ['Installing roof walkways', 428, 428]],
      details: run(511, ['Mechanically fastened roofs', 451], ['Metal edges and gravel stops', 455], ['Membrane splices', 460], ['Expansion joints', 461], ['Curb flashing', 467], ['Drains', 471], ['Pipe flashing', 476], ['Terminations', 483], ['Parapet flashing', 486], ['Tie-ins', 489], ['Inside and outside corners', 493], ['Sealant pockets', 500], ['Through-wall scuppers', 502], ['Lightning rods', 506], ['Sleeper', 508], ['Contour Rib accessories', 509]),
      extra: [['Induction welding attachment (RhinoBond / Isoweld)', 429, 448]]
    },
    fb: {
      name: 'FleeceBACK',
      general: [['Description and design considerations', 515, 518, true], ['Quality assurance and submittals', 518, 520, true], ['Warranty and warranty tables', 520, 534, true], ['Job conditions, delivery and storage', 535, 535, true]],
      mem: [['FleeceBACK membranes', 536, 542, true], ['Membrane placement and securement', 570, 575, true], ['Heat welding and repairs (TPO and PVC)', 575, 578, true], ['Flashings', 578, 581, true]],
      adh: [['Adhesives, primers and related materials', 550, 557, true]], bead: 532,
      cover: [['Cover boards', 547, 549, true]], ins: [['Insulation and underlayments', 542, 546, true]], attach: [567, 570],
      avb: [['Vapor and air barrier, primers', 558, 559, true]], deck: [['Roof deck and substrate criteria', 564, 567, true]],
      walk: [['Roof walkways', 562, 563], ['Installing roof walkways', 581, 581]],
      details: run(647, ['Metal edges and gravel stops', 611], ['Membrane splices', 616], ['Expansion joints', 619], ['Drains', 623], ['Pipe flashing', 625], ['Terminations', 627], ['Parapet flashing', 630], ['Inside and outside corners', 636], ['Sealant pockets', 640], ['Through-wall scuppers', 642], ['Accessories and bead adhesive', 645]),
      extra: [['Direct application over lightweight insulating concrete', 583, 584], ['Mechanically fastened membrane option', 585, 590], ['RapidLock (RL) roofing system', 591, 608]]
    }
  };

  // The binder sections offered for each layer, given the chosen products
  const layerSections = (k, product, mem) => {
    const s = SYSTEMS[system(mem)], epdm = family(mem) === 'epdm';
    const attach = [['Installing insulation and cover boards', ...s.attach, true], ['Insulation attachment patterns (G-09)', 767, 792]];
    if (k === 'mem') return [
      ...s.mem.map(x => epdm && /^Heat welding/.test(x[0]) ? [x[0], x[1], x[2], false] : x),
      epdm ? ['EPDM splicing and splice repairs (E-02)', 954, 960] : ['Heat welding equipment (T-01)', 945, 953]
    ];
    if (k === 'adh') {
      const foam = product === 'Flexible FAST';
      return [...s.adh, ['Flexible FAST bead spacing table', s.bead, s.bead, foam], ['Flexible FAST equipment and setup (G-02)', 733, 736, foam], ['Flexible FAST attachment and coverage rates (G-03)', 737, 744, foam]];
    }
    if (k === 'cover' || k === 'ins') return [...s[k], ...attach];
    if (k === 'avb') return [...s.avb,
      ['Applying VapAir Seal 725TR (G-08)', 761, 765, /725TR/.test(product)],
      ['Applying VapAir Seal MD (G-12)', 807, 810, /Seal MD/.test(product)],
      ['SureMB base sheets (from P-01)', 939, 940, /SureMB/.test(product)]];
    if (k === 'deck') return s.deck;
    if (k === 'over') {
      const is = re => re.test(product);
      return [
        ['Plaza paver systems and details (G-16)', 876, 899, is(/paver|Pedestal|Lok-Down/i)],
        ['Traditional roof garden system and details', 1029, 1090, is(/^Traditional/)],
        ['Modular tray roof garden system and details', 1091, 1118, is(/^Modular/)],
        ['Rooftop component anchorage (G-20)', 922, 931, is(/Solar/)],
        ...s.walk.map(x => [...x, is(/Walkway/)]),
        ['Roof walkway installations (G-06)', 755, 758, is(/Walkway/)],
        ['Synthetic turf system (G-19)', 912, 920]
      ];
    }
    return [];
  };

  const SUPPLEMENTS = [['Application over lightweight insulating concrete (G-04)', 745, 746], ['Flashing considerations and metal work (G-05)', 747, 754], ['Daily seal and clean up (G-07)', 759, 760], ['Aqua Base 120 bonding adhesive (G-10)', 793, 798], ['Metal edging (G-11)', 799, 805], ['LiquiSeal liquid flashing (G-13)', 811, 828], ['VacuSeal vent secured system (G-14)', 829, 860], ['ChannelDry roof assembly (G-15)', 862, 875], ['Electronic leak detection (G-17)', 900, 904], ['Rooftop recycling program (G-18)', 906, 911], ['Related products (P-01)', 933, 943]];
  const REFERENCES = [['Construction generated moisture (DR-01)', 963, 966], ['FM 1-28 summary (DR-02)', 967, 970], ['FM 1-29 summary, adhered (DR-03)', 971, 974], ['FM 1-29 summary, mechanically fastened (DR-04)', 975, 978], ['Insulation fastening patterns (DR-05)', 979, 1000], ['Withdrawal resistance criteria (DR-06)', 1001, 1004], ['CRRC and LEED information (DR-07)', 1005, 1006], ['Wood nailers and securement (DR-08)', 1007, 1014], ['Designing for hail (DR-09)', 1015, 1016], ['Adhesive, sealant and primer compatibility (DR-10)', 1017, 1019], ['Metal edging (DR-12)', 1020, 1028]];
  const SPECIAL = [['FleeceBACK AFX specification and details', 649, 729], ['X-Tenda Coat restoration coatings', 1119, 1177], ['Metal retrofit with EPDM', 1179, 1215], ['Metal retrofit with TPO or PVC', 1217, 1267], ['Cold storage roofs', 1268, 1351]];

  // Groups that aren't a roof layer
  const otherGroups = mem => {
    const s = SYSTEMS[system(mem)];
    return [
      { id: 'details', name: `${s.name} installation details`, sections: s.details },
      { id: 'extra', name: `${s.name} attachments`, sections: s.extra },
      { id: 'supp', name: 'Spec supplements', sections: SUPPLEMENTS },
      { id: 'refs', name: 'Design references', sections: REFERENCES },
      { id: 'special', name: 'Other Carlisle systems', sections: SPECIAL }
    ];
  };
  const general = mem => { const s = SYSTEMS[system(mem)]; return { id: 'general', name: `${s.name} general and warranty`, sections: s.general }; };

  return { BINDER, LAYERS, SYSTEMS, family, system, adhesiveFor, layerSections, general, otherGroups };
})();
