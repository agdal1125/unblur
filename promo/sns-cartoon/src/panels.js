'use strict';

// Each cut has two layers. `art` holds the figures, props and scenery, with nothing that depends on the language.
// `words` holds everything lettered on top: titles, balloons, notes, captions and their arrows.

const TOTAL = 6;
const QUIET = '#5d564e';
const ROBOT_BUBBLE = '#eaf5fb';
const titleFont = () => ({ font: FONT.title });

function paper(k) {
  k.defs.insertAdjacentHTML('beforeend', `
    <filter id="grain" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1440">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="11"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.34  0 0 0 0 0.24  0.5 0 0 0 -0.12"/>
    </filter>
    <filter id="blot" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1440">
      <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="2" seed="3"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.5  0 0 0 0 0.3  0.34 0 0 0 -0.1"/>
    </filter>`);
  k.el('rect', { width: 1080, height: 1440, fill: C.paper });
  k.el('rect', { width: 1080, height: 1440, filter: 'url(#blot)' });
  k.el('rect', { width: 1080, height: 1440, filter: 'url(#grain)' });
}

function pencil(k) {
  k.defs.insertAdjacentHTML('beforeend', `
    <filter id="pencil" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1440">
      <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="5" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`);
}

function frame(k, cut, drawing) {
  k.draw(S.poly([[40, 40], [1040, 40], [1040, 1400], [40, 1400]]), { w: 6.5, rough: 2.6 });
  k.text('unblur', 118, 1378, { size: 38, fill: C.soft });
  // Gemini leaves its mark at the lower right of a drawing, so the page number steps aside to keep it in view.
  k.text(`${cut} / ${TOTAL}`, drawing === 'gemini' ? 912 : 978, 1378, { size: 36, fill: C.soft });
}

function header(k, lines, tag) {
  const x = tag ? 632 : 540, look = { ...titleFont(), maxW: tag ? 760 : 930, rot: -1 };
  if (tag) k.tag(tag, 158, 136, { size: 50 });
  if (lines.length === 1) return k.text(lines[0], x, 176, { ...look, size: FONT.h1 });
  k.text(lines[0], x, 126, { ...look, size: FONT.h2 });
  k.text(lines[1], x, 212, { ...look, size: FONT.h2 });
}

function caption(k, lines, cy, o = {}) {
  return k.block(lines, 540, cy, { size: 50, maxW: 930, lh: 1.3, ...o });
}

const cut1 = {
  art(k) {
    k.blob(560, 900, 470, 320, C.cream, .55);
    k.draw(S.line(64, 1202, 1016, 1202), { w: 4.4 });
    person(k, { x: 800, y: 804, hair: 'bun', hairColor: '#6b4a35', top: '#f1e6cf', apron: C.green, mood: 'happy', look: -1, arms: { l: [-188, 128], front: ['l'] } });
    counter(k, 432, 1040, 972, 1202);
    latte(k, 560, 972);
    k.draw(S.line(470, 940, 420, 940), { w: 3.6, passes: 1, so: .7 });
    k.draw(S.line(478, 912, 436, 912), { w: 3.6, passes: 1, so: .7 });
    person(k, { x: 236, y: 804, hair: 'bob', hairColor: '#8a5a3c', top: C.lilac, legs: true, mood: 'talk', look: 1, arms: { r: [112, 64], front: ['r'] } });
  },
  words(k, t) {
    const top = { ...titleFont(), size: FONT.cover[0], rot: -2, maxW: 830 };
    const bottom = { ...titleFont(), size: FONT.cover[1], rot: -1.5, maxW: 830 };
    const reach = Math.min(k.measure(t.title[0], top), top.maxW) / 2;
    k.text(t.title[0], 540, 198, top);
    k.text(t.title[1], 540, 356, bottom);
    k.star(540 - reach - 44, 150, 26);
    k.star(540 + reach + 42, 112, 20, C.coral);
    k.sparkle(92, 300, 15);
    k.sparkle(990, 270, 13);

    k.bubble(t.order, 300, 548, { tip: [262, 716], maxW: 430 });
    k.bubble(t.thought, 792, 524, { kind: 'thought', tip: [822, 668], size: 42, color: QUIET, maxW: 300 });

    caption(k, t.caption, 1262, { size: 56 });
    const aside = { size: 40, fill: C.soft, maxW: 520 };
    const half = Math.min(k.measure(t.aside, aside), aside.maxW) / 2;
    k.text(t.aside, 500, 1334, aside);
    k.arrow([500 + half + 24, 1322], [500 + half + 90, 1322], { bend: -.18, color: C.soft, w: 3.8, head: 16 });
  },
};

const CLIFF = [96, 250];

function cliffSketch(k, [x, y]) {
  const faint = { stroke: C.soft, w: 4, so: .9 };
  k.draw(S.poly([[x, y + 96], [x + 150, y + 96], [x + 150, y + 138]], false), faint);
  k.draw(S.spline([[x + 96, y + 84], [x + 150, y + 30], [x + 210, y + 52]]), { ...faint, w: 3.4, dash: '3 12', passes: 1 });
  k.draw(S.rrect(x + 196, y + 46, 38, 38, 9), { fill: C.coral, w: 3.6, rough: 1 });
  k.arrow([x + 220, y + 96], [x + 226, y + 140], { color: C.soft, w: 3.6, bend: 0, head: 14 });
}

function cliffLabel(k, [x, y], label) {
  const look = { size: 38, fill: C.soft, rot: -6, anchor: 'start', maxW: 190 };
  const width = Math.min(k.measure(label, look), look.maxW);
  k.text(label, x + 262, y + 60, look);
  k.draw(S.line(x + 256, y + 66, x + 268 + width, y + 30), { stroke: C.coral, w: 5, passes: 1, rough: 1 });
}

const cut2 = {
  art(k) {
    k.blob(540, 770, 470, 290, C.mint, .55);
    person(k, { x: 266, y: 772, hood: true, mood: 'talk', look: 1, arms: { r: [128, 120], front: ['r'] } });
    desk(k, 1000);
    laptop(k, 530, 1000);
    robot(k, { x: 852, y: 826, s: .86, mood: 'think' });
    cliffSketch(k, CLIFF);
  },
  words(k, t) {
    header(k, t.title);
    cliffLabel(k, CLIFF, t.jump);
    k.bubble(t.ask, 330, 482, { tip: [276, 664], maxW: 440 });
    k.bubble(t.thought, 800, 500, { kind: 'thought', tip: [848, 716], size: 42, color: QUIET, maxW: 300 });
    const inside = { size: 44, fill: C.coral, rot: -4, maxW: 400 };
    const right = 750 + Math.min(k.measure(t.inside, inside), inside.maxW) / 2;
    k.text(t.inside, 750, 338, inside);
    k.arrow([right + 12, 322], [right + 40, 388], { bend: -.4, color: C.coral, w: 4 });
    k.bubble([t.done], 588, 772, { kind: 'burst', size: 42, fill: C.cream, maxW: 190 });

    caption(k, t.caption, 1150);
    k.text(t.unseen, 540, 1304, { size: 48, fill: C.coral, maxW: 900 });
  },
};

const MINI = { x: 64, w: 952, h: 430, top: 246, bottom: 716 };

function miniFrame(k, y) {
  const { x, w, h } = MINI;
  k.draw(S.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { fill: C.white, fo: .7, hatch: false, shift: [0, 0], w: 4.2 });
}

function miniLabel(k, y, label) {
  k.note([label], MINI.x + 100, y + 4, { size: 38, fill: C.mustard, rot: -4, maxW: 150 });
}

const cut3 = {
  art(k) {
    miniFrame(k, MINI.top);
    person(k, { x: 190, y: 440, s: .8, hood: true, mood: 'happy', look: 1, arms: { l: [-108, -36], r: [108, -36] } });
    desk(k, 622, 66, 1014);
    laptop(k, 590, 622, .8);
    robot(k, { x: 904, y: 482, s: .68, mood: 'happy' });

    miniFrame(k, MINI.bottom);
    person(k, { x: 190, y: 912, s: .8, hood: true, mood: 'tired', look: 1, arms: { r: [124, 96], front: ['r'] } });
    desk(k, 1094, 66, 1014);
    laptop(k, 400, 1094, .8);
    robot(k, { x: 904, y: 954, s: .68, mood: 'oops' });
  },
  words(k, t, drawing) {
    header(k, t.title, t.tag);

    miniLabel(k, MINI.top, t.today);
    k.bubble(t.fixed, 452, 322, { size: 44, tip: [264, 352], maxW: 320 });
    const dots = drawing === 'gemini' ? [[306, 454, 6], [330, 449, 9], [362, 446, 12]] : [[292, 452, 7], [322, 448, 10], [358, 446, 13]];
    dots.forEach(([x, y, r]) => k.draw(S.ellipse(x, y, r), { w: 3.6, rough: .8 }));
    k.block(t.wonder, 606, 448, { size: 40, fill: QUIET, rot: -1.5, maxW: 450 });

    miniLabel(k, MINI.bottom, t.nextDay);
    k.bubble(t.ramble, 590, 806, { size: 40, tip: [264, 858], maxW: 490 });
    k.text('?', 800, 990, { ...titleFont(), size: 90, fill: C.coral, rot: -12 });
    k.text('?', 986, 916, { ...titleFont(), size: 64, fill: C.coral, rot: 14 });

    caption(k, t.caption, 1258, { size: 48 });
  },
};

const cut4 = {
  art(k) {
    k.blob(540, 900, 470, 290, C.rose, .55);
    person(k, { x: 250, y: 884, hood: true, mood: 'frustrated', look: 1, arms: { l: [-60, -50], r: [60, -50], front: ['l', 'r'] } });
    desk(k, 1110);
    laptop(k, 520, 1110);
    robot(k, { x: 842, y: 936, s: .86, mood: 'happy', arms: { r: [104, 44] } });
    k.scribble(330, 716, 54, { turns: 22, w: 4.4 });
  },
  words(k, t) {
    header(k, t.title, t.tag);
    k.bubble(t.ask, 330, 302, { size: 44, tip: [246, 384], maxW: 440 });
    k.bubble(t.fixed, 792, 410, { size: 44, tip: [836, 492], fill: ROBOT_BUBBLE, maxW: 300 });
    k.bubble(t.still, 312, 540, { size: 44, tip: [252, 624], maxW: 400 });
    k.bubble(t.raised, 772, 642, { size: 44, tip: [840, 824], fill: ROBOT_BUBBLE, maxW: 380 });
    k.text('?!', 556, 900, { ...titleFont(), size: 150, fill: C.coral, rot: 8 });
    caption(k, t.caption, 1254);
  },
};

// Gemini draws the developer's waving hand beside his face and the robot's bulb higher, so the reply tail, the "aha" balloon and the notes sit elsewhere over its drawing.
const SPOTS5 = {
  own: { reply: [850, 826], replyLean: .55, aha: [506, 800], ahaSize: 44, ahaTip: [298, 868], spark: [318, 764], notes: 1236 },
  gemini: { reply: [852, 774], replyLean: 1, aha: [540, 786], ahaSize: 40, ahaTip: [346, 876], spark: [346, 718], notes: 1252 },
};

const cut5 = {
  art(k) {
    k.blob(540, 760, 480, 330, C.mint, .5);
    person(k, { x: 222, y: 888, s: .9, hood: true, mood: 'aha', look: 1, arms: { r: [118, 70], front: ['r'] } });
    desk(k, 1092);
    laptop(k, 520, 1092, .9);
    robot(k, { x: 852, y: 930, s: .8, mood: 'happy', bulb: C.mustard, arms: { l: [-104, 50], r: [104, 50] } });
  },
  words(k, t, drawing) {
    const at = SPOTS5[drawing];
    header(k, t.title);
    k.bubble(t.ask, 322, 294, { size: 42, tip: [226, 374], maxW: 430 });
    k.text(t.before, 800, 306, { size: 44, fill: C.coral, rot: -4, maxW: 370 });
    k.arrow([880, 324], [850, 388], { bend: -.3, color: C.coral, w: 4 });

    k.draw(S.balloon(88, 400, 904, 292, 30, at.reply, 42, at.replyLean), { fill: C.white, fo: 1, hatch: false, shift: [0, 0] });
    k.draw(S.line(128, 436, 128, 656), { stroke: C.teal, w: 11, passes: 1, rough: 1.2 });
    const quote = { anchor: 'start', size: 48, maxW: 800 };
    k.text('Unblurred:', 162, 470, { ...quote, size: 56, fill: C.teal });
    t.quote.forEach((line, i) => k.text(line, 162, 536 + i * 58, quote));

    k.bubble(t.aha, ...at.aha, { size: at.ahaSize, tip: at.ahaTip, maxW: 320 });
    k.sparkle(...at.spark, 15, C.mustard);

    k.note(t.right, 290, at.notes, { size: 44, fill: C.mint, rot: -2, tape: -5, maxW: 380 });
    k.note(t.wrong, 790, at.notes + 4, { size: 44, fill: C.rose, rot: 2, tape: 4, maxW: 380 });
  },
};

const cut6 = {
  art(k) {
    k.draw(S.line(70, 1338, 1010, 1338), { w: 4.4 });
    person(k, { x: 152, y: 1092, s: .6, hood: true, legs: true, mood: 'happy', look: 1, arms: { l: [-108, -36], r: [108, -36] } });
    robot(k, { x: 936, y: 1212, s: .62, mood: 'happy', bulb: C.mustard, arms: { l: [-104, 30] } });
  },
  words(k, t, drawing) {
    // Gemini's developer is taller, and his raised fist reaches the headline.
    const headline = drawing === 'gemini' ? { x: 558, maxW: 552 } : { x: 540, maxW: 600 };
    header(k, t.title);

    k.g({ transform: 'rotate(-1.2 540 580)' }, () => {
      k.draw(S.rrect(118, 262, 860, 650, 14), { fill: '#3a332c', fo: .16, stroke: null, hatch: false, under: false, shift: [0, 0] });
      k.draw(S.rrect(108, 250, 860, 650, 14), { fill: C.white, fo: 1, hatch: false, shift: [0, 0] });
      for (let y = 440; y < 880; y += 150) k.draw(S.line(140, y, 936, y), { stroke: C.sky, w: 2.6, passes: 1, so: .8 });
      for (let x = 168; x < 930; x += 62) k.draw(S.ellipse(x, 250, 8, 21), { w: 4, rough: .8 });
      const row = { anchor: 'start', size: 50, maxW: 710 };
      const small = { anchor: 'start', size: 34, fill: C.soft, maxW: 710 };
      t.items.forEach(([main, sub], i) => {
        const y = [352, 502, 652, 790][i];
        k.draw(S.poly([[160, y - 36], [198, y - 36], [198, y + 2], [160, y + 2]]), { w: 4, rough: 1.4 });
        k.draw(S.spline([[166, y - 18], [178, y - 4], [206, y - 44]]), { stroke: C.coral, w: 6, passes: 1, rough: 1 });
        k.text(main, 226, y, row);
        k.text(sub, 228, y + 46, small);
      });
    });

    k.text(t.tagline[0], 540, 1012, { size: 54, maxW: 560 });
    k.text(t.tagline[1], headline.x, 1112, { ...titleFont(), size: 124, maxW: headline.maxW });
    k.draw(S.rrect(280, 1158, 520, 80, 22), { fill: C.cream, fo: .95, hatch: false, shift: [0, 0] });
    k.text('github.com/agdal1125/unblur', 540, 1212, { size: 42, maxW: 470 });
    k.star(236, 1004, 20);
    k.sparkle(866, 1000, 16, C.coral);
  },
};

const CUTS = [null, cut1, cut2, cut3, cut4, cut5, cut6];

// layer: 'all' is the finished panel, 'art' is the drawing alone on paper, 'words' is the lettering alone on a clear page.
function renderCut(stage, cut, lang, layer = 'all') {
  setLang(lang);
  const k = new Kit(stage, 1000 + cut * 97);
  if (layer !== 'words') paper(k);
  pencil(k);
  k.g({ filter: 'url(#pencil)' }, () => {
    if (layer !== 'words') CUTS[cut].art(k);
    if (layer !== 'art') {
      const drawing = layer === 'words' ? 'gemini' : 'own';
      CUTS[cut].words(k, TEXT[lang]['c' + cut], drawing);
      frame(k, cut, drawing);
    }
  });
}
