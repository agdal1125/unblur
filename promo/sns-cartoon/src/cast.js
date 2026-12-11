'use strict';

const MOUTH = '#b5483e';

const HAIR = {
  messy: [[-63, 0], [-74, -36], [-52, -50], [-52, -86], [-22, -66], [-8, -96], [14, -68], [38, -92], [46, -56], [74, -46], [62, -2], [42, -24], [14, -32], [-12, -22], [-40, -30]],
  bob: [[-70, 40], [-72, -24], [-46, -64], [0, -74], [46, -64], [72, -24], [70, 40], [54, 30], [52, -16], [18, -34], [-22, -22], [-52, -30], [-54, 30]],
  bun: [[-64, 6], [-68, -30], [-44, -62], [0, -72], [44, -62], [68, -30], [64, 6], [52, -20], [30, -38], [-8, -30], [-34, -12], [-54, -18]],
};

function face(k, mood, fx) {
  const line = (pts, w = 4.4) => k.draw(S.spline(pts), { w, passes: 1, rough: .7 });
  const zig = pts => k.draw(S.poly(pts, false), { w: 4.4, passes: 1, rough: .7 });
  const dot = (cx, cy, r = 5.6) => k.draw(S.ellipse(cx, cy, r, r * 1.15), { fill: C.ink, fo: 1, hatch: false, under: false, shift: [0, 0], w: 2, rough: .4 });
  const blush = mood === 'frustrated' ? .8 : .5;
  for (const side of [-1, 1]) k.draw(S.ellipse(fx + side * 37, 24, 12, 8), { fill: C.blush, fo: blush, stroke: null, hatch: false, under: false, shift: [0, 0] });
  const L = fx - 23, R = fx + 23;
  const openMouth = (w, top, bottom) => k.draw(S.spline([[fx - w, top], [fx, top + 2], [fx + w, top], [fx + w * .55, bottom], [fx - w * .55, bottom]], true), { fill: MOUTH, fo: 1, hatch: false, w: 3.8, rough: .6, shift: [0, 0] });
  if (mood === 'happy') {
    for (const cx of [L, R]) line([[cx - 9, 5], [cx, -5], [cx + 9, 5]]);
    openMouth(15, 20, 37);
  } else if (mood === 'talk') {
    dot(L, 2); dot(R, 2);
    k.draw(S.ellipse(fx, 29, 8, 10), { fill: MOUTH, fo: 1, hatch: false, w: 3.6, rough: .5, shift: [0, 0] });
  } else if (mood === 'confused') {
    dot(L, 2); dot(R, 2);
    line([[fx - 34, -15], [fx - 14, -16]]);
    line([[fx + 13, -24], [fx + 34, -18]]);
    line([[fx - 13, 29], [fx - 4, 24], [fx + 4, 31], [fx + 13, 26]]);
    k.drop(fx + 56, -22);
  } else if (mood === 'frustrated') {
    zig([[L - 9, -6], [L + 8, 2], [L - 9, 10]]);
    zig([[R + 9, -6], [R - 8, 2], [R + 9, 10]]);
    zig([[fx - 18, 30], [fx - 9, 23], [fx, 31], [fx + 9, 23], [fx + 18, 30]]);
  } else if (mood === 'tired') {
    line([[L - 9, 3], [L + 9, 4]]); line([[R - 9, 4], [R + 9, 3]]);
    line([[L - 12, -12], [L + 9, -18]]); line([[R - 9, -18], [R + 12, -12]]);
    line([[fx - 11, 31], [fx, 26], [fx + 11, 31]]);
    k.drop(fx + 56, -20);
  } else if (mood === 'aha') {
    for (const cx of [L, R]) {
      k.draw(S.ellipse(cx, 0, 10, 11), { fill: C.white, fo: 1, hatch: false, w: 3.4, rough: .5, shift: [0, 0] });
      dot(cx + 1, 1, 4.4);
    }
    line([[L - 11, -22], [L + 8, -26]]); line([[R - 8, -26], [R + 11, -22]]);
    openMouth(16, 20, 40);
  } else if (mood === 'think') {
    dot(L + 4, -3); dot(R + 4, -3);
    line([[fx - 8, 29], [fx + 9, 27]]);
  } else {
    dot(L, 2); dot(R, 2);
    line([[fx - 11, 24], [fx, 30], [fx + 11, 24]]);
  }
}

function person(k, o) {
  const { x, y, s = 1, mood = 'neutral', look = 0, hair = 'messy', hairColor = C.hair, top = C.coral, pants = '#7f8fb5', legs = false, apron = null, hood = false, arms = {} } = o;
  return k.g({ transform: `translate(${x} ${y}) scale(${s})` }, () => {
    const hands = { l: arms.l || [-94, 212], r: arms.r || [94, 212] };
    const arm = key => {
      const side = key === 'l' ? -1 : 1, hand = hands[key], from = [side * 62, 94];
      const perpX = -(hand[1] - from[1]) / (Math.hypot(hand[0] - from[0], hand[1] - from[1]) || 1);
      k.tube(from, hand, (arms[key + 'Bend'] ?? 22) * (perpX * side >= 0 ? 1 : -1), top, 25);
      k.draw(S.ellipse(hand[0], hand[1], 15), { fill: C.skin, fo: 1, hatch: false, w: 4, rough: .8, shift: [0, 0] });
    };
    const front = arms.front || [];
    if (legs) {
      for (const side of [-1, 1]) {
        k.tube([side * 34, 226], [side * 38, 386], side * -4, pants, 30);
        k.draw(S.ellipse(side * 44 + look * 8, 398, 31, 15), { fill: '#6a5548', fo: 1, hatch: false, w: 4, rough: 1 });
      }
    }
    for (const key of ['l', 'r']) if (!front.includes(key)) arm(key);
    k.draw(S.spline([[-34, 50], [-70, 74], [-80, 140], [-78, 236], [0, 244], [78, 236], [80, 140], [70, 74], [34, 50]], true), { fill: top });
    if (hood) {
      k.draw(S.spline([[-13, 64], [-15, 86], [-12, 108]]), { w: 3.6, passes: 1 });
      k.draw(S.spline([[13, 64], [15, 86], [12, 108]]), { w: 3.6, passes: 1 });
      k.draw(S.spline([[-40, 196], [0, 184], [40, 196]]), { w: 3.6, passes: 1 });
    }
    if (apron) {
      k.draw(S.line(-40, 112, -26, 58), { w: 4 });
      k.draw(S.line(40, 112, 26, 58), { w: 4 });
      k.draw(S.poly([[-46, 110], [46, 110], [56, 244], [-56, 244]]), { fill: apron });
    }
    for (const key of front) arm(key);
    if (hair === 'bun') k.draw(S.ellipse(4, -84, 27, 24), { fill: hairColor, fo: .92, hatching: { op: .5 } });
    if (hair === 'bob') k.draw(S.spline(HAIR.bob.slice(0, 7), false), { stroke: null, fill: hairColor, fo: .92 });
    k.draw(S.ellipse(0, 0, 60, 57), { fill: C.skin, fo: 1, hatch: false, shift: [0, 0] });
    k.draw(S.spline(HAIR[hair], true), { fill: hairColor, fo: .92, hatching: { op: .5, angle: -62 } });
    face(k, mood, look * 9);
  });
}

function robot(k, o) {
  const { x, y, s = 1, mood = 'neutral', color = C.sky, bulb = C.coral, arms = {} } = o;
  return k.g({ transform: `translate(${x} ${y}) scale(${s})` }, () => {
    const metal = { fill: C.grey, fo: 1, hatching: { op: .3 } };
    for (const side of [-1, 1]) {
      k.tube([side * 24, 158], [side * 26, 190], 0, C.grey, 13);
      k.draw(S.ellipse(side * 31, 199, 23, 10), { ...metal, w: 4 });
      const hand = (side < 0 ? arms.l : arms.r) || [side * 98, 150];
      const from = [side * 52, 100];
      const perpX = -(hand[1] - from[1]) / (Math.hypot(hand[0] - from[0], hand[1] - from[1]) || 1);
      k.tube(from, hand, 16 * (perpX * side >= 0 ? 1 : -1), C.grey, 11);
      k.draw(S.ellipse(hand[0], hand[1], 13), { fill: C.white, fo: 1, hatch: false, w: 4, rough: .8, shift: [0, 0] });
    }
    k.draw(S.poly([[-15, 54], [15, 54], [15, 78], [-15, 78]]), { ...metal, w: 4 });
    k.draw(S.rrect(-56, 72, 112, 96, 26), { fill: color });
    k.draw(S.rrect(-28, 92, 56, 30, 8), { fill: C.white, fo: 1, hatch: false, w: 3.6, shift: [0, 0] });
    k.draw(S.spline([[-18, 108], [-9, 101], [0, 112], [9, 102], [18, 108]]), { stroke: C.coral, w: 3.4, passes: 1, rough: .6 });
    k.draw(S.line(0, -62, 0, -92), { w: 4.6 });
    k.draw(S.ellipse(0, -103, 13), { fill: bulb, fo: 1, hatch: false, w: 4, rough: .8 });
    for (const side of [-1, 1]) k.draw(S.rrect(side < 0 ? -100 : 84, -20, 16, 40, 6), { ...metal, w: 4 });
    k.draw(S.rrect(-84, -62, 168, 124, 38), { fill: color });
    k.draw(S.rrect(-62, -41, 124, 84, 28), { fill: C.white, fo: 1, hatch: false, w: 3.8, shift: [0, 0] });
    const line = pts => k.draw(S.spline(pts), { w: 4.4, passes: 1, rough: .6 });
    const eye = (cx, cy) => k.draw(S.ellipse(cx, cy, 8, 11), { fill: C.ink, fo: 1, hatch: false, under: false, shift: [0, 0], w: 2, rough: .4 });
    for (const side of [-1, 1]) k.draw(S.ellipse(side * 44, 18, 9, 6), { fill: C.blush, fo: .55, stroke: null, hatch: false, under: false, shift: [0, 0] });
    if (mood === 'happy') {
      for (const cx of [-26, 26]) line([[cx - 10, 2], [cx, -10], [cx + 10, 2]]);
      line([[-12, 16], [0, 26], [12, 16]]);
    } else if (mood === 'think') {
      eye(-22, -10); eye(30, -10);
      line([[-8, 22], [8, 21]]);
    } else if (mood === 'oops') {
      eye(-26, -4); eye(26, -4);
      line([[-12, 22], [-4, 17], [4, 24], [12, 19]]);
    } else {
      eye(-26, -4); eye(26, -4);
      line([[-10, 17], [0, 23], [10, 17]]);
    }
  });
}

function desk(k, y, x0 = 40, x1 = 1040) {
  k.draw(S.poly([[x0, y], [x1, y], [x1, y + 30], [x0, y + 30]]), { fill: C.wood, hatching: { angle: 3, gap: 10, op: .35 } });
}

function laptop(k, cx, deskY, s = 1) {
  k.g({ transform: `translate(${cx} ${deskY}) scale(${s})` }, () => {
    k.draw(S.poly([[-92, -8], [-84, -142], [84, -142], [92, -8]]), { fill: '#e4dfd4', hatching: { op: .3 } });
    k.star(0, -76, 17, C.mustard);
    k.draw(S.rrect(-112, -12, 224, 15, 6), { fill: C.grey, fo: 1, hatching: { op: .3 } });
  });
}

function latte(k, cx, baseY) {
  k.draw(S.line(cx + 4, baseY - 60, cx + 30, baseY - 168), { stroke: C.coral, w: 9, passes: 1 });
  k.draw(S.poly([[cx - 36, baseY - 116], [cx + 36, baseY - 116], [cx + 27, baseY], [cx - 27, baseY]]), { fill: C.white, fo: 1, hatch: false, shift: [0, 0] });
  k.draw(S.poly([[cx - 33, baseY - 84], [cx + 33, baseY - 84], [cx + 26, baseY - 4], [cx - 26, baseY - 4]]), { fill: C.latte, stroke: null, under: false, shift: [0, 0], hatching: { op: .35 } });
  for (const [dx, dy] of [[-12, -78], [10, -62]]) {
    k.draw(S.poly([[cx + dx - 11, baseY + dy - 11], [cx + dx + 11, baseY + dy - 9], [cx + dx + 9, baseY + dy + 11], [cx + dx - 10, baseY + dy + 9]]), { fill: C.white, fo: .9, hatch: false, w: 3, shift: [0, 0] });
  }
}

function counter(k, x0, x1, y, bottom) {
  k.draw(S.poly([[x0, y + 32], [x1, y + 32], [x1, bottom], [x0, bottom]]), { fill: C.wood, hatching: { angle: 88, gap: 12, op: .3 } });
  for (let x = x0 + 150; x < x1 - 40; x += 150) k.draw(S.line(x, y + 44, x, bottom - 10), { w: 3.4, so: .6, passes: 1 });
  k.draw(S.poly([[x0 - 18, y], [x1, y], [x1, y + 34], [x0 - 18, y + 34]]), { fill: '#efcf9f', hatching: { angle: 3, gap: 10, op: .3 } });
}
