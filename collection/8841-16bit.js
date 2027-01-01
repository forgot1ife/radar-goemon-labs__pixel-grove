window.pixelBatch("8841-16bit",[
function(){
const char_knight_hero_16bit = (() => {
  const N = 70;
  const K = 0xff281624;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1, ox = 0, oy = 0;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#241628"),
    hairD: c("#4a251c"), hairM: c("#7d4026"), hairL: c("#b26334"), hairH: c("#e29252"),
    skinS: c("#cf8a72"), skinM: c("#f2bc9e"), skinH: c("#ffe1cc"), blush: c("#f28a86"),
    steelD: c("#42506d"), steelM: c("#7084a8"), steelL: c("#aec0dc"), steelH: c("#e6f0ff"),
    capeD: c("#1b2e64"), capeM: c("#2850a0"), capeL: c("#447ee0"), capeH: c("#7db4f8"),
    goldD: c("#804b14"), goldM: c("#c98824"), goldL: c("#f6c848"), goldH: c("#fff2a8"),
    woodD: c("#502918"), woodM: c("#804624"), woodL: c("#b8703c"), woodH: c("#dfa264"),
    leathD: c("#3d2219"), leathM: c("#693a24"), leathL: c("#9a5c38"),
    eyeW: c("#fffdfd"), eyeD: c("#2a1822"), eyeM: c("#623626"), mouth: c("#a83e48"),
    tunicD: c("#243d70"), tunicM: c("#3660a8"), tunicL: c("#5888d4"),
    spark: c("#fff8c0"), sparkW: c("#ffffff"), sparkC: c("#8cd8ff")
  };
  const RAMPS = {
    hair: [P.hairD, P.hairM, P.hairL, P.hairH],
    skin: [P.skinS, P.skinM, P.skinH],
    steel: [P.steelD, P.steelM, P.steelL, P.steelH],
    cape: [P.capeD, P.capeM, P.capeL, P.capeH],
    gold: [P.goldD, P.goldM, P.goldL, P.goldH],
    wood: [P.woodD, P.woodM, P.woodL, P.woodH],
    leath: [P.leathD, P.leathM, P.leathL],
    tunic: [P.tunicD, P.tunicM, P.tunicL]
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function shade(r, l, x, y, d) {
    const b = d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const isArr = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, col); continue; }
        const l = Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72));
        px(x, y, shade(col, l, x, y, d));
      }
    }
  }
  function poly(pts, col, d) {
    const isArr = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (!hit) continue;
        if (!isArr) { px(x, y, col); continue; }
        const l = Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.42 + (y - y0) / h * 0.58)));
        px(x, y, shade(col, l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const isArr = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        if (!isArr) { px(x, y, col); continue; }
        const l = Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55));
        px(x, y, shade(col, l, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function stamp(x, y, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(x + i, y + j, map[ch]);
      }
    }
  }
  function part(fn, edge, outerToo) {
    const prev = buf, prev0 = bx0, prev1 = bx1, prevY0 = by0, prevY1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const i = y * N + x;
            if (!tmp[i] && (outerToo || prev[i]) && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
              prev[i] = e;
            }
          }
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        const row = y * N;
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[row + x]) { prev[row + x] = tmp[row + x]; tmp[row + x] = 0; }
        }
      }
    }
    bx0 = prev0; bx1 = prev1; by0 = prevY0; by1 = prevY1;
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    fx[y * N + x] = P.sparkW;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? col : P.sparkW;
      if (x - k >= 2) fx[y * N + x - k] = cc;
      if (x + k <= N - 3) fx[y * N + x + k] = cc;
      if (y - k >= 2) fx[(y - k) * N + x] = cc;
      if (y + k <= N - 3) fx[(y + k) * N + x] = cc;
    }
  }
  const EYE_OPEN = [
    ".KKK.",
    "KWWKK",
    "KWMMK",
    "KDDMK",
    ".KKK."
  ];
  const EYE_BLINK = [
    ".....",
    ".....",
    "K...K",
    ".KKK.",
    "....."
  ];
  const EMAP = { K: P.eyeD, W: P.eyeW, M: P.eyeM, D: P.eyeD };

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const guardSnap = Math.sin(ph) > 0.35 ? Math.pow((Math.sin(ph) - 0.35) / 0.65, 1.4) : 0;
    const swordTilt = -0.35 + guardSnap * 0.55;
    const capeWave1 = Math.sin(ph * 2) * 3.2;
    const capeWave2 = Math.sin(ph * 2 - 1.1) * 4.0;
    const blink = f >= 34 && f <= 36;

    // 1. Billowing blue cape behind body (compact hero silhouette)
    part(() => {
      const cx0 = 26, cy0 = 33 + bob;
      const capePts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const wave = Math.sin(ph * 2 - t * 2.6) * (0.9 + t * 2.6);
        capePts.push([cx0 - t * 13 + wave, cy0 + t * 21 - Math.cos(t * 1.6) * 1.5]);
      }
      const hemL = [14 + capeWave2 * 0.35, 53 + Math.round(bob * 0.4)];
      const hemM = [23 + capeWave1 * 0.25, 54 + Math.round(bob * 0.4)];
      capePts.push(hemL);
      capePts.push(hemM);
      capePts.push([31, 51 + bob]);
      capePts.push([38, 36 + bob]);
      poly(capePts, RAMPS.cape, 0.28);
      // Fold shadows
      seg(25, 36 + bob, 16 + Math.round(capeWave2 * 0.35), 51 + Math.round(bob * 0.4), P.capeD);
      seg(27, 38 + bob, 22 + Math.round(capeWave1 * 0.3), 52 + Math.round(bob * 0.4), P.capeD);
      seg(24, 34 + bob, 15 + Math.round(capeWave2 * 0.35), 48, P.capeH);
      // Gold hem border cleanly attached inside cape bottom edge
      seg(hemL[0] + 1, hemL[1] - 1, hemM[0], hemM[1] - 1, P.goldL);
      seg(hemL[0] + 1, hemL[1], hemM[0], hemM[1], P.goldM);
      seg(hemM[0], hemM[1] - 1, 30, 50 + bob, P.goldL);
    });

    // 2. Boots & legs (planted energetic stance)
    part(() => {
      // Left leg
      cap(31, 49 + bob, 28, 56, 3.2, 2.8, RAMPS.tunic, 0.2);
      ell(27, 58, 5.2, 3.3, RAMPS.leath, 0.15);
      rect(23, 59, 9, 2, P.leathD);
      rect(24, 56, 6, 2, P.leathL);
      // Right leg (slightly forward)
      cap(41, 49 + bob, 44, 56, 3.2, 2.8, RAMPS.tunic, 0.2);
      ell(45, 58, 5.4, 3.3, RAMPS.leath, 0.15);
      rect(41, 59, 9, 2, P.leathD);
      rect(42, 56, 6, 2, P.leathL);
    });

    // 3. Torso light silver armor & tunic skirt
    part(() => {
      poly([[27, 45 + bob], [45, 45 + bob], [47, 52 + bob], [25, 52 + bob]], RAMPS.tunic, 0.2);
      rect(27, 51 + bob, 19, 1, P.goldL);
      // Leather belt & gold buckle
      rect(27, 44 + bob, 19, 4, P.leathM);
      rect(27, 47 + bob, 19, 1, P.leathD);
      rect(34, 44 + bob, 6, 4, P.goldM);
      rect(35, 45 + bob, 4, 2, P.goldH);
      rect(36, 45 + bob, 2, 2, P.goldD);
      // Breastplate
      poly([[26, 33 + bob], [46, 33 + bob], [45, 45 + bob], [27, 45 + bob]], RAMPS.steel, 0.2);
      seg(29, 34 + bob, 42, 34 + bob, P.steelH);
      seg(28, 35 + bob, 29, 43 + bob, P.steelH);
      seg(43, 35 + bob, 42, 43 + bob, P.steelD);
      // Chest cross-strap & gold clasp
      seg(28, 34 + bob, 42, 44 + bob, P.leathD);
      seg(29, 34 + bob, 43, 44 + bob, P.leathM);
      ell(36, 38 + bob, 2.2, 2.2, RAMPS.gold);
      px(35, 37 + bob, P.goldH);
      // Blue shoulder mantle collar
      poly([[24, 32 + bob], [48, 32 + bob], [46, 36 + bob], [26, 36 + bob]], RAMPS.cape, 0.15);
      ell(36, 34 + bob, 2.6, 2.0, RAMPS.gold);
      px(35, 33 + bob, P.goldH);
    });

    // 4. Right arm + wooden practice sword (re-gripping upward!)
    part(() => {
      const shX = 46, shY = 36 + bob;
      const hx = Math.round(52 + Math.sin(guardSnap * 1.4) * 1.5);
      const hy = Math.round(37 + bob - guardSnap * 5);
      // Pauldron
      ell(shX - 1, shY - 1, 5, 4, RAMPS.steel, 0.18);
      px(shX - 2, shY - 3, P.steelH);
      // Arm & leather gauntlet
      cap(shX, shY, hx, hy, 2.8, 2.5, RAMPS.tunic);
      ell(hx, hy, 3.2, 3.0, RAMPS.leath);
      px(hx - 1, hy - 1, P.leathL);
      // Sword angle from hand
      const dx = Math.sin(swordTilt + 0.35), dy = -Math.cos(swordTilt + 0.35);
      const pxv = -dy, pyv = dx;
      // Pommel & hilt
      cap(hx - dx * 5, hy - dy * 5, hx + dx * 3, hy + dy * 3, 1.8, 1.7, RAMPS.leath);
      ell(hx - dx * 6, hy - dy * 6, 2.2, 2.2, RAMPS.gold);
      // Crossguard
      cap(hx + dx * 3 - pxv * 5, hy + dy * 3 - pyv * 5, hx + dx * 3 + pxv * 5, hy + dy * 3 + pyv * 5, 1.7, 1.7, RAMPS.gold);
      // Tapered wooden training blade
      const b0x = hx + dx * 4.5, b0y = hy + dy * 4.5;
      const tipX = hx + dx * 21, tipY = hy + dy * 21;
      poly([
        [b0x - pxv * 2.8, b0y - pyv * 2.8],
        [b0x + pxv * 2.8, b0y + pyv * 2.8],
        [tipX - dx * 3 + pxv * 2.2, tipY - dy * 3 + pyv * 2.2],
        [tipX, tipY],
        [tipX - dx * 3 - pxv * 2.2, tipY - dy * 3 - pyv * 2.2]
      ], RAMPS.wood, 0.15);
      // Ridge highlight along blade
      seg(b0x - pxv * 0.5, b0y - pyv * 0.5, tipX - dx * 2, tipY - dy * 2, P.woodH);
      seg(b0x + pxv * 1.6, b0y + pyv * 1.6, tipX - dx * 3 + pxv * 1.2, tipY - dy * 3 + pyv * 1.2, P.woodD);
      if (guardSnap > 0.72) {
        star(tipX + 1, tipY - 1, f % 2 ? 3 : 2, P.spark);
      }
    });

    // 5. Left shoulder + Head & tousled chestnut hair
    part(() => {
      ell(25, 35 + bob, 4.8, 3.8, RAMPS.steel, 0.18);
      px(24, 33 + bob, P.steelH);
      cap(25, 36 + bob, 22, 43 + bob, 2.7, 2.5, RAMPS.tunic);
    });

    part(() => {
      // Face oval
      ell(36, 23 + bob, 11.5, 10.2, RAMPS.skin, 0.08);
      // Jaw shadow rim
      for (let x = 28; x <= 44; x++) {
        const dy = Math.round(30 + bob + (1 - Math.abs(x - 36) / 9) * 2.2);
        px(x, dy, P.skinS);
      }
      // Rosy cheeks
      rect(27, 26 + bob, 3, 2, P.blush);
      rect(42, 26 + bob, 3, 2, P.blush);
      // Eyes (cute determined hero!)
      const ey = 21 + bob;
      stamp(29, ey, blink ? EYE_BLINK : EYE_OPEN, EMAP);
      stamp(39, ey, blink ? EYE_BLINK : EYE_OPEN, EMAP);
      // Cheerful determined smile
      seg(34, 28 + bob, 38, 28 + bob, P.mouth);
      px(39, 27 + bob, P.mouth);
      px(35, 29 + bob, P.skinS);
      // Expressive thick brows
      seg(29, 19 + bob, 33, 20 + bob, P.hairD);
      seg(39, 20 + bob, 43, 19 + bob, P.hairD);

      // Tousled rounded spiky hero hair
      const hy = bob;
      poly([
        [23, 22 + hy], [21, 16 + hy], [24, 14 + hy], [24, 9 + hy],
        [29, 10 + hy], [32, 6 + hy], [36, 9 + hy], [40, 6 + hy],
        [44, 9 + hy], [47, 10 + hy], [47, 14 + hy], [50, 16 + hy],
        [48, 21 + hy], [47, 24 + hy], [44, 20 + hy], [42, 16 + hy],
        [39, 20 + hy], [37, 16 + hy], [34, 19 + hy], [32, 15 + hy],
        [28, 19 + hy], [26, 23 + hy]
      ], RAMPS.hair, 0.25);
      // Top warm highlight band & tufts
      seg(29, 10 + hy, 33, 11 + hy, P.hairH);
      seg(37, 9 + hy, 41, 10 + hy, P.hairH);
      seg(26, 13 + hy, 30, 14 + hy, P.hairL);
      seg(43, 12 + hy, 46, 13 + hy, P.hairL);
      // Dark hair shadow strands
      seg(25, 17 + hy, 27, 20 + hy, P.hairD);
      seg(45, 17 + hy, 46, 21 + hy, P.hairD);
      // Blue knight headband with tiny gold badge
      seg(24, 15 + hy, 47, 15 + hy, P.capeD);
      seg(24, 14 + hy, 47, 14 + hy, P.capeL);
      seg(29, 14 + hy, 38, 14 + hy, P.capeH);
      rect(35, 13 + hy, 3, 3, P.goldL);
      px(36, 13 + hy, P.goldH);
    });

    // 6. Small round riveted shield (foreground left side)
    part(() => {
      const sx = 22, sy = 44 + bob;
      ell(sx, sy, 8.2, 8.8, RAMPS.steel, 0.15);
      ell(sx, sy, 6.0, 6.5, RAMPS.cape, 0.15);
      // Cross crest & center boss
      rect(sx - 5, sy - 1, 11, 2, P.goldM);
      rect(sx - 1, sy - 5, 2, 11, P.goldM);
      ell(sx, sy, 2.5, 2.5, RAMPS.gold);
      px(sx - 1, sy - 1, P.goldH);
      // Steel rim rivets
      for (const [rx, ry] of [[-5, -5], [5, -5], [-5, 5], [5, 5], [0, -7], [0, 7]]) {
        px(sx + rx, sy + ry, P.steelH);
      }
      px(sx - 6, sy - 2, P.steelH);
      px(sx - 6, sy - 1, P.steelH);
    });

    // 7. Crisp RPG sparkle near hero
    const sp = (f + 10) % 48;
    if (sp < 10) star(54, 14, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][sp], P.sparkC);
    const sp2 = (f + 30) % 48;
    if (sp2 < 9) star(17, 19, [0, 1, 2, 2, 1, 1, 0, 0, 0][sp2], P.spark);
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) continue;
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = K;
      } else {
        screen[i] = 0;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (main[i]) screen[i] = main[i];
      if (fx[i]) screen[i] = fx[i];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0); ox = 0; oy = 0;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_knight_hero_16bit;
},
function(){
const char_white_mage_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#281728"),
    robeD: c("#8c84a8"), robeM: c("#c4bed8"), robeL: c("#ebe8f5"), robeH: c("#ffffff"),
    redD: c("#74172a"), redM: c("#b82438"), redL: c("#e64652"), redH: c("#ff8680"),
    goldD: c("#8c5416"), goldM: c("#d49226"), goldL: c("#ffd258"), goldH: c("#fff4b0"),
    skinS: c("#cf8a78"), skinM: c("#f6c5ae"), skinH: c("#ffe8da"), blush: c("#f49aa6"),
    hairD: c("#5c2a1e"), hairM: c("#964a2c"), hairL: c("#cf7a46"),
    woodD: c("#4b2618"), woodM: c("#7f4422"), woodL: c("#b8703c"), woodH: c("#e2a666"),
    crysD: c("#1b5878"), crysM: c("#3aa6c8"), crysL: c("#88ecf4"), crysH: c("#f0ffff"),
    bootD: c("#4c2824"), bootM: c("#7a4436"), bootL: c("#a86a52"),
    eyeD: c("#2b1c2a"), eyeG: c("#32846a"), eyeW: c("#ffffff"),
    healG: c("#9ef8d2"), healY: c("#fff29c"), healW: c("#ffffff"), healO: c("#4ea892")
  };
  const R = {
    robe: [P.robeD, P.robeM, P.robeL, P.robeH],
    red: [P.redD, P.redM, P.redL, P.redH],
    gold: [P.goldD, P.goldM, P.goldL, P.goldH],
    skin: [P.skinS, P.skinM, P.skinH],
    hair: [P.hairD, P.hairM, P.hairL],
    wood: [P.woodD, P.woodM, P.woodL, P.woodH],
    crys: [P.crysD, P.crysM, P.crysL, P.crysH],
    boot: [P.bootD, P.bootM, P.bootL]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
        }
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function stamp(x, y, rows, map) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const ch = rows[j][i];
      if (ch !== "." && map[ch]) px(x + i, y + j, map[ch]);
    }
  }
  function part(fn, edge, outer) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && (outer || prev[i]) && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }
  function mote(x, y, size, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (size <= 0) return;
    if (size === 1) {
      fx[y * N + x] = col;
      return;
    }
    const pts = [[0, 0]];
    for (let k = 1; k <= size; k++) pts.push([-k, 0], [k, 0], [0, -k], [0, k]);
    for (const [dx, dy] of pts) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy + oy) * N + (x + dx + ox);
        if (!fx[i] && !main[i]) fx[i] = P.healO;
      }
    }
    for (const [dx, dy] of pts) fx[(y + dy) * N + (x + dx)] = Math.abs(dx) + Math.abs(dy) < size ? P.healW : col;
  }

  const EYE_O = [".KKK.", "KWWGK", "KWGGK", "KDDGK", ".KKK."];
  const EYE_C = [".....", ".....", "K...K", ".KKK.", "....."];
  const EM = { K: P.eyeD, W: P.eyeW, G: P.eyeG, D: P.eyeD };

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const sway = Math.sin(ph) * 1.4;
    const blink = f >= 22 && f <= 25;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Back white cloak/hood trailing gently
    part(() => {
      poly([
        [20, 21 + bob], [42, 22 + bob], [45, 50 + bob],
        [43 + sway, 57], [16 + sway, 57], [18, 46 + bob]
      ], R.robe, 0.25);
    });

    // 2. Cute tiny boots peeking under robe
    part(() => {
      ell(25, 59, 4.4, 2.7, R.boot);
      ell(37, 59, 4.4, 2.7, R.boot);
    });

    // 3. Flowing white mage robe with iconic crimson triangle border!
    part(() => {
      poly([
        [22, 34 + bob], [40, 34 + bob], [45 + sway * 0.5, 57],
        [31 + sway * 0.4, 59], [16 + sway * 0.5, 57]
      ], R.robe, 0.22);
      // Soft vertical robe pleats
      seg(25, 39 + bob, 21 + sway * 0.4, 55, P.robeD);
      seg(31, 41 + bob, 31 + sway * 0.4, 57, P.robeD);
      seg(37, 39 + bob, 41 + sway * 0.4, 55, P.robeD);
      seg(27, 40 + bob, 24 + sway * 0.4, 54, P.robeH);
      // Red triangle zig-zag trim along bottom hem
      for (let i = 0; i < 6; i++) {
        const tx = Math.round(17 + sway * 0.5 + i * 4.7);
        poly([[tx, 57], [tx + 5, 57], [tx + 2.5, 51]], R.red);
      }
      // Solid crimson bottom ribbon edge
      seg(16 + sway * 0.5, 57, 44 + sway * 0.5, 57, P.redD);
      seg(16 + sway * 0.5, 56, 44 + sway * 0.5, 56, P.redL);
      // Center waist sash & gold pendant
      rect(22, 41 + bob, 19, 3, P.redM);
      rect(22, 43 + bob, 19, 1, P.redD);
      rect(29, 41 + bob, 4, 3, P.goldL);
      px(30, 42 + bob, P.goldH);
      // Wide chest capelet with crimson edging
      poly([[19, 33 + bob], [42, 33 + bob], [44, 41 + bob], [31, 44 + bob], [18, 41 + bob]], R.robe, 0.15);
      seg(19, 41 + bob, 31, 44 + bob, P.redM);
      seg(31, 44 + bob, 43, 41 + bob, P.redM);
      seg(19, 40 + bob, 31, 43 + bob, P.redL);
      seg(31, 43 + bob, 43, 40 + bob, P.redL);
      // Gold brooch clasp
      ell(31, 36 + bob, 2.4, 2.4, R.gold);
      px(30, 35 + bob, P.goldH);
    });

    // 4. Hooded head (round soft mage hood framing sweet face!)
    part(() => {
      // Hood outer silhouette (slight cute point at top-left!)
      poly([
        [15, 22 + bob], [16, 13 + bob], [22, 8 + bob], [31, 7 + bob],
        [40, 10 + bob], [44, 18 + bob], [43, 30 + bob], [31, 33 + bob],
        [17, 31 + bob]
      ], R.robe, 0.18);
      // Soft top sheen
      seg(22, 9 + bob, 33, 9 + bob, P.robeH);
      seg(18, 13 + bob, 24, 10 + bob, P.robeH);
      // Crimson hood opening border
      for (let a = 0; a < 16; a++) {
        const ang = -2.35 + a * 0.29;
        const rx = 31 + Math.cos(ang) * 11.2, ry = 21 + bob + Math.sin(ang) * 10.6;
        ell(rx, ry, 1.3, 1.3, a < 8 ? P.redL : P.redD);
      }
      // Inside dark shadow + warm face
      ell(32, 22 + bob, 9.5, 9.2, P.robeD);
      ell(32, 23 + bob, 8.6, 8.4, R.skin, 0.08);
      // Warm auburn bob bangs tucked inside hood
      poly([[23, 21 + bob], [24, 15 + bob], [28, 13 + bob], [35, 13 + bob], [39, 16 + bob], [40, 22 + bob], [38, 18 + bob], [35, 16 + bob], [31, 18 + bob], [28, 16 + bob], [25, 19 + bob]], R.hair);
      seg(28, 14 + bob, 34, 14 + bob, P.hairL);
      // Rosy cheeks & gentle eyes
      rect(24, 25 + bob, 3, 2, P.blush);
      rect(36, 25 + bob, 3, 2, P.blush);
      stamp(25, 21 + bob, blink ? EYE_C : EYE_O, EM);
      stamp(33, 21 + bob, blink ? EYE_C : EYE_O, EM);
      // Gentle tiny smile
      seg(30, 27 + bob, 33, 27 + bob, P.redM);
    });

    // 5. Left bell sleeve hand resting on chest
    part(() => {
      poly([[20, 35 + bob], [26, 36 + bob], [28, 43 + bob], [19, 44 + bob]], R.robe);
      seg(19, 43 + bob, 27, 43 + bob, P.redM);
      ell(27, 41 + bob, 2.3, 2.1, R.skin);
    });

    // 6. Wooden crystal staff + right holding sleeve
    part(() => {
      const sTopX = 52 + sway * 0.4, sTopY = 20 + bob;
      const sBotX = 48 - sway * 0.2, sBotY = 58;
      // Staff wood shaft
      cap(sBotX, sBotY, sTopX, sTopY, 1.8, 1.8, R.wood);
      seg(sBotX - 0.5, sBotY - 2, sTopX - 0.5, sTopY + 2, P.woodH);
      // Decorative gold collars & crescent cradle
      ell(51.5 + sway * 0.35, 23 + bob, 3.2, 1.5, R.gold);
      cap(52 + sway * 0.4 - 4, 22 + bob, 52 + sway * 0.4 - 5, 16 + bob, 1.5, 1.1, R.gold);
      cap(52 + sway * 0.4 + 4, 22 + bob, 52 + sway * 0.4 + 5, 16 + bob, 1.5, 1.1, R.gold);
      // Crystal diamond orb hovering/seated atop staff
      const cy = 14 + bob + Math.round(Math.sin(ph * 2 + 0.5) * 0.9);
      const cx = Math.round(52 + sway * 0.4);
      poly([
        [cx, cy - 6], [cx + 5, cy], [cx, cy + 6], [cx - 5, cy]
      ], glow > 0.65 ? [P.crysM, P.crysL, P.crysH, P.crysH] : R.crys);
      // Facet lines
      seg(cx, cy - 5, cx + 1, cy + 4, P.crysH);
      rect(cx - 2, cy - 2, 2, 2, P.crysH);
      // Brass end cap
      ell(sBotX, sBotY, 2.1, 1.8, R.gold);
    });

    // Right bell sleeve gripping staff
    part(() => {
      poly([[39, 34 + bob], [48, 35 + bob], [50, 42 + bob], [40, 42 + bob]], R.robe);
      seg(47, 35 + bob, 49, 41 + bob, P.redM);
      ell(49, 38 + bob, 2.5, 2.3, R.skin);
      px(48, 37 + bob, P.skinH);
    });

    // 7. Rising soft healing light motes around crystal tip!
    const particles = [
      { off: 0, dx: -9, col: P.healG, maxR: 2 },
      { off: 12, dx: 7, col: P.healY, maxR: 2 },
      { off: 24, dx: -3, col: P.healG, maxR: 1 },
      { off: 36, dx: 9, col: P.healW, maxR: 1 },
      { off: 18, dx: -14, col: P.healY, maxR: 1 }
    ];
    for (const p of particles) {
      const t = ((f + p.off) % 36) / 36;
      const mx = 52 + p.dx + Math.sin(t * Math.PI * 2 + p.off) * 2.5;
      const my = 20 - t * 14;
      const sz = t < 0.2 ? 1 : t < 0.65 ? p.maxR : t < 0.88 ? 1 : 0;
      if (sz > 0) mote(mx, my, sz, p.col);
    }
    if (glow > 0.78) mote(52 + sway * 0.4 + 1, 9 + bob, 1, P.healW);
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_white_mage_16bit;
},
function(){
const char_thief_rogue_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#1b1424"),
    clD: c("#122a24"), clM: c("#1e4e3e"), clL: c("#327a5d"), clH: c("#58a87e"),
    tnD: c("#1c1f32"), tnM: c("#323650"), tnL: c("#4e5474"),
    ltD: c("#3d2216"), ltM: c("#6c3e24"), ltL: c("#9e6238"), ltH: c("#cb8952"),
    skinS: c("#b87c68"), skinM: c("#e8b094"), skinH: c("#ffd6bc"),
    goldD: c("#7a4b12"), goldM: c("#c48622"), goldL: c("#f6c646"), goldH: c("#fff09e"),
    bagD: c("#60341c"), bagM: c("#965428"), bagL: c("#c87c42"),
    bldD: c("#46526c"), bldM: c("#8294b4"), bldL: c("#c8d6ee"), bldH: c("#ffffff"),
    eyeA: c("#ffcf42"), eyeW: c("#fff8d6"), maskD: c("#1a1c2c"), maskL: c("#2f334b")
  };
  const R = {
    cl: [P.clD, P.clM, P.clL, P.clH],
    tn: [P.tnD, P.tnM, P.tnL],
    lt: [P.ltD, P.ltM, P.ltL, P.ltH],
    skin: [P.skinS, P.skinM, P.skinH],
    gold: [P.goldD, P.goldM, P.goldL, P.goldH],
    bag: [P.bagD, P.bagM, P.bagL],
    bld: [P.bldD, P.bldM, P.bldL, P.bldH]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }
  function glint(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    fx[y * N + x] = P.bldH;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? col : P.bldH;
      fx[y * N + x - k] = cc; fx[y * N + x + k] = cc;
      fx[(y - k) * N + x] = cc; fx[(y + k) * N + x] = cc;
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bounce = Math.abs(Math.sin(ph * 2));
    const bob = Math.round(-bounce * 2.5);
    const wave = Math.sin(ph * 2 - 0.8) * 3.2;
    const spinT = f >= 14 && f <= 30 ? (f - 14) / 16 : 0;
    const daggerAng = -0.75 + spinT * Math.PI * 2 + Math.sin(ph) * 0.12;
    const pouchSwing = Math.sin(ph * 2 - 0.6) * 2.2;

    // 1. Agile billowing dark-green split cloak behind
    part(() => {
      poly([
        [28, 30 + bob], [14 + wave, 36 + bob], [9 + wave * 1.2, 48 + Math.round(bob * 0.4)],
        [18 + wave * 0.8, 52 + Math.round(bob * 0.3)], [21 + wave * 0.5, 45 + bob],
        [24 + wave * 0.4, 54], [34, 49 + bob], [39, 34 + bob]
      ], R.cl, 0.25);
      seg(26, 33 + bob, 14 + wave * 0.8, 46, P.clD);
      seg(22, 33 + bob, 11 + wave, 45, P.clH);
    });

    // 2. Nimble crouched legs & cuffed leather boots
    part(() => {
      cap(31, 47 + bob, 26, 54, 3.6, 2.8, R.tn);
      cap(41, 47 + bob, 46, 54, 3.6, 2.8, R.tn);
      // Cuffed rogue boots
      ell(24, 57, 5.4, 3.2, R.lt);
      rect(21, 52, 7, 3, P.ltL);
      rect(20, 58, 9, 2, P.ltD);
      ell(47, 57, 5.4, 3.2, R.lt);
      rect(43, 52, 7, 3, P.ltL);
      rect(43, 58, 9, 2, P.ltD);
    });

    // 3. Dark slate rogue tunic, straps & leather belt
    part(() => {
      poly([[27, 33 + bob], [45, 33 + bob], [46, 48 + bob], [26, 48 + bob]], R.tn, 0.2);
      // Diagonal chest leather strap
      seg(28, 34 + bob, 44, 44 + bob, P.ltD);
      seg(29, 34 + bob, 45, 44 + bob, P.ltM);
      seg(30, 35 + bob, 39, 41 + bob, P.ltH);
      // Belt + brass buckle
      rect(26, 43 + bob, 20, 4, P.ltM);
      rect(26, 46 + bob, 20, 1, P.ltD);
      rect(35, 43 + bob, 5, 4, P.goldM);
      rect(36, 44 + bob, 3, 2, P.goldH);
      // Green cowl scarf wrap around shoulders
      poly([[23, 30 + bob], [47, 30 + bob], [49, 36 + bob], [36, 39 + bob], [22, 35 + bob]], R.cl, 0.2);
      seg(25, 32 + bob, 45, 32 + bob, P.clH);
      seg(23, 35 + bob, 36, 38 + bob, P.clD);
    });

    // 4. Back dagger hand with gold coin pouch dangling on left hip
    part(() => {
      cap(27, 35 + bob, 23, 43 + bob, 2.5, 2.2, R.tn);
      ell(22, 43 + bob, 2.5, 2.4, R.skin);
      // Swinging plump coin pouch!
      const px0 = 23 + pouchSwing, py0 = 49 + bob;
      ell(px0, py0, 4.5, 4.3, R.bag, 0.2);
      poly([[px0 - 2.5, py0 - 4], [px0 + 2.5, py0 - 4], [px0 + 3.5, py0 - 6.5], [px0 - 3.5, py0 - 6.5]], R.bag);
      rect(px0 - 3, py0 - 4, 6, 2, P.goldL);
      px(px0 - 1, py0 - 1, P.goldL);
      px(px0 + 1, py0 - 7, P.goldH);
      px(px0 + 2, py0 - 7, P.goldM);
    });

    // 5. Pointed hooded head pulled deep over sly glowing eyes!
    part(() => {
      poly([
        [15, 20 + bob], [20, 14 + bob], [28, 9 + bob], [39, 9 + bob],
        [48, 15 + bob], [49, 25 + bob], [44, 32 + bob], [28, 32 + bob],
        [24, 24 + bob], [19, 22 + bob]
      ], R.cl, 0.2);
      // Pointed hood tip fold highlight
      seg(20, 15 + bob, 33, 10 + bob, P.clH);
      seg(34, 10 + bob, 45, 14 + bob, P.clH);
      // Deep shadowed face cavity
      ell(37, 23 + bob, 9.2, 8.0, P.ink);
      // Lower face bandana mask + sliver of upper cheeks
      ell(37, 22 + bob, 7.6, 5.2, R.skin);
      poly([[29, 23 + bob], [45, 23 + bob], [45, 29 + bob], [37, 31 + bob], [29, 28 + bob]], P.maskD);
      seg(30, 24 + bob, 44, 24 + bob, P.maskL);
      seg(31, 26 + bob, 42, 27 + bob, P.maskL);
      // Mischievous dark brow shadow
      poly([[27, 15 + bob], [47, 15 + bob], [46, 21 + bob], [28, 21 + bob]], P.clD);
      // Glowing amber mischievous eyes peeking from under hood!
      const blink = f >= 40 && f <= 42;
      if (!blink) {
        rect(32, 21 + bob, 3, 2, P.eyeA);
        px(33, 21 + bob, P.eyeW);
        rect(39, 21 + bob, 3, 2, P.eyeA);
        px(40, 21 + bob, P.eyeW);
      } else {
        seg(32, 22 + bob, 34, 22 + bob, P.eyeA);
        seg(39, 22 + bob, 41, 22 + bob, P.eyeA);
      }
      // Subtle rim highlight along right hood edge
      seg(47, 17 + bob, 48, 24 + bob, P.clM);
    });

    // 6. Front nimble arm + spinning silver dagger!
    part(() => {
      const hx = 50, hy = Math.round(37 + bob - Math.sin(spinT * Math.PI) * 3);
      cap(45, 34 + bob, hx, hy, 2.7, 2.3, R.tn);
      // Wristguard
      ell(hx - 2, hy - 1, 2.4, 2.2, R.lt);
      ell(hx, hy, 2.7, 2.6, R.skin);
      px(hx - 1, hy - 1, P.skinH);

      const dx = Math.cos(daggerAng), dy = Math.sin(daggerAng);
      const pxv = -dy, pyv = dx;
      // Pommel + grip
      ell(hx - dx * 5, hy - dy * 5, 1.8, 1.8, R.gold);
      cap(hx - dx * 4, hy - dy * 4, hx + dx * 3, hy + dy * 3, 1.4, 1.4, R.lt);
      // Gold guard
      cap(hx + dx * 3 - pxv * 3.5, hy + dy * 3 - pyv * 3.5, hx + dx * 3 + pxv * 3.5, hy + dy * 3 + pyv * 3.5, 1.3, 1.3, R.gold);
      // Shiny curved dagger blade
      const b0x = hx + dx * 4, b0y = hy + dy * 4;
      const tipX = hx + dx * 15, tipY = hy + dy * 15;
      poly([
        [b0x - pxv * 2.1, b0y - pyv * 2.1],
        [b0x + pxv * 2.1, b0y + pyv * 2.1],
        [tipX, tipY]
      ], R.bld);
      seg(b0x, b0y, tipX, tipY, P.bldH);
      if (spinT > 0.1 && spinT < 0.9) {
        glint(tipX, tipY, f % 2 ? 2 : 1, P.goldL);
      }
    });

    // Subtle coin glint on pouch
    const gt = (f + 8) % 48;
    if (gt < 8) glint(23 + pouchSwing + 2, 47 + bob, [0, 1, 2, 2, 1, 1, 0, 0][gt], P.goldL);
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_thief_rogue_16bit;
},
function(){
const char_martial_monk_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#231524"),
    giD: c("#8b96b0"), giM: c("#c4ccde"), giL: c("#eaedf5"), giH: c("#ffffff"),
    blkD: c("#1b1c2a"), blkM: c("#343850"), blkL: c("#585e7c"),
    redD: c("#781628"), redM: c("#bc2434"), redL: c("#ee4448"), redH: c("#ff887c"),
    skinS: c("#b86e52"), skinM: c("#e6a482"), skinH: c("#ffcfb2"), blush: c("#e47872"),
    hairD: c("#1e1620"), hairM: c("#3c2b34"), hairL: c("#624952"),
    mouth: c("#8c2434"), teeth: c("#fffcf6"), ki: c("#fff0b0"), kiW: c("#ffffff"), kiO: c("#e89a30")
  };
  const R = {
    gi: [P.giD, P.giM, P.giL, P.giH],
    blk: [P.blkD, P.blkM, P.blkL],
    red: [P.redD, P.redM, P.redL, P.redH],
    skin: [P.skinS, P.skinM, P.skinH],
    hair: [P.hairD, P.hairM, P.hairL]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const dip = Math.sin(ph * 2);
    const bob = Math.round(dip * 1.9);
    const kiai = dip > 0.55;
    const punch = kiai ? 2 : 0;

    // 1. Streaming crimson headband tails whipping behind!
    part(() => {
      for (const [yo, len, phase] of [[0, 17, 0], [3, 13, 0.9]]) {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          const x = 25 - t * len;
          const y = 16 + bob + yo + Math.sin(ph * 3 - t * 3.5 + phase) * (1.5 + t * 2.5);
          pts.push([x, y]);
        }
        for (let i = 8; i >= 0; i--) {
          const t = i / 8;
          const x = 25 - t * len;
          const y = 16 + bob + yo + 2.8 - t * 0.6 + Math.sin(ph * 3 - t * 3.5 + phase) * (1.5 + t * 2.5);
          pts.push([x, y]);
        }
        poly(pts, R.red);
      }
    });

    // 2. Wide sturdy fighting stance legs (white gi pants + black slippers)
    part(() => {
      cap(31, 47 + bob, 24, 56, 4.5, 3.8, R.gi, 0.2);
      cap(43, 47 + bob, 50, 56, 4.5, 3.8, R.gi, 0.2);
      seg(24, 53, 27, 50 + bob, P.giD);
      seg(47, 52 + bob, 50, 53, P.giD);
      ell(23, 58, 5.2, 2.9, R.blk);
      ell(51, 58, 5.2, 2.9, R.blk);
      px(22, 57, P.giL); px(50, 57, P.giL);
    });

    // 3. White gi jacket & tied black belt!
    part(() => {
      poly([[26, 32 + bob], [48, 32 + bob], [50, 49 + bob], [24, 49 + bob]], R.gi, 0.2);
      // Exposed tan V-chest inside lapels
      poly([[33, 32 + bob], [41, 32 + bob], [37, 42 + bob]], R.skin);
      // Overlapping crossed white lapels
      seg(32, 32 + bob, 37, 42 + bob, P.giD);
      seg(42, 32 + bob, 35, 42 + bob, P.giD);
      seg(31, 32 + bob, 36, 42 + bob, P.giH);
      // Thick black belt + fluttering hanging ends!
      rect(25, 42 + bob, 24, 4, P.blkM);
      rect(25, 45 + bob, 24, 1, P.blkD);
      rect(26, 42 + bob, 22, 1, P.blkL);
      const bsw = Math.sin(ph * 2 - 0.5) * 2;
      poly([[35, 44 + bob], [39, 44 + bob], [36 + bsw, 53 + bob * 0.4], [32 + bsw, 52 + bob * 0.4]], R.blk);
      poly([[37, 44 + bob], [41, 44 + bob], [44 + bsw, 52 + bob * 0.4], [40 + bsw, 53 + bob * 0.4]], R.blk);
      ell(37, 44 + bob, 2.8, 2.4, R.blk);
      px(36, 43 + bob, P.blkL);
    });

    // 4. Rear raised fighting fist (viewer's left)
    part(() => {
      cap(28, 34 + bob, 22, 37 + bob, 4.0, 3.2, R.gi);
      ell(22, 36 + bob, 3.5, 3.2, R.skin);
      rect(18, 33 + bob, 7, 6, P.skinM);
      ell(20, 34 + bob, 4.0, 3.8, R.skin);
      rect(17, 36 + bob, 6, 2, P.giH);
      px(17, 32 + bob, P.skinS);
      px(19, 32 + bob, P.skinH);
      px(21, 32 + bob, P.skinS);
    });

    // 5. Head, spiky hair, crimson hachimaki headband & determined kiai face!
    part(() => {
      ell(37, 22 + bob, 11.0, 10.0, R.skin, 0.08);
      for (let x = 29; x <= 45; x++) px(x, 30 + bob + Math.round((1 - Math.abs(x - 37) / 9) * 1.5), P.skinS);
      rect(29, 25 + bob, 3, 2, P.blush);
      rect(42, 25 + bob, 3, 2, P.blush);
      // Fierce determined eyes & thick angled eyebrows
      rect(31, 21 + bob, 4, 3, P.giH);
      rect(32, 21 + bob, 3, 3, P.ink);
      px(32, 21 + bob, P.giH);
      rect(40, 21 + bob, 4, 3, P.giH);
      rect(40, 21 + bob, 3, 3, P.ink);
      px(40, 21 + bob, P.giH);
      seg(30, 18 + bob, 35, 20 + bob, P.hairD);
      seg(40, 20 + bob, 45, 18 + bob, P.hairD);
      // Shout / determined grin!
      if (kiai) {
        rect(35, 26 + bob, 5, 4, P.mouth);
        rect(36, 26 + bob, 3, 1, P.teeth);
      } else {
        seg(35, 27 + bob, 40, 27 + bob, P.mouth);
        seg(35, 26 + bob, 40, 26 + bob, P.teeth);
      }
      // Wild spiky martial-artist hair
      poly([
        [24, 19 + bob], [22, 13 + bob], [27, 13 + bob], [26, 7 + bob],
        [32, 10 + bob], [35, 5 + bob], [40, 10 + bob], [45, 6 + bob],
        [47, 11 + bob], [52, 11 + bob], [48, 17 + bob], [49, 22 + bob],
        [46, 17 + bob], [27, 17 + bob]
      ], R.hair, 0.25);
      seg(30, 10 + bob, 36, 8 + bob, P.hairL);
      seg(40, 10 + bob, 45, 9 + bob, P.hairL);
      // Bold crimson headband (hachimaki)
      rect(26, 14 + bob, 23, 4, P.redM);
      rect(26, 14 + bob, 23, 1, P.redH);
      rect(26, 17 + bob, 23, 1, P.redD);
      // White headband highlight dot
      seg(30, 15 + bob, 36, 15 + bob, P.redH);
    });

    // 6. Lead foreground punching arm + crisp white cloth fist wraps!
    part(() => {
      cap(46, 35 + bob, 52 + punch, 35 + bob, 4.0, 3.0, R.gi);
      rect(47 + punch, 33 + bob, 4, 6, P.giL);
      ell(53 + punch, 35 + bob, 4.6, 4.2, R.skin);
      // Fist knuckles & white wrap
      rect(49 + punch, 33 + bob, 2, 5, P.giH);
      seg(55 + punch, 33 + bob, 55 + punch, 37 + bob, P.skinS);
      px(52 + punch, 33 + bob, P.skinH);
      px(54 + punch, 32 + bob, P.skinH);
    });

    // 7. Crisp kiai wind-ki crescent arcs at peak power!
    if (kiai) {
      const kx = 60, ky = 35 + bob;
      for (let a = -4; a <= 4; a++) {
        const px0 = kx + Math.round(-Math.abs(a) * 0.45);
        const py0 = ky + a;
        if (px0 < N - 3) {
          fx[py0 * N + px0] = Math.abs(a) <= 2 ? P.kiW : P.ki;
          fx[py0 * N + px0 + 1] = P.kiO;
        }
      }
      fx[(ky - 6) * N + (kx - 3)] = P.kiW;
      fx[(ky + 6) * N + (kx - 3)] = P.kiW;
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_martial_monk_16bit;
},
function(){
const char_ranger_scout_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#1f1622"),
    leafD: c("#1e3d24"), leafM: c("#366632"), leafL: c("#589640"), leafH: c("#8dc65a"),
    tnD: c("#422c1b"), tnM: c("#6e4a2b"), tnL: c("#a27244"), tnH: c("#cf9f68"),
    ltD: c("#382015"), ltM: c("#643922"), ltL: c("#965b36"),
    redD: c("#861c2c"), redM: c("#d23640"), redL: c("#ff7266"),
    goldD: c("#865416"), goldM: c("#cf9226"), goldL: c("#ffda62"),
    skinS: c("#c98a72"), skinM: c("#f2bc9e"), skinH: c("#ffe2cc"), blush: c("#f0928e"),
    hairD: c("#4a2818"), hairM: c("#7d4626"), hairL: c("#b86e3c"),
    fletch: c("#f4eee4"), eyeD: c("#231820"), eyeW: c("#ffffff"), eyeG: c("#3a7a4a"),
    woodD: c("#4a2818"), woodM: c("#7f4824"), woodL: c("#ba763c"), str: c("#dce4ec")
  };
  const R = {
    leaf: [P.leafD, P.leafM, P.leafL, P.leafH],
    tn: [P.tnD, P.tnM, P.tnL, P.tnH],
    lt: [P.ltD, P.ltM, P.ltL],
    red: [P.redD, P.redM, P.redL],
    gold: [P.goldD, P.goldM, P.goldL],
    skin: [P.skinS, P.skinM, P.skinH],
    hair: [P.hairD, P.hairM, P.hairL],
    wood: [P.woodD, P.woodM, P.woodL]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const look = Math.round(Math.sin(ph) * 2.0);
    const sway = Math.sin(ph * 2 - 0.5) * 2.6;

    // 1. Shortbow & leather quiver with arrows peeking diagonally across back!
    part(() => {
      // Bowstring
      seg(15, 22 + bob, 47, 50 + bob, P.str);
      // Curved wood shortbow arc
      const bpts = [[14, 24 + bob], [18, 18 + bob], [29, 25 + bob], [40, 35 + bob], [48, 44 + bob], [47, 50 + bob]];
      for (let i = 1; i < bpts.length; i++) {
        cap(bpts[i - 1][0], bpts[i - 1][1], bpts[i][0], bpts[i][1], 2.1, 2.0, R.wood);
      }
      // Leather quiver on right shoulder
      cap(46, 37 + bob, 50, 21 + bob, 3.6, 4.0, R.lt);
      // Arrow fletchings poking out!
      for (const [ax, ay] of [[48, 17 + bob], [51, 16 + bob], [53, 19 + bob]]) {
        seg(ax - 1, ay + 5, ax, ay, P.woodL);
        rect(ax - 1, ay - 2, 2, 3, P.fletch);
        px(ax + 1, ay - 1, P.redM);
      }
    });

    // 2. Scalloped forest leaf cloak trailing behind in gentle breeze
    part(() => {
      const w = sway;
      poly([
        [24, 34 + bob], [17 + w * 0.6, 43 + bob], [14 + w, 52],
        [21 + w * 0.7, 50], [24 + w * 0.8, 55], [31 + w * 0.5, 51],
        [36 + w * 0.4, 54], [43 + w * 0.5, 51], [46 + w * 0.6, 46 + bob],
        [43, 35 + bob]
      ], R.leaf, 0.25);
      seg(25, 36 + bob, 19 + w * 0.6, 49, P.leafD);
      seg(34, 36 + bob, 33 + w * 0.4, 49, P.leafD);
    });

    // 3. Sturdy boots & ranger leggings
    part(() => {
      cap(30, 47 + bob, 28, 55, 3.2, 2.8, R.tn);
      cap(40, 47 + bob, 43, 55, 3.2, 2.8, R.tn);
      ell(27, 57, 4.9, 3.0, R.lt);
      ell(44, 57, 4.9, 3.0, R.lt);
      rect(24, 52, 6, 2, P.ltL);
      rect(40, 52, 6, 2, P.ltL);
    });

    // 4. Olive-tan tunic, belt & leaf-shaped shoulder mantle!
    part(() => {
      poly([[26, 33 + bob], [44, 33 + bob], [46, 49 + bob], [24, 49 + bob]], R.tn, 0.2);
      // Cross quiver strap + belt
      seg(27, 34 + bob, 43, 44 + bob, P.ltD);
      seg(28, 34 + bob, 44, 44 + bob, P.ltM);
      rect(25, 44 + bob, 20, 3, P.ltM);
      rect(33, 44 + bob, 4, 3, P.goldL);
      // Leaf-scalloped shoulder mantle
      poly([
        [22, 32 + bob], [46, 32 + bob], [49, 39 + bob],
        [42, 38 + bob], [39, 41 + bob], [34, 38 + bob],
        [29, 41 + bob], [25, 38 + bob], [20, 39 + bob]
      ], R.leaf, 0.18);
      seg(24, 33 + bob, 45, 33 + bob, P.leafH);
      ell(35, 35 + bob, 2.2, 2.0, R.gold);
      px(34, 34 + bob, P.goldH);
    });

    // 5. Arms & gloved hands (alert poised stance)
    part(() => {
      cap(23, 35 + bob, 19, 43 + bob, 2.7, 2.3, R.tn);
      ell(19, 44 + bob, 2.5, 2.5, R.lt);
      cap(45, 35 + bob, 49, 42 + bob, 2.7, 2.3, R.tn);
      ell(49, 43 + bob, 2.5, 2.5, R.lt);
    });

    // 6. Head + looking eyes + jaunty feathered ranger hat!
    part(() => {
      ell(35, 24 + bob, 9.6, 8.8, R.skin, 0.08);
      // Wavy hair peeking under hat brim
      poly([[25, 24 + bob], [25, 19 + bob], [44, 19 + bob], [45, 25 + bob], [43, 21 + bob], [27, 21 + bob]], R.hair);
      rect(27, 26 + bob, 3, 2, P.blush);
      rect(40, 26 + bob, 3, 2, P.blush);
      // Watchful scouting eyes shifting smoothly L <-> R!
      const blink = f === 24 || f === 25;
      const ex = look;
      if (!blink) {
        rect(29, 22 + bob, 4, 4, P.eyeW);
        rect(30 + Math.max(0, ex), 22 + bob, 2, 4, P.eyeG);
        rect(30 + Math.max(0, ex), 23 + bob, 2, 2, P.eyeD);
        px(30 + Math.max(0, ex), 22 + bob, P.eyeW);

        rect(38, 22 + bob, 4, 4, P.eyeW);
        rect(39 + Math.min(1, ex), 22 + bob, 2, 4, P.eyeG);
        rect(39 + Math.min(1, ex), 23 + bob, 2, 2, P.eyeD);
        px(39 + Math.min(1, ex), 22 + bob, P.eyeW);
      } else {
        seg(29, 24 + bob, 32, 24 + bob, P.eyeD);
        seg(38, 24 + bob, 41, 24 + bob, P.eyeD);
      }
      // Confident smile shifted with gaze
      seg(34 + Math.round(ex * 0.5), 28 + bob, 37 + Math.round(ex * 0.5), 28 + bob, P.hairD);

      // Iconic feathered forest cap (Robin Hood style!)
      const hx = Math.round(ex * 0.4);
      poly([
        [20 + hx, 19 + bob], [24 + hx, 12 + bob], [31 + hx, 8 + bob],
        [45 + hx, 11 + bob], [48 + hx, 16 + bob], [49 + hx, 19 + bob],
        [34 + hx, 21 + bob]
      ], R.leaf, 0.22);
      // Folded hat brim & gold band
      poly([[20 + hx, 19 + bob], [34 + hx, 22 + bob], [49 + hx, 18 + bob], [47 + hx, 15 + bob], [34 + hx, 18 + bob], [23 + hx, 16 + bob]], R.leaf);
      seg(24 + hx, 18 + bob, 46 + hx, 17 + bob, P.goldL);
      // Bright crimson feather swaying in wind!
      const fw = Math.sin(ph * 2 - 0.3) * 1.6;
      poly([
        [42 + hx, 15 + bob], [48 + hx + fw, 10 + bob],
        [54 + hx + fw * 1.2, 6 + bob], [50 + hx + fw, 12 + bob], [44 + hx, 16 + bob]
      ], R.red);
      seg(43 + hx, 15 + bob, 52 + hx + fw, 8 + bob, P.goldL);
    });

    // 7. Crisp drifting forest leaf carried by breeze (stays in background)!
    const lt = f / 48;
    const lx = Math.round(58 - lt * 48);
    const ly = Math.round(12 + lt * 34 + Math.sin(lt * Math.PI * 4) * 3.0);
    if (lx > 6 && lx < N - 8 && ly > 6 && ly < N - 8) {
      const lp = [
        [1, 0, P.ink], [2, 0, P.ink], [0, 1, P.ink], [3, 1, P.ink],
        [0, 2, P.ink], [2, 2, P.ink], [1, 3, P.ink],
        [1, 1, P.leafH], [2, 1, P.leafL], [1, 2, P.leafM]
      ];
      let clear = true;
      for (const [dx, dy] of lp) if (main[(ly + dy) * N + (lx + dx)]) { clear = false; break; }
      if (clear) for (const [dx, dy, col] of lp) fx[(ly + dy) * N + (lx + dx)] = col;
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_ranger_scout_16bit;
},
function(){
const char_alchemist_girl_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#251624"),
    hairD: c("#7a371c"), hairM: c("#bf602a"), hairL: c("#ed943c"), hairH: c("#ffd278"),
    skinS: c("#cf8a74"), skinM: c("#f6c4aa"), skinH: c("#ffe8da"), blush: c("#f48c92"),
    shD: c("#9e949c"), shM: c("#d4cbd0"), shL: c("#f0eae8"), shH: c("#fffcf8"),
    apD: c("#422116"), apM: c("#723c22"), apL: c("#a85e36"), apH: c("#cf8654"),
    brD: c("#7c4a16"), brM: c("#c48426"), brL: c("#f4c652"), brH: c("#fff2a6"),
    glD: c("#286e8e"), glM: c("#56bee0"), glL: c("#b2f6ff"), glH: c("#ffffff"),
    potD: c("#1646a0"), potM: c("#267ae6"), potL: c("#5ac2ff"), potH: c("#b8f8ff"),
    redV: c("#e64450"), grnV: c("#4ac46e"),
    eyeD: c("#2a1824"), eyeB: c("#3268c8"), eyeW: c("#ffffff"), mouth: c("#b44456"),
    skD: c("#322238"), skM: c("#523a5c"), skL: c("#7a5a84")
  };
  const R = {
    hair: [P.hairD, P.hairM, P.hairL, P.hairH],
    skin: [P.skinS, P.skinM, P.skinH],
    sh: [P.shD, P.shM, P.shL, P.shH],
    ap: [P.apD, P.apM, P.apL, P.apH],
    br: [P.brD, P.brM, P.brL, P.brH],
    gl: [P.glD, P.glM, P.glL, P.glH],
    pot: [P.potD, P.potM, P.potL, P.potH],
    sk: [P.skD, P.skM, P.skL]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function shd(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const tilt = Math.sin(ph * 2) * 1.2;

    // 1. Back wavy ginger hair volume
    part(() => {
      ell(29, 25 + bob, 14.0, 12.2, R.hair, 0.2);
      ell(17, 29 + bob, 5.2, 5.8, R.hair);
      ell(41, 29 + bob, 5.2, 5.8, R.hair);
    });

    // 2. Boots & legs
    part(() => {
      cap(25, 48 + bob, 23, 55, 2.8, 2.4, R.skin);
      cap(34, 48 + bob, 37, 55, 2.8, 2.4, R.skin);
      ell(22, 57, 4.8, 3.0, R.ap);
      ell(38, 57, 4.8, 3.0, R.ap);
      rect(19, 52, 6, 2, P.apH);
      rect(34, 52, 6, 2, P.apH);
    });

    // 3. Purple skirt, creamy blouse & chunky buckled leather apron!
    part(() => {
      poly([[19, 44 + bob], [40, 44 + bob], [44, 54 + bob], [15, 54 + bob]], R.sk, 0.2);
      // Cream blouse sleeves & bodice
      poly([[20, 34 + bob], [39, 34 + bob], [40, 45 + bob], [19, 45 + bob]], R.sh, 0.15);
      // Thick brown leather alchemist apron
      poly([[23, 35 + bob], [36, 35 + bob], [39, 53 + bob], [20, 53 + bob]], R.ap, 0.2);
      // Straps & brass rivets
      seg(24, 34 + bob, 24, 40 + bob, P.apD);
      seg(35, 34 + bob, 35, 40 + bob, P.apD);
      px(24, 36 + bob, P.brL); px(35, 36 + bob, P.brL);
      // Waist belt & brass buckle
      rect(21, 43 + bob, 18, 3, P.apD);
      rect(28, 43 + bob, 4, 3, P.brL);
      // Front apron pocket holding red & green tiny potion vials!
      rect(23, 47 + bob, 13, 5, P.apD);
      rect(24, 48 + bob, 11, 3, P.apM);
      rect(25, 44 + bob, 3, 4, P.redV);
      px(26, 43 + bob, P.apH); px(25, 45 + bob, P.glH);
      rect(31, 44 + bob, 3, 4, P.grnV);
      px(32, 43 + bob, P.apH); px(31, 45 + bob, P.glH);
    });

    // 4. Left arm resting excitedly at hip
    part(() => {
      cap(21, 36 + bob, 15, 43 + bob, 2.7, 2.3, R.sh);
      ell(15, 44 + bob, 2.5, 2.5, R.skin);
    });

    // 5. Head, sparkly blue eyes, bangs & raised brass goggles!
    part(() => {
      ell(29, 24 + bob, 10.6, 9.6, R.skin, 0.08);
      rect(21, 26 + bob, 3, 2, P.blush);
      rect(35, 26 + bob, 3, 2, P.blush);
      const blink = f >= 30 && f <= 32;
      if (!blink) {
        for (const ex of [23, 32]) {
          rect(ex, 22 + bob, 4, 4, P.eyeW);
          rect(ex + 1, 22 + bob, 3, 4, P.eyeB);
          rect(ex + 1, 23 + bob, 2, 2, P.eyeD);
          px(ex + 1, 22 + bob, P.eyeW);
          px(ex + 3, 25 + bob, P.glL);
        }
      } else {
        seg(23, 24 + bob, 26, 24 + bob, P.eyeD);
        seg(32, 24 + bob, 35, 24 + bob, P.eyeD);
      }
      // Curious happy open smile!
      rect(28, 28 + bob, 3, 2, P.mouth);
      px(29, 29 + bob, P.blush);
      // Warm orange-blonde bob hair & fluffy bangs
      poly([
        [16, 24 + bob], [16, 15 + bob], [22, 9 + bob], [31, 8 + bob],
        [40, 11 + bob], [42, 22 + bob], [40, 26 + bob], [38, 19 + bob],
        [34, 21 + bob], [31, 17 + bob], [27, 21 + bob], [24, 18 + bob],
        [20, 22 + bob], [18, 26 + bob]
      ], R.hair, 0.2);
      seg(22, 11 + bob, 34, 10 + bob, P.hairH);
      // Brass leather-strap goggles perched on forehead!
      rect(18, 15 + bob, 23, 2, P.apD);
      for (const gx of [24, 34]) {
        ell(gx, 14 + bob, 4.6, 4.2, R.br);
        ell(gx, 14 + bob, 3.0, 2.7, R.gl);
        // Moving glint sweep on goggle lens!
        const gt = ((f + 4) % 48) / 10;
        if (gt < 1) seg(gx - 2 + gt * 3, 12 + bob, gx - 1 + gt * 3, 15 + bob, P.glH);
        else px(gx - 1, 13 + bob, P.glH);
      }
      rect(28, 13 + bob, 3, 2, P.brM);
    });

    // 6. Raised right arm holding round glass flask filled with bubbling blue potion!
    part(() => {
      const fx0 = Math.round(52), fy0 = Math.round(33 + bob + tilt * 0.5);
      // Cream puff sleeve & reaching hand
      cap(37, 36 + bob, 46, 38 + bob, 2.8, 2.4, R.sh);
      ell(47, 36 + bob, 2.7, 2.6, R.skin);
      // Flask neck & cork stopper
      rect(fx0 - 3, fy0 - 15, 6, 8, P.glL);
      rect(fx0 - 4, fy0 - 16, 8, 2, P.glM);
      rect(fx0 - 2, fy0 - 19, 4, 4, P.apL);
      rect(fx0 - 2, fy0 - 19, 4, 1, P.apH);
      // Round glass bulb
      ell(fx0, fy0 - 2, 9.2, 8.6, R.gl, 0.08);
      // Cobalt-blue sloshing liquid filling lower 65%
      for (let y = fy0 - 8; y <= fy0 + 6; y++) {
        const slosh = Math.round(Math.sin(ph * 3 + (y - fy0) * 0.2) * 1.1);
        for (let x = fx0 - 8; x <= fx0 + 8; x++) {
          const u = (x - fx0) / 7.8, v = (y - (fy0 - 2)) / 7.2;
          if (u * u + v * v > 0.96) continue;
          const surf = fy0 - 2 + Math.sin(ph * 2 + (x - fx0) * 0.25) * 1.1;
          if (y >= surf + slosh * 0.3) {
            const d = (y - surf) / 8;
            const col = y <= surf + 1.4 ? P.potH : d < 0.38 ? P.potL : d < 0.72 ? P.potM : P.potD;
            px(x, y, col);
          }
        }
      }
      // Rising glowing bubbles inside flask!
      for (const [bx, boff] of [[-3, 0], [2, 12], [0, 24], [-1, 36]]) {
        const bt = ((f + boff) % 24) / 24;
        const by = Math.round(fy0 + 4 - bt * 8);
        const cx = Math.round(fx0 + bx + Math.sin(bt * Math.PI * 2) * 1.0);
        if (bt < 0.85) px(cx, by, bt > 0.55 ? P.potH : P.glH);
      }
      // Crisp curved glass highlight reflection!
      seg(fx0 - 5, fy0 - 7, fx0 - 6, fy0 - 3, P.glH);
      px(fx0 - 5, fy0 - 8, P.glH);
      px(fx0 + 4, fy0 - 7, P.glH);
    });

    // 7. Crisp bubbling vapor sparkles popping above the cork!
    for (const [dx, off, col] of [[-4, 0, P.potL], [4, 16, P.potH], [0, 32, P.glH]]) {
      const t = ((f + off) % 32) / 32;
      const sx = Math.round(52 + dx + Math.sin(t * Math.PI * 2) * 2.0);
      const sy = Math.round(13 + bob - t * 6.0);
      if (sy > 5 && sx > 5 && sx < N - 6 && t < 0.88) {
        if (t > 0.22 && t < 0.68) {
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            fx[(sy + oy) * N + (sx + ox)] = P.glD;
          }
          fx[sy * N + sx] = P.glH;
          fx[(sy - 1) * N + sx] = P.potL;
          fx[sy * N + (sx - 1)] = col;
          fx[sy * N + (sx + 1)] = col;
        } else {
          fx[sy * N + sx] = col;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_alchemist_girl_16bit;
},
function(){
const char_chef_cook_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#251624"),
    whD: c("#8c96b2"), whM: c("#c4ccdf"), whL: c("#e8edf6"), whH: c("#ffffff"),
    rdD: c("#781628"), rdM: c("#bd2636"), rdL: c("#ec484a"), rdH: c("#ff8c80"),
    ptD: c("#222334"), ptM: c("#3d4058"), ptL: c("#5d6280"),
    skS: c("#cf8a72"), skM: c("#f6c4a8"), skH: c("#ffe4d0"), blush: c("#f48c8c"),
    hrD: c("#422418"), hrM: c("#724026"), hrL: c("#a86438"),
    wdD: c("#5c2e16"), wdM: c("#99562a"), wdL: c("#cf8648"), wdH: c("#f4be7a"),
    stW: c("#f8fbff"), stO: c("#9aa6c2"), gold: c("#ffe466"), goldW: c("#ffffff")
  };
  const R = {
    wh: [P.whD, P.whM, P.whL, P.whH],
    rd: [P.rdD, P.rdM, P.rdL, P.rdH],
    pt: [P.ptD, P.ptM, P.ptL],
    sk: [P.skS, P.skM, P.skH],
    hr: [P.hrD, P.hrM, P.hrL],
    wd: [P.wdD, P.wdM, P.wdL, P.wdH]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 1.6);
    const sway = Math.round(Math.sin(ph * 2) * 1.2);
    const spatAng = -0.35 + Math.sin(ph * 2) * 0.42;

    // 1. Checkered dark chef trousers & sturdy clogs
    part(() => {
      for (const lx of [26, 36]) {
        rect(lx, 50 + bob * 0.4, 8, 8, P.ptM);
        for (let y = 0; y < 8; y += 2) for (let x = 0; x < 8; x += 2) {
          if (((x + y) / 2) % 2 === 0) rect(lx + x, 50 + Math.round(bob * 0.4) + y, 2, 2, P.ptL);
        }
      }
      ell(27, 59, 5.2, 2.9, R.pt);
      ell(41, 59, 5.2, 2.9, R.pt);
    });

    // 2. Jolly plump white double-breasted chef jacket & red neckerchief!
    part(() => {
      ell(34, 44 + bob, 13.5, 9.6, R.wh, 0.2);
      // Center seam overlap & double row of dark buttons
      seg(34, 37 + bob, 34, 52 + bob, P.whD);
      for (const by of [41, 45, 49]) {
        rect(29, by + bob, 2, 2, P.ptD);
        rect(37, by + bob, 2, 2, P.ptD);
      }
      // Subtle lower apron shadow
      poly([[22, 49 + bob], [46, 49 + bob], [45, 53 + bob], [23, 53 + bob]], P.whD);
      // Vibrant red chef neckerchief + fluttering ends!
      const sw = Math.sin(ph * 2 - 0.5) * 2.0;
      poly([[24, 34 + bob], [44, 34 + bob], [42, 39 + bob], [34, 41 + bob], [26, 39 + bob]], R.rd);
      poly([[33, 38 + bob], [36, 38 + bob], [32 + sw, 45 + bob], [29 + sw, 44 + bob]], R.rd);
      poly([[35, 38 + bob], [38, 38 + bob], [42 + sw, 44 + bob], [39 + sw, 45 + bob]], R.rd);
      ell(34, 38 + bob, 2.6, 2.1, R.rd);
      px(33, 37 + bob, P.rdH);
    });

    // 3. Left arm cheering / resting on belly
    part(() => {
      cap(22, 39 + bob, 16, 45 + bob, 3.2, 2.7, R.wh);
      ell(16, 46 + bob, 2.9, 2.7, R.sk);
    });

    // 4. Right arm joyfully waving wooden spatula!
    part(() => {
      const hx = 50, hy = Math.round(40 + bob - Math.sin(ph * 2) * 3.0);
      cap(45, 39 + bob, hx, hy, 3.3, 2.8, R.wh);
      ell(hx, hy, 3.0, 2.8, R.sk);
      const dx = Math.sin(spatAng + 0.35), dy = -Math.cos(spatAng + 0.35);
      const pxv = -dy, pyv = dx;
      // Spatula wooden handle
      cap(hx - dx * 3, hy - dy * 3, hx + dx * 10, hy + dy * 10, 1.7, 1.4, R.wd);
      // Wide rounded wooden paddle blade with clear slot!
      const cx = hx + dx * 12, cy = hy + dy * 12;
      poly([
        [cx - dx * 2 - pxv * 4.5, cy - dy * 2 - pyv * 4.5],
        [cx - dx * 2 + pxv * 4.5, cy - dy * 2 + pyv * 4.5],
        [cx + dx * 6 + pxv * 5.2, cy + dy * 6 + pyv * 5.2],
        [cx + dx * 7 - pxv * 5.2, cy + dy * 7 - pyv * 5.2]
      ], R.wd);
      seg(cx + dx * 1, cy + dy * 1, cx + dx * 4.5, cy + dy * 4.5, P.wdD);
      seg(cx - pxv * 3, cy - pyv * 3, cx + dx * 5 - pxv * 3.5, cy + dy * 5 - pyv * 3.5, P.wdH);
    });

    // 5. Jolly face + rosy cheeks + cheerful mustache + iconic tall white toque hat!
    part(() => {
      ell(34, 29 + bob, 10.2, 8.6, R.sk, 0.08);
      rect(26, 31 + bob, 3, 2, P.blush);
      rect(39, 31 + bob, 3, 2, P.blush);
      // Happy curved smiling eyes!
      seg(28, 28 + bob, 30, 27 + bob, P.ink); px(31, 28 + bob, P.ink);
      seg(37, 28 + bob, 39, 27 + bob, P.ink); px(40, 28 + bob, P.ink);
      // Big warm smile under charming curled brown mustache
      seg(32, 33 + bob, 36, 33 + bob, P.rdM);
      ell(31, 31 + bob, 3.8, 1.8, R.hr);
      ell(37, 31 + bob, 3.8, 1.8, R.hr);
      px(28, 30 + bob, P.hrL); px(40, 30 + bob, P.hrL);
      // Side hair tufts
      ell(24, 26 + bob, 2.4, 3.2, R.hr);
      ell(44, 26 + bob, 2.4, 3.2, R.hr);

      // Tall pleated iconic white chef's toque hat!
      const hx = sway * 0.5;
      // Hat band
      rect(24, 19 + bob, 20, 6, P.whL);
      rect(24, 24 + bob, 20, 1, P.whD);
      seg(24, 20 + bob, 43, 20 + bob, P.whH);
      // Pleat folds on band
      for (const px0 of [28, 33, 38]) seg(px0, 20 + bob, px0, 23 + bob, P.whD);
      // Big puffy 3-lobe cloud crown!
      ell(24 + hx, 14 + bob, 7.6, 6.2, R.wh, 0.15);
      ell(44 + hx, 14 + bob, 7.6, 6.2, R.wh, 0.15);
      ell(34 + hx, 11 + bob, 9.6, 7.0, R.wh, 0.15);
      // Crisp bright top highlights & soft pleat lines
      seg(27 + hx, 15 + bob, 28 + hx, 19 + bob, P.whD);
      seg(34 + hx, 14 + bob, 34 + hx, 19 + bob, P.whD);
      seg(41 + hx, 15 + bob, 40 + hx, 19 + bob, P.whD);
      ell(31 + hx, 8 + bob, 4.0, 1.8, P.whH);
    });

    // 6. Delicious aroma steam wisps & golden star sparkles rising from spatula!
    for (const [sx0, seed] of [[52, 0], [58, 12]]) {
      for (let k = 0; k < 12; k++) {
        if ((k - Math.floor(f / 2) + seed + 48) % 10 >= 6) continue;
        const sx = Math.round(sx0 + Math.sin(k * 0.55 - ph * 2 + seed) * 1.8);
        const sy = Math.round(22 - k);
        if (sy > 4 && sx > 4 && sx < N - 5) {
          fx[sy * N + sx] = P.stW;
          if (sy + 1 < N - 4 && !fx[(sy + 1) * N + sx]) fx[(sy + 1) * N + sx] = P.stO;
        }
      }
    }
    const gt = (f + 6) % 36;
    if (gt < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][gt];
      const gx = 57, gy = 10;
      if (r > 0) {
        fx[gy * N + gx] = P.goldW;
        for (let k = 1; k <= r; k++) {
          const col = k === r ? P.gold : P.goldW;
          fx[gy * N + gx - k] = col; fx[gy * N + gx + k] = col;
          fx[(gy - k) * N + gx] = col; fx[(gy + k) * N + gx] = col;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_chef_cook_16bit;
},
function(){
const char_mail_carrier_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#211626"),
    rdD: c("#7a1828"), rdM: c("#c42838"), rdL: c("#ef4a4e"), rdH: c("#ff8e84"),
    blD: c("#1b3064"), blM: c("#2d58a0"), blL: c("#4c86da"), blH: c("#84b8f5"),
    ltD: c("#4a2818"), ltM: c("#824a28"), ltL: c("#ba7640"), ltH: c("#e6a86e"),
    envD: c("#b2bcd4"), envM: c("#e2e8f4"), envH: c("#ffffff"),
    skS: c("#cf8a72"), skM: c("#f4c2a6"), skH: c("#ffe4d2"), blush: c("#f2928c"),
    hrD: c("#3d2318"), hrM: c("#6c4028"), hrL: c("#9e643a"),
    gdD: c("#865414"), gdM: c("#d49628"), gdL: c("#ffe064"), gdH: c("#fff8c0"),
    eyeD: c("#241822"), eyeW: c("#ffffff")
  };
  const R = {
    rd: [P.rdD, P.rdM, P.rdL, P.rdH],
    bl: [P.blD, P.blM, P.blL, P.blH],
    lt: [P.ltD, P.ltM, P.ltL, P.ltH],
    env: [P.envD, P.envM, P.envH],
    sk: [P.skS, P.skM, P.skH],
    hr: [P.hrD, P.hrM, P.hrL],
    gd: [P.gdD, P.gdM, P.gdL, P.gdH]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawEnvelope(x, y, w, h) {
    rect(x, y, w, h, P.envH);
    rect(x, y + h - 2, w, 2, P.envD);
    seg(x, y, x + Math.floor(w / 2), y + Math.floor(h * 0.55), P.envD);
    seg(x + w - 1, y, x + Math.floor(w / 2), y + Math.floor(h * 0.55), P.envD);
    // Red wax seal / stamp
    rect(x + Math.floor(w / 2) - 1, y + Math.floor(h * 0.45), 3, 2, P.rdL);
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 3.0;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 3.0;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -1.4);
    const armSw = Math.sin(ph * 2) * 2.5;
    const blink = f >= 34 && f <= 36;

    // 1. Marching legs & brown leather shoes!
    part(() => {
      cap(29, 47 + bob, 26, 55 - stepL, 3.2, 2.8, R.bl);
      ell(25, 58 - stepL, 5.0, 3.0, R.lt);
      cap(39, 47 + bob, 42, 55 - stepR, 3.2, 2.8, R.bl);
      ell(43, 58 - stepR, 5.0, 3.0, R.lt);
    });

    // 2. Blue postal uniform jacket, collar, red stripe & crossbody strap!
    part(() => {
      poly([[24, 33 + bob], [44, 33 + bob], [45, 49 + bob], [23, 49 + bob]], R.bl, 0.2);
      // Shirt collar & red tie accent
      poly([[31, 33 + bob], [37, 33 + bob], [34, 38 + bob]], P.envH);
      rect(33, 35 + bob, 2, 4, P.rdL);
      // Gold uniform buttons
      for (const by of [40, 44]) rect(34, by + bob, 2, 2, P.gdL);
      // Red sleeve trim & belt
      rect(24, 46 + bob, 21, 3, P.ltM);
      rect(32, 46 + bob, 5, 3, P.gdL);
      // Cross-body leather satchel strap
      seg(39, 34 + bob, 24, 45 + bob, P.ltD);
      seg(40, 34 + bob, 25, 45 + bob, P.ltL);
    });

    // 3. Chunky crossbody leather mail satchel with white envelopes peeking out!
    part(() => {
      const sy = Math.round(bob + Math.sin(ph * 2 - 0.8) * 1.1);
      // Peeking white letters sticking out of top!
      rect(15, 37 + sy, 10, 7, P.envH);
      seg(15, 37 + sy, 20, 41 + sy, P.envD);
      seg(24, 37 + sy, 20, 41 + sy, P.envD);
      rect(17, 35 + sy, 8, 5, P.envM);
      px(22, 38 + sy, P.rdL);
      // Main leather bag body & flap
      poly([[12, 42 + sy], [28, 42 + sy], [27, 54 + sy], [13, 54 + sy]], R.lt, 0.2);
      poly([[12, 42 + sy], [28, 42 + sy], [26, 48 + sy], [14, 48 + sy]], [P.ltM, P.ltL, P.ltH]);
      rect(19, 46 + sy, 3, 4, P.gdL);
      px(20, 47 + sy, P.gdD);
    });

    // 4. Head, kind smiling eyes & iconic bright red postal cap!
    part(() => {
      ell(34, 23 + bob, 10.2, 9.2, R.sk, 0.08);
      // Side brown hair tufts
      ell(24, 21 + bob, 2.8, 4.0, R.hr);
      ell(44, 21 + bob, 2.8, 4.0, R.hr);
      // Rosy cheeks & kind eyes
      rect(26, 25 + bob, 3, 2, P.blush);
      rect(39, 25 + bob, 3, 2, P.blush);
      if (!blink) {
        for (const ex of [29, 37]) {
          rect(ex, 21 + bob, 3, 4, P.eyeD);
          px(ex, 21 + bob, P.eyeW);
        }
      } else {
        seg(29, 23 + bob, 31, 23 + bob, P.eyeD);
        seg(37, 23 + bob, 39, 23 + bob, P.eyeD);
      }
      seg(32, 27 + bob, 36, 27 + bob, P.rdM);
      px(37, 26 + bob, P.rdM);

      // Iconic bright red postal visor cap!
      const cy = Math.round(bob + Math.sin(ph * 2) * 0.4);
      poly([
        [23, 19 + cy], [24, 11 + cy], [32, 8 + cy], [42, 10 + cy], [46, 17 + cy], [23, 19 + cy]
      ], R.rd, 0.2);
      // Glossy forward visor brim
      poly([[25, 17 + cy], [49, 16 + cy], [47, 20 + cy], [26, 20 + cy]], R.rd);
      seg(29, 18 + cy, 46, 17 + cy, P.rdH);
      // White/gold postal badge mark on cap front!
      rect(34, 11 + cy, 6, 4, P.envH);
      rect(35, 12 + cy, 4, 2, P.gdL);
    });

    // 5. Right arm presenting a crisp white letter forward!
    part(() => {
      const hx = Math.round(50 + armSw * 0.5);
      const hy = Math.round(37 + bob - Math.abs(armSw) * 0.6);
      cap(43, 35 + bob, hx, hy, 2.8, 2.4, R.bl);
      ell(hx, hy, 2.7, 2.5, R.sk);
      // Crisp white envelope offered cheerily!
      const ex = hx - 2, ey = hy - 7;
      drawEnvelope(ex, ey, 12, 8);
      // Subtle highlight glint on letter
      const gt = (f + 12) % 48;
      if (gt < 8) {
        const sx = ex + 10, sy = ey;
        fx[sy * N + sx] = P.gdH;
        if (gt > 1 && gt < 6) {
          fx[sy * N + sx - 1] = P.gdL; fx[sy * N + sx + 1] = P.gdL;
          fx[(sy - 1) * N + sx] = P.gdL; fx[(sy + 1) * N + sx] = P.gdL;
        }
      }
    });
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_mail_carrier_16bit;
},
function(){
const char_bus_driver_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#1b1726"),
    nvD: c("#17203e"), nvM: c("#283a6c"), nvL: c("#405a9a"), nvH: c("#6888cc"),
    shD: c("#8ba4c8"), shM: c("#c0d4ee"), shL: c("#e8f2fc"), shH: c("#ffffff"),
    tieD: c("#6c1626"), tieM: c("#a82438"), tieL: c("#d8444e"),
    glvD: c("#92a0b8"), glvM: c("#cfd8e6"), glvH: c("#ffffff"),
    gdD: c("#865814"), gdM: c("#d29a28"), gdL: c("#ffe064"), gdH: c("#fff6ba"),
    whD: c("#1c1d2a"), whM: c("#393e54"), whL: c("#626986"), whH: c("#9ca6c2"),
    skS: c("#cf8a72"), skM: c("#f2be9e"), skH: c("#ffe2ce"), blush: c("#e8928a"),
    hrD: c("#2a1e24"), hrM: c("#4c383e"), eyeD: c("#221822"), eyeW: c("#ffffff")
  };
  const R = {
    nv: [P.nvD, P.nvM, P.nvL, P.nvH],
    sh: [P.shD, P.shM, P.shL, P.shH],
    tie: [P.tieD, P.tieM, P.tieL],
    glv: [P.glvD, P.glvM, P.glvH],
    gd: [P.gdD, P.gdM, P.gdL, P.gdH],
    wh: [P.whD, P.whM, P.whL, P.whH],
    sk: [P.skS, P.skM, P.skH]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function shd(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? shd(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const look = Math.round(Math.sin(ph) * 2.2);
    const steer = Math.sin(ph) * 0.42;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);

    // 1. Steady legs & polished black dress shoes
    part(() => {
      cap(28, 49, 27, 56, 3.6, 3.1, R.nv);
      cap(42, 49, 43, 56, 3.6, 3.1, R.nv);
      ell(26, 59, 5.2, 2.8, R.wh);
      ell(44, 59, 5.2, 2.8, R.wh);
      px(25, 58, P.whH); px(43, 58, P.whH);
    });

    // 2. Crisp navy driver uniform jacket, dress shirt, tie & gold shoulder epaulettes!
    part(() => {
      poly([[21, 33 + bob], [49, 33 + bob], [48, 52 + bob], [22, 52 + bob]], R.nv, 0.2);
      // Gold epaulettes on shoulders
      rect(21, 33 + bob, 6, 3, P.gdM); rect(22, 33 + bob, 4, 1, P.gdH);
      rect(43, 33 + bob, 6, 3, P.gdM); rect(44, 33 + bob, 4, 1, P.gdH);
      // Light blue shirt V & red striped necktie
      poly([[29, 33 + bob], [41, 33 + bob], [35, 44 + bob]], R.sh);
      poly([[33, 34 + bob], [37, 34 + bob], [36, 43 + bob], [34, 43 + bob]], R.tie);
      seg(34, 37 + bob, 36, 36 + bob, P.gdL);
      seg(34, 40 + bob, 36, 39 + bob, P.gdL);
      // Gold breast pocket badge & button
      rect(24, 39 + bob, 4, 3, P.gdL);
      px(25, 40 + bob, P.gdH);
      rect(40, 39 + bob, 5, 1, P.gdM);
    });

    // 3. Navy uniform arms gripping wheel
    part(() => {
      const gxL = 22 + Math.sin(steer) * 3, gyL = 43 + bob - Math.sin(steer) * 3.5;
      const gxR = 48 + Math.sin(steer) * 3, gyR = 43 + bob + Math.sin(steer) * 3.5;
      cap(22, 35 + bob, gxL, gyL, 3.3, 2.8, R.nv);
      cap(48, 35 + bob, gxR, gyR, 3.3, 2.8, R.nv);
    });

    // 4. Dependable head turning L -> R (safety mirror check!) + peaked navy driver cap!
    part(() => {
      const hx = 35;
      ell(hx, 23 + bob, 10.6, 9.4, R.sk, 0.08);
      // Neat side hair peeking below cap
      ell(25, 22 + bob, 2.4, 3.6, P.hrM);
      ell(45, 22 + bob, 2.4, 3.6, P.hrM);
      // Shifting face features for safety check!
      const lx = look;
      rect(26 + Math.round(lx * 0.4), 25 + bob, 3, 2, P.blush);
      rect(41 + Math.round(lx * 0.4), 25 + bob, 3, 2, P.blush);
      for (const ex of [30 + lx, 38 + lx]) {
        rect(ex, 22 + bob, 3, 3, P.eyeD);
        px(ex, 22 + bob, P.eyeW);
      }
      // Dependable warm eyebrows & confident gentle smile
      seg(29 + lx, 20 + bob, 33 + lx, 20 + bob, P.hrD);
      seg(37 + lx, 20 + bob, 41 + lx, 20 + bob, P.hrD);
      seg(33 + lx, 28 + bob, 37 + lx, 28 + bob, P.tieD);
      px(38 + lx, 27 + bob, P.tieD);

      // Iconic peaked navy bus driver cap with gold band & emblem!
      const cx = Math.round(lx * 0.35);
      poly([
        [20 + cx, 15 + bob], [24 + cx, 9 + bob], [35 + cx, 7 + bob],
        [46 + cx, 9 + bob], [50 + cx, 15 + bob], [46 + cx, 19 + bob], [24 + cx, 19 + bob]
      ], R.nv, 0.2);
      // Crisp top highlight & gold chin strap braid
      seg(25 + cx, 10 + bob, 44 + cx, 10 + bob, P.nvH);
      rect(24 + cx, 16 + bob, 22, 2, P.gdM);
      rect(25 + cx, 16 + bob, 14, 1, P.gdH);
      // Glossy black peaked visor
      poly([[23 + cx, 18 + bob], [47 + cx, 18 + bob], [44 + cx, 21 + bob], [26 + cx, 21 + bob]], R.wh);
      seg(27 + cx, 19 + bob, 42 + cx, 19 + bob, P.whH);
      // Gold winged cap badge
      ell(35 + cx, 12 + bob, 3.4, 2.5, R.gd);
      px(34 + cx, 11 + bob, P.gdH);
    });

    // 5. Large prominent tilted steering wheel rotating with white gloved hands!
    part(() => {
      const wx = 35, wy = 46 + bob;
      // Steering column behind
      cap(wx, wy + 2, wx, 56, 2.6, 2.8, R.wh);
      // Thick circular rim (outer dark slate + inner highlight)
      for (let a = 0; a < 48; a++) {
        const ang = a * Math.PI * 2 / 48;
        const rx = wx + Math.cos(ang) * 14.5;
        const ry = wy + Math.sin(ang) * 9.5;
        ell(rx, ry, 2.1, 1.9, Math.sin(ang + 0.8) < 0 ? P.whL : P.whD);
      }
      // Rotating spoke bars
      for (let k = 0; k < 3; k++) {
        const ang = steer + k * Math.PI * 2 / 3 - Math.PI / 2;
        cap(wx, wy, wx + Math.cos(ang) * 13.5, wy + Math.sin(ang) * 8.8, 1.6, 1.4, R.wh);
      }
      // Center horn boss with gold emblem dot
      ell(wx, wy, 4.4, 3.3, R.wh);
      ell(wx, wy, 1.8, 1.4, R.gd);
      // White gloved hands firmly gripping & moving around rim!
      for (const side of [-1, 1]) {
        const ang = steer + (side < 0 ? Math.PI + 0.25 : -0.25);
        const hx = wx + Math.cos(ang) * 14.2;
        const hy = wy + Math.sin(ang) * 9.2;
        ell(hx, hy, 3.6, 3.2, R.glv);
        px(hx - 1, hy - 1, P.glvH);
        // Glove wrist cuff
        seg(hx - 2, hy + 2, hx + 2, hy + 2, P.glvD);
      }
    });

    // Subtle gleam on gold cap badge
    const gt = (f + 10) % 48;
    if (gt < 8) {
      const sx = 35 + Math.round(look * 0.35), sy = 11 + bob;
      fx[sy * N + sx] = P.gdH;
      if (gt > 1 && gt < 6) {
        fx[sy * N + sx - 1] = P.gdL; fx[sy * N + sx + 1] = P.gdL;
        fx[(sy - 1) * N + sx] = P.gdL; fx[(sy + 1) * N + sx] = P.gdL;
      }
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_bus_driver_16bit;
},
function(){
const char_waitress_cafe_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#281724"),
    drD: c("#3a1e22"), drM: c("#663432"), drL: c("#945448"), drH: c("#c47c68"),
    whD: c("#969eb8"), whM: c("#d0d6e6"), whL: c("#f0f3fa"), whH: c("#ffffff"),
    hrD: c("#42241a"), hrM: c("#754228"), hrL: c("#b26e40"), hrH: c("#e29f64"),
    skS: c("#cf8a74"), skM: c("#f6c5ae"), skH: c("#ffe8da"), blush: c("#f4929e"),
    trD: c("#58627a"), trM: c("#96a4bc"), trL: c("#d8e2f0"), trH: c("#ffffff"),
    cofD: c("#381d14"), cofM: c("#6c3b24"),
    gdL: c("#f6c64c"), eyeD: c("#281724"), eyeW: c("#ffffff"),
    mouth: c("#b84056"), stW: c("#ffffff"), stO: c("#9ca6c0")
  };
  const R = {
    dr: [P.drD, P.drM, P.drL, P.drH],
    wh: [P.whD, P.whM, P.whL, P.whH],
    hr: [P.hrD, P.hrM, P.hrL, P.hrH],
    sk: [P.skS, P.skM, P.skH],
    tr: [P.trD, P.trM, P.trL, P.trH]
  };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function sh(r, l, x, y, d) {
    const b = d ? (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(l * r.length + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, col, d) {
    const a = Array.isArray(col);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
        if (q <= 1) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.25 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72)), x, y, d) : col);
      }
    }
  }
  function poly(pts, col, d) {
    const a = Array.isArray(col);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.56))), x, y, d) : col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col, d) {
    const a = Array.isArray(col), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 0.5 + (-0.5 * ex - 0.72 * ey) / (r || 1) * 0.55)), x, y, d) : col);
      }
    }
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function part(fn, edge) {
    const prev = buf, p0 = bx0, p1 = bx1, q0 = by0, q1 = by1;
    buf = tmp; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    buf = prev;
    if (bx1 >= bx0) {
      const e = edge === undefined ? P.ink : edge;
      const x0 = Math.max(1, bx0 - 1), x1 = Math.min(N - 2, bx1 + 1);
      const y0 = Math.max(1, by0 - 1), y1 = Math.min(N - 2, by1 + 1);
      if (e) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) prev[i] = e;
        }
      }
      for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
        for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
          if (tmp[y * N + x]) { prev[y * N + x] = tmp[y * N + x]; tmp[y * N + x] = 0; }
        }
      }
    }
    bx0 = p0; bx1 = p1; by0 = q0; by1 = q1;
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 2.5;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 2.5;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -1.1);
    const sway = Math.sin(ph * 2) * 1.4;
    const blink = f >= 24 && f <= 26;

    // 1. Back wavy hair & cheerful ponytail swaying
    part(() => {
      ell(29, 24 + bob, 13.5, 11.5, R.hr, 0.2);
      ell(15 + sway * 0.6, 26 + bob, 4.6, 6.2, R.hr);
      px(17, 21 + bob, P.gdL);
    });

    // 2. Cute legs & cafe Mary-Jane shoes stepping in place!
    part(() => {
      cap(25, 51 + bob, 24, 56 - stepL, 2.5, 2.2, R.sk);
      cap(34, 51 + bob, 35, 56 - stepR, 2.5, 2.2, R.sk);
      ell(23, 58 - stepL, 4.2, 2.4, R.dr);
      ell(36, 58 - stepR, 4.2, 2.4, R.dr);
      px(23, 56 - stepL, P.whH);
      px(35, 56 - stepR, P.whH);
    });

    // 3. Flared brown cafe dress & ruffled white frill apron!
    part(() => {
      // Flared skirt
      poly([[20, 41 + bob], [39, 41 + bob], [44 + sway * 0.5, 53 + bob], [14 + sway * 0.5, 53 + bob]], R.dr, 0.2);
      // White ruffled hem trim under skirt
      for (let i = 0; i < 6; i++) {
        ell(17 + sway * 0.5 + i * 4.8, 53 + bob, 2.8, 1.8, R.wh);
      }
      // Bodice + puffy white blouse collar
      poly([[21, 33 + bob], [38, 33 + bob], [39, 42 + bob], [20, 42 + bob]], R.dr, 0.15);
      poly([[22, 33 + bob], [37, 33 + bob], [34, 38 + bob], [25, 38 + bob]], R.wh);
      rect(28, 34 + bob, 3, 2, P.drL);
      // Crisp ruffled white apron panel over skirt!
      poly([[23, 41 + bob], [36, 41 + bob], [38 + sway * 0.4, 51 + bob], [21 + sway * 0.4, 51 + bob]], R.wh, 0.15);
      for (let i = 0; i < 5; i++) {
        ell(23 + sway * 0.4 + i * 3.6, 51 + bob, 2.1, 1.5, P.whH);
      }
      // Waist ribbon band + side bow loop
      rect(21, 40 + bob, 17, 3, P.whL);
      ell(20, 41 + bob, 2.5, 2.0, P.whH);
    });

    // 4. Left arm curved cheerfully at hip
    part(() => {
      cap(21, 35 + bob, 15, 42 + bob, 2.5, 2.2, R.dr);
      ell(15, 43 + bob, 2.4, 2.3, R.sk);
    });

    // 5. Head, smiling face & classic white ruffled maid/cafe headband!
    part(() => {
      ell(29, 24 + bob, 10.2, 9.2, R.sk, 0.08);
      rect(21, 26 + bob, 3, 2, P.blush);
      rect(35, 26 + bob, 3, 2, P.blush);
      if (!blink) {
        for (const ex of [23, 32]) {
          rect(ex, 22 + bob, 3, 4, P.eyeD);
          px(ex, 22 + bob, P.eyeW);
        }
      } else {
        seg(23, 24 + bob, 25, 24 + bob, P.eyeD);
        seg(32, 24 + bob, 34, 24 + bob, P.eyeD);
      }
      // Happy grin
      seg(27, 28 + bob, 31, 28 + bob, P.mouth);
      px(26, 27 + bob, P.mouth); px(32, 27 + bob, P.mouth);
      // Glossy chestnut bangs
      poly([
        [18, 24 + bob], [18, 16 + bob], [23, 11 + bob], [31, 10 + bob],
        [39, 13 + bob], [40, 22 + bob], [38, 18 + bob], [33, 20 + bob],
        [29, 16 + bob], [25, 20 + bob], [21, 18 + bob]
      ], R.hr, 0.2);
      seg(23, 12 + bob, 34, 12 + bob, P.hrH);
      // White frill cafe headband!
      for (let i = 0; i < 6; i++) {
        ell(21 + i * 3.3, 12 + bob - Math.sin(i / 5 * Math.PI) * 2.5, 2.7, 2.3, R.wh);
      }
      seg(22, 13 + bob, 37, 13 + bob, P.whL);
    });

    // 6. Raised right arm balancing round silver tray with coffee cup & saucer!
    part(() => {
      const tx = 50, ty = Math.round(33 + bob * 0.6);
      cap(38, 35 + bob, 47, ty + 4, 2.6, 2.2, R.dr);
      ell(49, ty + 2, 2.6, 2.2, R.sk);
      // Round silver serving tray (elliptical 3/4 perspective!)
      ell(tx, ty + 1, 10.6, 3.3, R.tr);
      ell(tx, ty, 9.6, 2.4, [P.trM, P.trL, P.trH]);
      // White porcelain saucer
      ell(tx, ty - 1, 6.4, 2.0, R.wh);
      // White porcelain coffee cup + cute curved handle!
      cap(tx + 4, ty - 8, tx + 6, ty - 5, 1.1, 1.1, R.wh);
      poly([[tx - 5, ty - 9], [tx + 5, ty - 9], [tx + 4, ty - 2], [tx - 4, ty - 2]], R.wh, 0.12);
      // Rich hot dark coffee rim inside cup
      ell(tx, ty - 9, 4.6, 1.5, P.cofM);
      ell(tx, ty - 9, 3.2, 0.9, P.cofD);
      // Glossy rim sparkle on cup
      seg(tx - 3, ty - 7, tx - 3, ty - 3, P.whH);
    });

    // 7. Gentle curling hot coffee steam wisps rising from cup!
    for (const [dx, seed] of [[-2, 0], [2, 10]]) {
      for (let k = 0; k < 14; k++) {
        if ((k - Math.floor(f / 2) + seed + 48) % 10 >= 6) continue;
        const sx = Math.round(50 + dx + Math.sin(k * 0.52 - ph * 2 + seed) * 1.9);
        const sy = Math.round(21 + Math.round(bob * 0.6) - k);
        if (sy > 5 && sx > 5 && sx < N - 5) {
          fx[sy * N + sx] = P.stW;
          if (!fx[sy * N + sx + 1] && !main[sy * N + sx + 1]) fx[sy * N + sx + 1] = P.stO;
        }
      }
    }
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) screen[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_waitress_cafe_16bit;
}
]);
