window.pixelBatch("9051-16bit",[
function(){
const mat_magic_dust_pile_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const lut = {};

  function c(h) {
    if (lut[h] !== undefined) return lut[h];
    const v = parseInt(h.slice(1), 16);
    return (lut[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = c("#201533");
  const CLOTH = [c("#9990b8"), c("#c2bad9"), c("#e0daf2"), c("#f3f0fc"), c("#ffffff")];
  const TRIM = [c("#3c4080"), c("#646abf")];
  const DUST = [c("#262266"), c("#384ec9"), c("#6442de"), c("#9e4be8"), c("#d964f5"), c("#5ce6ff"), c("#ffffff")];
  const W = c("#ffffff");
  const CY = c("#99f2ff");
  const PK = c("#ff9ef5");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function fillPoly(pts, fn) {
    let lo = 99, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.02;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(tmp, x, y, fn(x, y));
      }
    }
  }

  function drawStar(x, y, r, tint) {
    if (r <= 0) return;
    px(main, x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? tint : W;
      px(main, x - k, y, col);
      px(main, x + k, y, col);
      px(main, x, y - k, col);
      px(main, x, y + k, col);
    }
  }

  function render(f) {
    main.fill(0);
    tmp.fill(0);
    const t = (f / 48) * Math.PI * 2;

    // Folded soft white diamond cloth / kerchief with crinkled ruffled corners
    const corners = [
      [34, 34], [59, 44], [55, 51], [35, 61], [13, 52], [9, 44]
    ];
    fillPoly(corners, (x, y) => {
      const dx = (x - 34) / 26;
      const dy = (y - 46) / 14;
      const dist = Math.hypot(dx, dy);
      const fold = Math.sin(Math.atan2(dy, dx) * 6) * 0.14;
      // soft ambient indigo shadow right around dust mound
      let idx = 3.2 + fold - dx * 0.65 - dy * 0.45;
      if (dist < 0.56) idx -= 1.0;
      if (y > 54) idx -= 0.7;
      // stitched indigo edge border
      const onRim = dist > 0.86 || Math.abs(y - 59) <= 1 || (Math.abs(x - 13) <= 1 && y < 53) || (Math.abs(x - 55) <= 1 && y < 53);
      if (onRim && ((x + y) % 3 === 0)) return TRIM[1];
      if (y >= 57 || (y >= 51 && Math.abs(x - 34) > 20)) idx -= 0.9;
      return CLOTH[Math.max(0, Math.min(4, Math.floor(idx)))];
    });
    // Subtle corner fold creases
    for (let k = 0; k < 7; k++) {
      px(tmp, 13 + k, 44 + k * 0.4, CLOTH[1]);
      px(tmp, 55 - k, 44 + k * 0.35, CLOTH[1]);
      px(tmp, 34 + k * 0.2, 54 + k * 0.7, CLOTH[0]);
    }
    flush(K);

    // Conical shimmering mound of blue-violet magic powder (natural gentle slopes)
    tmp.fill(0);
    const peakY = 21;
    const baseY = 50;
    for (let y = peakY; y <= baseY; y++) {
      const v = (y - peakY) / (baseY - peakY);
      const hw = 0.8 + Math.pow(v, 1.12) * 20.5;
      const ridge = Math.sin(v * Math.PI * 3.0) * 0.8;
      const w = hw + ridge;
      for (let x = Math.ceil(34 - w); x <= Math.floor(34 + w); x++) {
        const u = (x - 34) / (w || 1);
        if (y > 45 && u * u + ((y - 45) / 5.5) ** 2 > 1.05) continue;
        // crystalline sparkling grain hash
        const g = (x * 41 + y * 73) & 31;
        const wave = Math.sin(u * 5.2 + v * 6.5 - t * 2);
        let idx = 2.5 - u * 1.35 - v * 1.05 + wave * 0.5;
        if (v < 0.22) idx += 0.9; // luminous glowing crest
        if (g === 2 || g === 17) idx += 1.5;
        if (g === 7 || g === 25) idx -= 1.0;
        let col = DUST[Math.max(0, Math.min(5, Math.floor(idx)))];
        // animated shimmering crystal glints inside the dust mound
        const twinkle = (x * 19 + y * 37 + f * 3) % 37;
        if (twinkle === 0) col = W;
        else if (twinkle === 1) col = CY;
        else if (twinkle === 2 && v < 0.78) col = PK;
        px(tmp, x, y, col);
      }
    }
    // Stray tiny sparkling powder grains spilled onto white cloth
    for (const [gx, gy, ci] of [
      [17, 49, 2], [20, 52, 4], [25, 54, 5], [44, 53, 3], [48, 51, 1],
      [51, 48, 4], [32, 56, 5], [38, 55, 2], [22, 48, 3], [49, 46, 5]
    ]) {
      const lit = ((f + gx + gy) % 16 < 3) ? W : DUST[ci];
      px(tmp, gx, gy, lit);
    }
    flush(K);

    // Rising floating magic star motes drifting gently upward and vanishing cleanly
    const motes = [
      { bx: 34, by: 23, off: 0, col: CY, big: true },
      { bx: 25, by: 29, off: 9, col: PK, big: false },
      { bx: 43, by: 28, off: 18, col: CY, big: false },
      { bx: 30, by: 26, off: 26, col: PK, big: true },
      { bx: 39, by: 25, off: 34, col: CY, big: false },
      { bx: 20, by: 34, off: 41, col: PK, big: false }
    ];
    for (const m of motes) {
      const p = (f + m.off) % 48;
      if (p < 30) {
        const u = p / 30;
        const my = Math.round(m.by - u * 16);
        const mx = Math.round(m.bx + Math.sin(u * Math.PI * 2 + m.off) * 3.0);
        if (m.big && u > 0.15 && u < 0.72) {
          drawStar(mx, my, u > 0.3 && u < 0.55 ? 2 : 1, m.col);
        } else {
          px(main, mx, my, u < 0.5 ? W : m.col);
        }
      }
    }
    // Crisp ambient aura glint at mound crest
    const pTop = f % 24;
    if (pTop < 8) drawStar(34, 21, [0, 1, 2, 3, 2, 2, 1, 0][pTop], CY);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_magic_dust_pile_16bit;
},
function(){
const inst_soprano_ukulele_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const pal = {};

  function c(h) {
    if (pal[h] !== undefined) return pal[h];
    const n = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#261518");
  const MAH = [c("#4d1c16"), c("#7a311e"), c("#ad4e2a"), c("#d6743c"), c("#f0a25e"), c("#ffd494")];
  const SIDE = [c("#3b1512"), c("#5e2418"), c("#853620")];
  const NECK = [c("#361d17"), c("#573024"), c("#7d4834")];
  const HOLE = c("#1c0d10");
  const ROS = c("#f5e4be");
  const TEAL = c("#4cc2b8");
  const PEG = [c("#b8c2d4"), c("#e6edf7"), c("#ffffff")];
  const STR = [c("#fff6e0"), c("#ffd985")];
  const W = c("#ffffff");
  const YL = c("#ffe96b");

  // Diagonal axis: body lower-left -> headstock upper-right (-45 deg)
  const ANG = -0.7854;
  const CA = Math.cos(ANG);
  const SA = Math.sin(ANG);
  const OX = 32;
  const OY = 36;

  function toScreen(u, v) {
    return [OX + u * CA - v * SA, OY + u * SA + v * CA];
  }

  function dot(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function inUkeBody(u, v) {
    // Charming plump figure-8 soprano ukulele silhouette
    const lower = ((u + 13) / 13.5) ** 2 + (v / 13.0) ** 2;
    const upper = ((u - 1) / 9.2) ** 2 + (v / 9.4) ** 2;
    return lower <= 1 || upper <= 1 || (u > -13 && u < 1 && Math.abs(v) < 7.8);
  }

  function drawStar(x, y, r, tint) {
    if (r <= 0) return;
    dot(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? tint : W;
      dot(buf, x - k, y, col);
      dot(buf, x + k, y, col);
      dot(buf, x, y - k, col);
      dot(buf, x, y + k, col);
    }
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    const t = (f / 36) * Math.PI * 2;

    // 3D depth rim behind mahogany body (shifted down-right by 3px)
    for (let v = -15; v <= 15; v += 0.5) {
      for (let u = -28; u <= 11; u += 0.5) {
        if (!inUkeBody(u, v)) continue;
        const [sx, sy] = toScreen(u, v);
        dot(tmp, sx + 2.5, sy + 2.8, SIDE[v > 2 ? 0 : 1]);
      }
    }
    merge(K);

    // Front mahogany top plate
    tmp.fill(0);
    for (let v = -14; v <= 14; v += 0.45) {
      for (let u = -27; u <= 11; u += 0.45) {
        if (!inUkeBody(u, v)) continue;
        const [sx, sy] = toScreen(u, v);
        const grain = Math.sin(v * 1.9 + u * 0.15) > 0.72 ? -0.35 : 0;
        let lit = 3.2 - v * 0.11 + (u + 12) * 0.03 + grain;
        if (Math.hypot(u + 13, v) > 12.1 && u < -5) lit += 0.5;
        dot(tmp, sx, sy, MAH[Math.max(0, Math.min(5, Math.floor(lit)))]);
      }
    }

    // Crisp turquoise & cream soundhole rosette + dark interior
    for (let v = -6; v <= 6; v += 0.4) {
      for (let u = -12; u <= 1; u += 0.4) {
        const d = Math.hypot(u + 5.5, v);
        const [sx, sy] = toScreen(u, v);
        if (d < 4.3) dot(tmp, sx, sy, HOLE);
        else if (d < 5.3) dot(tmp, sx, sy, ((Math.round(u + v) & 1) === 0) ? ROS : TEAL);
      }
    }

    // Small dark walnut tie-bridge below soundhole
    for (let v = -5.5; v <= 5.5; v += 0.45) {
      for (let u = -19.5; u <= -16.5; u += 0.45) {
        const [sx, sy] = toScreen(u, v);
        dot(tmp, sx, sy, u > -17.5 ? NECK[2] : NECK[0]);
      }
    }
    // White bridge saddle
    for (let v = -3.8; v <= 3.8; v += 0.45) {
      const [sx, sy] = toScreen(-17.8, v);
      dot(tmp, sx, sy, W);
    }

    // Warm glossy curved specular highlight on lower body bout
    for (let k = -4; k <= 4; k += 0.5) {
      const [sx, sy] = toScreen(-16 + k * 0.7, -9.2 + Math.abs(k) * 0.28);
      dot(tmp, sx, sy, k === 0 ? W : MAH[5]);
    }
    merge(K);

    // Slim walnut neck + fret bars + dot inlays + crown headstock
    tmp.fill(0);
    for (let u = 8; u <= 28; u += 0.45) {
      const hw = 2.6 + (28 - u) * 0.02;
      for (let v = -hw; v <= hw; v += 0.45) {
        const [sx, sy] = toScreen(u, v);
        let col = v < -0.5 ? NECK[2] : v < 1.2 ? NECK[1] : NECK[0];
        if (Math.round(u) % 4 === 0) col = PEG[0]; // fret wire
        dot(tmp, sx, sy, col);
      }
    }
    // Cute white pearl position dots on fretboard
    for (const fu of [14, 22]) {
      const [sx, sy] = toScreen(fu, 0);
      dot(tmp, sx, sy, W);
    }
    // Nut bar
    for (let v = -2.8; v <= 2.8; v += 0.45) {
      const [sx, sy] = toScreen(28, v);
      dot(tmp, sx, sy, W);
    }
    // Cute shaped ukulele headstock crown
    for (let u = 28; u <= 38; u += 0.45) {
      const tH = (u - 28) / 10;
      const hw = 3.1 + Math.sin(tH * Math.PI * 0.85) * 1.9;
      for (let v = -hw; v <= hw; v += 0.45) {
        const [sx, sy] = toScreen(u, v);
        dot(tmp, sx, sy, v < 0 ? MAH[3] : MAH[1]);
      }
    }
    merge(K);

    // 4 cute white tuning pegs sticking cleanly out both sides of headstock!
    tmp.fill(0);
    const pegs = [
      [31, -5.6], [35.5, -5.8],
      [31, 5.6], [35.5, 5.8]
    ];
    for (const [pu, pv] of pegs) {
      const [sx, sy] = toScreen(pu, pv);
      dot(tmp, sx, sy, PEG[2]);
      dot(tmp, sx - 1, sy, PEG[1]);
      dot(tmp, sx, sy + 1, PEG[0]);
      // metal shaft
      const [mx, my] = toScreen(pu, pv * 0.72);
      dot(tmp, mx, my, PEG[0]);
    }
    merge(K);

    // 4 vibrant animated vibrating strings!
    const vOffsets = [-2.1, -0.7, 0.7, 2.1];
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      // sequential pluck phase around the 36-frame loop
      const pluck = (f + sIdx * 9) % 36;
      const amp = pluck < 10 ? Math.sin(pluck * 2.2) * (1 - pluck / 10) * 1.25 : 0;
      for (let u = -17.5; u <= 28; u += 0.5) {
        const env = Math.sin(((u + 17.5) / 45.5) * Math.PI);
        const [sx, sy] = toScreen(u, vOffsets[sIdx] + amp * env);
        dot(buf, sx, sy, pluck < 5 ? W : STR[sIdx % 2]);
      }
    }

    // Tropical sparkles bouncing rhythmically near the sound hole
    const p1 = (f + 4) % 36;
    if (p1 < 9) drawStar(15, 22, [0, 1, 2, 3, 2, 2, 1, 1, 0][p1], YL);
    const p2 = (f + 22) % 36;
    if (p2 < 9) drawStar(44, 52, [0, 1, 2, 2, 3, 2, 1, 1, 0][p2], TEAL);
    const p3 = (f + 13) % 36;
    if (p3 < 7) drawStar(26, 20 + Math.round(Math.sin(t) * 1.5), [0, 1, 2, 2, 1, 0, 0][p3], YL);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_soprano_ukulele_16bit;
},
function(){
const inst_classic_guitar_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};

  function col(h) {
    if (cache[h] !== undefined) return cache[h];
    const v = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = col("#241515");
  const SPRUCE = [col("#6b3012"), col("#964718"), col("#bd6620"), col("#de892c"), col("#f2b349"), col("#ffdc94")];
  const MAH = [col("#3b1714"), col("#63291b"), col("#8f3f24")];
  const ROSE = [col("#2b1714"), col("#47261f"), col("#693a2e")];
  const HOLE = col("#170b0d");
  const GOLD = [col("#b87c1e"), col("#ebba3d"), col("#fff099")];
  const STR_BASS = col("#d9aa66");
  const STR_TREB = col("#c9d2e3");
  const W = col("#ffffff");
  const RING = col("#ffea8c");

  // Opposite angle from ukulele: headstock upper-left, generous amber body lower-right!
  const ANG = -2.3562; // pointing upper-left
  const CA = Math.cos(ANG);
  const SA = Math.sin(ANG);
  const CX = 34;
  const CY = 36;

  function toXY(u, v) {
    return [CX + u * CA - v * SA, CY + u * SA + v * CA];
  }

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function inGuitarBody(u, v) {
    // Classic concert hourglass figure-8 body (wider hips than uke)
    const lower = ((u + 13.0) / 13.0) ** 2 + (v / 14.8) ** 2;
    const upper = ((u - 2.5) / 9.8) ** 2 + (v / 11.2) ** 2;
    return lower <= 1 || upper <= 1 || (u > -13 && u < 2.5 && Math.abs(v) < 7.8);
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    const t = (f / 36) * Math.PI * 2;

    // 3D dark mahogany side body rim underneath spruce top
    for (let v = -18; v <= 18; v += 0.45) {
      for (let u = -30; u <= 14; u += 0.45) {
        if (!inGuitarBody(u, v)) continue;
        const [sx, sy] = toXY(u, v);
        px(tmp, sx - 2.2, sy + 3.0, MAH[v < 0 ? 1 : 0]);
      }
    }
    flush(K);

    // Warm honey-amber spruce soundboard with fine vertical wood grain
    tmp.fill(0);
    for (let v = -17; v <= 17; v += 0.4) {
      for (let u = -29; u <= 14; u += 0.4) {
        if (!inGuitarBody(u, v)) continue;
        const [sx, sy] = toXY(u, v);
        // slim warm cream edge binding
        const edge = !inGuitarBody(u + 0.55, v) || !inGuitarBody(u - 0.55, v) ||
                     !inGuitarBody(u, v + 0.55) || !inGuitarBody(u, v - 0.55);
        if (edge) {
          px(tmp, sx, sy, col("#d4a76e"));
          continue;
        }
        const grain = Math.sin(v * 2.1) > 0.65 ? -0.45 : 0;
        const lit = 2.1 + v * 0.055 + (u + 8) * 0.015 + grain;
        px(tmp, sx, sy, SPRUCE[Math.max(0, Math.min(4, Math.floor(lit)))]);
      }
    }

    // Ornate classical multi-ring mosaic rosette + deep soundhole
    for (let v = -7; v <= 7; v += 0.35) {
      for (let u = -12; u <= 2; u += 0.35) {
        const d = Math.hypot(u + 4.8, v);
        const [sx, sy] = toXY(u, v);
        if (d < 4.5) px(tmp, sx, sy, HOLE);
        else if (d < 5.3) px(tmp, sx, sy, ROSE[0]);
        else if (d < 6.4) {
          const ang = Math.atan2(v, u + 4.8);
          const pat = Math.floor((ang + Math.PI) * 6);
          px(tmp, sx, sy, (pat & 1) ? col("#fff0cc") : col("#b84b28"));
        }
      }
    }

    // Rosewood rectangular classical bridge + white saddle strip
    for (let v = -6.8; v <= 6.8; v += 0.4) {
      for (let u = -20.5; u <= -17.0; u += 0.4) {
        const [sx, sy] = toXY(u, v);
        px(tmp, sx, sy, u > -18 ? ROSE[2] : ROSE[0]);
      }
    }
    for (let v = -5.0; v <= 5.0; v += 0.4) {
      const [sx, sy] = toXY(-18.6, v);
      px(tmp, sx, sy, W);
    }

    // Bright upper glossy arc glint on amber waist
    for (let k = -5; k <= 5; k += 0.5) {
      const [sx, sy] = toXY(-15 + k * 0.9, 12.2 - Math.abs(k) * 0.35);
      px(tmp, sx, sy, k === 0 ? W : SPRUCE[5]);
    }
    flush(K);

    // Wide classical rosewood fretboard + nickel frets + slotted headstock
    tmp.fill(0);
    for (let u = 10; u <= 26; u += 0.4) {
      const hw = 3.0;
      for (let v = -hw; v <= hw; v += 0.4) {
        const [sx, sy] = toXY(u, v);
        let c0 = v > 0.6 ? ROSE[2] : v > -1.2 ? ROSE[1] : ROSE[0];
        if (Math.abs(u - Math.round(u / 4) * 4) < 0.22) c0 = col("#9ba8bd");
        px(tmp, sx, sy, c0);
      }
    }
    // Nut
    for (let v = -3.2; v <= 3.2; v += 0.4) {
      const [sx, sy] = toXY(26.2, v);
      px(tmp, sx, sy, W);
    }
    // Classic flat-top slotted headstock with gold tuning machine plates!
    for (let u = 26.5; u <= 36.0; u += 0.4) {
      for (let v = -4.0; v <= 4.0; v += 0.4) {
        const [sx, sy] = toXY(u, v);
        const slot = u > 28.5 && u < 34.4 && (Math.abs(v - 1.8) < 0.65 || Math.abs(v + 1.8) < 0.65);
        px(tmp, sx, sy, slot ? HOLE : v > 0 ? MAH[2] : MAH[0]);
      }
    }
    // 3 gold tuning knobs on each side
    for (const u of [28.6, 31.3, 34.0]) {
      for (const sgn of [-1, 1]) {
        const [sx, sy] = toXY(u, sgn * 5.3);
        px(tmp, sx, sy, GOLD[2]);
        px(tmp, sx + 1, sy, GOLD[1]);
        px(tmp, sx, sy + 1, GOLD[0]);
      }
    }
    flush(K);

    // 6 fine strings (3 bronze bass + 3 soft silver treble) drawn sparsely over soundhole so dark hole reads clearly!
    for (let i = 0; i < 6; i++) {
      const vBase = -2.6 + i * 1.04;
      const pluck = (f + i * 6) % 36;
      const disp = pluck < 9 ? Math.sin(pluck * 2.1) * (1 - pluck / 9) * 0.95 : 0;
      if (i % 2 === 1 && pluck >= 3) continue; // keep crisp dark wood/hole spacing at 68px pixel scale
      for (let u = -18.5; u <= 26; u += 0.5) {
        const env = Math.sin(((u + 18.5) / 44.5) * Math.PI);
        const overHole = Math.hypot(u + 4.8, vBase) < 4.2;
        if (overHole && i === 1) continue;
        const [sx, sy] = toXY(u, vBase + disp * env);
        const colS = pluck < 2 ? W : overHole ? col("#a68c72") : i < 3 ? STR_BASS : STR_TREB;
        px(buf, sx, sy, colS);
      }
    }

    // Gentle expanding sound-ripple shimmer ring near soundhole
    const rp = f % 36;
    if (rp < 16) {
      const rad = 6 + rp * 0.55;
      const [hx, hy] = toXY(-4.8, 0);
      for (let a = 0; a < 8; a++) {
        if ((a + rp) % 2 === 0 && rp < 13) {
          const ang = a * (Math.PI / 4) + t * 0.5;
          px(buf, hx + Math.cos(ang) * rad, hy + Math.sin(ang) * rad, rp < 7 ? W : RING);
        }
      }
    }
    // Crisp tiny star glint beside amber waist
    const p1 = (f + 8) % 36;
    if (p1 < 9) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0][p1];
      px(buf, 54, 24, W);
      for (let k = 1; k <= r; k++) {
        const c1 = k === r ? RING : W;
        px(buf, 54 - k, 24, c1); px(buf, 54 + k, 24, c1);
        px(buf, 54, 24 - k, c1); px(buf, 54, 24 + k, c1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_classic_guitar_16bit;
},
function(){
const inst_silver_flute_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const pal = {};

  function c(h) {
    if (pal[h] !== undefined) return pal[h];
    const n = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#1f2238");
  const SIL = [c("#424d66"), c("#697894"), c("#95a6c2"), c("#c2d0e6"), c("#e6effa"), c("#ffffff")];
  const GOLD = [c("#8f601d"), c("#d49e39"), c("#ffe385")];
  const BORE = c("#171b2e");
  const W = c("#ffffff");
  const ICE = c("#c7f0ff");

  // Diagonal flute sweeping bottom-left (foot joint) to top-right (head joint crown)
  const ANG = -0.7854;
  const CA = Math.cos(ANG);
  const SA = Math.sin(ANG);

  function scr(u, v) {
    return [34 + u * CA - v * SA, 34 + u * SA + v * CA];
  }

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    px(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? ICE : W;
      px(buf, x - k, y, col);
      px(buf, x + k, y, col);
      px(buf, x, y - k, col);
      px(buf, x, y + k, col);
    }
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    const sweep = -38 + (f % 48) * 1.65;

    // Sleek main cylindrical silver tube (-33 to +33)
    for (let u = -33; u <= 33; u += 0.35) {
      // Slightly raised decorative barrel joint rings between foot/body/head
      const isJoint = Math.abs(u + 18) < 1.2 || Math.abs(u - 12) < 1.2 || Math.abs(u - 32.2) < 1.1;
      const hw = isJoint ? 4.9 : u > 31 ? 4.3 : 3.9;
      for (let v = -hw; v <= hw; v += 0.35) {
        const vn = v / hw; // -1 upper highlight side, +1 dark lower side
        let lit = 3.0 - vn * 2.1;
        if (vn > 0.72) lit = 1.6; // cool reflective environment bounce along lower rim
        if (Math.abs(u - sweep) < 3.4) lit += 2.2;
        else if (Math.abs(u - sweep) < 6.5) lit += 1.0;
        if (isJoint && (Math.abs(u + 18) > 0.7 && Math.abs(u - 12) > 0.7)) lit -= 0.7;
        const [sx, sy] = scr(u, v);
        px(tmp, sx, sy, SIL[Math.max(0, Math.min(5, Math.floor(lit)))]);
      }
    }
    // Crown cork cap at upper-right end + delicate tip finial
    for (let v = -2.2; v <= 2.2; v += 0.4) {
      const [sx, sy] = scr(34.2, v);
      px(tmp, sx, sy, v < 0 ? SIL[4] : SIL[1]);
    }
    // Dark open bore hole at foot end (lower-left)
    for (let v = -2.5; v <= 2.5; v += 0.4) {
      const [sx, sy] = scr(-33, v);
      px(tmp, sx, sy, BORE);
    }

    // Oval raised embouchure lip plate + blow hole on headjoint!
    for (let u = 17; u <= 27; u += 0.35) {
      for (let v = -5.4; v <= 1.2; v += 0.35) {
        const d = ((u - 22) / 4.8) ** 2 + ((v + 2.2) / 2.8) ** 2;
        if (d <= 1) {
          const [sx, sy] = scr(u, v);
          if (d < 0.24) px(tmp, sx, sy, BORE);
          else {
            const lit = Math.abs(u - sweep) < 4.5 ? 5 : v < -2 ? 4 : 2;
            px(tmp, sx, sy, SIL[lit]);
          }
        }
      }
    }

    // Long parallel silver keywork hinge rod along upper side of tube!
    for (let u = -29; u <= 9; u += 0.4) {
      const [sx, sy] = scr(u, -5.2);
      px(tmp, sx, sy, Math.abs(u - sweep) < 4 ? W : SIL[3]);
      const [sx2, sy2] = scr(u, -4.4);
      px(tmp, sx2, sy2, SIL[0]);
    }

    // Intricate raised round cup keys + gold hinge pin accents along body & foot
    const keys = [-28, -23.5, -13, -8.5, -4, 0.5, 5, 9.2];
    for (let i = 0; i < keys.length; i++) {
      const ku = keys[i];
      const kr = i < 2 ? 2.5 : 2.3;
      for (let du = -kr; du <= kr; du += 0.35) {
        for (let dv = -kr; dv <= kr; dv += 0.35) {
          const d = Math.hypot(du, dv) / kr;
          if (d <= 1) {
            const [sx, sy] = scr(ku + du, -1.5 + dv);
            let idx;
            if (d > 0.78) idx = dv < 0 ? 3 : 0;
            else if (Math.abs(ku - sweep) < 4.2) idx = 5;
            else idx = du + dv < 0 ? 4 : 2;
            px(tmp, sx, sy, SIL[idx]);
          }
        }
      }
      // tiny golden pivot post accent on alternate keys
      if (i % 2 === 0) {
        const [gx, gy] = scr(ku, -5.3);
        px(tmp, gx, gy, Math.abs(ku - sweep) < 4 ? W : GOLD[2]);
      }
    }
    // Cute curved pinky spatula key on foot joint
    for (let u = -21; u <= -18; u += 0.4) {
      const [sx, sy] = scr(u, 4.8);
      px(tmp, sx, sy, SIL[3]);
    }
    merge(K);

    // Subtle crisp metallic chime sparkle stars tracking the light sweep
    const s1 = (f + 4) % 48;
    if (s1 < 10) star(50, 18, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 24) % 48;
    if (s2 < 10) star(22, 42, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 8) star(36, 26, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_silver_flute_16bit;
},
function(){
const inst_alto_sax_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const map = {};

  function col(h) {
    if (map[h] !== undefined) return map[h];
    const v = parseInt(h.slice(1), 16);
    return (map[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = col("#2b1714");
  const GOLD = [col("#6e390e"), col("#a85d17"), col("#d98b1e"), col("#f5bd33"), col("#ffe36e"), col("#fffbe0")];
  const BELL_IN = [col("#33170b"), col("#5e2c11"), col("#8c4516")];
  const MP = [col("#1f1e30"), col("#383a54"), col("#5a6080")];
  const PEARL = [col("#a8cce0"), col("#e6f7ff"), col("#ffffff")];
  const W = col("#ffffff");
  const YL = col("#fff285");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function tube(pts, radii, sheenAt, isDark) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const r0 = radii[i], r1 = radii[i + 1];
      const segs = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5));
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const cx = x0 + (x1 - x0) * u;
        const cy = y0 + (y1 - y0) * u;
        const r = r0 + (r1 - r0) * u;
        const tGlobal = (i + u) / (pts.length - 1);
        for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
          for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1) continue;
            if (isDark) {
              const idx = (dx + dy < -r * 0.2) ? 2 : d > 0.7 ? 0 : 1;
              px(tmp, cx + dx, cy + dy, MP[idx]);
            } else {
              const lit = 3.2 - (dx / r) * 1.6 - (dy / r) * 1.1;
              const boost = Math.abs(tGlobal - sheenAt) < 0.14 ? 2.0 : 0;
              px(tmp, cx + dx, cy + dy, GOLD[Math.max(0, Math.min(5, Math.floor(lit + boost)))]);
            }
          }
        }
      }
    }
  }

  function drawStar(x, y, r) {
    if (r <= 0) return;
    px(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? YL : W;
      px(buf, x - k, y, c);
      px(buf, x + k, y, c);
      px(buf, x, y - k, c);
      px(buf, x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    const sheen = (f % 48) / 48;

    // Graceful alto saxophone J-curve center spine
    const neckPts = [[19, 13], [24, 11], [29, 12], [29, 17]];
    const neckRad = [1.8, 2.0, 2.4, 2.8];

    const bodyPts = [
      [29, 17], [30, 28], [31, 41], [32, 50],
      [35, 55], [41, 56], [46, 53], [48, 45],
      [48, 35], [49, 26]
    ];
    const bodyRad = [
      2.9, 3.6, 4.3, 4.9,
      5.2, 5.4, 5.4, 5.8,
      7.2, 9.6
    ];

    // Main gleaming brass J-body
    tube(bodyPts, bodyRad, sheen, false);
    // Curved neck pipe
    tube(neckPts, neckRad, (sheen + 0.5) % 1, false);
    // Dark ebony/rubber curved mouthpiece at top-left
    tube([[13, 14], [19, 13]], [1.8, 2.1], 0, true);
    // Brass ligature band around mouthpiece
    px(tmp, 19, 11, GOLD[4]); px(tmp, 19, 12, GOLD[4]); px(tmp, 19, 13, GOLD[3]); px(tmp, 19, 14, GOLD[1]);

    // Flared brass bell opening rim + warm shadowed deep interior cavity!
    const bx = 49, by = 24.5;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx / 11.2;
        const v = dy / 4.2;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (d > 0.68) {
          const rim = (u < 0.1 || v > 0.25) ? (Math.abs(sheen - 0.85) < 0.15 ? 5 : 4) : 2;
          px(tmp, bx + dx, by + dy, GOLD[rim]);
        } else {
          const hole = d < 0.35 ? 0 : (v < 0 ? 1 : 2);
          px(tmp, bx + dx, by + dy, BELL_IN[hole]);
        }
      }
    }
    // Crisp bright lip accent on front bell edge
    for (let dx = -9; dx <= 8; dx++) {
      const yOff = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 11) ** 2)) * 3.8);
      px(tmp, bx + dx, by + yOff, dx < -2 ? W : GOLD[4]);
    }

    // Small brass octave key rod + brace strut connecting body & bell
    for (let x = 35; x <= 42; x++) {
      px(tmp, x, 37, GOLD[2]);
      px(tmp, x, 38, GOLD[0]);
    }
    for (let y = 21; y <= 46; y++) {
      px(tmp, 25 + Math.floor((y - 21) * 0.08), y, GOLD[1]);
    }

    // Ornate row of pearl finger key touches down main brass tube!
    for (const [kx, ky] of [
      [27, 23], [28, 28], [28, 33], [29, 39], [29, 44], [34, 51]
    ]) {
      px(tmp, kx, ky, PEARL[2]);
      px(tmp, kx + 1, ky, PEARL[1]);
      px(tmp, kx, ky + 1, PEARL[1]);
      px(tmp, kx + 1, ky + 1, PEARL[0]);
    }
    // Brass bow guard key cups on bottom curve
    for (const [gx, gy] of [[42, 54], [47, 49], [46, 42]]) {
      px(tmp, gx, gy, GOLD[4]);
      px(tmp, gx + 1, gy, GOLD[1]);
      px(tmp, gx, gy + 1, GOLD[0]);
    }
    flush(K);

    // Subtle warm musical light motes rising smoothly out of the flared bell mouth
    const motes = [
      { ox: 46, off: 0, s: 1.8 },
      { ox: 52, off: 16, s: -1.4 },
      { ox: 49, off: 32, s: 1.2 }
    ];
    for (const m of motes) {
      const p = (f + m.off) % 48;
      if (p < 28) {
        const u = p / 28;
        const my = Math.round(20 - u * 13);
        const mx = Math.round(m.ox + Math.sin(u * Math.PI * 2) * m.s);
        if (u > 0.2 && u < 0.72) {
          drawStar(mx, my, 1);
        } else {
          px(buf, mx, my, YL);
        }
      }
    }
    // Corner sparkle on glossy bell rim and curved brass bow
    const s1 = (f + 10) % 48;
    if (s1 < 9) drawStar(39, 25, [0, 1, 2, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 34) % 48;
    if (s2 < 8) drawStar(39, 57, [0, 1, 2, 2, 1, 1, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_alto_sax_16bit;
},
function(){
const inst_drum_stick_snare_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const cache = {};

  function c(h) {
    if (cache[h] !== undefined) return cache[h];
    const v = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = c("#261522");
  const RED = [c("#591020"), c("#94192a"), c("#cc2b38"), c("#ed5353"), c("#ff8e80")];
  const CHROME = [c("#3e4861"), c("#6e7e99"), c("#a6b5cc"), c("#dce6f5"), c("#ffffff")];
  const HEAD = [c("#b8b4cc"), c("#d8d6e8"), c("#f0eff7"), c("#ffffff")];
  const STICK = [c("#784824"), c("#b0743a"), c("#de9e54"), c("#f7ce88")];
  const W = c("#ffffff");
  const SPARK = c("#ffec75");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawStick(tx, ty, bx, by) {
    tmp.fill(0);
    const len = Math.max(1, Math.ceil(Math.hypot(bx - tx, by - ty) * 2));
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const cx = tx + (bx - tx) * u;
      const cy = ty + (by - ty) * u;
      const r = u < 0.08 ? 2.1 : u < 0.25 ? 1.2 + (u - 0.08) * 3 : 1.7 + u * 0.6;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const idx = (dx + dy < -0.5) ? 3 : (dx + dy < 1.0) ? 2 : 1;
            px(tmp, cx + dx, cy + dy, u < 0.07 ? STICK[idx === 1 ? 0 : idx] : STICK[idx]);
          }
        }
      }
    }
    merge(K);
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);

    // 32-frame lively alternate tap loop ("ton-ton!")
    const pL = f % 32;
    const pR = (f + 16) % 32;

    // Smooth raise + crisp tap strike curve
    function liftOf(p) {
      if (p < 3) return 0; // strike contact
      if (p < 14) return Math.sin(((p - 3) / 11) * Math.PI) * 11;
      return Math.sin(((p - 14) / 18) * Math.PI) * 6;
    }

    const lLift = liftOf(pL);
    const rLift = liftOf(pR);
    const dip = (pL < 3 || pR < 3) ? 1 : 0;

    // Snare drum body: wide 3/4 marching cylinder
    const rx = 25;
    const ry = 10.5;
    const topY = 30 + dip;
    const botY = 50;

    // Bottom silver counter-hoop rim
    for (let y = botY - 2; y <= botY + 3; y++) {
      for (let x = 34 - rx; x <= 34 + rx; x++) {
        const u = (x - 34) / rx;
        const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.92);
        if (Math.abs(y - arcY) <= 2.3) {
          const ci = u < -0.4 ? 3 : u < 0.1 ? 2 : u < 0.6 ? 1 : 0;
          px(tmp, x, y, y < arcY ? CHROME[Math.min(4, ci + 1)] : CHROME[ci]);
        }
      }
    }

    // Vibrant cherry-red wooden shell
    for (let y = topY + 2; y <= botY + 6; y++) {
      for (let x = 34 - rx; x <= 34 + rx; x++) {
        const u = (x - 34) / rx;
        if (Math.abs(u) > 0.97) continue;
        const frontTop = topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const frontBot = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.88) - 1;
        if (y < frontTop || y > frontBot) continue;
        let idx = 2.6 - u * 1.9 - (y - topY) * 0.03;
        if (u > -0.68 && u < -0.45 && y < botY) idx += 0.9; // glossy shell highlight strip
        if (y < frontTop + 2.2) idx -= 0.7; // top hoop shadow
        px(tmp, x, y, RED[Math.max(0, Math.min(4, Math.floor(idx)))]);
      }
    }

    // Shiny chrome vertical tension rods & rounded lugs around front shell
    for (const u of [-0.84, -0.46, 0, 0.46, 0.84]) {
      const lx = Math.round(34 + u * rx);
      const y0 = Math.round(topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry) + 1;
      const y1 = Math.round(botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.88)) - 1;
      for (let y = y0; y <= y1; y++) {
        const rod = (u < 0.1) ? CHROME[3] : CHROME[2];
        px(tmp, lx, y, rod);
        px(tmp, lx + 1, y, CHROME[0]);
      }
      // cute center lug casing
      const my = Math.round((y0 + y1) * 0.5);
      for (let dy = -2; dy <= 2; dy++) {
        px(tmp, lx - 1, my + dy, CHROME[2]);
        px(tmp, lx, my + dy, dy < 0 ? W : CHROME[3]);
        px(tmp, lx + 1, my + dy, CHROME[1]);
      }
    }

    // Crisp cream-white drumhead ellipse
    for (let y = Math.floor(topY - ry - 1); y <= Math.ceil(topY + ry + 1); y++) {
      for (let x = 34 - rx; x <= 34 + rx; x++) {
        const u = (x - 34) / (rx - 1.2);
        const v = (y - topY) / (ry - 1.2);
        const d = u * u + v * v;
        if (d <= 1) {
          let hi = d < 0.18 && dip ? 1 : u + v < -0.25 ? 3 : d > 0.72 ? 1 : 2;
          px(tmp, x, y, HEAD[hi]);
        }
      }
    }

    // Shiny silver upper counter-hoop rim wrapping neatly around drumhead
    for (let y = Math.floor(topY - ry - 2); y <= Math.ceil(topY + ry + 3); y++) {
      for (let x = 34 - rx - 1; x <= 34 + rx + 1; x++) {
        const u = (x - 34) / rx;
        const v = (y - topY) / ry;
        const d = Math.hypot(u, v);
        if (d >= 0.87 && d <= 1.04) {
          const ci = u + v < -0.4 ? 4 : u < 0.2 ? 3 : v > 0.5 ? 1 : 2;
          px(tmp, x, y, CHROME[ci]);
        } else if (v > 0 && Math.abs(u) <= 1.0 && Math.abs(y - (topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry)) < 2.2) {
          const ci = u < -0.3 ? 4 : u < 0.25 ? 2 : 1;
          px(tmp, x, y + 1, CHROME[ci]);
        }
      }
    }
    merge(K);

    // Expanding crisp impact ripples on drumhead right when struck!
    function ripple(p, rx0, ry0) {
      if (p < 7) {
        const rad = 2.5 + p * 1.4;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          px(buf, rx0 + Math.cos(ang) * rad, ry0 + Math.sin(ang) * rad * 0.48, p < 3 ? SPARK : CHROME[2]);
        }
      }
      if (p < 5) {
        const len = 3 + p;
        px(buf, rx0 - len, ry0 - len * 0.7, SPARK);
        px(buf, rx0 + len, ry0 - len * 0.7, SPARK);
        px(buf, rx0, ry0 - len, W);
      }
    }
    ripple(pL, 31, topY);
    ripple(pR, 37, topY);

    // Crossed maple drumsticks arcing overhead and tapping drumhead alternately!
    drawStick(31, topY - lLift * 0.85, 8, 12 - lLift * 0.25);
    drawStick(37, topY - rLift * 0.85, 60, 12 - rLift * 0.25);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_drum_stick_snare_16bit;
},
function(){
const inst_electric_keyboard_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const pal = {};

  function c(h) {
    if (pal[h] !== undefined) return pal[h];
    const n = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#171526");
  const BODY = [c("#1c2033"), c("#2c334d"), c("#414a69"), c("#5f6d94"), c("#8898bf")];
  const GRILL = c("#141726");
  const LCD = [c("#102c40"), c("#1b5270"), c("#42ccf5"), c("#a6f2ff")];
  const WHITE = [c("#9aa6c2"), c("#ced7e8"), c("#eef3fa"), c("#ffffff")];
  const BLACK = [c("#141624"), c("#292e45"), c("#4d5678")];
  const LEDS_OFF = [c("#5c242e"), c("#69521e"), c("#23543a"), c("#214a66"), c("#4b2863")];
  const LEDS_ON = [c("#ff5964"), c("#ffe04a"), c("#4ef08c"), c("#4ae0ff"), c("#d578ff")];
  const W = c("#ffffff");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function rect(x, y, w, h, v) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(tmp, x + i, y + j, v);
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);

    // Classic front-3/4 sleek black synthesizer keyboard filling width boldly!
    const x0 = 5, x1 = 62;
    const topY = 17, midY = 34, botY = 51;

    // Slight angled side wings + rounded upper control deck
    for (let y = topY; y <= botY; y++) {
      const flare = y < midY ? Math.floor((midY - y) * 0.14) : 0;
      const lx = x0 + flare;
      const rx = x1 - flare;
      for (let x = lx; x <= rx; x++) {
        let col = BODY[1];
        if (y === topY) col = BODY[4];
        else if (y === topY + 1) col = BODY[3];
        else if (y < midY - 2) col = x < 34 ? BODY[2] : BODY[1];
        else if (y < midY) col = BODY[0];
        else if (y >= botY - 2) col = BODY[0];
        else col = BODY[1];
        // Chamfer left/right raised side end-caps
        if (x <= lx + 2) col = y === topY ? BODY[4] : BODY[3];
        if (x >= rx - 2) col = BODY[0];
        px(tmp, x, y, col);
      }
    }

    // Left & right dot-matrix speaker grilles
    for (const gx of [10, 48]) {
      for (let y = 20; y <= 30; y += 2) {
        for (let x = gx; x <= gx + 8; x += 2) {
          px(tmp, x, y, GRILL);
          px(tmp, x + 1, y, BODY[2]);
        }
      }
    }

    // Recessed cyan mini LCD waveform screen at center deck
    rect(26, 20, 16, 7, BODY[0]);
    rect(27, 21, 14, 5, LCD[0]);
    for (let i = 0; i < 12; i++) {
      const h = 1 + Math.round((Math.sin(f * 0.35 + i * 0.8) * 0.5 + 0.5) * 3);
      for (let j = 0; j < h; j++) {
        px(tmp, 28 + i, 25 - j, j === h - 1 ? LCD[3] : LCD[2]);
      }
    }

    // 5 colorful glowing indicator buttons chasing smoothly left to right!
    const activeLed = Math.floor((f / 48) * 10) % 5;
    const ledX = [22, 27, 32, 37, 42];
    for (let i = 0; i < 5; i++) {
      const on = i === activeLed || (i === (activeLed + 4) % 5 && f % 4 < 2);
      const col = on ? LEDS_ON[i] : LEDS_OFF[i];
      rect(ledX[i], 29, 3, 2, col);
      if (on) px(tmp, ledX[i] + 1, 29, W);
    }

    // Subtle pitch-bend knob dots on far left deck edge
    rect(21, 22, 3, 4, BODY[0]);
    px(tmp, 22, 23, BODY[4]);

    // 14 crisp white piano keys with animated smooth wave depression!
    const keyStart = 8;
    const keyW = 4; // 13 full 4px keys = 52px (8..59)
    const numW = 13;
    const wavePos = ((f % 48) / 48) * (numW + 2) - 1;
    const keyTop = 34;
    const keyH = 14;

    for (let i = 0; i < numW; i++) {
      const kx = keyStart + i * keyW;
      const dist = Math.abs(i - wavePos);
      const press = dist < 1.1 ? 2 : dist < 1.9 ? 1 : 0;
      for (let dy = 0; dy < keyH; dy++) {
        for (let dx = 0; dx < keyW - 1; dx++) {
          let kcol;
          if (dy >= keyH - 2 + Math.min(1, press)) {
            kcol = WHITE[0]; // front beveled lip
          } else if (press === 2) {
            kcol = dy < 3 ? WHITE[0] : WHITE[1]; // pressed downward tint
          } else if (press === 1) {
            kcol = WHITE[2];
          } else {
            kcol = dy < 2 ? WHITE[1] : WHITE[3];
          }
          if (dy === keyH - 3 && press === 0 && dx === 1) kcol = W;
          px(tmp, kx + dx, keyTop + dy + (press ? 1 : 0), kcol);
        }
        // crisp dark vertical key separator
        px(tmp, kx + keyW - 1, keyTop + dy, K);
      }
      // Subtle pressed cyan highlight gleam on active white key
      if (press === 2) {
        px(tmp, kx + 1, keyTop + 10, LEDS_ON[activeLed]);
      }
    }

    // Authentic 2-3-2-3 pattern raised black sharps/flats keys!
    const blackSlots = [0, 1, 3, 4, 5, 7, 8, 10, 11];
    for (const s of blackSlots) {
      const bx = keyStart + (s + 1) * keyW - 2;
      const pressB = Math.abs(s + 0.5 - wavePos) < 0.8 ? 1 : 0;
      for (let dy = 0; dy < 9; dy++) {
        const bc = dy < 7 ? (pressB ? BLACK[1] : BLACK[0]) : BLACK[2];
        px(tmp, bx, keyTop + dy + pressB, dy === 1 && !pressB ? BLACK[2] : bc);
        px(tmp, bx + 1, keyTop + dy + pressB, dy === 6 ? BLACK[2] : BLACK[1]);
        px(tmp, bx + 2, keyTop + dy + pressB, BLACK[0]);
      }
    }

    flush(K);

    // Floating tiny musical sparkle above currently active LED wave!
    const mx = keyStart + Math.max(2, Math.min(50, Math.round(wavePos * keyW)));
    const bob = (f % 8) < 4 ? 0 : 1;
    if (f % 6 < 4) {
      px(buf, mx, 12 - bob, LEDS_ON[activeLed]);
      px(buf, mx - 1, 12 - bob, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_electric_keyboard_16bit;
},
function(){
const inst_hand_tambourine_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const lut = {};

  function c(h) {
    if (lut[h] !== undefined) return lut[h];
    const v = parseInt(h.slice(1), 16);
    return (lut[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = c("#291420");
  const RED = [c("#5c1022"), c("#961c32"), c("#cf2e44"), c("#f25a63"), c("#ff9b96")];
  const PARCH = [c("#b5a699"), c("#d4c6b6"), c("#ede3d5"), c("#fcf6eb"), c("#ffffff")];
  const SIL = [c("#434e69"), c("#7d8ea8"), c("#c2d1e6"), c("#f0f6ff"), c("#ffffff")];
  const W = c("#ffffff");
  const GOLD = c("#ffe66b");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (work[i]) main[i] = work[i];
        else if (edge && (work[i - 1] || work[i + 1] || work[i - N] || work[i + N])) main[i] = edge;
      }
    }
    work.fill(0);
  }

  function drawJingle(cx, cy, ang, flash) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Double stacked concave metallic silver zils inside rim slot
    for (const shift of [-1.4, 1.4]) {
      for (let u = -4; u <= 4; u += 0.45) {
        for (let v = -1.6; v <= 1.6; v += 0.45) {
          if ((u / 4) ** 2 + (v / 1.6) ** 2 > 1) continue;
          const px0 = cx + u * ca - (v + shift) * sa;
          const py0 = cy + u * sa + (v + shift) * ca;
          const si = flash ? (Math.abs(u) < 2 ? 4 : 3) : (v < 0 ? 3 : u < 0 ? 2 : 1);
          px(work, px0, py0, SIL[si]);
        }
      }
    }
    // central brass/steel rivet pin
    px(work, cx, cy, SIL[0]);
  }

  function render(f) {
    main.fill(0);
    work.fill(0);

    // Snappy "shan-shan!" rhythmic double shake loop (24 frames = 2 sec)
    const shakeTable = [
      -1.8, 2.0, -1.6, 1.2, -0.5, 0, 0, 0,
       0,   0,   0,   0,  -1.9, 1.8, -1.2, 0.7,
       0,   0,   0,   0,   0,   0,   0,   0
    ];
    const sx = shakeTable[f];
    const sy = Math.abs(sx) > 1.0 ? -0.6 : 0;
    const isShaking = Math.abs(sx) > 0.5;
    const cx = 34 + sx;
    const cy = 33 + sy;
    const tilt = -0.28 + sx * 0.03;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    function rot(u, v) {
      return [cx + u * ct - v * st, cy + u * st + v * ct];
    }

    const rx = 21.5;
    const ry = 15.8;
    const depth = 8.0;

    // Thick crimson wooden side shell depth (extruded downward for plump 3/4 view!)
    for (let u = -rx; u <= rx; u += 0.45) {
      const arcV = Math.sqrt(Math.max(0, 1 - (u / rx) ** 2)) * ry;
      for (let dv = 0; dv <= depth; dv += 0.5) {
        // Thumb grip cutout hole in center-front rim!
        if (Math.abs(u) < 5.5 && dv > 2.2 && dv < 6.8 && (u / 5.5) ** 2 + ((dv - 4.5) / 2.4) ** 2 < 1) {
          continue;
        }
        const [x, y] = rot(u, arcV + dv);
        let ri = 2.6 - (u / rx) * 1.4 - (dv / depth) * 1.2;
        if (u > -15 && u < -9 && dv < depth - 2) ri += 1.0;
        px(work, x, y, RED[Math.max(0, Math.min(4, Math.floor(ri)))]);
      }
    }

    // Main oval red rim ring surrounding taut parchment head
    for (let v = -ry - 1; v <= ry + 1; v += 0.4) {
      for (let u = -rx - 1; u <= rx + 1; u += 0.4) {
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1) continue;
        const [x, y] = rot(u, v);
        if (d > 0.78) {
          // glossy cherry-red wooden hoop lip
          let ri = 3.0 - (u / rx) * 1.3 - (v / ry) * 1.1;
          if (d < 0.84) ri -= 1.0; // crisp inner bevel edge shadow
          px(work, x, y, RED[Math.max(0, Math.min(4, Math.floor(ri)))]);
        } else {
          // warm cream parchment head with delicate rim shading
          let pi = 2.9 - (u / rx) * 0.7 - (v / ry) * 0.6;
          if (d > 0.66) pi -= 0.8;
          if (isShaking && ((Math.round(u + v) + f) % 5 === 0) && d < 0.5) pi += 0.8;
          px(work, x, y, PARCH[Math.max(0, Math.min(4, Math.floor(pi)))]);
        }
      }
    }
    // Cute inner highlight dots along upper-left red rim
    for (let a = -2.4; a <= -1.2; a += 0.14) {
      const [hx, hy] = rot(Math.cos(a) * rx * 0.88, Math.sin(a) * ry * 0.88);
      px(work, hx, hy, a > -1.9 && a < -1.5 ? W : RED[4]);
    }

    // Crisp recessed silver metal jingle pairs around the crimson perimeter!
    const jAngles = [-2.6, -1.85, -1.05, -0.25, 0.75, 2.35];
    for (let i = 0; i < jAngles.length; i++) {
      const ja = jAngles[i];
      const [jx, jy] = rot(Math.cos(ja) * (rx - 0.8), Math.sin(ja) * (ry - 0.6) + (ja > 0 ? 4.2 : 0.4));
      const flash = isShaking && ((f + i) % 2 === 0);
      drawJingle(jx, jy, ja + Math.PI * 0.5 + tilt, flash);
    }
    merge(K);

    // Lively "shan-shan" shimmer arcs & tiny sparkle bursts around jingles when shaking!
    if (isShaking) {
      for (const sgn of [-1, 1]) {
        const ax = cx + sgn * 24;
        const ay = cy - 4 + (f % 3);
        px(main, ax, ay - 4, GOLD);
        px(main, ax + sgn * 1.5, ay - 2, W);
        px(main, ax + sgn * 1.5, ay + 2, W);
        px(main, ax, ay + 4, GOLD);
      }
    }
    // Crisp idle glint on left rim
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const gx = 16, gy = 22;
      px(main, gx, gy, W);
      for (let k = 1; k <= r; k++) {
        px(main, gx - k, gy, GOLD); px(main, gx + k, gy, GOLD);
        px(main, gx, gy - k, GOLD); px(main, gx, gy + k, GOLD);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_hand_tambourine_16bit;
},
function(){
const inst_wood_xylophone_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cmap = {};

  function c(h) {
    if (cmap[h] !== undefined) return cmap[h];
    const n = parseInt(h.slice(1), 16);
    return (cmap[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#261520");
  const WOOD = [c("#402116"), c("#6e3a22"), c("#9e5a34"), c("#c9804c")];
  const PIN = [c("#543d22"), c("#c4973d"), c("#fff09e")];
  const SHAFT = [c("#8c5c30"), c("#c48b4e"), c("#ebbd7a")];
  const BALL = [c("#7a1524"), c("#bd2634"), c("#f04d4f"), c("#ff9b8f")];
  const W = c("#ffffff");

  // Cheerful 8-bar rainbow resonator scale palettes [dark, mid, bright]
  const BARS = [
    [c("#991c2b"), c("#e03c44"), c("#ff8078")], // coral red
    [c("#a64416"), c("#f07824"), c("#ffb85c")], // tangerine
    [c("#a87b16"), c("#f2c229"), c("#fff078")], // sunny yellow
    [c("#26753b"), c("#48bd5c"), c("#9cf089")], // fresh green
    [c("#186b73"), c("#2eb8b8"), c("#8cf0e8")], // sky teal
    [c("#1e468f"), c("#387ef0"), c("#8ac4ff")], // bright blue
    [c("#3b308c"), c("#6d5ce8"), c("#b2a6ff")], // periwinkle
    [c("#7d2478"), c("#c94cc4"), c("#ffa6f2")]  // orchid
  ];

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function line(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(tmp, cx + dx, cy + dy, fn(dx, dy, u));
        }
      }
    }
  }

  function drawMallet(hx, hy, bx, by) {
    tmp.fill(0);
    // Warm wooden handle shaft
    line(hx, hy, bx, by, 1.3, (dx, dy) => (dx + dy < 0 ? SHAFT[2] : SHAFT[0]));
    // Glossy red round ball tip
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3.7) {
          const idx = d < 1.3 && dx < 0 && dy < 0 ? 3 : dx + dy < -0.5 ? 2 : dx + dy < 1.8 ? 1 : 0;
          px(tmp, hx + dx, hy + dy, BALL[idx]);
        }
      }
    }
    px(tmp, hx - 1, hy - 1, W);
    flush(K);
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);

    // 48-frame lively cheerful rainbow melody sequence (8 beats x 6 frames)
    const beatOrder = [0, 2, 4, 6, 7, 5, 3, 1];
    const beatIdx = Math.floor(f / 6);
    const sub = f % 6; // 0 = strike contact!
    const activeBar = beatOrder[beatIdx];
    const nextBar = beatOrder[(beatIdx + 1) % 8];

    // Trapezoid sturdy wooden frame body (wider/taller on left for low notes, shorter on right for high notes!)
    for (let x = 9; x <= 57; x++) {
      const u = (x - 9) / 48;
      const topRail = 32 + u * 5.5;
      const botRail = 53 - u * 4;
      for (let y = Math.round(topRail); y <= Math.round(botRail); y++) {
        let wc = WOOD[1];
        if (y < topRail + 2) wc = WOOD[3];
        else if (y > botRail - 3) wc = WOOD[0];
        else if (y > botRail - 6) wc = WOOD[1];
        else wc = WOOD[0];
        px(tmp, x, y, wc);
      }
      // Cute stubby front wooden feet on corners
      if (x <= 14 || x >= 52) {
        for (let y = Math.round(botRail); y <= Math.round(botRail) + 3; y++) {
          px(tmp, x, y, x < 34 ? WOOD[1] : WOOD[0]);
        }
      }
    }
    // Crisp warm highlight along upper dark wood rail
    for (let x = 11; x <= 55; x++) {
      const u = (x - 9) / 48;
      px(tmp, x, Math.round(32 + u * 5.5), WOOD[3]);
    }
    flush(K);

    // 8 graduated rainbow wooden resonator bars!
    const barCenters = [];
    for (let i = 0; i < 8; i++) {
      const bx = 11 + i * 5.6;
      const bw = 4;
      const u = i / 7;
      const yTop = Math.round(29 + u * 6.0);
      const yBot = Math.round(51 - u * 5.0);
      const hit = (i === activeBar && sub < 2) ? 1 : 0;
      const flash = (i === activeBar && sub < 3);
      const palBar = BARS[i];
      barCenters.push([bx + 2.0, (yTop + yBot) * 0.5 - 2]);

      tmp.fill(0);
      for (let y = yTop + hit; y <= yBot + hit; y++) {
        for (let x = Math.round(bx); x < Math.round(bx) + bw; x++) {
          const lx = x - Math.round(bx);
          let col;
          if (y >= yBot + hit - 2) col = palBar[0]; // front thickness shadow
          else if (flash) col = (y === yTop + hit + 1 || lx === 1) ? W : palBar[2];
          else if (lx === 0 || y === yTop + hit) col = palBar[2];
          else if (lx === bw - 1) col = palBar[0];
          else col = palBar[1];
          px(tmp, x, y, col);
        }
      }
      // Two tiny mounting pins securing each wooden bar
      const p1y = yTop + 3 + hit;
      const p2y = yBot - 4 + hit;
      px(tmp, Math.round(bx) + 1, p1y, flash ? W : PIN[2]);
      px(tmp, Math.round(bx) + 1, p2y, PIN[1]);
      flush(K);
    }

    // Color-matched joyful note sparks popping upward from struck bar!
    if (sub < 5) {
      const [sx, sy] = barCenters[activeBar];
      const sc = BARS[activeBar][2];
      const d = 4 + sub * 2.2;
      px(buf, sx, sy - d, sub < 2 ? W : sc);
      px(buf, sx - sub * 1.4 - 2, sy - d + 3, sc);
      px(buf, sx + sub * 1.4 + 2, sy - d + 3, sc);
      if (sub < 3) {
        px(buf, sx - 1, sy - d, W);
        px(buf, sx + 1, sy - d, W);
      }
    }

    // Alternating left and right red-tipped mallets arcing cheerfully above the bars!
    const leftTurn = (beatIdx % 2) === 0;
    const arcT = Math.sin((sub / 6) * Math.PI);
    const [ax, ay] = barCenters[activeBar];
    const [nx, ny] = barCenters[nextBar];

    const lx = leftTurn ? ax : nx - 6;
    const ly = leftTurn ? ay - arcT * 10 - 2 : ny - 13 + arcT * 4;
    const rx = !leftTurn ? ax : nx + 4;
    const ry = !leftTurn ? ay - arcT * 10 - 2 : ny - 13 + arcT * 4;

    drawMallet(lx, ly, Math.max(10, lx - 9), Math.max(11, ly - 10));
    drawMallet(rx, ry, Math.min(56, rx + 9), Math.max(11, ry - 10));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_wood_xylophone_16bit;
},
function(){
const sport_dodgeball_red_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const pal = {};

  function c(h) {
    if (pal[h] !== undefined) return pal[h];
    const v = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = c("#2b111e");
  const RED = [c("#5c1026"), c("#8f1830"), c("#c92638"), c("#eb464c"), c("#ff7c73"), c("#ffc2b8")];
  const SEAM = [c("#b8b4cc"), c("#e6e4f2"), c("#ffffff")];
  const SHD = c("#4a3b59");
  const W = c("#ffffff");
  const TICK = c("#ffe894");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);

    // 36-frame energetic bounce + juicy squash-and-stretch + 3D rubber spin!
    const u = ((f % 36) / 36 + 0.28) % 1;
    // Parabolic bounce (0 & 1 = impact at floor)
    const bounce = 4 * u * (1 - u); // 0 at impact, 1 at apex
    const squash = u < 0.09 ? 1 - u / 0.09 : u > 0.91 ? (u - 0.91) / 0.09 : 0;
    const stretch = (u > 0.09 && u < 0.25) ? Math.sin(((u - 0.09) / 0.16) * Math.PI) :
                    (u > 0.75 && u < 0.91) ? Math.sin(((u - 0.75) / 0.16) * Math.PI) : 0;

    const baseR = 20.5;
    const rx = baseR * (1 + squash * 0.11 - stretch * 0.06);
    const ry = baseR * (1 - squash * 0.12 + stretch * 0.07);
    const floorY = 57;
    const cy = floorY - ry - bounce * 8.5;
    const cx = 34;

    // Grounded crisp oval shadow on floor (shrinks subtly as ball rises)
    const shRx = 16.5 - bounce * 5.5 + squash * 3;
    const shRy = 2.8 - bounce * 0.6;
    for (let y = Math.floor(floorY - 1); y <= Math.ceil(floorY + 3); y++) {
      for (let x = Math.floor(cx - shRx); x <= Math.ceil(cx + shRx); x++) {
        if (((x - cx) / shRx) ** 2 + ((y - (floorY + 1)) / shRy) ** 2 <= 1) {
          if (((x + y) & 1) === 0 || bounce < 0.45) px(buf, x, y, SHD);
        }
      }
    }

    // Smooth continuous forward spin rotation around horizontal & slight diagonal axis
    const spin = u * Math.PI * 2;
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const tilt = 0.36;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));

        // Rotate surface normal for spinning white rubber panel seams!
        const r1x = nx * ct - ny * st;
        const r1y = nx * st + ny * ct;
        const r1z = nz;
        // spin forward around tilted X/Y axis
        const ry2 = r1y * cs - r1z * ss;
        const rz2 = r1y * ss + r1z * cs;
        const rx2 = r1x;

        // Classic dodgeball curved white stitched rubber seam lines (crisp & sleek)
        const seamEq = Math.abs(ry2) < 0.065;
        const seamMer1 = Math.abs(rx2) < 0.065 && (Math.abs(ry2) > 0.04 || Math.abs(rz2) > 0.06);
        const seamMer2 = Math.abs(rz2) < 0.065;
        const groove = Math.abs(ry2) < 0.098 || Math.abs(rx2) < 0.098 || Math.abs(rz2) < 0.098;

        // Directional top-left glossy rubber lighting
        let light = 0.38 - 0.44 * nx - 0.50 * ny + 0.62 * nz;

        if (seamEq || seamMer1 || seamMer2) {
          const stitch = (Math.floor((rx2 + ry2 + rz2) * 16) & 1) === 0;
          const si = light > 0.65 ? 2 : light > 0.38 ? (stitch ? 2 : 1) : 0;
          px(tmp, x, y, SEAM[si]);
        } else if (groove) {
          px(tmp, x, y, light > 0.45 ? RED[1] : RED[0]);
        } else {
          // Tactile subtle pebble rubber dimple stipple
          const pebble = ((x * 5 + y * 9) % 7 === 0) ? -0.07 : ((x * 11 + y * 3) % 13 === 0) ? 0.05 : 0;
          let lv = (light + pebble) * 5.2;
          // Crisp glossy round rubber specular highlight patch at upper-left
          const spec = (nx + 0.38) ** 2 + (ny + 0.42) ** 2;
          if (spec < 0.032) {
            px(tmp, x, y, W);
          } else if (spec < 0.095) {
            px(tmp, x, y, RED[5]);
          } else {
            px(tmp, x, y, RED[Math.max(0, Math.min(4, Math.floor(lv)))]);
          }
        }
      }
    }
    merge(K);

    // Energetic impact rebound puffs / motion ticks on landing & launch!
    if (u < 0.14 || u > 0.88) {
      const sp = u < 0.14 ? Math.round(u * 40) : Math.round((1 - u) * 35);
      for (const sgn of [-1, 1]) {
        px(buf, cx + sgn * (22 + sp), floorY - 3 - Math.floor(sp * 0.4), W);
        px(buf, cx + sgn * (24 + sp), floorY - 1, TICK);
      }
    }
    // Crisp speed lines while zooming upward/downward mid-air
    if (stretch > 0.35) {
      for (const dx of [-18, 18]) {
        for (let k = 0; k < 5; k++) {
          px(buf, cx + dx, cy + 8 + k, k < 2 ? W : TICK);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return sport_dodgeball_red_16bit;
}
]);
