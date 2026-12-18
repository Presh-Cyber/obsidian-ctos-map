'use strict';
const { Plugin, ItemView, PluginSettingTab, Setting, Notice } = require('obsidian');

const VIEW = 'ctos-map-view';
const RHO_CMD = 'rho-network:open';
const VERSION = 'v1.0.0';
const FONT = "'Arial Narrow','Helvetica Neue',Arial,sans-serif";
const PALETTES = {
  ctos: { n: 'CTOS', c1: '#4fa8d0', c2: '#5fd6d6' },
  ice: { n: 'ICE', c1: '#9ad9ff', c2: '#e6f7ff' },
  alert: { n: 'ALERT', c1: '#ff3b4e', c2: '#ff8a5c' },
  terminal: { n: 'TERMINAL', c1: '#2fd67a', c2: '#b6ffd0' },
  amber: { n: 'AMBER', c1: '#ffb400', c2: '#ffd96a' },
  mono: { n: 'MONO', c1: '#c4c9cd', c2: '#ffffff' },
  grey: { n: 'GREYSCALE', c1: '#8d9094', c2: '#f4f4f4' },
  magenta: { n: 'BLUME', c1: '#e0267f', c2: '#ffb3dc' },
  holo: { n: 'HOLOGRAM', c1: '#2fe0e8', c2: '#c9fffb' },
  violet: { n: 'VIOLET', c1: '#9a7bff', c2: '#e3d9ff' },
};
const DEFAULTS = {
  palette: 'ctos', nodeStyle: 'diamond', nodeSize: 100, glow: 100, linkLines: 40, linkDistance: 100, repulsion: 100, dashed: true, packets: true, packetRate: 10,
  bg: 'black', cityDim: 85, mapImage: '', cityScan: true, cityMarks: true, gridStrength: 35, gridFollow: false, scanlines: true, vignette: true, hatch: true, glitch: true, glitchRate: 30, rings: false,
  drift: 40, pulseRecent: true, brackets: true, tourSec: 6,
  groupBy: 'folder', layout: 'network', maxNodes: 500, exclude: ['04 Knowledge/Delta Vault', '04 Knowledge/Delta Playbooks', '99 Archive'], showDirLinks: true,
  collapsed: {}, names: 'near', labelSize: 9, hubLabelSize: 11, labelCase: 'as', labelBold: false, hoverCard: true, openIn: 'tab', showRecent: true, showActivity: true, showVault: true, showBars: true,
};
const SETTINGS = [
  ['SYSTEM', 'Colours', { k: 'palette', n: 'Palette', t: 'choice', o: Object.entries(PALETTES).map(([v, p]) => [v, p.n]) }],
  ['SYSTEM', 'Colours', { k: 'bg', n: 'Background', t: 'choice', o: [['black', 'BLACK'], ['navy', 'NAVY'], ['grid', 'CTOS GRID'], ['holo', 'HOLO CITY'], ['milanimg', 'MILAN MAP'], ['milan', 'HOLO MAP'], ['city', 'SOLID CITY']] }],
  ['DISPLAY', 'Grid', { k: 'gridStrength', n: 'Grid strength', t: 'slider', min: 5, max: 100, u: '%' }],
  ['DISPLAY', 'Grid', { k: 'gridFollow', n: 'Grid follows panning', t: 'toggle' }],
  ['DISPLAY', 'City', { k: 'cityDim', n: 'City brightness', t: 'slider', min: 10, max: 100, u: '%' }],
  ['DISPLAY', 'City', { k: 'mapImage', n: 'Map image path (blank = milan.jpg in plugin folder)', t: 'text', re: 'img' }],
  ['DISPLAY', 'City', { k: 'cityScan', n: 'City scan wave', t: 'toggle' }],
  ['DISPLAY', 'City', { k: 'cityMarks', n: 'Red alert markers', t: 'toggle' }],
  ['SYSTEM', 'Nodes', { k: 'nodeStyle', n: 'Node style', t: 'choice', o: [['diamond', 'DIAMOND'], ['tile', 'ICON TILE']] }],
  ['SYSTEM', 'Nodes', { k: 'nodeSize', n: 'Node size', t: 'slider', min: 50, max: 250, u: '%' }],
  ['SYSTEM', 'Nodes', { k: 'glow', n: 'Glow', t: 'slider', min: 0, max: 300, u: '%' }],
  ['SYSTEM', 'Links', { k: 'linkLines', n: 'Link lines', t: 'slider', min: 0, max: 100, u: '%' }],
  ['SYSTEM', 'Links', { k: 'dashed', n: 'Dashed note links', t: 'toggle' }],
  ['SYSTEM', 'Links', { k: 'showDirLinks', n: 'Folder links', t: 'toggle' }],
  ['SYSTEM', 'Links', { k: 'packets', n: 'Data packets', t: 'toggle' }],
  ['SYSTEM', 'Links', { k: 'packetRate', n: 'Packet rate', t: 'slider', min: 1, max: 40 }],
  ['DISPLAY', 'Screen', { k: 'scanlines', n: 'Scanlines', t: 'toggle' }],
  ['DISPLAY', 'Screen', { k: 'vignette', n: 'Vignette', t: 'toggle' }],
  ['DISPLAY', 'Screen', { k: 'hatch', n: 'Hatched tags', t: 'toggle' }],
  ['DISPLAY', 'Screen', { k: 'rings', n: 'Reticle lines', t: 'toggle' }],
  ['DISPLAY', 'Glitch', { k: 'glitch', n: 'Signal glitch', t: 'toggle' }],
  ['DISPLAY', 'Glitch', { k: 'glitchRate', n: 'Glitch rate', t: 'slider', min: 5, max: 100 }],
  ['MOTION', 'Movement', { k: 'drift', n: 'Idle drift', t: 'slider', min: 0, max: 100 }],
  ['MOTION', 'Movement', { k: 'linkDistance', n: 'Link distance', t: 'slider', min: 50, max: 250, u: '%', re: 'alpha' }],
  ['MOTION', 'Movement', { k: 'repulsion', n: 'Repulsion', t: 'slider', min: 40, max: 300, u: '%', re: 'alpha' }],
  ['MOTION', 'Live', { k: 'pulseRecent', n: 'Ping recent edits', t: 'toggle' }],
  ['MOTION', 'Live', { k: 'brackets', n: 'Spinning hub brackets', t: 'toggle' }],
  ['MOTION', 'Tour', { k: 'tourSec', n: 'Tour seconds per stop', t: 'slider', min: 3, max: 20 }],
  ['MAP', 'Layout', { k: 'layout', n: 'Layout', t: 'choice', o: [['network', 'NETWORK'], ['radial', 'RADIAL']], re: 'alpha' }],
  ['MAP', 'Layout', { k: 'groupBy', n: 'Group by', t: 'choice', o: [['folder', 'FOLDER'], ['tag', 'TAG']], re: 'build' }],
  ['MAP', 'Layout', { k: 'maxNodes', n: 'Max nodes', t: 'slider', min: 50, max: 1500, re: 'build' }],
  ['MAP', 'Filter', { k: 'exclude', n: 'Excluded folders (one per line)', t: 'area', re: 'build' }],
  ['NOTES', 'Labels', { k: 'names', n: 'Names', t: 'choice', o: [['near', 'NEAR'], ['all', 'ALL'], ['off', 'OFF']] }],
  ['NOTES', 'Labels', { k: 'labelSize', n: 'Note label size', t: 'slider', min: 7, max: 18, u: 'px' }],
  ['NOTES', 'Labels', { k: 'hubLabelSize', n: 'Group label size', t: 'slider', min: 8, max: 20, u: 'px' }],
  ['NOTES', 'Labels', { k: 'labelCase', n: 'Note label case', t: 'choice', o: [['as', 'AS WRITTEN'], ['upper', 'UPPERCASE']] }],
  ['NOTES', 'Labels', { k: 'labelBold', n: 'Bold note labels', t: 'toggle' }],
  ['NOTES', 'Behaviour', { k: 'hoverCard', n: 'Hover card', t: 'toggle' }],
  ['NOTES', 'Behaviour', { k: 'openIn', n: 'Open notes in', t: 'choice', o: [['same', 'SAME'], ['tab', 'TAB'], ['split', 'SPLIT']] }],
  ['NOTES', 'Panels', { k: 'showRecent', n: 'Recent edits', t: 'toggle' }],
  ['NOTES', 'Panels', { k: 'showActivity', n: 'Activity', t: 'toggle' }],
  ['NOTES', 'Panels', { k: 'showVault', n: 'Vault stats', t: 'toggle' }],
  ['NOTES', 'Panels', { k: 'showBars', n: 'Folder bars', t: 'toggle' }],
].map(([tab, sec, d]) => Object.assign({ tab, sec }, d));

const ICONS = {
  phone: ['..#####..', '..#...#..', '..#...#..', '..#...#..', '..#...#..', '..#...#..', '..#####..', '..#.#.#..', '..#####..'],
  cross: ['....#....', '...#.#...', '..#.#.#..', '.#..#..#.', '#.#####.#', '.#..#..#.', '..#.#.#..', '...#.#...', '....#....'],
  target: ['#.#...#.#', '.........', '#.......#', '.........', '....#....', '.........', '#.......#', '.........', '#.#...#.#'],
  folder: ['#####....', '#...#....', '#...#####', '#.......#', '#.......#', '#.......#', '#.......#', '#.......#', '#########'],
  doc: ['#######..', '#.....##.', '#.....#.#', '#.....###', '#.......#', '#.#####.#', '#.......#', '#.#####.#', '#########'],
  mail: ['#########', '##.....##', '#.#...#.#', '#..#.#..#', '#...#...#', '#.......#', '#.......#', '#.......#', '#########'],
  lock: ['..#####..', '.#.....#.', '.#.....#.', '#########', '#.......#', '#...#...#', '#...#...#', '#.......#', '#########'],
  eye: ['.........', '..#####..', '.#.....#.', '#..###..#', '#.#####.#', '#..###..#', '.#.....#.', '..#####..', '.........'],
  chip: ['..#.#.#..', '#########', '#.......#', '##.###.##', '#.......#', '##.###.##', '#.......#', '#########', '..#.#.#..'],
  net: ['#.......#', '.#.....#.', '..#...#..', '...#.#...', '....#....', '...#.#...', '..#...#..', '.#.....#.', '#.......#'],
};
const TABS = ['SYSTEM', 'DISPLAY', 'MOTION', 'MAP', 'NOTES'];

const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const h = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const ago = (ms) => { const s = (Date.now() - ms) / 1000; return s < 60 ? 'NOW' : s < 3600 ? Math.floor(s / 60) + 'M' : s < 86400 ? Math.floor(s / 3600) + 'H' : Math.floor(s / 86400) + 'D'; };
const ease = (a, b, f) => a + (b - a) * f;

class CtosView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.S = plugin.settings; }
  getViewType() { return VIEW; }
  getDisplayText() { return 'CTOS Map'; }
  getIcon() { return 'diamond'; }

  async onOpen() {
    const root = this.contentEl; root.empty(); root.addClass('ctos-view'); root.tabIndex = 0;
    this.cv = h('canvas', '', null, root); this.ctx = this.cv.getContext('2d');
    h('div', 'ctos-scan', null, root); h('div', 'ctos-vig', null, root);
    this.ui = h('div', 'ctos-ui', null, root);
    this.cam = { x: 0, y: 0, k: 0.9 }; this.camT = null; this.hover = null; this.focus = null; this.q = ''; this.match = null;
    this.t0 = performance.now(); this.packets = []; this.gl = 0; this.tour = false; this.nextTour = 0; this.tourI = 0; this.hidden = false; this.stTab = 'SYSTEM'; this.sq = '';
    this.buildUI();
    this.hatchPat = this.makeHatch();
    this.applyLook();
    this.build();
    const on = (t, e, f, o) => this.registerDomEvent(t, e, f, o);
    on(this.cv, 'mousemove', (e) => this.onMove(e));
    on(this.cv, 'mousedown', (e) => { root.focus(); this.drag = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false }; });
    on(window, 'mouseup', (e) => { if (this.drag && !this.drag.moved && e.target === this.cv) this.onClick(e); this.drag = null; });
    on(this.cv, 'wheel', (e) => { e.preventDefault(); this.camT = null; this.cam.k = Math.min(5, Math.max(0.2, this.cam.k * (e.deltaY < 0 ? 1.12 : 0.89))); }, { passive: false });
    on(window, 'keydown', (e) => this.onKey(e));
    this.registerEvent(this.app.metadataCache.on('resolved', () => { clearTimeout(this._r); this._r = setTimeout(() => this.build(), 1500); }));
    this.registerEvent(this.app.metadataCache.on('changed', (f) => { const n = this.byId && this.byId.get(f.path); if (n) { n.pulse = performance.now(); this.gl = performance.now() + 120; } clearTimeout(this._p); this._p = setTimeout(() => this.refreshPanels(), 800); }));
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(root);
    this.clock = window.setInterval(() => { this.liveEl.textContent = 'LIVE ' + new Date().toTimeString().slice(0, 8); }, 1000);
    this.registerInterval(this.clock);
    this.registerInterval(window.setInterval(() => this.refreshPanels(), 30000));
    this.resize();
    const loop = () => { if (root.isShown()) this.draw(); this.raf = requestAnimationFrame(loop); };
    loop();
  }
  async onClose() { cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); }

  // ---------- settings plumbing ----------
  set(k, v, def) {
    this.S[k] = v; this.plugin.saveSettings();
    if (k === 'palette' || k === 'bg' || ['scanlines', 'vignette'].includes(k)) this.applyLook();
    if (k === 'rings') this.btns.rings.toggleClass('on', v);
    if (k === 'names') this.btns.names.toggleClass('on', v === 'all');
    if (k === 'layout') this.btns.view.setText('VIEW ' + v.toUpperCase().slice(0, 3));
    if (k === 'mapImage') { this.mapImg = null; this.mapImgState = null; }
    if (def && def.re === 'build') this.build(); else if (def && def.re === 'alpha') this.alpha = 1;
    this.syncPanels();
  }
  applyLook() {
    const p = this.pal = PALETTES[this.S.palette] || PALETTES.ctos, r = this.contentEl;
    r.style.setProperty('--c1', p.c1); r.style.setProperty('--c2', p.c2);
    r.toggleClass('scan', !!this.S.scanlines); r.toggleClass('vig', !!this.S.vignette);
  }
  resize() {
    const r = this.contentEl.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    this.W = Math.max(200, r.width); this.H = Math.max(200, r.height); this.dpr = d;
    this.cv.width = this.W * d; this.cv.height = this.H * d;
  }
  makeHatch() {
    const c = document.createElement('canvas'); c.width = c.height = 6;
    const g = c.getContext('2d'); g.strokeStyle = 'rgba(200,205,210,0.42)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 6); g.lineTo(6, 0); g.moveTo(-1, 1); g.lineTo(1, -1); g.moveTo(5, 7); g.lineTo(7, 5); g.stroke();
    return this.ctx.createPattern(c, 'repeat');
  }

  // ---------- DOM UI ----------
  buildUI() {
    const ui = this.ui; ui.empty(); this.btns = {};
    const top = h('div', 'ctos-top', null, ui);
    const br = h('div', 'ctos-brand', null, top); h('i', '', null, br); h('span', '', 'CTOS', br); h('small', '', VERSION, br);
    const sw = h('div', 'ctos-search', null, top);
    this.input = h('input', '', null, sw); this.input.type = 'text'; this.input.placeholder = 'Search notes  /';
    this.resEl = h('div', 'ctos-res', null, sw); this.resEl.style.display = 'none';
    this.input.addEventListener('input', () => this.onSearch());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const r = this.results && this.results[this.ri || 0]; if (r) this.pick(r); }
      else if (e.key === 'ArrowDown') { this.ri = Math.min((this.results || []).length - 1, (this.ri || 0) + 1); this.paintRes(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { this.ri = Math.max(0, (this.ri || 0) - 1); this.paintRes(); e.preventDefault(); }
      else if (e.key === 'Escape') { this.input.value = ''; this.onSearch(); this.input.blur(); this.contentEl.focus(); }
      e.stopPropagation();
    });
    const rt = h('div', 'ctos-right', null, top);
    this.liveEl = h('span', 'ctos-live', 'LIVE ' + new Date().toTimeString().slice(0, 8), rt);
    const mk = (key, label, fn) => { const b = h('button', 'ctos-btn', label, rt); b.addEventListener('click', fn); this.btns[key] = b; return b; };
    mk('fit', 'FIT', () => this.fitView());
    mk('rings', 'RETICLE', () => this.set('rings', !this.S.rings)).toggleClass('on', this.S.rings);
    mk('names', 'NAMES', () => this.cycleNames()).toggleClass('on', this.S.names === 'all');
    mk('view', 'VIEW ' + this.S.layout.toUpperCase().slice(0, 3), () => this.cycleView());
    mk('tour', 'TOUR', () => this.toggleTour());
    mk('help', '?', () => this.helpEl.toggleClass('open', !this.helpEl.hasClass('open')));
    mk('gear', '\u2699', () => this.setEl.toggleClass('open', !this.setEl.hasClass('open')));
    this.statusEl = h('div', 'ctos-status', null, ui); this.statusTag = h('span', 'ctos-tag ctos-hatch', '', this.statusEl);
    this.left = h('div', 'ctos-left', null, ui);
    this.hints = h('div', 'ctos-hints', null, ui);
    [['DRAG', 'PAN'], ['WHEEL', 'ZOOM'], ['CLICK', 'OPEN'], ['/', 'SEARCH'], ['O', 'VIEW'], ['A', 'TOUR'], ['F', 'FIT'], ['H', 'HIDE']].forEach(([k, d], i) => { if (i) this.hints.append(' \u00a0\u00b7\u00a0 '); h('b', '', k, this.hints); this.hints.append(' ' + d); });
    this.setEl = h('div', 'ctos-set', null, ui); this.buildSettings();
    this.helpEl = h('div', 'ctos-help', null, this.contentEl);
    const hb = h('div', '', null, this.helpEl);
    [['/', 'Search notes'], ['O', 'Cycle layout view'], ['A', 'Auto tour of folders'], ['N', 'Show all names'], ['R', 'Reticle lines'], ['F', 'Fit map to screen'], ['P', 'Collapse or expand panels'], ['H', 'Hide interface'], ['S', 'Settings'], ['ESC', 'Close panels']].forEach(([k, d]) => { const l = h('div', '', null, hb); l.style.cssText = 'border:0;padding:0;min-width:0;display:block'; h('b', '', k, l); l.append(d); });
    this.helpEl.addEventListener('click', () => this.helpEl.removeClass('open'));
  }
  buildSettings() {
    const el = this.setEl; el.empty();
    const hd = h('header', '', null, el); h('span', 'ctos-tag', 'SETTINGS', hd);
    const x = h('button', 'ctos-btn', '\u00d7', hd); x.addEventListener('click', () => el.removeClass('open'));
    const tabs = h('div', 'ctos-tabs', null, el);
    TABS.forEach((t) => { const b = h('button', t === this.stTab ? 'on' : '', t, tabs); b.addEventListener('click', () => { this.stTab = t; this.sq = ''; this.buildSettings(); }); });
    const s = h('input', '', null, el); s.type = 'text'; s.placeholder = 'Search settings'; s.value = this.sq;
    s.addEventListener('input', () => { this.sq = s.value.toLowerCase(); this.renderSettingBody(); }); s.addEventListener('keydown', (e) => e.stopPropagation());
    this.stBody = h('div', 'ctos-body', null, el); this.renderSettingBody();
  }
  renderSettingBody() {
    const b = this.stBody, top = b.scrollTop; b.empty();
    const list = SETTINGS.filter((d) => this.sq ? d.n.toLowerCase().includes(this.sq) : d.tab === this.stTab);
    let last = '';
    for (const d of list) {
      if (d.sec !== last) { last = d.sec; const s = h('div', 'ctos-sec', null, b); h('span', 'ctos-tag', d.sec.toUpperCase(), s); }
      const it = h('div', 'ctos-it' + (d.t === 'toggle' ? ' t' : ''), null, b), v = this.S[d.k];
      if (d.t === 'slider') {
        const l = h('div', 'l', null, it); h('div', '', d.n.toUpperCase(), l); const val = h('span', 'ctos-tag', v + (d.u || ''), l);
        const row = h('div', 'ctos-sl', null, it), step = Math.max(1, Math.round((d.max - d.min) / 20));
        const mn = h('button', 'ctos-step', '\u2212', row), r = h('input', 'ctos-r', null, row), pl = h('button', 'ctos-step', '+', row);
        r.type = 'range'; r.min = d.min; r.max = d.max; r.value = v;
        const paint = () => { r.style.setProperty('--p', ((r.value - d.min) / (d.max - d.min) * 100) + '%'); val.textContent = r.value + (d.u || ''); };
        r.addEventListener('input', () => { paint(); this.set(d.k, +r.value, d); }); paint();
        const bump = (dir) => { r.value = Math.max(d.min, Math.min(d.max, +r.value + dir * step)); r.dispatchEvent(new Event('input')); };
        mn.addEventListener('click', () => bump(-1)); pl.addEventListener('click', () => bump(1));
      } else if (d.t === 'toggle') {
        h('div', '', d.n.toUpperCase(), it).style.cssText = 'font-size:11px;letter-spacing:.12em';
        const t = h('button', 'ctos-tg' + (v ? ' on' : ''), null, it);
        t.addEventListener('click', () => { t.toggleClass('on', !this.S[d.k]); this.set(d.k, !this.S[d.k], d); });
      } else if (d.t === 'choice') {
        h('div', 'l', d.n.toUpperCase(), it); const c = h('div', 'ctos-ch', null, it);
        d.o.forEach(([val, lab]) => { const o = h('button', val === v ? 'on' : '', lab, c); o.addEventListener('click', () => { this.set(d.k, val, d); this.renderSettingBody(); }); });
      } else if (d.t === 'text') {
        h('div', 'l', d.n.toUpperCase(), it); const x = h('input', '', null, it); x.type = 'text'; x.value = v; x.style.margin = '0'; x.style.width = '100%';
        x.addEventListener('change', () => this.set(d.k, x.value.trim(), d)); x.addEventListener('keydown', (e) => e.stopPropagation());
      } else if (d.t === 'area') {
        h('div', 'l', d.n.toUpperCase(), it); const a = h('textarea', '', null, it); a.value = v.join('\n');
        a.addEventListener('change', () => this.set(d.k, a.value.split('\n').map((s) => s.trim()).filter(Boolean), d)); a.addEventListener('keydown', (e) => e.stopPropagation());
      }
    }
    b.scrollTop = top;
  }
  syncPanels() { this.left.style.display = this.hidden ? 'none' : ''; this.refreshPanels(); }

  refreshPanels() {
    if (!this.files) return; const S = this.S, L = this.left; L.empty(); if (!S.collapsed) S.collapsed = {};
    const now = Date.now(), day0 = new Date().setHours(0, 0, 0, 0), files = this.files;
    const card = (key, title, right) => {
      const shut = !!S.collapsed[key], c = h('div', 'ctos-card' + (shut ? ' shut' : ''), null, L), hd = h('h4', '', null, c);
      h('b', '', title, hd); const r = h('div', 'ctos-hr', null, hd); h('span', '', right, r); const chev = h('i', 'ctos-chev', shut ? '+' : '\u2212', r);
      hd.setAttribute('aria-label', (shut ? 'Expand ' : 'Collapse ') + title.toLowerCase()); hd.title = shut ? 'Expand' : 'Collapse';
      hd.addEventListener('click', () => { S.collapsed[key] = !S.collapsed[key]; this.plugin.saveSettings(); this.refreshPanels(); }); void chev;
      return shut ? null : c;
    };
    if (S.showRecent) {
      const rec = [...files].sort((a, b) => b.stat.mtime - a.stat.mtime), c = card('recent', 'RECENT EDITS', files.filter((f) => f.stat.mtime >= day0).length + ' TODAY');
      if (c) rec.slice(0, 5).forEach((f) => { const r = h('div', 'ctos-row link', null, c); h('span', '', f.basename.slice(0, 26), r); h('span', '', ago(f.stat.mtime), r); r.addEventListener('click', () => { const n = this.byId.get(f.path); if (n) this.flyTo(n); this.openFile(f); }); });
    }
    if (S.showActivity) {
      const days = new Array(14).fill(0); files.forEach((f) => { const d = Math.floor((day0 + 86400000 - f.stat.mtime) / 86400000); if (d >= 0 && d < 14) days[13 - d]++; });
      const c = card('activity', 'ACTIVITY', String(days[13]));
      if (c) {
        const cv = h('canvas', '', null, c); cv.width = 440; cv.height = 112; const g = cv.getContext('2d'), mx = Math.max(1, ...days);
        g.strokeStyle = this.pal.c2; g.fillStyle = this.pal.c1; g.lineWidth = 2; g.beginPath();
        days.forEach((v, i) => { const x = 10 + i * (420 / 13), y = 100 - (v / mx) * 84; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        days.forEach((v, i) => { const x = 10 + i * (420 / 13), y = 100 - (v / mx) * 84; g.fillRect(x - 3, y - 3, 6, 6); });
        h('div', 'ctos-foot', '14 DAYS \u00b7 BY LAST EDIT', c);
      }
    }
    if (S.showVault) {
      const c = card('vault', 'VAULT', '');
      if (c) {
        const rows = [['NOTES ON MAP', this.total], ['LINKS', this.linkCount], ['GROUPS', this.folderList.length], ['TAGS', this.tagCount], ['EDITED \u00b7 7 D', files.filter((f) => now - f.stat.mtime < 6048e5).length], ['NEW \u00b7 30 D', files.filter((f) => now - f.stat.ctime < 2592e6).length]];
        rows.forEach(([a, b]) => { const r = h('div', 'ctos-row', null, c); h('span', '', a, r); h('span', '', Number(b).toLocaleString(), r); });
      }
    }
  }
  fitView() {
    if (!this.nodes || !this.nodes.length) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const n of this.nodes) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
    const sideW = this.hidden ? 120 : 620, sideH = this.hidden ? 120 : 240;
    this.camT = { x: -(x0 + x1) / 2, y: -(y0 + y1) / 2, k: Math.min(2.4, Math.max(0.2, Math.min((this.W - sideW) / Math.max(x1 - x0, 1), (this.H - sideH) / Math.max(y1 - y0, 1)))) };
  }
  togglePanels() {
    const keys = ['recent', 'activity', 'vault'], c = this.S.collapsed || (this.S.collapsed = {}), anyOpen = keys.some((k) => !c[k]);
    keys.forEach((k) => { c[k] = anyOpen; }); this.plugin.saveSettings(); this.refreshPanels();
  }

  // ---------- search / nav ----------
  onSearch() {
    this.q = this.input.value.trim().toLowerCase(); this.ri = 0;
    if (!this.q) { this.match = null; this.results = []; this.resEl.style.display = 'none'; return; }
    this.results = this.nodes.filter((n) => n.label.toLowerCase().includes(this.q)).sort((a, b) => (a.hub ? 0 : 1) - (b.hub ? 0 : 1) || a.label.length - b.label.length);
    this.match = new Set(this.results); this.paintRes();
  }
  paintRes() {
    const r = this.resEl; r.empty(); r.style.display = this.results.length ? '' : 'none';
    this.results.slice(0, 8).forEach((n, i) => { const d = h('div', i === this.ri ? 'on' : '', null, r); h('span', '', n.label.slice(0, 34), d); h('small', '', n.hub ? 'GROUP' : (n.file.parent.path || 'ROOT').slice(0, 18), d); d.addEventListener('mousedown', (e) => { e.preventDefault(); this.pick(n); }); });
  }
  pick(n) { this.flyTo(n); this.resEl.style.display = 'none'; if (n.file) { this.focus = n; this.focusUntil = performance.now() + 4000; } }
  flyTo(n) { this.camT = { x: -n.x, y: -n.y, k: Math.max(this.cam.k, 1.5) }; }
  cycleNames() { this.set('names', this.S.names === 'all' ? 'near' : 'all'); this.renderSettingBody(); }
  cycleView() { this.set('layout', this.S.layout === 'network' ? 'radial' : 'network', { re: 'alpha' }); this.renderSettingBody(); }
  toggleTour() { this.tour = !this.tour; this.btns.tour.toggleClass('on', this.tour); this.nextTour = 0; if (!this.tour) { this.focus = null; this.camT = { x: 0, y: 0, k: 0.9 }; } }
  openFile(f) { const ws = this.app.workspace, m = this.S.openIn; ws.getLeaf(m === 'same' ? false : m === 'split' ? 'split' : 'tab').openFile(f); }
  onKey(e) {
    if (this.app.workspace.getActiveViewOfType(CtosView) !== this) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === '/') { this.input.focus(); e.preventDefault(); }
    else if (k === 'o') this.cycleView(); else if (k === 'a') this.toggleTour(); else if (k === 'n') this.cycleNames();
    else if (k === 'r') this.set('rings', !this.S.rings); else if (k === 's') this.setEl.toggleClass('open', !this.setEl.hasClass('open'));
    else if (k === '?') this.helpEl.toggleClass('open', !this.helpEl.hasClass('open'));
    else if (k === 'f') this.fitView();
    else if (k === 'p') this.togglePanels();
    else if (k === 'h') { this.hidden = !this.hidden; this.ui.toggleClass('hidden', this.hidden); }
    else if (k === 'escape') { this.setEl.removeClass('open'); this.helpEl.removeClass('open'); }
  }
  toWorld(e) { const r = this.cv.getBoundingClientRect(); return { x: (e.clientX - r.left - this.W / 2) / this.cam.k - this.cam.x, y: (e.clientY - r.top - this.H / 2) / this.cam.k - this.cam.y }; }
  onMove(e) {
    if (this.drag) {
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) { this.drag.moved = true; this.camT = null; }
      this.cam.x = this.drag.cx + dx / this.cam.k; this.cam.y = this.drag.cy + dy / this.cam.k; return;
    }
    const w = this.toWorld(e); let best = null, bd = 1e9;
    for (const n of this.nodes) { const d = Math.hypot(n.px - w.x, n.py - w.y); if (d < this.rad(n) + 9 / this.cam.k && d < bd) { best = n; bd = d; } }
    if (best !== this.hover && best && this.S.glitch) this.gl = performance.now() + 90;
    this.hover = best; this.hoverInfo = null; this.cv.style.cursor = best ? 'pointer' : 'crosshair';
  }
  onClick() { const n = this.hover; if (!n) return; if (n.file) this.openFile(n.file); else this.flyTo(n); }

  // ---------- data ----------
  groupOf(f) {
    if (this.S.groupBy === 'tag') {
      const c = this.app.metadataCache.getFileCache(f), t = c && ((c.tags && c.tags[0] && c.tags[0].tag) || (c.frontmatter && [].concat(c.frontmatter.tags || [])[0]));
      if (t) return '#' + String(t).replace(/^#/, '');
    }
    return f.path.includes('/') ? f.path.split('/')[0] : 'ROOT';
  }
  build() {
    const ex = this.S.exclude.map((s) => s.trim().replace(/^\/+|\/+$/g, '') + '/').filter((s) => s.length > 1);
    let files = this.app.vault.getMarkdownFiles().filter((f) => !ex.some((e) => f.path.startsWith(e)));
    const links = this.app.metadataCache.resolvedLinks, deg = new Map(files.map((f) => [f.path, 0]));
    for (const f of files) for (const t in links[f.path] || {}) if (deg.has(t)) { deg.set(f.path, deg.get(f.path) + 1); deg.set(t, deg.get(t) + 1); }
    files.sort((a, b) => deg.get(b.path) - deg.get(a.path)); files = files.slice(0, this.S.maxNodes); this.files = files;
    const old = new Map((this.nodes || []).map((n) => [n.id, n])), now = Date.now();
    const nodes = [], byId = new Map(), edges = [], groups = new Map(), tags = new Set();
    const mk = (id, o) => { const p = old.get(id); const n = Object.assign({ id, x: (Math.random() - 0.5) * 500, y: (Math.random() - 0.5) * 500, vx: 0, vy: 0, ph: Math.random() * 6.28, pulse: 0 }, p ? { x: p.x, y: p.y } : {}, o); n.px = n.x; n.py = n.y; nodes.push(n); byId.set(id, n); return n; };
    for (const f of files) {
      const g = this.groupOf(f), c = this.app.metadataCache.getFileCache(f);
      if (c && c.tags) c.tags.forEach((t) => tags.add(t.tag));
      if (!groups.has(g)) groups.set(g, mk('dir:' + g, { hub: true, label: g.replace(/^\d+\s*/, '').toUpperCase(), count: 0, r: 15 }));
      groups.get(g).count++;
      const n = mk(f.path, { file: f, label: f.basename, r: 4 + Math.min(6, Math.sqrt(deg.get(f.path))), top: g, recent: now - f.stat.mtime < 864e5 });
      edges.push({ a: n, b: groups.get(g), kind: 'dir' });
    }
    for (const f of files) for (const t in links[f.path] || {}) if (byId.has(t) && t !== f.path) edges.push({ a: byId.get(f.path), b: byId.get(t), kind: 'link' });
    this.nodes = nodes; this.edges = edges; this.byId = byId; this.tagCount = tags.size;
    this.folderList = [...groups.values()].sort((a, b) => b.count - a.count);
    this.folderList.forEach((g, i, a) => { g.ang = (i / a.length) * Math.PI * 2; });
    this.total = files.length; this.linkCount = edges.filter((e) => e.kind === 'link').length;
    this.adj = new Map(nodes.map((n) => [n, new Set()]));
    for (const e of edges) { this.adj.get(e.a).add(e.b); this.adj.get(e.b).add(e.a); }
    this.alpha = 1; this.hover = null; this.onSearch && this.input && this.onSearch(); this.refreshPanels();
  }
  step() {
    const N = this.nodes, S = this.S; if (this.alpha < 0.01) return; const a = this.alpha, rep = S.repulsion / 100, ld = S.linkDistance / 100;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const p = N[i], q = N[j]; let dx = p.x - q.x, dy = p.y - q.y; const d2 = dx * dx + dy * dy + 0.1; if (d2 > 90000) continue;
      const f = (p.hub || q.hub ? 5200 : 900) * rep / d2, d = Math.sqrt(d2); dx = dx / d * f; dy = dy / d * f; p.vx += dx * a; p.vy += dy * a; q.vx -= dx * a; q.vy -= dy * a;
    }
    for (const e of this.edges) {
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.1, want = (e.kind === 'dir' ? 70 : 110) * ld, k = e.kind === 'dir' ? 0.06 : 0.02, f = (d - want) * k;
      e.a.vx += dx / d * f * a; e.a.vy += dy / d * f * a; e.b.vx -= dx / d * f * a; e.b.vy -= dy / d * f * a;
    }
    const radial = S.layout === 'radial', R = 140 + this.folderList.length * 38;
    for (const n of N) {
      if (radial && n.hub) { n.vx += (Math.cos(n.ang) * R - n.x) * 0.05 * a; n.vy += (Math.sin(n.ang) * R - n.y) * 0.05 * a; }
      n.vx -= n.x * (radial && !n.hub ? 0.0005 : 0.002) * a; n.vy -= n.y * (radial && !n.hub ? 0.0005 : 0.002) * a;
      n.x += n.vx; n.y += n.vy; n.vx *= 0.82; n.vy *= 0.82;
    }
    this.alpha *= 0.985;
  }

  // ---------- drawing ----------
  tag(x, y, text, o = {}) {
    const g = this.ctx, sz = o.size || 11; g.font = `bold ${sz}px ${FONT}`;
    const w = g.measureText(text).width + 12, hh = sz + 8, bx = o.right ? x - w : x;
    if (this.S.hatch) { g.fillStyle = this.hatchPat; g.fillRect(bx - 14, y - hh - 5, w + 28, hh + 10); }
    g.fillStyle = '#fff'; g.fillRect(bx, y - hh, w, hh); g.fillStyle = '#000'; g.textBaseline = 'middle'; g.fillText(text, bx + 6, y - hh / 2 + 1); return w;
  }
  diamond(x, y, r, fill, stroke, lw) {
    const g = this.ctx; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = stroke; g.lineWidth = lw; g.stroke();
  }
  draw() {
    const g = this.ctx, S = this.S, P = this.pal, d = this.dpr, now = performance.now(), t = (now - this.t0) / 1000, W = this.W, H = this.H;
    for (let i = 0; i < 2; i++) this.step();
    this.sz = S.nodeSize / 100; const dr = S.drift / 100 * 3;
    for (const n of this.nodes) { n.px = n.x + Math.sin(t * 0.7 + n.ph) * dr; n.py = n.y + Math.cos(t * 0.6 + n.ph) * dr; }
    if (!this.fitted && this.alpha < 0.12 && this.nodes.length) { this.fitted = true; this.fitView(); }
    if (this.camT) { const c = this.cam, T = this.camT; c.x = ease(c.x, T.x, 0.08); c.y = ease(c.y, T.y, 0.08); c.k = ease(c.k, T.k, 0.08); if (Math.abs(c.x - T.x) + Math.abs(c.y - T.y) < 0.5) this.camT = null; }
    if (this.tour && t > this.nextTour && this.folderList.length) { this.focus = this.folderList[this.tourI++ % this.folderList.length]; this.focusUntil = 1e12; this.flyTo(this.focus); this.camT.k = 1.1; this.nextTour = t + S.tourSec; }
    if (this.focus && !this.tour && now > this.focusUntil) this.focus = null;
    if (S.glitch && Math.random() < 0.004 * S.glitchRate / 30) this.gl = now + 130;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.fillStyle = S.bg === 'navy' ? '#02060e' : '#000'; g.fillRect(0, 0, W, H);
    if (S.bg === 'city') this.drawCity(g, t, W, H); else if (S.bg === 'holo') this.drawHolo(g, t, W, H); else if (S.bg === 'milanimg') this.drawMilanImg(g, t, W, H); else if (S.bg === 'milan') this.drawMilan(g, t, W, H);
    if (S.bg === 'grid') this.drawGrid(g, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 6;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(W * 0.08, H * 1.12, i * 230, Math.PI, Math.PI * 1.5); g.stroke(); }
    g.save(); g.translate(W / 2, H / 2); g.scale(this.cam.k, this.cam.k); g.translate(this.cam.x, this.cam.y);
    const k = this.cam.k, Hn = this.hover || this.focus, near = Hn ? this.adj.get(Hn) : null, M = this.match;
    const lit = (n) => (M ? M.has(n) : true) && (!Hn || n === Hn || near.has(n));
    if (S.rings) {
      g.lineWidth = 1 / k; for (let r = 120; r <= 960; r += 120) { g.strokeStyle = `rgba(255,255,255,${r === 120 ? 0.14 : 0.06})`; g.setLineDash(r % 240 ? [2 / k, 6 / k] : []); g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); g.moveTo(-960, 0); g.lineTo(960, 0); g.moveTo(0, -960); g.lineTo(0, 960); g.stroke();
    }
    const la = S.linkLines / 100;
    // links, batched
    for (const kind of ['dir', 'link']) {
      if (kind === 'dir' && !S.showDirLinks) continue;
      g.beginPath(); g.setLineDash(kind === 'link' && S.dashed ? [4 / k, 3 / k] : []); g.lineWidth = 1 / k;
      g.strokeStyle = `rgba(205,210,215,${(Hn || M ? 0.08 : kind === 'dir' ? 0.45 : 0.85) * la})`;
      for (const e of this.edges) if (e.kind === kind) { g.moveTo(e.a.px, e.a.py); g.lineTo(e.b.px, e.b.py); } g.stroke();
    }
    g.setLineDash([]);
    if (S.nodeStyle === 'tile') {
      const dm = Hn || M;
      g.beginPath(); g.strokeStyle = `rgba(255,255,255,${(dm ? 0.1 : 0.6) * la})`; g.lineWidth = 2.2 / k;
      for (const e of this.edges) if (e.kind === 'dir') { g.moveTo(e.a.px, e.a.py); g.lineTo(e.b.px, e.b.py); } g.stroke();
      g.fillStyle = `rgba(255,255,255,${(dm ? 0.1 : 0.8) * la})`;
      for (const e of this.edges) if (e.kind === 'link') g.fillRect((e.a.px + e.b.px) / 2 - 2 / k, (e.a.py + e.b.py) / 2 - 2 / k, 4 / k, 4 / k);
    }
    if (Hn) { g.beginPath(); g.strokeStyle = P.c2; g.lineWidth = 1.6 / k; for (const e of this.edges) if (e.a === Hn || e.b === Hn) { g.moveTo(e.a.px, e.a.py); g.lineTo(e.b.px, e.b.py); } g.stroke(); }
    if (S.packets && this.edges.length) {
      if (Math.random() < S.packetRate / 100 * 1.5) this.packets.push({ e: this.edges[(Math.random() * this.edges.length) | 0], p: 0, s: 0.006 + Math.random() * 0.012 });
      this.packets = this.packets.filter((q) => (q.p += q.s) < 1).slice(-120); g.fillStyle = P.c2;
      for (const q of this.packets) { const x = ease(q.e.a.px, q.e.b.px, q.p), y = ease(q.e.a.py, q.e.b.py, q.p); g.fillRect(x - 1.6, y - 1.6, 3.2, 3.2); g.globalAlpha = 0.3; g.fillRect(ease(q.e.a.px, q.e.b.px, Math.max(0, q.p - 0.05)) - 1, ease(q.e.a.py, q.e.b.py, Math.max(0, q.p - 0.05)) - 1, 2, 2); g.globalAlpha = 1; }
    }
    const glow = S.glow / 100, tileMode = S.nodeStyle === 'tile';
    for (const n of this.nodes) {
      const dim = !lit(n), col = n.hub ? P.c2 : P.c1, r = n.r * this.sz + (n === Hn ? 3 : 0);
      g.globalAlpha = dim ? 0.15 : 1;
      if (S.glow && !dim && (n.hub || n === Hn || n.recent)) { g.shadowColor = col; g.shadowBlur = (n === Hn ? 22 : 10) * glow; }
      if (tileMode) { this.tile(n, col, n === Hn, k); g.shadowBlur = 0; if (n.hub && S.brackets && !dim) this.brackets(n.px, n.py, this.rad(n) + 9, t, col); }
      else {
        this.diamond(n.px, n.py, r, '#000', n === Hn ? '#fff' : col, n.hub ? 2.2 : 1.5); g.shadowBlur = 0;
        if (n.hub) { g.fillStyle = col; g.fillRect(n.px - 2, n.py - 2, 4, 4); if (S.brackets && !dim) this.brackets(n.px, n.py, r + 8, t, col); }
      }
      const age = now - n.pulse; const pr = age < 2200 ? age / 2200 : (S.pulseRecent && n.recent && !dim ? (t * 0.5 + n.ph) % 1 : -1);
      if (pr >= 0 && !dim) { g.globalAlpha = (1 - pr) * 0.7; this.diamond(n.px, n.py, r + pr * 26, null, P.c2, 1.2 / 1); }
      g.globalAlpha = 1;
    }
    const mode = S.names;
    for (const n of this.nodes) {
      const show = n.hub || n === Hn || (mode === 'all' && k > 0.55) || (mode === 'near' && ((near && near.has(n) && k > 0.5) || k > 1.9)) || (M && M.has(n) && M.size < 25);
      if (mode === 'off' && !n.hub && n !== Hn) continue; if (!show) continue;
      g.globalAlpha = lit(n) ? 1 : 0.2;
      if (tileMode && (n.hub || n === Hn)) { this.tileLabel(n); g.globalAlpha = 1; continue; }
      if (n.hub) { g.save(); g.translate(n.px + n.r * this.sz + 10, n.py - 4); g.scale(1 / k, 1 / k); this.tag(0, 0, n.label, { size: S.hubLabelSize }); g.restore(); }
      else {
        g.font = `${S.labelBold ? 'bold ' : ''}${S.labelSize / k}px ${FONT}`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
        const txt = this.labelText(n), lx = n.px + n.r * this.sz + 6 / k, ly = n.py + 3 / k;
        g.lineWidth = 3 / k; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(txt, lx, ly); g.fillStyle = n === Hn ? P.c2 : 'rgba(235,240,245,.96)'; g.fillText(txt, lx, ly);
      }
      g.globalAlpha = 1;
    }
    g.restore(); this.hud(t);
    if (S.glitch && now < this.gl) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 4; i++) { const sy = Math.random() * (this.cv.height - 80), sh = 6 + Math.random() * 36 * d, off = (Math.random() - 0.5) * 36 * d; g.drawImage(this.cv, 0, sy, this.cv.width, sh, off, sy, this.cv.width, sh); }
      g.fillStyle = P.c2; g.globalAlpha = 0.08; g.fillRect(0, Math.random() * this.cv.height, this.cv.width, 2 * d); g.globalAlpha = 1;
    }
  }

  initCity() {
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const N = 19, gap = 13, wx = [], wz = [];
    for (let i = 0; i < N; i++) { wx.push(40 + rnd() * 62); wz.push(40 + rnd() * 62); }
    const sx = wx.reduce((m, n) => m + n, 0), sz = wz.reduce((m, n) => m + n, 0);
    const xe = [-sx / 2], ze = [-sz / 2]; wx.forEach((w, i) => xe.push(xe[i] + w)); wz.forEach((w, i) => ze.push(ze[i] + w));
    const hot = [[-0.25, -0.2], [0.3, 0.15], [-0.05, 0.35]].map(([a, b]) => [a * sx, b * sz]);
    const lots = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (rnd() < 0.07) continue; const x0 = xe[i] + gap / 2, z0 = ze[j] + gap / 2, bw = wx[i] - gap, bd = wz[j] - gap;
      const nx = bw > 62 && rnd() < 0.7 ? 2 : 1, nz = bd > 62 && rnd() < 0.7 ? 2 : 1;
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const w = bw / nx - 3, d = bd / nz - 3, cx = x0 + (a + 0.5) * bw / nx, cz = z0 + (b + 0.5) * bd / nz;
        const core = Math.max(0, 1.15 - Math.hypot(cx / sx, cz / sz) * 2.1);
        let hgt = 8 + Math.pow(rnd(), 2.3) * 58 * (0.5 + core * 3) + (rnd() < 0.05 ? 130 * core : 0);
        const dist = hot.some(([hx, hz]) => Math.hypot(cx - hx, cz - hz) < 110); if (dist) hgt *= 1.35;
        lots.push({ x: cx, z: cz, w, d, h: hgt, tower: hgt > 120, dist, mark: false });
      }
    }
    const tall = lots.filter((l) => l.h > 60); for (let i = 0; i < 6 && tall.length; i++) tall.splice((rnd() * tall.length) | 0, 1)[0].mark = true;
    this.city = { lots, xe, ze, sx, sz, marks: lots.filter((l) => l.mark) };
    const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = 'rgba(190,200,210,.55)'; g.fillRect(0, 0, 1, 1); this.dotPat = this.ctx.createPattern(c, 'repeat');
  }
  drawCity(g, t, W, H) {
    if (!this.city) this.initCity(); const P = this.pal, C = this.city, dim = this.S.cityDim / 100, scan = this.S.cityScan;
    const a = -0.62 + Math.sin(t * 0.05) * 0.28 + this.cam.x * 0.0012, p = Math.min(1.25, Math.max(0.95, 1.08 + this.cam.y * 0.0004));
    const ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), D = 760, F = 600, cx = W / 2, cy = H * 0.5;
    const pr = (x, y, z) => { const xr = x * ca - z * sa, zr = x * sa + z * ca, y2 = y * cp + zr * sp, z2 = zr * cp - y * sp, s = F / (z2 + D); return [cx + xr * s, cy - y2 * s, z2]; };
    const R = (t * 120) % (C.sx * 0.8);
    g.save(); g.lineJoin = 'round'; g.globalAlpha = dim;
    // ground plane + halftone
    const gx = [-C.sx / 2 - 60, C.sx / 2 + 60], gz = [-C.sz / 2 - 60, C.sz / 2 + 60], gq = [[gx[0], gz[0]], [gx[1], gz[0]], [gx[1], gz[1]], [gx[0], gz[1]]].map(([x, z]) => pr(x, 0, z));
    g.beginPath(); gq.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = '#0a0e13'; g.fill(); g.globalAlpha = 0.35 * dim; g.fillStyle = this.dotPat; g.fill(); g.globalAlpha = dim;
    // street network
    g.strokeStyle = 'rgba(150,170,190,.38)'; g.lineWidth = 1; g.beginPath();
    for (const x of C.xe) { const u = pr(x, 0, gz[0]), v = pr(x, 0, gz[1]); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); }
    for (const z of C.ze) { const u = pr(gx[0], 0, z), v = pr(gx[1], 0, z); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); }
    g.stroke();
    const list = C.lots.map((b) => [pr(b.x, 0, b.z)[2], b]).sort((m, n) => n[0] - m[0]);
    const nrm = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const [, b] of list) {
      const hw = b.w / 2, hd = b.d / 2, cs = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      const lo = cs.map(([dx, dz]) => pr(b.x + dx, 0, b.z + dz)), hi = cs.map(([dx, dz]) => pr(b.x + dx, b.h, b.z + dz));
      const wave = scan ? Math.max(0, 1 - Math.abs(Math.hypot(b.x, b.z) - R) / 60) : 0;
      for (let k = 0; k < 4; k++) {
        const [nx, nz] = nrm[k], nzr = nx * sa + nz * ca; if (nzr > 0.02) continue;
        const nxr = nx * ca - nz * sa, sh = Math.round(11 + 17 * (0.5 - nxr * 0.5 - nzr * 0.25)), n = (k + 1) % 4;
        g.beginPath(); g.moveTo(lo[k][0], lo[k][1]); g.lineTo(lo[n][0], lo[n][1]); g.lineTo(hi[n][0], hi[n][1]); g.lineTo(hi[k][0], hi[k][1]); g.closePath();
        g.fillStyle = `rgb(${sh},${sh + 2},${sh + 6})`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.06)'; g.stroke();
        if (b.dist) { g.fillStyle = P.c1; g.globalAlpha = 0.16 * dim; g.fill(); g.globalAlpha = dim; }
      }
      const l = Math.round(34 + Math.min(34, b.h * 0.2));
      g.beginPath(); hi.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
      g.fillStyle = `rgb(${l},${l + 2},${l + 6})`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.stroke();
      if (b.dist) { g.fillStyle = P.c1; g.globalAlpha = 0.3 * dim; g.fill(); g.fillStyle = this.hatchPat; g.globalAlpha = 0.8 * dim; g.fill(); g.strokeStyle = P.c1; g.globalAlpha = dim; g.lineWidth = 1.2; g.stroke(); g.lineWidth = 1; }
      else if (b.tower) { g.fillStyle = this.hatchPat; g.globalAlpha = 0.35 * dim; g.fill(); g.globalAlpha = dim; }
      if (wave > 0.05) { g.fillStyle = P.c2; g.globalAlpha = wave * 0.35 * dim; g.fill(); g.strokeStyle = P.c2; g.globalAlpha = wave * dim; g.stroke(); g.globalAlpha = dim; }
    }
    if (this.S.cityMarks && C.marks.length > 1) {
      const pts = C.marks.map((b) => pr(b.x, b.h + 2, b.z)); g.strokeStyle = 'rgba(255,59,78,.75)'; g.lineWidth = 1; g.setLineDash([5, 4]); g.beginPath();
      pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); g.setLineDash([]);
      pts.forEach((q, i) => { const ph = (t * 0.7 + i * 0.3) % 1; g.fillStyle = '#ff3b4e'; g.fillRect(q[0] - 3, q[1] - 3, 6, 6); g.strokeStyle = '#ff3b4e'; g.globalAlpha = (1 - ph) * dim; g.strokeRect(q[0] - 3 - ph * 12, q[1] - 3 - ph * 12, 6 + ph * 24, 6 + ph * 24); g.globalAlpha = dim; });
    }
    g.restore();
    const fg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, Math.max(W, H) * 0.75); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.97)'); g.fillStyle = fg; g.fillRect(0, 0, W, H);
  }
  drawGrid(g, W, H) {
    const sp = 76, m = this.S.gridStrength / 100, f = this.S.gridFollow;
    const ox = (((W / 2 + (f ? this.cam.x * this.cam.k : 0)) % sp) + sp) % sp, oy = (((H / 2 + (f ? this.cam.y * this.cam.k : 0)) % sp) + sp) % sp;
    g.save(); g.lineWidth = 1; g.strokeStyle = `rgba(175,178,182,${0.3 * m})`; g.beginPath();
    for (let x = ox - sp; x <= W + sp; x += sp) { g.moveTo(x, 0); g.lineTo(x, H); }
    for (let y = oy - sp; y <= H + sp; y += sp) { g.moveTo(0, y); g.lineTo(W, y); }
    for (let x = ox - sp; x <= W + sp; x += sp) for (let y = oy - sp; y <= H + sp; y += sp) { g.moveTo(x, y); g.lineTo(x + sp, y + sp); g.moveTo(x + sp, y); g.lineTo(x, y + sp); }
    g.stroke(); g.fillStyle = `rgba(215,220,225,${0.55 * m})`; g.beginPath();
    for (let x = ox - sp; x <= W + sp; x += sp) for (let y = oy - sp; y <= H + sp; y += sp) g.rect(x - 1.5, y - 1.5, 3, 3);
    g.fill(); g.fillStyle = `rgba(215,220,225,${0.32 * m})`; g.beginPath();
    for (let x = ox - sp; x <= W + sp; x += sp) for (let y = oy - sp; y <= H + sp; y += sp) g.rect(x + sp / 2 - 1, y + sp / 2 - 1, 2, 2);
    g.fill(); g.restore();
  }
  rad(n) { return this.S.nodeStyle === 'tile' ? (n.hub ? 17 : 6 + Math.min(5, n.r - 4)) * this.sz : n.r * this.sz; }
  iconOf(n) {
    if (!n.hub) return ICONS.doc;
    if (n.icon) return n.icon; const L = n.label; let k = null;
    if (/INBOX|MAIL/.test(L)) k = 'mail'; else if (/PROJECT|WORK/.test(L)) k = 'folder'; else if (/CLIENT|PEOPLE/.test(L)) k = 'phone'; else if (/FLOW|SYSTEM/.test(L)) k = 'chip'; else if (/KNOW|BRAIN|MEMORY/.test(L)) k = 'eye'; else if (/ARCHIVE|SECRET/.test(L)) k = 'lock'; else if (L === 'ROOT') k = 'target';
    if (!k) { const ks = ['cross', 'target', 'phone', 'chip', 'eye', 'folder', 'net']; let hsh = 0; for (const c of L) hsh = (hsh * 31 + c.charCodeAt(0)) | 0; k = ks[Math.abs(hsh) % ks.length]; }
    return (n.icon = ICONS[k]);
  }
  tile(n, col, hot, k) {
    const g = this.ctx, h = this.rad(n), x = n.px, y = n.py;
    g.fillStyle = hot ? '#fff' : '#000'; g.fillRect(x - h, y - h, h * 2, h * 2);
    g.strokeStyle = hot ? '#fff' : col; g.lineWidth = n.hub ? 1.8 : 1.2; g.strokeRect(x - h + 0.5, y - h + 0.5, h * 2 - 1, h * 2 - 1);
    const ic = this.iconOf(n), pad = Math.max(2, h * 0.2), ds = (h * 2 - pad * 2) / 9;
    g.fillStyle = hot ? '#000' : (n.hub ? '#fff' : col);
    if (ds * k > 1.1) { for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (ic[r][c] === '#') g.fillRect(x - h + pad + c * ds + ds * 0.1, y - h + pad + r * ds + ds * 0.1, ds * 0.8, ds * 0.8); }
    else g.fillRect(x - h * 0.3, y - h * 0.3, h * 0.6, h * 0.6);
    if (hot) { g.strokeStyle = '#fff'; g.lineWidth = 1; const o = h + 6; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(x + sx * o, y + sy * o, 2.5, 0, 6.2832); g.stroke(); g.beginPath(); g.moveTo(x + sx * o, y + sy * o - sy * 3); g.lineTo(x + sx * o, y + sy * o - sy * 9); g.moveTo(x + sx * o - sx * 3, y + sy * o); g.lineTo(x + sx * o - sx * 9, y + sy * o); g.stroke(); } }
  }
  labelText(n) { const t = this.S.labelCase === 'upper' ? n.label.toUpperCase() : n.label; return t.length > 38 ? t.slice(0, 37) + '\u2026' : t; }
  tileLabel(n) {
    const g = this.ctx, S = this.S, s = 1 / this.cam.k, h = this.rad(n), x = n.px - h, y = n.py + h + 4 * s;
    const fs = (n.hub ? S.hubLabelSize + 2 : S.labelSize + 3) * s, bh = fs + 6 * s, txt = '//' + (n.hub ? n.label.toUpperCase().slice(0, 26) : this.labelText(n));
    g.font = `bold ${fs}px ${FONT}`; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 14 * s; g.fillStyle = '#000'; g.fillRect(x, y, w, bh); g.fillStyle = '#fff'; g.fillText(txt, x + 7 * s, y + bh / 2 + s);
    const sub = n.hub ? `${n.count} notes` : (n.file.parent.path || 'root').split('/').pop(), sf = Math.max(8, S.labelSize) * s; g.font = `italic ${sf}px ${FONT}`;
    const sw = g.measureText(sub).width + 12 * s, sh = sf + 6 * s; g.fillStyle = 'rgba(210,210,210,.92)'; g.fillRect(x, y + bh + 2 * s, sw, sh); g.fillStyle = '#111'; g.fillText(sub, x + 6 * s, y + bh + 2 * s + sh / 2);
    g.textBaseline = 'alphabetic';
  }
  fog(g, W, H) { const cx = W / 2, cy = H / 2, fg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, Math.max(W, H) * 0.72); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.96)'); g.fillStyle = fg; g.fillRect(0, 0, W, H); }
  camProj(t, W, H, o) {
    const a = o.yaw + Math.sin(t * 0.05) * o.sway + this.cam.x * 0.0012, p = Math.min(o.pmax, Math.max(o.pmin, o.p + this.cam.y * 0.0004));
    const ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), cx = W / 2, cy = H * o.cy;
    return { ca, sa, pr: (x, y, z) => { const xr = x * ca - z * sa, zr = x * sa + z * ca, y2 = y * cp + zr * sp, z2 = zr * cp - y * sp, s = o.F / (z2 + o.D); return [cx + xr * s, cy - y2 * s, z2]; } };
  }
  drawHolo(g, t, W, H) {
    if (!this.city) this.initCity(); const P = this.pal, C = this.city, dim = this.S.cityDim / 100, scan = this.S.cityScan;
    const { pr, ca, sa } = this.camProj(t, W, H, { yaw: -0.55, sway: 0.3, p: 1.0, pmin: 0.8, pmax: 1.25, F: 640, D: 760, cy: 0.56 });
    const R = (t * 120) % (C.sx * 0.8), HS = 1.55;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.lineWidth = 1; g.fillStyle = P.c1;
    for (let i = -15; i <= 15; i++) for (let j = -15; j <= 15; j++) { const x = i * 42, z = j * 42, d = Math.hypot(x, z); if (d > 640) continue; const q = pr(x, 0, z); g.globalAlpha = (1 - d / 640) * 0.6 * dim; g.fillRect(q[0] - 1, q[1] - 1, 2, 2); }
    g.strokeStyle = P.c2; for (let i = 0; i < 3; i++) { const r = ((t * 55 + i * 215) % 640) + 10; g.globalAlpha = (1 - r / 650) * 0.55 * dim; g.beginPath(); for (let k = 0; k <= 72; k++) { const q = pr(Math.cos(k / 72 * 6.2832) * r, 0, Math.sin(k / 72 * 6.2832) * r); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); }
    const nrm = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const b of C.lots) {
      const hh = b.h * HS, hw = b.w / 2, hd = b.d / 2, cs = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
      const wave = scan ? Math.max(0, 1 - Math.abs(Math.hypot(b.x, b.z) - R) / 60) : 0, a0 = (0.28 + wave * 0.7 + (b.tower ? 0.18 : 0)) * dim;
      const lo = cs.map(([dx, dz]) => pr(b.x + dx, 0, b.z + dz)), hi = cs.map(([dx, dz]) => pr(b.x + dx, hh, b.z + dz));
      g.strokeStyle = wave > 0.1 ? P.c2 : P.c1; g.globalAlpha = a0; g.beginPath();
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; g.moveTo(hi[k][0], hi[k][1]); g.lineTo(hi[n][0], hi[n][1]); g.moveTo(lo[k][0], lo[k][1]); g.lineTo(lo[n][0], lo[n][1]); g.moveTo(lo[k][0], lo[k][1]); g.lineTo(hi[k][0], hi[k][1]); }
      g.stroke(); g.globalAlpha = a0 * 0.42; g.beginPath();
      const fl = Math.min(26, Math.floor(hh / 8));
      for (let k = 0; k < 4; k++) { if (nrm[k][0] * sa + nrm[k][1] * ca > 0.1) continue; const n = (k + 1) % 4; for (let i = 1; i < fl; i++) { const y = i * hh / fl, u = pr(b.x + cs[k][0], y, b.z + cs[k][1]), v = pr(b.x + cs[n][0], y, b.z + cs[n][1]); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); } }
      g.stroke(); g.globalAlpha = (0.06 + wave * 0.3) * dim; g.fillStyle = P.c1; g.beginPath(); hi.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
    }
    const tall = C.tallest || (C.tallest = [...C.lots].sort((m, n) => n.h - m.h).slice(0, 5));
    tall.forEach((b, i) => { const hh = b.h * HS, hw = b.w / 2, hd = b.d / 2, top = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([dx, dz]) => pr(b.x + dx, hh, b.z + dz)); g.globalAlpha = (0.3 + 0.2 * Math.sin(t * 2 + i)) * dim; g.fillStyle = P.c2; g.beginPath(); top.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); const u = pr(b.x, hh, b.z), v = pr(b.x, hh + 320, b.z); g.setLineDash([2, 5]); g.strokeStyle = P.c2; g.globalAlpha = 0.5 * dim; g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); g.stroke(); g.setLineDash([]); });
    if (!this.streaks) { let sd = 3; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; this.streaks = Array.from({ length: 46 }, () => ({ x: (rn() - 0.5) * C.sx, z: (rn() - 0.5) * C.sz, o: rn() * 400, s: 40 + rn() * 70 })); }
    g.strokeStyle = P.c2; g.lineWidth = 1; g.globalAlpha = 0.4 * dim; g.beginPath(); for (const q of this.streaks) { const y = 340 - ((t * q.s + q.o) % 340), u = pr(q.x, y, q.z), v = pr(q.x, y + 36, q.z); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); } g.stroke();
    g.restore(); this.fog(g, W, H);
  }
  buildMilan() {
    const P = this.pal, CW = 2400, CH = 1600, mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
    const A = mk(), a = A.getContext('2d'); let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cx = CW / 2, cy = CH / 2, TAU = 6.2832;
    const clip = (poly, ox, oy, nx, ny) => { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = (p[0] - ox) * nx + (p[1] - oy) * ny, dq = (q[0] - ox) * nx + (q[1] - oy) * ny; if (dp >= 0) out.push(p); if ((dp >= 0) !== (dq >= 0)) { const u = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } } return out; };
    const area = (poly) => { let t = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; t += p[0] * q[1] - q[0] * p[1]; } return Math.abs(t) / 2; };
    const leaves = [];
    const split = (poly, target, depth) => {
      if (poly.length < 3) return; const ar = area(poly); if (ar < target || depth > 10) { leaves.push(poly); return; }
      let mx = 0, my = 0; poly.forEach((p) => { mx += p[0]; my += p[1]; }); mx /= poly.length; my /= poly.length;
      let bl = 0, ang = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; ang = Math.atan2(q[1] - p[1], q[0] - p[0]); } }
      ang += (rnd() - 0.5) * 0.7; const nx = Math.cos(ang), ny = Math.sin(ang), jx = mx + (rnd() - 0.5) * Math.sqrt(ar) * 0.35 * Math.cos(ang), jy = my + (rnd() - 0.5) * Math.sqrt(ar) * 0.35 * Math.sin(ang);
      const A1 = clip(poly, jx, jy, nx, ny), B1 = clip(poly, jx, jy, -nx, -ny);
      if (A1.length < 3 || B1.length < 3 || area(A1) < ar * 0.1 || area(B1) < ar * 0.1) { leaves.push(poly); return; }
      split(A1, target, depth + 1); split(B1, target, depth + 1);
    };
    const rings = [16, 80, 230, 335, 455, 590, 750, 940, 1160, 1420], nsp = 11, sp = Array.from({ length: nsp }, (_, i) => ({ a: i / nsp * TAU + (rnd() - 0.5) * 0.3, from: i % 3 === 0 ? 0 : 1 + ((rnd() * 4) | 0) }));
    sp.sort((p, q) => p.a - q.a);
    for (let j = 0; j < rings.length - 1; j++) {
      const used = sp.filter((s) => s.from <= j), g0 = j === 4 ? 9 : 4, r0 = rings[j] + g0, r1 = rings[j + 1] - g0;
      for (let i = 0; i < used.length; i++) {
        const a0 = used[i].a + 5 / r1, a1 = (i + 1 < used.length ? used[i + 1].a : used[0].a + TAU) - 5 / r1; if (a1 <= a0) continue;
        const steps = Math.max(2, Math.ceil((a1 - a0) * r1 / 70)), poly = []; for (let k = 0; k <= steps; k++) { const an = a0 + (a1 - a0) * k / steps; poly.push([cx + Math.cos(an) * r0, cy + Math.sin(an) * r0]); }
        for (let k = steps; k >= 0; k--) { const an = a0 + (a1 - a0) * k / steps; poly.push([cx + Math.cos(an) * r1, cy + Math.sin(an) * r1]); }
        split(poly, 260 + j * 95 + rnd() * 380, 0);
      }
    }
    a.lineJoin = 'round';
    for (const poly of leaves) {
      let mx = 0, my = 0; poly.forEach((p) => { mx += p[0]; my += p[1]; }); mx /= poly.length; my /= poly.length;
      const f = 0.66 + rnd() * 0.18, d = Math.hypot(mx - cx, my - cy), hot = rnd() < 0.018, al = Math.max(0.22, 0.9 - d / 1700);
      a.beginPath(); poly.forEach((p, i) => { const x = mx + (p[0] - mx) * f, y = my + (p[1] - my) * f; i ? a.lineTo(x, y) : a.moveTo(x, y); }); a.closePath();
      a.fillStyle = hot ? rgba(P.c2, 0.28) : rgba(P.c1, 0.015 + rnd() * 0.05); a.fill();
      a.strokeStyle = hot ? rgba(P.c2, 0.95) : rgba(rnd() < 0.35 ? P.c2 : P.c1, al * (0.5 + rnd() * 0.5)); a.lineWidth = hot ? 1.3 : 0.8; a.stroke();
    }
    // avenues and ring roads
    a.strokeStyle = rgba(P.c2, 0.28); a.lineWidth = 1.2;
    for (const s of sp) { a.beginPath(); for (let r = rings[s.from]; r <= 1700; r += 40) { const an = s.a + Math.sin(r * 0.012 + s.a * 5) * 0.012; r === rings[s.from] ? a.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r) : a.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } a.stroke(); }
    rings.forEach((r, j) => { a.lineWidth = j === 4 ? 2.4 : 1; a.strokeStyle = rgba(P.c2, j === 4 ? 0.55 : 0.22); let pen = false; for (let k = 0; k <= 180; k++) { const an = k / 180 * TAU, rr = r + Math.sin(an * 7 + j) * 5, gap = j !== 4 && Math.sin(an * 3 + j * 2.1) > 0.55; if (gap) { if (pen) a.stroke(); pen = false; continue; } if (!pen) { a.beginPath(); a.moveTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); pen = true; } else a.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } if (pen) a.stroke(); });
    // landmark cross + plaza
    const lx = cx + 330, ly = cy + 300; a.strokeStyle = rgba(P.c2, 0.95); a.lineWidth = 2; a.fillStyle = rgba(P.c2, 0.18);
    a.beginPath(); [[-70, -16], [-16, -16], [-16, -70], [16, -70], [16, -16], [70, -16], [70, 16], [16, 16], [16, 70], [-16, 70], [-16, 16], [-70, 16]].forEach(([x, y], i) => (i ? a.lineTo(lx + x, ly + y) : a.moveTo(lx + x, ly + y))); a.closePath(); a.fill(); a.stroke();
    a.beginPath(); a.arc(lx, ly, 96, 0, TAU); a.lineWidth = 1; a.stroke();
    // sci-fi ray shards
    const sx = cx - 640, sy = cy - 480;
    for (let i = 0; i < 6; i++) {
      const v = [0, 1, 2].map(() => [sx + rnd() * 520, sy + rnd() * 380]); a.beginPath(); v.forEach(([x, y], k) => (k ? a.lineTo(x, y) : a.moveTo(x, y))); a.closePath(); a.fillStyle = rgba(P.c1, 0.07); a.fill(); a.strokeStyle = rgba(P.c2, 0.55); a.lineWidth = 1; a.stroke();
      a.beginPath(); for (let k = 0; k < 5; k++) { const p = v[k % 3], q = v[(k + 1) % 3], u = rnd(), w = rnd(); a.moveTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); a.lineTo(v[(k + 2) % 3][0] + (p[0] - v[(k + 2) % 3][0]) * w, v[(k + 2) % 3][1] + (p[1] - v[(k + 2) % 3][1]) * w); } a.strokeStyle = rgba(P.c2, 0.3); a.stroke();
      a.fillStyle = rgba(P.c2, 0.9); v.forEach(([x, y]) => { a.fillRect(x - 2, y - 2, 4, 4); });
    }
    // bloom
    const out = mk(), o = out.getContext('2d'); o.filter = 'blur(10px)'; o.globalAlpha = 0.28; o.drawImage(A, 0, 0); o.filter = 'blur(3px)'; o.globalAlpha = 0.45; o.drawImage(A, 0, 0); o.filter = 'none'; o.globalCompositeOperation = 'lighter'; o.globalAlpha = 1; o.drawImage(A, 0, 0);
    this.milanCv = out; this.milanKey = P.c1 + P.c2;
  }
  loadMapImg() {
    if (this.mapImgState) return; this.mapImgState = 'loading'; const ad = this.app.vault.adapter, p = this.S.mapImage || `${this.plugin.manifest.dir}/milan.jpg`;
    ad.exists(p).then((ok) => {
      if (!ok) { this.mapImgState = 'missing'; return; }
      const im = new Image(); im.onload = () => { this.mapImg = im; this.mapImgState = 'ready'; }; im.onerror = () => { this.mapImgState = 'missing'; }; im.src = ad.getResourcePath(p);
    }).catch(() => { this.mapImgState = 'missing'; });
  }
  drawMilanImg(g, t, W, H) {
    this.loadMapImg(); if (this.mapImgState !== 'ready') { this.drawMilan(g, t, W, H); return; }
    const P = this.pal, im = this.mapImg, dim = this.S.cityDim / 100, sc = Math.max(W / im.width, H / im.height) * 1.12, dw = im.width * sc, dh = im.height * sc;
    const dx = (W - dw) / 2 + Math.max(-(dw - W) / 2, Math.min((dw - W) / 2, this.cam.x * 0.15)), dy = (H - dh) / 2 + Math.max(-(dh - H) / 2, Math.min((dh - H) / 2, this.cam.y * 0.15));
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = dim; g.drawImage(im, dx, dy, dw, dh);
    if (this.S.cityScan) {
      const cx = dx + dw / 2, cy = dy + dh / 2; g.globalCompositeOperation = 'lighter';
      if (g.createConicGradient) { const cg = g.createConicGradient(t * 0.5, cx, cy); cg.addColorStop(0, rgba(P.c2, 0.12)); cg.addColorStop(0.08, rgba(P.c2, 0)); cg.addColorStop(1, rgba(P.c2, 0)); g.globalAlpha = dim; g.fillStyle = cg; g.fillRect(0, 0, W, H); }
      const R = (t * 110) % 1000; g.strokeStyle = P.c2; g.lineWidth = 1.5; g.globalAlpha = (1 - R / 1000) * 0.5 * dim; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
    }
    g.restore(); this.fog(g, W, H);
  }
  drawMilan(g, t, W, H) {
    const P = this.pal, dim = this.S.cityDim / 100, scan = this.S.cityScan;
    if (!this.milanCv || this.milanKey !== P.c1 + P.c2) this.buildMilan();
    const cv = this.milanCv, mx = Math.max(0, (cv.width - W) / 2), my = Math.max(0, (cv.height - H) / 2);
    const dx = (W - cv.width) / 2 + Math.max(-mx, Math.min(mx, this.cam.x * 0.25)), dy = (H - cv.height) / 2 + Math.max(-my, Math.min(my, this.cam.y * 0.25)), cx = dx + cv.width / 2, cy = dy + cv.height / 2;
    g.save(); g.globalAlpha = dim; g.drawImage(cv, dx, dy); g.globalCompositeOperation = 'lighter';
    if (scan) {
      if (g.createConicGradient) { const cg = g.createConicGradient(t * 0.5, cx, cy); cg.addColorStop(0, rgba(P.c2, 0.13)); cg.addColorStop(0.08, rgba(P.c2, 0)); cg.addColorStop(1, rgba(P.c2, 0)); g.globalAlpha = dim; g.fillStyle = cg; g.fillRect(0, 0, W, H); }
      const R = (t * 110) % 1200; g.strokeStyle = P.c2; g.lineWidth = 16; g.globalAlpha = (1 - R / 1200) * 0.07 * dim; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke(); g.lineWidth = 1.5; g.globalAlpha = (1 - R / 1200) * 0.6 * dim; g.stroke();
    }
    g.restore(); this.fog(g, W, H);
  }
  brackets(x, y, r, t, col) {
    const g = this.ctx; g.save(); g.translate(x, y); g.rotate(t * 0.6); g.strokeStyle = col; g.lineWidth = 1.4; g.globalAlpha = 0.8;
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(r, -r * 0.5); g.lineTo(r, -r); g.lineTo(r * 0.5, -r); g.stroke(); }
    g.restore();
  }
  hud(t) {
    const g = this.ctx, W = this.W, H = this.H, S = this.S, P = this.pal, Hn = this.hover || this.focus;
    let st = 'HIGH LEVEL SECURITY ACTIVATED';
    if (this.alpha > 0.05) st = 'HACKING INTO SERVER...'; else if (this.q) st = `QUERY: ${this.q.slice(0, 14)} \u00b7 ${this.match.size} MATCH`;
    else if (this.tour && this.focus) st = 'SCANNING: ' + this.focus.label.slice(0, 18); else if (this.hover && this.hover.file) st = 'IDENTITY MATCHED';
    if (st !== this.lastSt) { this.statusTag.textContent = st; this.lastSt = st; }
    g.textBaseline = 'alphabetic';
    if (S.hoverCard && Hn) {
      const n = Hn; if (!this.hoverInfo || this.hoverInfo.n !== n) {
        const c = n.file && this.app.metadataCache.getFileCache(n.file); this.hoverInfo = { n, tags: c && c.tags ? [...new Set(c.tags.map((x) => x.tag))].slice(0, 4).join('  ') : '' };
      }
      const w = 310, x = W / 2 - w / 2, y = H - 118; g.fillStyle = this.hatchPat; g.fillRect(x - 8, y - 8, w + 16, 92); g.fillStyle = '#000'; g.fillRect(x, y, w, 76); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, 75);
      this.diamond(x + 20, y + 22, 9, '#000', P.c2, 2);
      g.font = `bold 15px ${FONT}`; g.fillStyle = '#fff'; g.fillText(n.label.toUpperCase().slice(0, 30), x + 38, y + 27);
      g.font = `11px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillText(n.hub ? `${n.count} NOTES  /  ${this.adj.get(n).size} CONNECTIONS` : `${(n.file.parent.path || 'ROOT').toUpperCase().slice(0, 22)}  /  ${this.adj.get(n).size} LINKS  /  EDITED ${ago(n.file.stat.mtime)}`, x + 14, y + 48);
      g.fillStyle = P.c2; g.fillText((this.hoverInfo.tags || '').toUpperCase().slice(0, 44), x + 14, y + 64);
    }
    g.textAlign = 'right'; g.font = `10px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillText('CTOS SERVER ' + VERSION.toUpperCase() + ' \u00b7 ' + this.total + ' NODES \u00b7 ' + this.linkCount + ' LINKS', W - 20, H - 14); g.textAlign = 'left';
    if (S.showBars && !this.setEl.hasClass('open')) {
      const list = this.folderList.slice(0, 5); let y = H - 56 - list.length * 38;
      list.forEach((f, i) => {
        const pct = Math.round(f.count / Math.max(1, this.total) * 100), col = i % 2 ? P.c2 : P.c1, bw = 190, bx = W - 20 - bw - 66;
        if (S.hatch) { g.fillStyle = this.hatchPat; g.fillRect(bx - 6, y - 4, bw + 78, 30); }
        g.fillStyle = '#000'; g.fillRect(bx, y, bw + 66, 14); g.fillStyle = '#fff'; g.font = `bold 11px ${FONT}`; g.textBaseline = 'middle'; g.fillText(pct + ' %', bx + 4, y + 7);
        const fw = bw * pct / 100; g.fillStyle = this.hatchPat; g.fillRect(bx + 44 + fw, y + 1, bw - fw + 20, 12); g.fillStyle = col; g.fillRect(bx + 44, y + 1, fw, 12);
        this.tag(bx + bw + 66, y + 33, f.label.slice(0, 16), { size: 9, right: true });
        g.fillStyle = '#fff'; g.font = `11px ${FONT}`; g.textBaseline = 'alphabetic'; g.fillText('_Used ' + f.count + ' notes', bx + 4, y + 26);
        y += 38;
      });
    }
  }
}

class CtosSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const el = this.containerEl; el.empty();
    new Setting(el).setName('CTOS Map').setDesc('All options live in the map itself: open it and press the gear (or S). Run "Switch map: Rho <-> CTOS" to flip between maps.');
    new Setting(el).setName('Reset to defaults').addButton((b) => b.setButtonText('Reset').onClick(async () => { Object.assign(this.plugin.settings, JSON.parse(JSON.stringify(DEFAULTS))); await this.plugin.saveSettings(); new Notice('CTOS settings reset. Reopen the map.'); }));
  }
}

module.exports = class CtosMap extends Plugin {
  async onload() {
    this.settings = Object.assign({}, JSON.parse(JSON.stringify(DEFAULTS)), await this.loadData());
    this.registerView(VIEW, (leaf) => new CtosView(leaf, this));
    this.addRibbonIcon('diamond', 'Switch map (Rho / CTOS)', () => this.switchMap());
    this.addCommand({ id: 'fit', name: 'Fit map to screen', checkCallback: (c) => { const v = this.app.workspace.getActiveViewOfType(CtosView); if (!v) return false; if (!c) v.fitView(); return true; } });
    this.addCommand({ id: 'open', name: 'Open CTOS map', callback: () => this.openCtos() });
    this.addCommand({ id: 'switch', name: 'Switch map: Rho <-> CTOS', callback: () => this.switchMap() });
    this.addCommand({ id: 'open-rho', name: 'Open Rho map', callback: () => this.app.commands.executeCommandById(RHO_CMD) });
    this.addSettingTab(new CtosSettings(this.app, this));
  }
  saveSettings() { return this.saveData(this.settings); }
  async openCtos() { const ws = this.app.workspace, leaf = ws.getLeaf('tab'); await leaf.setViewState({ type: VIEW, active: true }); ws.revealLeaf(leaf); }
  async switchMap() {
    const ws = this.app.workspace, cur = ws.getLeavesOfType(VIEW)[0];
    if (cur) { cur.detach(); if (!this.app.commands.executeCommandById(RHO_CMD)) new Notice('Rho Network is not enabled.'); return; }
    ws.iterateAllLeaves((l) => { if (/rho/i.test(l.view.getViewType())) l.detach(); });
    await this.openCtos();
  }
};
