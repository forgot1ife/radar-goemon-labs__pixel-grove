window.pixelBatch("8911-16bit",[
function(){
const gui_boss_skull_16bit = (() => {
  // 強敵ボスマーク 16bit (36コマ)
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#1c1124");
  const AURA = [hx("#331259"), hx("#5c1d8f"), hx("#9938cf"), hx("#d67dff")];
  const BONE = [hx("#8c83a3"), hx("#bfb7d4"), hx("#e8e2f0"), hx("#fffdf7")];
  const GOLD = [hx("#6e3112"), hx("#ab5916"), hx("#e39822"), hx("#ffcf40"), hx("#fff29e")];
  const HORN = [hx("#786557"), hx("#b09a82"), hx("#e3d2b6"), hx("#fff9eb")];
  const EYE = [hx("#61081c"), hx("#b8112b"), hx("#ff2e43"), hx("#ff857a"), hx("#fff4eb")];
  const GEM = [hx("#54116b"), hx("#c433e8"), hx("#ffd1ff")];

  function px(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function drawAura(f) {
    const t = (f / 36) * Math.PI * 2;
    for (let y = 7; y <= 64; y++) {
      for (let x = 7; x <= 65; x++) {
        const dx = x - 36, dy = y - 37;
        const d = Math.hypot(dx / 25, dy / 25);
        const ang = Math.atan2(dy, dx);
        // Wavy flame tongues flaring upward more strongly
        const upBias = Math.max(0, -dy / 26);
        const lick =
          Math.sin(ang * 5 - t * 2) * 0.12 +
          Math.sin(ang * 3 + t) * 0.1 +
          Math.sin(y * 0.25 + t * 2) * 0.08;
        const radius = 0.94 + upBias * 0.16 + lick;
        if (d > radius) continue;
        // Core bright purple transitioning to deep violet fringe
        const edge = radius - d;
        let ai = 0;
        if (edge > 0.34) ai = 3;
        else if (edge > 0.2) ai = 2;
        else if (edge > 0.08) ai = 1;
        else ai = 0;
        // Crisp scalloped outer wisps
        px(buf, x, y, AURA[ai]);
      }
    }
    // Rising detached purple flame sparks
    for (let i = 0; i < 6; i++) {
      const ph = (f + i * 6) % 36;
      const u = ph / 36;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = Math.round(36 + side * (16 + (i % 3) * 4) + Math.sin(u * Math.PI * 2 + i) * 2.5);
      const sy = Math.round(51 - u * 38);
      if (sy >= 8 && sy <= 62) {
        px(buf, sx, sy, u < 0.5 ? AURA[3] : AURA[2]);
        if (u < 0.65) px(buf, sx, sy + 1, AURA[1]);
      }
    }
    merge(K);
  }

  function drawHorns(bob) {
    // Pair of fierce curved boss horns springing from crown sides
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s++) {
        const t = s / 24;
        const cx = 36 + side * (12 + t * 14.5 - t * t * 3.5);
        const cy = 23 + bob - t * 11.5 - t * t * 2.0;
        const r = 4.4 * (1 - t * 0.72);
        for (let dy = -r; dy <= r; dy += 0.5) {
          for (let dx = -r; dx <= r; dx += 0.5) {
            if (dx * dx + dy * dy > r * r) continue;
            // Ribbed horn ridges
            const rib = Math.floor(s / 4) % 2 === 0 ? 0 : 1;
            let hi = dy < -r * 0.25 ? 3 : dy < r * 0.2 ? 2 : 1;
            if (dy > r * 0.55) hi = 0;
            if (rib && hi > 0 && hi < 3 && s < 18) hi -= 1;
            if (side > 0 && dx > r * 0.35) hi = Math.max(0, hi - 1);
            px(buf, Math.round(cx + dx), Math.round(cy + dy), HORN[hi]);
          }
        }
      }
    }
    merge(K);
  }

  function drawCrown(bob, f) {
    // Ornate spiked golden crown perched on skull brow
    for (let y = 11 + bob; y <= 27 + bob; y++) {
      const ly = y - (11 + bob);
      for (let x = 21; x <= 51; x++) {
        const dx = x - 36;
        // 5 crown points: center tallest, mid peaks, side tips
        let topLimit = 9;
        if (Math.abs(dx) <= 4) topLimit = Math.abs(dx) * 1.4;
        else if (Math.abs(dx) <= 10) topLimit = 3 + Math.abs(Math.abs(dx) - 7) * 1.4;
        else topLimit = 4 + Math.max(0, 14 - Math.abs(dx)) * 1.1;
        if (Math.abs(dx) > 15 - (ly > 10 ? (ly - 10) * 0.35 : 0)) continue;
        if (ly < topLimit) continue;

        let gi = 3;
        if (ly >= 13) gi = dx > 4 ? 0 : 1;
        else if (ly >= 11) gi = dx < -4 ? 3 : dx > 6 ? 1 : 2;
        else if (dx < -6) gi = 4;
        else if (dx > 8) gi = 1;
        else if (ly < topLimit + 1.5) gi = dx <= 2 ? 4 : 3;
        else gi = dx < 0 ? 3 : 2;

        // Raised lower crown band rim
        if (ly === 10) gi = dx < 5 ? 4 : 2;
        if (ly === 14) gi = 0;

        px(buf, x, y, GOLD[gi]);
      }
    }
    // Crown tip pearls / balls
    for (const [tx, ty] of [[36, 11 + bob], [27, 13 + bob], [45, 13 + bob], [21, 15 + bob], [51, 15 + bob]]) {
      px(buf, tx, ty, GOLD[4]);
      px(buf, tx + 1, ty, GOLD[2]);
      px(buf, tx, ty + 1, GOLD[1]);
    }
    merge(K);

    // Three glowing purple gems embedded in crown band
    const pulse = (f % 18 < 9) ? 2 : 1;
    for (const gx of [29, 36, 43]) {
      const gy = 23 + bob;
      px(main, gx, gy, GEM[pulse]);
      px(main, gx - 1, gy, GEM[1]);
      px(main, gx + 1, gy, GEM[0]);
      px(main, gx, gy + 1, GEM[0]);
      px(main, gx, gy - 1, GEM[1]);
    }
  }

  function drawSkull(bob, f) {
    // Cranium dome + sculpted cheekbones
    for (let y = 24 + bob; y <= 50 + bob; y++) {
      for (let x = 19; x <= 53; x++) {
        const dx = (x - 36) / 16.5;
        const dy = (y - (35 + bob)) / 12.2;
        const cranium = dx * dx + dy * dy;
        // Wide cheekbones flaring around y = 41..47
        const cheek = Math.hypot((x - 36) / 15.6, (y - (43 + bob)) / 6.2);
        // Sturdy upper jaw tapering slightly downward
        const inJaw = y >= 45 + bob && y <= 53 + bob && Math.abs(x - 36) <= 10.5 - (y - (45 + bob)) * 0.25;
        if (cranium > 1.0 && cheek > 1.0 && !inJaw) continue;

        let bi = 2;
        const light = -0.45 * dx - 0.55 * dy + 0.3;
        if (light > 0.62) bi = 3;
        else if (light > 0.12) bi = 2;
        else if (light > -0.25) bi = 1;
        else bi = 0;

        // Brow shadow cast by crown
        if (y <= 28 + bob) bi = Math.min(bi, 1);
        // Cheek hollow subtle shade
        if (Math.abs(x - 36) > 8 && y >= 44 + bob && y <= 48 + bob) bi = Math.min(bi, 1);
        px(buf, x, y, BONE[bi]);
      }
    }

    // Distinct teeth along bottom jaw
    for (const tx of [28, 31, 34, 37, 40, 43]) {
      for (let y = 51 + bob; y <= 57 + bob; y++) {
        if (y === 57 + bob && (tx === 28 || tx === 43)) continue;
        px(buf, tx, y, y <= 52 + bob ? BONE[2] : BONE[3]);
        px(buf, tx + 1, y, y <= 52 + bob ? BONE[1] : BONE[2]);
        // Dark tooth gap separator
        if (tx < 43) px(buf, tx + 2, y, K);
      }
    }
    merge(K);

    // Subtle dark smile seam above teeth
    for (let x = 27; x <= 45; x++) {
      px(main, x, 50 + bob, K);
    }

    // Angry slanted dark eye sockets
    for (const side of [-1, 1]) {
      const ecx = 36 + side * 7.2;
      const ecy = 39 + bob;
      for (let y = Math.round(ecy - 5); y <= Math.round(ecy + 5); y++) {
        for (let x = Math.round(ecx - 5.5); x <= Math.round(ecx + 5.5); x++) {
          // Angry inward downward brow slant
          const slant = (x - ecx) * (-side) * 0.42;
          const dx = (x - ecx) / 4.8;
          const dy = (y - (ecy + slant)) / 4.2;
          if (dx * dx + dy * dy <= 1.0) {
            px(main, x, y, K);
          }
        }
      }
    }

    // Triangular nasal cavity
    for (let y = 43 + bob; y <= 48 + bob; y++) {
      const hw = Math.round(((y - (43 + bob)) / 5) * 2.6);
      for (let x = 36 - hw; x <= 36 + hw; x++) {
        if (y === 48 + bob && x === 36) continue;
        px(main, x, y, K);
      }
    }

    // Glowing ominous crimson eyes pulsing smoothly
    const flare = Math.sin(f * Math.PI * 2 / 36);
    const bright = flare > 0.35;
    for (const side of [-1, 1]) {
      const ecx = 36 + side * 7.2;
      const ecy = 39 + bob;
      for (let y = -2; y <= 2; y++) {
        for (let x = -2; x <= 2; x++) {
          const d = Math.hypot(x, y);
          if (d > (bright ? 2.6 : 2.1)) continue;
          let ei = 1;
          if (d < 0.9) ei = bright ? 4 : 3;
          else if (d < 1.7) ei = bright ? 3 : 2;
          else ei = bright ? 2 : 1;
          px(main, Math.round(ecx + x), Math.round(ecy + y), EYE[ei]);
        }
      }
      // Sharp menacing horizontal glint when eye peaks
      if (flare > 0.55) {
        px(main, Math.round(ecx - 3), Math.round(ecy), EYE[2]);
        px(main, Math.round(ecx + 3), Math.round(ecy), EYE[2]);
        px(main, Math.round(ecx - 4), Math.round(ecy), EYE[1]);
        px(main, Math.round(ecx + 4), Math.round(ecy), EYE[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    buf.fill(0);

    const bob = Math.round(Math.sin(f * Math.PI * 2 / 36) * 1.1);
    drawAura(f);
    drawHorns(bob);
    drawSkull(bob, f);
    drawCrown(bob, f);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_boss_skull_16bit;
},
function(){
const gui_treasure_radar_16bit = (() => {
  // 宝の地図印 16bit (36コマ)
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const layer = new Uint32Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c32("#2a191b");
  const PARCH = [c32("#8c613a"), c32("#bd8c55"), c32("#e0b879"), c32("#f5d9a4"), c32("#fff0cb")];
  const WOOD = [c32("#4d2515"), c32("#7d4021"), c32("#b06233")];
  const INK = c32("#5c3a21");
  const SEA = c32("#7ea7b8");
  const LAND = c32("#6a8a52");
  const RED = [c32("#6e0f1c"), c32("#b51828"), c32("#ed3238"), c32("#ff7869"), c32("#fff4e6")];
  const RING = [c32("#ffbd42"), c32("#fff2a8")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) main[i] = edge;
      }
    }
    layer.fill(0);
  }

  function drawScroll() {
    // Softly unrolled antique parchment body
    for (let y = 14; y <= 57; y++) {
      const wave = Math.sin(y * 0.22) * 1.1;
      const xl = Math.round(13 + wave);
      const xr = Math.round(58 + wave * 0.8);
      for (let x = xl; x <= xr; x++) {
        // Subtle aged edge nicks
        if ((y === 27 && x === xl) || (y === 44 && x === xr)) continue;
        // Parchment shading: bright center-left, darker aged border & top/bottom roll shadows
        const u = (x - xl) / (xr - xl);
        const v = (y - 14) / 43;
        let pi = 3;
        if (v < 0.1 || v > 0.88) pi = 1;
        else if (u < 0.08 || u > 0.92) pi = 1;
        else if (u < 0.16 || u > 0.84 || v < 0.16 || v > 0.8) pi = 2;
        else if (u < 0.65 && v < 0.65) pi = 4;
        else pi = 3;
        // Subtle paper fiber speckles
        if (((x * 13 + y * 29) % 47) === 0 && pi > 1) pi -= 1;
        put(layer, x, y, PARCH[pi]);
      }
    }
    flush(K);

    // Painted map geography landmarks (tiny ocean corner, island hill lines, tiny tree dots)
    for (let y = 39; y <= 51; y++) {
      for (let x = 18; x <= 32; x++) {
        if ((x - 18) + (51 - y) * 1.2 < 14 && ((y % 4 === 0 && x % 5 < 3) || (y % 4 === 2 && (x + 2) % 5 < 3))) {
          put(main, x, y, SEA);
        }
      }
    }
    // Tiny hand-drawn mountain peaks on upper-left
    const peaks = [[23, 27], [28, 25], [33, 28]];
    for (const [px0, py0] of peaks) {
      put(main, px0, py0, INK);
      put(main, px0 - 1, py0 + 1, INK);
      put(main, px0 + 1, py0 + 1, INK);
      put(main, px0 - 2, py0 + 2, INK);
      put(main, px0 + 2, py0 + 2, INK);
      put(main, px0 - 1, py0 + 2, PARCH[2]);
      put(main, px0, py0 + 1, PARCH[4]);
    }
    // Tiny green tree cluster mid-left
    for (const [tx, ty] of [[21, 35], [24, 34], [48, 43], [51, 45]]) {
      put(main, tx, ty, LAND);
      put(main, tx + 1, ty, LAND);
      put(main, tx, ty - 1, LAND);
      put(main, tx, ty + 1, INK);
    }
    // Decorative compass star in lower-right corner
    const rx = 50, ry = 49;
    put(main, rx, ry, INK);
    put(main, rx - 1, ry, INK); put(main, rx + 1, ry, INK);
    put(main, rx, ry - 1, INK); put(main, rx, ry + 1, INK);
    put(main, rx, ry - 2, RED[1]); put(main, rx, ry + 2, INK);
    put(main, rx - 2, ry, INK); put(main, rx + 2, ry, INK);

    // Top rolled scroll cylinder
    for (let y = 9; y <= 17; y++) {
      for (let x = 8; x <= 63; x++) {
        const isCap = x <= 11 || x >= 60;
        const dy = y - 13;
        if (isCap) {
          if (Math.abs(dy) > 3 && (x === 8 || x === 63)) continue;
          const wi = dy < -1 ? 2 : dy > 1 ? 0 : 1;
          put(layer, x, y, WOOD[wi]);
        } else {
          const pi = dy <= -2 ? 4 : dy <= 0 ? 3 : dy <= 2 ? 2 : 0;
          put(layer, x, y, PARCH[pi]);
        }
      }
    }
    // Spiral curl cue at left/right roll mouths
    put(layer, 12, 13, PARCH[0]); put(layer, 13, 12, PARCH[0]);
    put(layer, 59, 13, PARCH[0]); put(layer, 58, 12, PARCH[0]);
    flush(K);

    // Bottom rolled scroll cylinder
    for (let y = 54; y <= 62; y++) {
      for (let x = 9; x <= 63; x++) {
        const isCap = x <= 12 || x >= 60;
        const dy = y - 58;
        if (isCap) {
          if (Math.abs(dy) > 3 && (x === 9 || x === 63)) continue;
          const wi = dy < -1 ? 2 : dy > 1 ? 0 : 1;
          put(layer, x, y, WOOD[wi]);
        } else {
          const pi = dy <= -2 ? 4 : dy <= 0 ? 3 : dy <= 2 ? 2 : 0;
          put(layer, x, y, PARCH[pi]);
        }
      }
    }
    put(layer, 13, 58, PARCH[0]); put(layer, 14, 57, PARCH[0]);
    put(layer, 59, 58, PARCH[0]); put(layer, 58, 57, PARCH[0]);
    flush(K);
  }

  function drawRoute(f) {
    // Winding dotted treasure route heading from lower-left to center-right X
    const pts = [
      [21, 47], [24, 44], [27, 42], [31, 42],
      [35, 44], [38, 42], [39, 38], [40, 34]
    ];
    const active = Math.floor((f / 36) * (pts.length + 4)) % (pts.length + 4);
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const lit = i === active || i === active - 1;
      const c = lit ? RED[2] : INK;
      put(main, x, y, c);
      put(main, x + 1, y, c);
      put(main, x, y + 1, lit ? RED[3] : c);
    }
  }

  function drawRedX(f) {
    // Pulsing golden target halo ring around the X mark
    const cx = 42, cy = 28;
    const pulse = (f % 18) / 18;
    const hr = 7.5 + pulse * 6.5;
    if (pulse < 0.85) {
      const steps = 40;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const rx = Math.round(cx + Math.cos(a) * hr);
        const ry = Math.round(cy + Math.sin(a) * hr * 0.92);
        put(main, rx, ry, pulse < 0.35 ? RING[1] : RING[0]);
      }
    }

    // Thick 3D beveled red X mark that gently throbs in size
    const throb = Math.sin(f * Math.PI * 2 / 18);
    const arm = throb > 0.45 ? 8.2 : 7.0;
    const thick = throb > 0.45 ? 2.5 : 2.1;

    for (let y = cy - 11; y <= cy + 11; y++) {
      for (let x = cx - 11; x <= cx + 11; x++) {
        const dx = x - cx, dy = y - cy;
        // Distance to diagonal y = x and y = -x
        const d1 = Math.abs(dx - dy) / Math.SQRT2;
        const d2 = Math.abs(dx + dy) / Math.SQRT2;
        const along1 = Math.abs(dx + dy) / Math.SQRT2;
        const along2 = Math.abs(dx - dy) / Math.SQRT2;
        const in1 = d1 <= thick && along1 <= arm;
        const in2 = d2 <= thick && along2 <= arm;
        if (!in1 && !in2) continue;

        let ri = 2;
        if (dx < 0 && dy < 0) ri = throb > 0.55 ? 4 : 3;
        else if (dx > 2 || dy > 2) ri = 1;
        else if (Math.hypot(dx, dy) < 2.2 && throb > 0.25) ri = 4;
        else ri = 2;
        // Crisp dark bevel bottom edge
        if (dy > 0 && ((in1 && dx - dy < -thick + 1.0) || (in2 && dx + dy > thick - 1.0))) ri = 0;
        put(layer, x, y, RED[ri]);
      }
    }
    flush(K);

    // Corner glint star on X peak during bright pulse
    if (throb > 0.4) {
      const r = throb > 0.8 ? 3 : 2;
      const sx = cx - 6, sy = cy - 6;
      put(main, sx, sy, RED[4]);
      for (let k = 1; k <= r; k++) {
        put(main, sx - k, sy, RING[1]);
        put(main, sx + k, sy, RING[1]);
        put(main, sx, sy - k, RING[1]);
        put(main, sx, sy + k, RING[1]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    layer.fill(0);

    drawScroll();
    drawRoute(f);
    drawRedX(f);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_treasure_radar_16bit;
},
function(){
const gui_exp_orb_16bit = (() => {
  // 経験値オーブ 16bit (48コマ)
  const N = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#13261d");
  const ORB = [hx("#164a2e"), hx("#268236"), hx("#52c437"), hx("#a4f046"), hx("#e0ff85"), hx("#ffffeb")];
  const TAIL = [hx("#1f6b33"), hx("#49ba3e"), hx("#a8f255"), hx("#ebff9e")];
  const GOLD = [hx("#ffd94d"), hx("#fffbe0")];

  function px(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) base[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) base[i] = edge;
      }
    }
    layer.fill(0);
  }

  function drawTail(cx, cy, f) {
    // Flowing curved comet ribbon tail sweeping down-left from the orb
    const t = (f / 48) * Math.PI * 2;
    const segs = 28;
    for (let s = segs; s >= 0; s--) {
      const u = s / segs; // 0 near orb, 1 at tail tip
      const tx = cx - u * 27;
      const ty = cy + u * 22 + Math.sin(u * 4.5 - t) * 4.2 * u;
      const rad = (1 - u * 0.85) * 9.5;
      if (rad < 0.7) continue;
      for (let dy = -rad; dy <= rad; dy += 0.5) {
        for (let dx = -rad; dx <= rad; dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const norm = d / rad;
          let ti = 0;
          if (u < 0.35 && norm < 0.5) ti = 3;
          else if (norm < 0.48 && u < 0.72) ti = 2;
          else if (norm < 0.78) ti = 1;
          else ti = 0;
          // Crisp sparkle breaks near tail tip
          if (u > 0.78 && (Math.floor(dx + dy + s) % 2 === 0)) continue;
          px(layer, Math.round(tx + dx), Math.round(ty + dy), TAIL[ti]);
        }
      }
    }
    flush(K);

    // Trailing light droplet flecks drifting behind the comet ribbon
    for (let i = 0; i < 6; i++) {
      const u = ((f / 48 + i / 6) % 1);
      const sx = Math.round(cx - 10 - u * 23 + Math.cos(i * 2.1) * 3);
      const sy = Math.round(cy + 8 + u * 21 + Math.sin(u * 6 + i) * 3.5);
      if (sx > 4 && sx < N - 5 && sy > 4 && sy < N - 5) {
        px(base, sx, sy, u < 0.4 ? ORB[4] : ORB[3]);
        if (u < 0.35) px(base, sx + 1, sy, ORB[2]);
      }
    }
  }

  function drawOrbitMotes(cx, cy, f, isFront) {
    for (let i = 0; i < 3; i++) {
      const a = (f / 48) * Math.PI * 2 + i * (Math.PI * 2 / 3);
      const sa = Math.sin(a);
      if (isFront ? sa <= 0 : sa > 0) continue;
      const rx = 20, ry = 7.5;
      // Tilt orbit diagonal slightly
      const ox = Math.cos(a) * rx;
      const oy = sa * ry;
      const mx = Math.round(cx + ox * 0.92 - oy * 0.38);
      const my = Math.round(cy + ox * 0.38 + oy * 0.92);
      if (mx < 4 || mx > N - 5 || my < 4 || my > N - 5) continue;
      px(base, mx, my, GOLD[1]);
      if (sa > 0.25 || i === 0) {
        px(base, mx - 1, my, GOLD[0]);
        px(base, mx + 1, my, GOLD[0]);
        px(base, mx, my - 1, GOLD[0]);
        px(base, mx, my + 1, GOLD[0]);
      }
    }
  }

  function drawOrb(cx, cy, f) {
    const pulse = Math.sin(f * Math.PI * 2 / 24);
    const rx = 14.2 + pulse * 0.9;
    const ry = 14.2 - pulse * 0.7;

    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(1 - d2);

        // Translucent glowing emerald-lime gem orb lighting
        const l = -0.45 * dx - 0.55 * dy + 0.65 * z;
        let oi = 2;
        if (d > 0.86) {
          // Rim glow bounce on lower-right edge
          oi = (dx > 0.2 && dy > 0.2) ? 3 : 0;
        } else if (l > 0.88) oi = 4;
        else if (l > 0.56) oi = 3;
        else if (l > 0.2) oi = 2;
        else oi = 1;

        // Luminous warm pulsing core near center
        if (d < 0.36 + pulse * 0.06) oi = 5;
        else if (d < 0.54 + pulse * 0.05 && oi < 4) oi = 4;

        // Crisp curved glossy glass highlight on upper-left quadrant
        const hl = Math.hypot((dx + 0.38) / 0.28, (dy + 0.42) / 0.19);
        if (hl < 1.0) oi = 5;
        if (Math.hypot(dx + 0.12, dy + 0.62) < 0.1) oi = 5;

        // Secondary subtle bounce dot on bottom right
        if (Math.hypot(dx - 0.42, dy - 0.45) < 0.13) oi = 4;

        px(layer, x, y, ORB[oi]);
      }
    }
    flush(K);

    // Floating crisp inner/outer twinkle sparkle
    const st = f % 24;
    if (st < 8) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0][st];
      const sx = Math.round(cx + 10), sy = Math.round(cy - 10);
      px(base, sx, sy, ORB[5]);
      for (let k = 1; k <= r; k++) {
        px(base, sx - k, sy, ORB[4]);
        px(base, sx + k, sy, ORB[4]);
        px(base, sx, sy - k, ORB[4]);
        px(base, sx, sy + k, ORB[4]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    layer.fill(0);

    const bob = Math.sin(f * Math.PI * 2 / 48) * 2.2;
    const cx = 42;
    const cy = 26 + bob;

    drawTail(cx, cy, f);
    drawOrbitMotes(cx, cy, f, false);
    drawOrb(cx, cy, f);
    drawOrbitMotes(cx, cy, f, true);

    dst.set(base);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_exp_orb_16bit;
},
function(){
const gui_level_star_16bit = (() => {
  // ランク星メダル 16bit (48コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c32("#26151c");
  const RIB = [c32("#5c0d1f"), c32("#99192e"), c32("#d42e3b"), c32("#ff6363")];
  const GOLD = [c32("#6b2f0c"), c32("#a85414"), c32("#e0911f"), c32("#ffc833"), c32("#ffeb78"), c32("#fffbe3")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function drawRibbon() {
    // Classic folded crimson satin V-ribbon with gold edge stripes
    for (let y = 8; y <= 28; y++) {
      const t = (y - 8) / 20;
      // Left strap angles from (17,8) toward (31,26)
      const lx = 17 + t * 14;
      const rx = 51 - t * 14;
      const hw = 6.2 - t * 0.9;
      for (const side of [-1, 1]) {
        const cx = side < 0 ? lx : rx;
        for (let u = -hw; u <= hw; u += 0.5) {
          const x = Math.round(cx + u);
          const isStripe = Math.abs(Math.abs(u) - (hw - 1.5)) < 0.7;
          if (isStripe) {
            put(buf, x, y, y < 18 ? GOLD[4] : GOLD[2]);
          } else {
            let ri = 2;
            if (side < 0) ri = u < -1.5 ? 3 : u > 2 ? 1 : 2;
            else ri = u < -1.5 ? 2 : u > 2 ? 0 : 1;
            if (y <= 10) ri = Math.min(3, ri);
            if (y >= 24) ri = Math.max(0, ri - 1);
            put(buf, x, y, RIB[ri]);
          }
        }
      }
    }
    flush(K);

    // Small ornate brass mounting clasp / loop bar at bottom of ribbon
    for (let y = 24; y <= 28; y++) {
      for (let x = 28; x <= 40; x++) {
        if ((y === 24 || y === 28) && (x === 28 || x === 40)) continue;
        const gi = y === 24 ? 4 : y === 25 ? 3 : y === 27 ? 1 : 0;
        put(buf, x, y, GOLD[gi]);
      }
    }
    flush(K);
  }

  function drawStarMedal(tilt, f) {
    // Pivot slightly below clasp so star swings naturally!
    const px = 34, py = 27;
    const scx = 34 + Math.sin(tilt) * 14;
    const scy = 42 + (1 - Math.cos(tilt)) * 3;
    const outerR = 20.5;
    const innerR = 9.0;
    const gleam = ((f % 48) / 48) * 68 - 18;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    for (let y = 21; y <= 63; y++) {
      for (let x = 11; x <= 57; x++) {
        // Inverse rotate around star center
        const rx = (x - scx) * ca + (y - scy) * sa;
        const ry = -(x - scx) * sa + (y - scy) * ca;

        // 5-pointed star polygon distance (polar radius test)
        const ang = Math.atan2(ry, rx) + Math.PI / 2;
        const step = Math.PI * 2 / 5;
        const mod = ((ang % step) + step) % step;
        const half = step / 2;
        const frac = Math.abs(mod - half) / half;
        // True straight-edged star polygon radius interpolation
        const theta = (1 - frac) * half;
        const rEdge = (outerR * innerR * Math.sin(half)) /
          Math.max(0.01, innerR * Math.sin(half - theta) + outerR * Math.sin(theta));
        const d = Math.hypot(rx, ry);
        if (d > rEdge) continue;

        // Crisp 10-facet embossed gold star medal shading from center to every tip
        const sector = Math.floor((((ang + Math.PI * 2) % (Math.PI * 2)) / half));
        const isLitHalf = sector % 2 === 0;
        let gi;
        if (sector === 0 || sector === 9 || sector === 8) gi = isLitHalf ? 4 : 2;
        else if (sector === 1 || sector === 2) gi = isLitHalf ? 4 : 1;
        else if (sector === 3 || sector === 4) gi = isLitHalf ? 3 : 1;
        else if (sector === 5 || sector === 6) gi = isLitHalf ? 2 : 0;
        else gi = isLitHalf ? 5 : 2;
        // Raised specular bevel ridge right along outer perimeter
        if (rEdge - d < 1.6) {
          gi = (-rx * 0.5 - ry * 0.7) > 0 ? 5 : 0;
        } else if (d < 3.4 && isLitHalf && ry < 1) {
          gi = Math.max(gi, 4);
        }
        // Bright specular gleam band sweeping across star face
        const band = rx * 0.78 + ry * 0.62 + 18;
        if (Math.abs(band - gleam) < 3.0 && gi >= 1) gi = 5;
        else if (Math.abs(band - gleam) < 5.2 && gi >= 2) gi = Math.max(gi, 4);

        put(buf, x, y, GOLD[gi]);
      }
    }
    flush(K);

    // Subtle brass jump ring connecting clasp to top star point
    const ringX = Math.round(px + (scx - px) * 0.15);
    put(main, ringX, py + 1, GOLD[4]);
    put(main, ringX - 1, py + 1, GOLD[2]);
    put(main, ringX + 1, py + 1, GOLD[1]);
  }

  function sparkle(x, y, r) {
    if (r < 1) return;
    put(buf, x, y, GOLD[5]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD[3] : GOLD[5];
      put(buf, x - k, y, c);
      put(buf, x + k, y, c);
      put(buf, x, y - k, c);
      put(buf, x, y + k, c);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf.fill(0);

    const tilt = Math.sin(f * Math.PI * 2 / 48) * 0.11;
    drawRibbon();
    drawStarMedal(tilt, f);

    const s1 = f % 24;
    if (s1 < 9) sparkle(51, 31, [0, 1, 2, 3, 3, 2, 1, 0, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 8) sparkle(16, 48, [0, 1, 2, 3, 2, 1, 0, 0][s2]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_level_star_16bit;
},
function(){
const gui_hp_heart_full_16bit = (() => {
  // 満タンハート 16bit (36コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const px32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = px32("#29101d");
  const RED = [
    px32("#5e0d24"),
    px32("#99142b"),
    px32("#d62231"),
    px32("#f74040"),
    px32("#ff786b"),
    px32("#ffc2bf"),
    px32("#fff7f7")
  ];
  const GOLD = [px32("#ffcf61"), px32("#fff8d6")];

  function plot(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) base[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) base[i] = edge;
      }
    }
    buf.fill(0);
  }

  // Classic plump 16bit RPG heart: twin round upper lobes + smooth tapered V belly
  function insideHeart(u, v) {
    // u in [-1.1, 1.1], v in [-0.95, 1.0] (positive down)
    const ax = Math.abs(u);
    // Upper twin lobes
    if (v <= -0.1) {
      return Math.hypot(ax - 0.45, v + 0.34) <= 0.52;
    }
    // Lower smoothly curved tapering tip down to v = 0.92
    if (v <= 0.92) {
      const t = (v + 0.1) / 1.02;
      const hw = 0.955 * Math.pow(1 - t, 0.88) + 0.08 * Math.sin(t * Math.PI);
      return ax <= hw;
    }
    return false;
  }

  function drawHeart(scale, bobY, shineShift, beatBright) {
    const cx = 34;
    const cy = 35 + bobY;
    const rx = 23.2 * scale;
    const ry = 23.5 * scale;

    for (let y = 7; y <= 62; y++) {
      for (let x = 7; x <= 61; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (!insideHeart(u, v)) continue;

        const edge = !insideHeart(u + 0.08, v) || !insideHeart(u - 0.08, v) ||
          !insideHeart(u, v + 0.08) || !insideHeart(u, v - 0.08);
        const deepRim = !insideHeart(u + 0.14, v) || !insideHeart(u - 0.14, v) ||
          !insideHeart(u, v + 0.14) || !insideHeart(u, v - 0.14);

        let ri = 3;
        const light = -0.45 * u - 0.58 * v + 0.28;
        if (light > 0.65) ri = 4;
        else if (light > 0.12) ri = 3;
        else if (light > -0.28) ri = 2;
        else ri = 1;

        // Lush deep inner shadow rim on right and lower cheeks
        if (deepRim && (v > 0.18 || u > 0.42)) ri = Math.min(ri, 1);
        if (edge && (v > 0.32 || u > 0.52)) ri = 0;

        // Soft warm reflected coral bounce arc on lower-left curve
        if (deepRim && !edge && u < -0.18 && v > 0.15 && v < 0.68) ri = 4;

        // Pulse brightening on heartbeat peak
        if (beatBright && ri >= 2 && ri <= 3) ri += 1;

        // Glossy curved jelly highlight on upper-left lobe + tiny droplet speck
        const h1 = Math.hypot((u + 0.44) / 0.23, (v + 0.38) / 0.16);
        const h2 = Math.hypot((u + 0.22) / 0.09, (v + 0.49) / 0.07);
        const h3 = Math.hypot((u - 0.44) / 0.13, (v + 0.38) / 0.09);
        if (h1 < 1.0) ri = h1 < 0.65 ? 6 : 5;
        else if (h2 < 1.0) ri = 6;
        else if (h3 < 1.0) ri = beatBright ? 6 : 4;

        // Diagonal subtle sheen ribbon sliding cleanly during beat
        if (shineShift > -1.5 && shineShift < 1.5) {
          const band = u * 0.8 + v * 0.65 - shineShift;
          if (Math.abs(band) < 0.11 && ri >= 2 && ri < 5) ri = 5;
        }

        plot(buf, x, y, RED[ri]);
      }
    }
    flush(K);
  }

  function spark(x, y, r) {
    if (r < 1) return;
    plot(buf, x, y, GOLD[1]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? GOLD[0] : GOLD[1];
      plot(buf, x - k, y, col);
      plot(buf, x + k, y, col);
      plot(buf, x, y - k, col);
      plot(buf, x, y + k, col);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    base.fill(0);
    buf.fill(0);

    // Classic energetic double-beat ("lub-dub") heartbeat loop!
    const scales = [
      1.00, 1.02, 1.07, 1.11, 1.09, 1.04, 1.00, 0.98, 1.00,
      1.04, 1.07, 1.04, 1.00, 0.99, 0.99, 1.00, 1.00, 1.00,
      1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00,
      1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 0.99, 0.99
    ];
    const sc = scales[f];
    const bobY = Math.round(Math.sin(f * Math.PI * 2 / 36) * 1.1 - (sc - 1.0) * 6);
    const beatBright = f === 3 || f === 4 || f === 10;
    const shineShift = f >= 14 && f <= 30 ? -1.4 + (f - 14) / 16 * 2.8 : -9;

    drawHeart(sc, bobY, shineShift, beatBright);

    if (f >= 2 && f <= 10) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0][f - 2];
      spark(16, 15, r);
    }
    if (f >= 9 && f <= 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][f - 9];
      spark(52, 20, r);
    }

    dst.set(base);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_hp_heart_full_16bit;
},
function(){
const gui_mp_mana_drop_16bit = (() => {
  // 魔力しずく 16bit (48コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c32("#13152e");
  const BLUE = [
    c32("#0f2459"),
    c32("#18459e"),
    c32("#2675d9"),
    c32("#4fb0ff"),
    c32("#99e1ff"),
    c32("#e6fcff"),
    c32("#ffffff")
  ];
  const GOLD = [c32("#78dfff"), c32("#e6fcff")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  // Smooth plump teardrop half-width at normalized height t in [0..1] (0 = top tip, 1 = bottom)
  function dropHalfW(t) {
    if (t <= 0 || t >= 1) return -1;
    return 20.5 * Math.pow(Math.sin(t * Math.PI), 0.72) * Math.pow(t, 0.56);
  }

  function drawDrop(bob, f) {
    const topY = 9 + bob;
    const botY = 58 + bob;
    const H = botY - topY;
    const tWave = (f / 48) * Math.PI * 2;

    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      const t = (y - topY) / H;
      const hw = dropHalfW(t);
      if (hw < 0) continue;
      // Subtle graceful tip lean
      const lean = Math.pow(1 - t, 2.2) * 1.4;
      const cx = 34 + lean;

      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw); // -1..1
        const edgeDist = Math.min(1 - Math.abs(u), Math.min(t, 1 - t) * 2.5);

        // Jewel-like multi-faceted translucent shading
        let bi = 2;
        const light = -0.45 * u - 0.52 * (t - 0.5) + 0.25;
        if (light > 0.65) bi = 4;
        else if (light > 0.3) bi = 3;
        else if (light > -0.1) bi = 2;
        else bi = 1;

        // Crisp deep blue perimeter bevel
        if (edgeDist < 0.14 && (u > 0.25 || t > 0.75)) bi = 0;
        else if (edgeDist < 0.1 && u < 0) bi = Math.max(bi, 3);

        // Swirling inner magical glow core undulating smoothly
        const swirlY = 0.62 + Math.sin(u * 2.8 - tWave) * 0.08 + Math.cos(tWave) * 0.03;
        const swirlDist = Math.hypot(u * 0.9, (t - swirlY) * 2.3);
        if (swirlDist < 0.34) bi = 5;
        else if (swirlDist < 0.55 && bi < 4) bi = 4;

        // Lower-right bright cyan caustic bounce glow (jewel refraction!)
        if (t > 0.7 && t < 0.9 && u > -0.25 && u < 0.65 && edgeDist < 0.32 && edgeDist > 0.08) {
          bi = Math.max(bi, 4);
          if (Math.abs(u - 0.22) < 0.22 && t > 0.77 && t < 0.85) bi = 5;
        }

        // Upper-left glossy curved white glass specular reflection
        const hl = Math.hypot((u + 0.42) / 0.24, (t - 0.56) / 0.17);
        if (hl < 1.0) bi = hl < 0.68 ? 6 : 5;
        if (Math.hypot((u + 0.28) / 0.14, (t - 0.34) / 0.07) < 1.0) bi = 6;
        if (Math.hypot((u + 0.12) / 0.10, (t - 0.22) / 0.05) < 1.0) bi = 5;

        // Tiny glowing magic bubbles rising inside the drop
        for (let i = 0; i < 3; i++) {
          const bt = ((f / 48 + i * 0.33) % 1);
          const bx = -0.35 + i * 0.32 + Math.sin(bt * Math.PI * 2 + i) * 0.1;
          const by = 0.84 - bt * 0.48;
          if (Math.hypot((u - bx) * 2.1, (t - by) * 4.5) < (i === 1 ? 0.2 : 0.16)) {
            bi = Math.min(6, Math.max(bi, 5));
          }
        }

        put(buf, x, y, BLUE[bi]);
      }
    }
    flush(K);
  }

  function drawSpark(x, y, r) {
    if (r < 1) return;
    put(buf, x, y, GOLD[1]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? GOLD[0] : GOLD[1];
      put(buf, x - k, y, col);
      put(buf, x + k, y, col);
      put(buf, x, y - k, col);
      put(buf, x, y + k, col);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf.fill(0);

    const bob = Math.sin(f * Math.PI * 2 / 48) * 2.4;
    drawDrop(bob, f);

    const s1 = f % 24;
    if (s1 < 9) drawSpark(53, 24 + Math.round(bob * 0.5), [0, 1, 2, 3, 2, 2, 1, 0, 0][s1]);
    const s2 = (f + 12) % 24;
    if (s2 < 8) drawSpark(15, 42 + Math.round(bob * 0.4), [0, 1, 2, 2, 1, 1, 0, 0][s2]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return gui_mp_mana_drop_16bit;
},
function(){
const fx_sparkle_gold_16bit = (() => {
  // 金のきらめき 16bit (36コマ)
  const N = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#4f2512");
  const GOLD = [hx("#a35412"), hx("#db8a1a"), hx("#ffc733"), hx("#ffe978"), hx("#fffbe3")];

  function px(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    layer.fill(0);
  }

  // Faceted plump 4-point sparkle star with sharp graceful rays
  function drawFourStar(cx, cy, r, fat) {
    if (r < 1.2) return;
    const x0 = Math.round(cx - r - 1), x1 = Math.round(cx + r + 1);
    const y0 = Math.round(cy - r - 1), y1 = Math.round(cy + r + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy);
        // Classic concave diamond astroid equation tuned for chunky 16bit stars
        const p = Math.pow(dx / r, fat) + Math.pow(dy / r, fat);
        if (p > 1.0) continue;

        const d = Math.hypot(dx, dy) / r;
        const rawDx = x - cx, rawDy = y - cy;
        let gi = 2;
        if (d < 0.22) gi = 4;
        else if (d < 0.45) gi = (rawDx <= 0 && rawDy <= 0) ? 4 : 3;
        else if (rawDx < 0 || rawDy < 0) gi = d < 0.72 ? 3 : 2;
        else gi = d < 0.65 ? 2 : 1;
        // Faceted ray spine highlight
        if ((dx <= 0.6 || dy <= 0.6) && d < 0.85) gi = Math.max(gi, 3);
        if ((dx <= 0.5 || dy <= 0.5) && (rawDx <= 0 && rawDy <= 0)) gi = 4;
        if (d > 0.86 && rawDx > 0 && rawDy > 0) gi = 0;

        px(layer, x, y, GOLD[gi]);
      }
    }
    flush(K);
  }

  function drawMote(x, y, size) {
    const ix = Math.round(x), iy = Math.round(y);
    if (size >= 2) {
      px(layer, ix, iy, GOLD[4]);
      px(layer, ix - 1, iy, GOLD[2]);
      px(layer, ix + 1, iy, GOLD[2]);
      px(layer, ix, iy - 1, GOLD[3]);
      px(layer, ix, iy + 1, GOLD[1]);
      flush(K);
    } else if (size >= 1) {
      px(layer, ix, iy, GOLD[4]);
      px(layer, ix + 1, iy, GOLD[2]);
      px(layer, ix, iy + 1, GOLD[2]);
      flush(K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    layer.fill(0);

    const t = (f / 36) * Math.PI * 2;

    // Gentle expanding golden light dust particles blooming outward from center
    const motes = [
      { ang: 0.4, r0: 12, span: 11, ph: 0 },
      { ang: 1.5, r0: 11, span: 11, ph: 6 },
      { ang: 2.6, r0: 12, span: 12, ph: 12 },
      { ang: 3.7, r0: 11, span: 11, ph: 18 },
      { ang: 4.8, r0: 12, span: 11, ph: 24 },
      { ang: 5.7, r0: 11, span: 11, ph: 30 },
    ];
    for (const m of motes) {
      const u = ((f + m.ph) % 36) / 36;
      const dist = m.r0 + u * m.span;
      const mx = 34 + Math.cos(m.ang) * dist;
      const my = 34 + Math.sin(m.ang) * dist;
      const sz = u < 0.15 ? 1 : u < 0.65 ? 2 : u < 0.9 ? 1 : 0;
      if (sz > 0) drawMote(mx, my, sz);
    }

    // Small & medium alternating satellite 4-point stars
    const rSat1 = 8.6 + Math.sin(t + 1.2) * 3.0;
    const rSat2 = 7.8 + Math.sin(t + 3.8) * 2.8;
    const rSat3 = 6.4 + Math.sin(t + 5.2) * 2.4;
    const rSat4 = 5.8 + Math.sin(t + 2.4) * 2.0;

    drawFourStar(49, 19, rSat1, 0.52);
    drawFourStar(18, 47, rSat2, 0.52);
    drawFourStar(19, 20, rSat3, 0.54);
    drawFourStar(49, 48, rSat4, 0.54);

    // Grand central hero 4-point golden star pulsing smoothly
    const rMain = 16.5 + Math.sin(t * 2) * 2.6;
    drawFourStar(34, 34, rMain, 0.50);

    // Inner bright core diamond ring accent on peak bloom
    if (Math.sin(t * 2) > 0.3) {
      px(main, 27, 27, GOLD[4]);
      px(main, 41, 27, GOLD[3]);
      px(main, 27, 41, GOLD[3]);
      px(main, 41, 41, GOLD[2]);
    }

    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fx_sparkle_gold_16bit;
},
function(){
const fx_heal_hearts_16bit = (() => {
  // 回復ハート波 16bit (48コマ)
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c32("#3b1224");
  const PINK = [c32("#8f1e48"), c32("#d9386b"), c32("#ff7aa3"), c32("#ffc2d4"), c32("#fff5f8")];
  const RED = [c32("#6e0e25"), c32("#bd1e33"), c32("#f2444d"), c32("#ff948f"), c32("#fff5f5")];
  const MOTE = [c32("#ffdee9"), c32("#fffce8"), c32("#b8ffd9")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function inHeart(u, v) {
    const ax = Math.abs(u);
    if (v <= -0.1) return Math.hypot(ax - 0.45, v + 0.34) <= 0.52;
    if (v <= 0.92) {
      const t = (v + 0.1) / 1.02;
      const hw = 0.955 * Math.pow(1 - t, 0.88) + 0.08 * Math.sin(t * Math.PI);
      return ax <= hw;
    }
    return false;
  }

  function drawHeart(cx, cy, r, ramp) {
    if (r < 2.2) return;
    const rx = r * 1.04;
    const ry = r;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        if (!inHeart(u, v)) continue;
        const l = -0.45 * u - 0.62 * v + 0.35;
        let ci = l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.25 ? 1 : 0;
        // Glossy curved specular highlight on upper-left lobe
        if (r >= 5 && Math.hypot((u + 0.42) / 0.24, (v + 0.32) / 0.2) < 1.0) ci = 4;
        else if (r < 5 && u < -0.15 && v < -0.15) ci = 4;
        if (r >= 7 && Math.hypot((u - 0.38) / 0.16, (v + 0.3) / 0.13) < 1.0) ci = 3;
        put(buf, x, y, ramp[ci]);
      }
    }
    flush(K);
  }

  function drawSpark(x, y, r, col) {
    if (r < 1) return;
    put(buf, x, y, MOTE[1]);
    for (let k = 1; k <= r; k++) {
      put(buf, x - k, y, col);
      put(buf, x + k, y, col);
      put(buf, x, y - k, col);
      put(buf, x, y + k, col);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf.fill(0);

    // Rising gentle wave of 4 hearts staggered seamlessly across 48 frames
    const hearts = [
      { bx: 30, amp: 2.8, ph: 0, maxR: 12.2, ramp: RED, yBot: 53, yTop: 15 },
      { bx: 45, amp: -2.4, ph: 12, maxR: 9.0, ramp: PINK, yBot: 54, yTop: 18 },
      { bx: 19, amp: 2.2, ph: 24, maxR: 8.2, ramp: PINK, yBot: 51, yTop: 16 },
      { bx: 38, amp: -2.0, ph: 36, maxR: 6.8, ramp: RED, yBot: 55, yTop: 22 },
    ];

    // Sort back-to-front by size so larger foreground hearts read cleanly
    const ordered = hearts.map((h) => {
      const u = ((f + h.ph) % 48) / 48;
      // Smooth envelope keeping lush hearts visible across mid-flight
      const env = Math.sin(u * Math.PI);
      const r = h.maxR * (0.35 + 0.65 * Math.pow(env, 0.55));
      const cy = h.yBot - u * (h.yBot - h.yTop);
      const cx = h.bx + Math.sin(u * Math.PI * 2 + h.ph) * h.amp;
      return { cx, cy, r, ramp: h.ramp, u };
    }).sort((a, b) => a.r - b.r);

    // Soft glowing white/mint healing motes rising alongside the wave
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48;
      const sx = Math.round(14 + ((i * 19) % 40) + Math.sin(u * Math.PI * 2 + i) * 3);
      const sy = Math.round(57 - u * 45);
      const sr = u > 0.15 && u < 0.78 ? ((i % 2 === 0 && u > 0.3 && u < 0.65) ? 2 : 1) : 0;
      if (sr === 2) drawSpark(sx, sy, 2, i % 3 === 0 ? MOTE[2] : MOTE[0]);
      else if (sr === 1) {
        put(main, sx, sy, MOTE[1]);
        put(main, sx + 1, sy, MOTE[0]);
      }
    }

    // Subtle rising white halo arcs near bottom giving "healing wave" feel
    const waveU = (f % 24) / 24;
    const wy = Math.round(58 - waveU * 20);
    const wrx = 17 + waveU * 6;
    for (let i = 0; i < 20; i++) {
      const a = 0.25 + (i / 19) * (Math.PI - 0.5);
      const wx = Math.round(34 + Math.cos(a) * wrx);
      const wy2 = Math.round(wy + Math.sin(a) * 4.5);
      if (i % 2 === 0 && wy < 56 && wy > 38) {
        put(main, wx, wy2, waveU < 0.5 ? MOTE[1] : MOTE[2]);
      }
    }

    for (const h of ordered) {
      drawHeart(h.cx, h.cy, h.r, h.ramp);
    }

    // Foreground bright hero sparkle near center top
    const st = f % 24;
    if (st < 8) {
      drawSpark(50, 26, [0, 1, 2, 3, 2, 1, 0, 0][st], MOTE[0]);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fx_heal_hearts_16bit;
},
function(){
const fx_poison_bubbles_16bit = (() => {
  // 毒の泡 16bit (48コマ)
  const N = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const dst = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const hx = (s) => {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = hx("#1e0e29");
  const PURP = [hx("#31124f"), hx("#582085"), hx("#8c38bd"), hx("#c475f0"), hx("#f0ccff")];
  const TOXIC = [hx("#356e18"), hx("#68ba22"), hx("#b4f23d"), hx("#f0ff9e")];

  function px(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) arr[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    layer.fill(0);
  }

  function drawBubble(cx, cy, r, limeTint) {
    if (r < 2.2) return;
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;

        let col;
        if (limeTint) {
          // Eerie lime-green poison bubble with purple shadow edge
          if (d > 0.8) col = PURP[1];
          else if (dx > 0.28 && dy > 0.28) col = PURP[2];
          else if (d < 0.45 && dy > 0.05) col = TOXIC[1];
          else if (dy > 0.3) col = TOXIC[0];
          else col = TOXIC[2];
          // Glossy crescent highlight
          if (Math.hypot((dx + 0.42) / 0.28, (dy + 0.42) / 0.2) < 1.0) col = TOXIC[3];
          if (Math.hypot(dx + 0.14, dy + 0.62) < 0.13) col = TOXIC[3];
          // Subtle bottom purple bounce rim
          if (d > 0.65 && d < 0.82 && dy > 0.35) col = TOXIC[2];
        } else {
          // Deep glossy purple poison bubble with toxic green inner glow reflection
          if (d > 0.82) col = PURP[0];
          else if (dx > 0.32 && dy > 0.25) col = PURP[1];
          else if (dy > 0.32 && d > 0.5 && d < 0.8) col = TOXIC[2];
          else if (dy > 0.2 && d < 0.55) col = PURP[1];
          else col = PURP[2];
          if (d < 0.62 && dx < 0.15 && dy < 0.1) col = PURP[3];
          // Glossy upper-left specular spot
          if (Math.hypot((dx + 0.4) / 0.27, (dy + 0.42) / 0.19) < 1.0) col = PURP[4];
          if (Math.hypot(dx + 0.1, dy + 0.62) < 0.12) col = TOXIC[3];
        }
        px(layer, x, y, col);
      }
    }
    flush(K);
  }

  function drawPop(cx, cy, r, limeTint) {
    // Crisp cartoon bubble pop burst ring + flying droplets
    const col = limeTint ? TOXIC[2] : PURP[3];
    const hi = limeTint ? TOXIC[3] : PURP[4];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const sx = Math.round(cx + Math.cos(a) * r);
      const sy = Math.round(cy + Math.sin(a) * r);
      px(layer, sx, sy, i % 2 === 0 ? hi : col);
      if (i % 2 === 0) {
        px(layer, sx + Math.round(Math.cos(a)), sy + Math.round(Math.sin(a)), col);
      }
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    layer.fill(0);

    // Bubbling purple/toxic base puddle mist anchoring composition cleanly
    const puddleWave = Math.sin(f * Math.PI * 2 / 24);
    for (let y = 51; y <= 60; y++) {
      for (let x = 11; x <= 57; x++) {
        const dx = (x - 34) / (22 + puddleWave * 0.8);
        const dy = (y - 55.5) / 4.2;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        let col = PURP[0];
        if (d < 0.72) col = PURP[1];
        if (d < 0.45 && Math.sin(x * 0.4 + f * 0.2) > 0) col = TOXIC[1];
        if (d < 0.25 && y < 56) col = TOXIC[2];
        px(layer, x, y, col);
      }
    }
    flush(K);

    // 6 staggered rising poison bubbles growing -> wobbling -> popping!
    const specs = [
      { bx: 30, ph: 0, maxR: 12.0, rise: 36, lime: false },
      { bx: 47, ph: 10, maxR: 8.8, rise: 33, lime: true },
      { bx: 18, ph: 19, maxR: 8.0, rise: 31, lime: true },
      { bx: 40, ph: 28, maxR: 10.6, rise: 37, lime: false },
      { bx: 24, ph: 37, maxR: 6.8, rise: 28, lime: false },
      { bx: 52, ph: 43, maxR: 6.2, rise: 25, lime: true },
    ];

    for (const s of specs) {
      const u = ((f + s.ph) % 48) / 48;
      const cx = s.bx + Math.sin(u * Math.PI * 2 + s.ph) * 2.2;
      const cy = 53 - u * s.rise;
      if (u < 0.80) {
        // Swell smoothly with slight wobble before pop
        const grow = Math.min(1, u / 0.28);
        const swell = u > 0.65 ? 1 + (u - 0.65) * 1.1 : 1;
        const r = Math.max(2.2, s.maxR * (0.3 + 0.7 * grow) * swell);
        drawBubble(cx, cy, r, s.lime);
      } else if (u < 0.94) {
        const popU = (u - 0.80) / 0.14;
        drawPop(cx, cy, s.maxR * (0.85 + popU * 0.45), s.lime);
      }
    }

    dst.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fx_poison_bubbles_16bit;
},
function(){
const fx_sleep_zzz_16bit = (() => {
  // 眠りの泡雲 16bit (48コマ) - 文字なし
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  const c32 = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = c32("#2b3961");
  const CLOUD = [c32("#6f99cc"), c32("#a6d0f5"), c32("#d6efff"), c32("#ffffff")];
  const MOON = [c32("#d99c2b"), c32("#ffd859"), c32("#fff8cc")];
  const STAR = [c32("#80ccff"), c32("#ffe77a"), c32("#ffffff")];

  function put(arr, x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) main[i] = buf[i];
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) main[i] = edge;
      }
    }
    buf.fill(0);
  }

  function drawPuffCircle(cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        let ci = 2;
        if (dy > 0.45 || dx > 0.55) ci = 0;
        else if (dy > 0.08 || dx > 0.25) ci = 1;
        else if (dy < -0.25 && dx < 0.25) ci = 3;
        else ci = 2;
        put(buf, x, y, CLOUD[ci]);
      }
    }
  }

  // Fluffy multi-lobed mini cloud drifting diagonally upward-right
  function drawCloudPuff(cx, cy, scale, isCluster) {
    if (scale < 0.22) return;
    if (!isCluster) {
      drawPuffCircle(cx, cy, 4.8 * scale);
    } else {
      const rMain = 7.6 * scale;
      const rSide = 5.4 * scale;
      drawPuffCircle(cx - 5.2 * scale, cy + 1.4 * scale, rSide);
      drawPuffCircle(cx + 5.0 * scale, cy + 1.8 * scale, rSide * 0.92);
      drawPuffCircle(cx + 1.6 * scale, cy - 3.0 * scale, rSide * 0.85);
      drawPuffCircle(cx - 0.8 * scale, cy - 0.5 * scale, rMain);
      // Soft flat rounded underside blend
      for (let x = Math.round(cx - 8 * scale); x <= Math.round(cx + 8 * scale); x++) {
        for (let y = Math.round(cy + 1 * scale); y <= Math.round(cy + 4.8 * scale); y++) {
          if (Math.hypot((x - cx) / (9.2 * scale), (y - (cy + 1.5 * scale)) / (4.2 * scale)) <= 1) {
            put(buf, x, y, y > cy + 2.8 * scale ? CLOUD[0] : CLOUD[1]);
          }
        }
      }
    }
    flush(K);
  }

  function drawCrescent(cx, cy, r, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const rx = (x - cx) * ca + (y - cy) * sa;
        const ry = -(x - cx) * sa + (y - cy) * ca;
        const d1 = Math.hypot(rx, ry);
        const d2 = Math.hypot(rx - r * 0.48, ry - r * 0.16);
        if (d1 > r || d2 < r * 0.84) continue;
        let mi = 1;
        if (d1 > r * 0.82 && rx < 0) mi = 2;
        else if (ry > r * 0.35 || d2 < r * 0.96) mi = 0;
        put(buf, x, y, MOON[mi]);
      }
    }
    flush(K);
  }

  function drawStar(x, y, r, tintCol) {
    if (r < 1) return;
    put(buf, x, y, STAR[2]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? tintCol : STAR[2];
      put(buf, x - k, y, col);
      put(buf, x + k, y, col);
      put(buf, x, y - k, col);
      put(buf, x, y + k, col);
    }
    flush(K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    buf.fill(0);

    // Seamless diagonal stream of fluffy sleep bubbles/clouds rising lower-left -> upper-right!
    const stream = [
      { ph: 0, sx: 14, sy: 54, ex: 49, ey: 18, cluster: true, maxS: 1.25 },
      { ph: 16, sx: 13, sy: 53, ex: 48, ey: 17, cluster: false, maxS: 1.15 },
      { ph: 32, sx: 15, sy: 55, ex: 50, ey: 19, cluster: true, maxS: 1.12 },
    ];

    // Background gentle floating pale-blue cloud pillows so mid-air feels lush & cozy
    const bob1 = Math.sin(f * Math.PI * 2 / 48) * 1.8;
    const bob2 = Math.cos(f * Math.PI * 2 / 48) * 1.6;
    drawCloudPuff(18, 50 + bob1, 0.95, false);
    drawCloudPuff(46, 22 + bob2, 1.32, true);

    for (const p of stream) {
      const u = ((f + p.ph) % 48) / 48;
      const cx = p.sx + u * (p.ex - p.sx) + Math.sin(u * Math.PI * 2) * 1.8;
      const cy = p.sy + u * (p.ey - p.sy) - Math.sin(u * Math.PI) * 2.5;
      // Gently swell as they rise, then shrink gracefully at top
      const grow = u < 0.72 ? (0.42 + u * 1.05) : Math.max(0, 1.18 - (u - 0.72) * 4.0);
      drawCloudPuff(cx, cy, grow * p.maxS, p.cluster && u > 0.34);
    }

    // Dainty sleepy pale-gold crescent moon resting upper-left of the cloud stream
    const mTilt = Math.sin(f * Math.PI * 2 / 48) * 0.16 - 0.15;
    drawCrescent(24, 21 + Math.round(bob2 * 0.8), 8.2, mTilt);

    // Twinkling sleepy stars accompanying the drifting cloud stream
    const t1 = f % 24;
    if (t1 < 10) drawStar(54, 34, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][t1], STAR[0]);
    const t2 = (f + 12) % 24;
    if (t2 < 9) drawStar(34, 14, [0, 1, 2, 3, 2, 1, 1, 0, 0][t2], STAR[1]);
    const t3 = (f + 6) % 24;
    if (t3 < 8) drawStar(34, 52, [0, 1, 2, 2, 1, 0, 0, 0][t3], STAR[0]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fx_sleep_zzz_16bit;
}
]);
