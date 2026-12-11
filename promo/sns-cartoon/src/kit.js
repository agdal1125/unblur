'use strict';

const NS = 'http://www.w3.org/2000/svg';

const C = {
  ink: '#2a2522', paper: '#fbf6ea', white: '#fffdf6', soft: '#8a8176',
  skin: '#fbd9c0', blush: '#f29c8f',
  coral: '#ee7359', mustard: '#f6c84c', teal: '#46b3a4', sky: '#a9d5ef',
  lilac: '#bdaee6', green: '#7fc46b', wood: '#dcaa72', grey: '#d6d1c6',
  hair: '#4b3a2f', cream: '#fff0b3', mint: '#cfeed6', rose: '#fbd3cc', latte: '#e3bf93',
};

const FONTS = {
  ko: { title: "'East Sea Dokdo'", body: "'Gaegu'", weight: 700, tracking: -.05, h1: 132, h2: 96, cover: [172, 196] },
  en: { title: "'Caveat Brush', 'East Sea Dokdo'", body: "'Patrick Hand', 'Gaegu'", weight: 400, tracking: 0, h1: 150, h2: 94, cover: [170, 184] },
  ja: { title: "'Potta One', 'East Sea Dokdo'", body: "'Yusei Magic', 'Gaegu'", weight: 400, tracking: 0, h1: 110, h2: 78, cover: [150, 170] },
  zh: { title: "'Caveat Brush', 'Ma Shan Zheng', 'East Sea Dokdo'", body: "'Patrick Hand', 'ZCOOL KuaiLe', 'Gaegu'", wide: "'ZCOOL KuaiLe'", weight: 400, tracking: 0, h1: 116, h2: 82, cover: [150, 180] },
};
const FONT = { ...FONTS.ko };

function setLang(lang) { Object.assign(FONT, { wide: null }, FONTS[lang]); }

const n = v => Math.round(v * 10) / 10;

function prng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function shade(hex, k) {
  const v = parseInt(hex.slice(1), 16);
  const ch = s => Math.round(((v >> s) & 255) * k).toString(16).padStart(2, '0');
  return '#' + ch(16) + ch(8) + ch(0);
}

function catmull(v, closed) {
  const len = v.length;
  const at = i => closed ? v[(i + len) % len] : v[Math.max(0, Math.min(len - 1, i))];
  let d = `M${n(v[0][0])} ${n(v[0][1])}`;
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

function bowed(J, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const bow = J(Math.min(len * 0.03, 3));
  const nx = -dy / len * bow, ny = dx / len * bow;
  return `C${n(a[0] + dx / 3 + nx + J(.5))} ${n(a[1] + dy / 3 + ny + J(.5))} ${n(a[0] + dx * 2 / 3 + nx + J(.5))} ${n(a[1] + dy * 2 / 3 + ny + J(.5))} ${n(b[0])} ${n(b[1])}`;
}

function pen(J, start) {
  let last = start, d = `M${n(start[0])} ${n(start[1])}`;
  return {
    to(p) { d += bowed(J, last, p); last = p; return this; },
    q(cx, cy, p) { d += `Q${n(cx + J(.5))} ${n(cy + J(.5))} ${n(p[0])} ${n(p[1])}`; last = p; return this; },
    end(close = true) { return d + (close ? 'Z' : ''); },
  };
}

const S = {
  line: (x1, y1, x2, y2) => J => pen(J, [x1 + J(1), y1 + J(1)]).to([x2 + J(1), y2 + J(1)]).end(false),

  poly: (pts, closed = true) => J => {
    const v = pts.map(p => [p[0] + J(1), p[1] + J(1)]);
    const p = pen(J, v[0]);
    for (let i = 1; i < v.length; i++) p.to(v[i]);
    if (closed) p.to(v[0]);
    return p.end(closed);
  },

  spline: (pts, closed = false) => J => catmull(pts.map(p => [p[0] + J(1), p[1] + J(1)]), closed),

  ellipse: (cx, cy, rx, ry = rx) => {
    const count = Math.max(8, Math.min(16, Math.round((rx + ry) / 12)));
    const pt = (J, i) => {
      const a = -1.9 + i / count * Math.PI * 2;
      return [cx + Math.cos(a) * (rx + J(.8)), cy + Math.sin(a) * (ry + J(.8))];
    };
    const shape = J => catmull(Array.from({ length: count }, (_, i) => pt(J, i)), true);
    shape.stroke = J => catmull(Array.from({ length: count + 2 }, (_, i) => pt(J, i)), false);
    return shape;
  },

  rrect: (x, y, w, h, r) => J => {
    r = Math.min(r, w / 2, h / 2);
    const P = (px, py) => [px + J(1), py + J(1)];
    const a = P(x + r, y);
    return pen(J, a)
      .to(P(x + w - r, y)).q(x + w, y, P(x + w, y + r))
      .to(P(x + w, y + h - r)).q(x + w, y + h, P(x + w - r, y + h))
      .to(P(x + r, y + h)).q(x, y + h, P(x, y + h - r))
      .to(P(x, y + r)).q(x, y, a)
      .end();
  },

  balloon: (x, y, w, h, r, tip, tw = 42, lean = .55) => J => {
    const P = (px, py) => [px + J(1), py + J(1)];
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const side = !tip ? '' : tip[1] > y + h ? 'b' : tip[1] < y ? 't' : tip[0] < x ? 'l' : 'r';
    if (side === 'l' || side === 'r') r = Math.min(r, (h - tw) / 2 - 2);
    r = Math.max(8, Math.min(r, w / 2, h / 2));
    let bx = tip ? clamp(x + w / 2 + (tip[0] - x - w / 2) * lean, x + r + tw / 2, x + w - r - tw / 2) : 0;
    if (side === 't' || side === 'b') {
      const edge = side === 't' ? y : y + h;
      const steep = Math.abs(tip[1] - edge) / Math.hypot(tip[0] - bx, tip[1] - edge);
      tw = Math.min(tw / Math.max(steep, .45), w - 2 * r - 8);
      bx = clamp(bx, x + r + tw / 2, x + w - r - tw / 2);
    }
    const by = tip ? clamp(y + h / 2 + (tip[1] - y - h / 2) * lean, y + r + tw / 2, y + h - r - tw / 2) : 0;
    const a = P(x + r, y);
    const p = pen(J, a);
    if (side === 't') p.to(P(bx - tw / 2, y)).to(P(tip[0], tip[1])).to(P(bx + tw / 2, y));
    p.to(P(x + w - r, y)).q(x + w, y, P(x + w, y + r));
    if (side === 'r') p.to(P(x + w, by - tw / 2)).to(P(tip[0], tip[1])).to(P(x + w, by + tw / 2));
    p.to(P(x + w, y + h - r)).q(x + w, y + h, P(x + w - r, y + h));
    if (side === 'b') p.to(P(bx + tw / 2, y + h)).to(P(tip[0], tip[1])).to(P(bx - tw / 2, y + h));
    p.to(P(x + r, y + h)).q(x, y + h, P(x, y + h - r));
    if (side === 'l') p.to(P(x, by + tw / 2)).to(P(tip[0], tip[1])).to(P(x, by - tw / 2));
    return p.to(P(x, y + r)).q(x, y, a).end();
  },

  cloud: (cx, cy, rx, ry) => J => {
    const count = Math.max(7, Math.round((rx + ry) * Math.PI / 100));
    const at = i => {
      const a = i / count * Math.PI * 2 - 1.2;
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    };
    let d = '';
    for (let i = 0; i < count; i++) {
      const p = at(i), q = at(i + 1), a = (i + .5) / count * Math.PI * 2 - 1.2, bump = 34 + J(3);
      d += (i ? '' : `M${n(p[0])} ${n(p[1])}`) + `Q${n((p[0] + q[0]) / 2 + Math.cos(a) * bump)} ${n((p[1] + q[1]) / 2 + Math.sin(a) * bump)} ${n(q[0])} ${n(q[1])}`;
    }
    return d + 'Z';
  },

  burst: (cx, cy, rx, ry) => J => {
    const count = Math.max(10, Math.round((rx + ry) / 17));
    const pts = [];
    for (let i = 0; i < count * 2; i++) {
      const a = i / (count * 2) * Math.PI * 2 - 1.4, k = i % 2 ? 1 : 1.24 + J(.02);
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return 'M' + pts.map(p => `${n(p[0] + J(.6))} ${n(p[1] + J(.6))}`).join('L') + 'Z';
  },
};

function runs(str) {
  const out = [], re = /\*([^*]+)\*|\^([^^]+)\^/g;
  let last = 0, m;
  while ((m = re.exec(str))) {
    if (m.index > last) out.push({ s: str.slice(last, m.index) });
    out.push(m[1] != null ? { s: m[1], kind: 'hl' } : { s: m[2], kind: 'accent' });
    last = re.lastIndex;
  }
  if (last < str.length) out.push({ s: str.slice(last) });
  return FONT.wide ? out.flatMap(widePunctuation) : out;
}

// A Latin font listed first would draw the CJK ellipsis on the baseline, so those runs name the CJK font.
function widePunctuation(run) {
  return run.s.split(/(…+)/).filter(Boolean).map(s => ({ ...run, s, wide: s[0] === '…' }));
}


class Kit {
  constructor(svg, seed) {
    this.svg = svg;
    this.rnd = prng(seed);
    this.ids = 0;
    this.defs = this.el('defs', {}, svg);
    this.cur = svg;
  }

  j(a = 1) { return (this.rnd() * 2 - 1) * a; }

  el(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const key in attrs) if (attrs[key] != null) e.setAttribute(key, attrs[key]);
    (parent || this.cur).appendChild(e);
    return e;
  }

  g(attrs, fn) {
    const prev = this.cur, group = this.el('g', attrs);
    this.cur = group;
    try { fn(group); } finally { this.cur = prev; }
    return group;
  }

  draw(shape, o = {}) {
    const rough = o.rough ?? 2, stroke = o.stroke === undefined ? C.ink : o.stroke;
    if (o.fill) {
      const d = shape(a => this.j(a * rough * .5));
      const shift = o.shift || [2.5, 3];
      const move = shift[0] || shift[1] ? `translate(${shift[0]} ${shift[1]})` : null;
      if (o.under !== false) this.el('path', { d, fill: o.under || C.white });
      this.el('path', { d, fill: o.fill, 'fill-opacity': o.fo ?? .8, transform: move });
      const hatch = o.hatch === undefined ? shade(o.fill, .84) : o.hatch;
      if (hatch) this.hatch(d, { color: hatch, move, ...(o.hatching || {}) });
    }
    if (stroke) {
      const outline = shape.stroke || shape;
      let d = '';
      for (let i = 0; i < (o.passes ?? 2); i++) d += outline(a => this.j(a * rough));
      this.el('path', {
        d, fill: 'none', stroke, 'stroke-width': o.w ?? 4.6, 'stroke-opacity': o.so ?? .93,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': o.dash,
      });
    }
  }

  hatch(d, o) {
    const probe = this.el('path', { d }, this.svg);
    const box = probe.getBBox();
    probe.remove();
    const id = 'clip' + (++this.ids);
    this.el('path', { d }, this.el('clipPath', { id }, this.defs));
    const gap = o.gap || 13, ang = (o.angle ?? -38) * Math.PI / 180;
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, R = Math.hypot(box.width, box.height) / 2 + 8;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const at = (u, t) => `${n(cx + cos * u - sin * t + this.j(2))} ${n(cy + sin * u + cos * t + this.j(2))}`;
    let path = 'M' + at(-R, -R);
    for (let t = -R; t <= R; t += gap) path += 'L' + at(R, t + gap / 2) + 'L' + at(-R, t + gap);
    this.el('path', {
      d: path, fill: 'none', stroke: o.color, 'stroke-width': o.w || 6.5, 'stroke-opacity': o.op ?? .42,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': `url(#${id})`, transform: o.move,
    });
  }

  blob(cx, cy, rx, ry, color, op = .5) {
    this.draw(S.ellipse(cx, cy, rx, ry), { fill: color, fo: op, stroke: null, hatch: false, under: false, rough: 22, shift: [0, 0] });
  }

  tube(a, b, bend, color, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const c = [(a[0] + b[0]) / 2 - dy / len * bend + this.j(2), (a[1] + b[1]) / 2 + dx / len * bend + this.j(2)];
    const d = `M${n(a[0])} ${n(a[1])}Q${n(c[0])} ${n(c[1])} ${n(b[0])} ${n(b[1])}`;
    const base = { d, fill: 'none', 'stroke-linecap': 'round' };
    this.el('path', { ...base, stroke: C.ink, 'stroke-width': w + 8.5 });
    this.el('path', { ...base, stroke: C.white, 'stroke-width': w });
    this.el('path', { ...base, stroke: color, 'stroke-width': w, 'stroke-opacity': .86 });
  }

  measure(str, o = {}) {
    const t = this.el('text', this.type(o, o.size || 44), this.svg);
    this.spans(t, str, o);
    const w = t.getComputedTextLength();
    t.remove();
    return w;
  }

  type(o, size) {
    const font = o.font || FONT.body, body = font === FONT.body;
    return { 'font-family': font, 'font-weight': body ? FONT.weight : 400, 'font-size': size, 'letter-spacing': n(body ? size * FONT.tracking : 0) };
  }

  spans(t, str, o) {
    let index = 0;
    const marks = [];
    for (const run of runs(str)) {
      const span = this.el('tspan', {
        ...(run.kind === 'accent' ? { fill: o.accent || C.coral } : {}),
        ...(run.wide ? { 'font-family': FONT.wide } : {}),
      }, t);
      span.textContent = run.s;
      if (run.kind === 'hl') marks.push([index, index + run.s.length - 1]);
      index += run.s.length;
    }
    return marks;
  }

  fit(lines, o) {
    const size = o.size || 44;
    if (!o.maxW) return size;
    const widest = Math.max(...lines.map(s => this.measure(s, { ...o, size })));
    return widest > o.maxW ? Math.floor(size * o.maxW / widest) : size;
  }

  text(str, x, y, o = {}) {
    const size = this.fit([str], o), rot = o.rot || 0;
    const group = this.el('g', rot ? { transform: `rotate(${rot} ${x} ${y})` } : {});
    const t = this.el('text', { x, y, ...this.type(o, size), fill: o.fill || C.ink, 'text-anchor': o.anchor || 'middle' }, group);
    for (const [from, to] of this.spans(t, str, o)) {
      const x1 = t.getStartPositionOfChar(from).x, x2 = t.getEndPositionOfChar(to).x, mid = y - size * .3;
      const swipe = this.el('path', {
        d: `M${n(x1 - 2)} ${n(mid + this.j(3))}L${n(x2 + 4)} ${n(mid + this.j(3))}`, fill: 'none',
        stroke: o.hl || C.mustard, 'stroke-width': size * .74, 'stroke-opacity': .7, 'stroke-linecap': 'round',
      }, group);
      group.insertBefore(swipe, t);
    }
    return group;
  }

  block(lines, cx, cy, o = {}) {
    const size = this.fit(lines, o), lh = size * (o.lh || 1.22), h = lines.length * lh;
    lines.forEach((s, i) => {
      const x = o.anchor === 'start' ? cx : cx + this.j(1.5);
      this.text(s, x, cy - h / 2 + lh * i + (lh - size) / 2 + size * .82, { ...o, size, maxW: null, rot: (o.rot || 0) + this.j(o.wob ?? .5) });
    });
    return { size, h };
  }

  bubble(lines, cx, cy, o = {}) {
    const size = this.fit(lines, { ...o, maxW: o.maxW || 860 }), lh = size * 1.22;
    const padX = o.padX ?? 34, padY = o.padY ?? 22;
    const w = Math.max(...lines.map(s => this.measure(s, { ...o, size }))) + padX * 2, h = lines.length * lh + padY * 2;
    const kind = o.kind || 'speech';
    const look = { fill: o.fill || C.white, hatch: false, shift: [0, 0], fo: 1, w: o.w, stroke: o.stroke, dash: o.dash };
    if (kind === 'thought') {
      const rx = w / 2 * 1.02, ry = h / 2 * 1.06;
      this.draw(S.cloud(cx, cy, rx, ry), look);
      if (o.tip) {
        const dx = o.tip[0] - cx, dy = o.tip[1] - cy, len = Math.hypot(dx, dy);
        const edge = Math.min(.82, 1 / Math.hypot(dx / (rx + 44), dy / (ry + 44)));
        [[edge + (1 - edge) * .28, 17], [edge + (1 - edge) * .62, 11], [edge + (1 - edge) * .9, 7]].forEach(([k, r]) => {
          if (len * (1 - edge) > 50 || r > 10) this.draw(S.ellipse(cx + dx * k, cy + dy * k, r), { ...look, w: 4 });
        });
      }
    } else if (kind === 'burst') {
      this.draw(S.burst(cx, cy, w / 2 * 1.08, h / 2 * 1.25), { ...look, rough: 1.4 });
    } else {
      this.draw(S.balloon(cx - w / 2, cy - h / 2, w, h, o.r ?? 44, o.tip), look);
    }
    this.block(lines, cx, cy, { ...o, size, maxW: null, fill: o.color });
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  note(lines, cx, cy, o = {}) {
    const size = this.fit(lines, o), lh = size * 1.24;
    const w = o.w || Math.max(...lines.map(s => this.measure(s, { ...o, size }))) + 72, h = o.h || lines.length * lh + 48;
    const x = cx - w / 2, y = cy - h / 2;
    const rect = (dx, dy) => S.poly([[x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + dx, y + h + dy]]);
    return this.g({ transform: `rotate(${o.rot || 0} ${cx} ${cy})` }, () => {
      this.draw(rect(7, 9), { fill: '#3a332c', fo: .16, stroke: null, hatch: false, under: false, shift: [0, 0] });
      this.draw(rect(0, 0), { fill: o.fill || C.cream, fo: .95, hatch: false, shift: [0, 0], w: 3.8 });
      if (o.tape) this.tape(cx + (o.tapeX || 0), y, o.tape === true ? -4 : o.tape);
      this.block(lines, cx, cy + (o.dy || 0), { ...o, size, maxW: null, fill: o.color });
    });
  }

  tape(cx, cy, rot = -4, w = 120) {
    this.g({ transform: `rotate(${rot} ${cx} ${cy})` }, () => {
      this.draw(S.poly([[cx - w / 2, cy - 17], [cx + w / 2, cy - 17], [cx + w / 2, cy + 17], [cx - w / 2, cy + 17]]),
        { fill: '#e9dfc2', fo: .78, hatch: false, under: false, shift: [0, 0], w: 2.4, so: .45, passes: 1 });
    });
  }

  tag(str, cx, cy, o = {}) {
    const size = o.size || 46, w = this.measure(str, { size }) + 48, h = size + 26;
    return this.g({ transform: `rotate(${o.rot ?? -3} ${cx} ${cy})` }, () => {
      this.draw(S.rrect(cx - w / 2, cy - h / 2, w, h, 18), { fill: o.fill || C.coral, fo: .95, hatching: { op: .3 } });
      this.text(str, cx, cy + size * .33, { size, fill: o.color || C.white });
    });
  }

  arrow(a, b, o = {}) {
    const dx = b[0] - a[0], dy = b[1] - a[1], bend = o.bend ?? .22;
    const c = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
    const ang = Math.atan2(b[1] - c[1], b[0] - c[0]), head = o.head || 20;
    const tipLine = t => `M${n(b[0])} ${n(b[1])}L${n(b[0] - Math.cos(ang + t) * head + this.j(1.5))} ${n(b[1] - Math.sin(ang + t) * head + this.j(1.5))}`;
    this.el('path', {
      d: `M${n(a[0])} ${n(a[1])}Q${n(c[0])} ${n(c[1])} ${n(b[0])} ${n(b[1])}` + tipLine(.5) + tipLine(-.5),
      fill: 'none', stroke: o.color || C.ink, 'stroke-width': o.w || 4.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    });
  }

  star(cx, cy, r, color = C.mustard) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? .45 : 1;
      pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
    }
    this.draw(S.poly(pts), { fill: color, hatch: false, w: 3.4, rough: 1.2 });
  }

  sparkle(cx, cy, r, color = C.ink) {
    for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
      const k = a % (Math.PI / 2) ? .55 : 1;
      this.draw(S.line(cx - Math.cos(a) * r * k, cy - Math.sin(a) * r * k, cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k), { stroke: color, w: 3.6, passes: 1, rough: 1 });
    }
  }

  scribble(cx, cy, r, o = {}) {
    const pts = Array.from({ length: o.turns || 16 }, () => [cx + this.j(r), cy + this.j(r * (o.flat || .7))]);
    this.draw(S.spline(pts), { stroke: o.color || C.ink, w: o.w || 4, passes: 1, rough: 1 });
  }

  drop(cx, cy, s = 1) {
    this.draw(S.spline([[cx, cy - 16 * s], [cx + 9 * s, cy + 2 * s], [cx, cy + 12 * s], [cx - 9 * s, cy + 2 * s]], true), { fill: C.sky, hatch: false, w: 3.2, rough: .8 });
  }
}
