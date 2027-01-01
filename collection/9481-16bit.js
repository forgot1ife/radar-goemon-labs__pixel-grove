window.pixelBatch("9481-16bit",[
function(){
const tool_wooden_barrel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const src = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const WD = [c32("#4d2515"), c32("#6f361e"), c32("#995027"), c32("#c27035"), c32("#e29950"), c32("#f4be73")];
  const SEAM = c32("#381a10");
  const GRAIN = c32("#5b2b18");
  const GRAIN_L = c32("#d88b45");
  const IRON = [c32("#181721"), c32("#262736"), c32("#3a3e54"), c32("#5b6480"), c32("#93a1be"), c32("#dce6f7")];
  const BUNG = [c32("#5a2d18"), c32("#8f4f28"), c32("#c68043"), c32("#f0be7a")];
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = v;
  }

  function buildBarrel(shinePos) {
    src.fill(0);
    const cx = 34;
    const yTop = 10;
    const yBot = 59;
    const topRy = 7.2;
    const topRx = 18.5;
    const botRy = 6.2;

    function halfW(y) {
      const t = (y - yTop) / (yBot - yTop);
      const bulge = Math.sin(t * Math.PI);
      return 18.0 + 6.4 * bulge;
    }

    // Main curved oak staves body
    for (let y = yTop; y <= yBot; y++) {
      const hw = halfW(y);
      const t = (y - yTop) / (yBot - yTop);
      const curveY = Math.sin(t * Math.PI);
      // Lower elliptical rim cutoff
      const yMaxCenter = yBot - botRy * 0.15;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        // Skip below bottom ellipse
        const botY = (yBot - botRy) + botRy * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botY + 0.35) continue;

        // Cylindrical lighting from top-left
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const light = Math.max(0, Math.min(1, -0.52 * u + 0.68 * nz + 0.22 * curveY - 0.12 * t));
        let idx = Math.floor(light * 5.6);

        // 7 curved vertical staves
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const normA = (ang / (Math.PI * 0.5) + 1) * 0.5;
        const staveF = normA * 7;
        const staveI = Math.floor(staveF);
        const frac = staveF - staveI;
        // Slight per-stave tonal variation for warm handcrafted look
        const varT = ((staveI * 3 + 1) % 3) - 1;
        if (varT === -1 && idx > 0 && (y + staveI * 7) % 9 < 5) idx--;
        if (varT === 1 && idx < 4 && (y * 3 + staveI) % 11 < 4) idx++;

        let col = WD[Math.max(0, Math.min(WD.length - 1, idx))];

        // Dark vertical stave seam grooves
        if ((frac < 0.095 || frac > 0.905) && staveI >= 0 && staveI <= 6 && Math.abs(u) < 0.94) {
          col = SEAM;
        } else if (frac >= 0.095 && frac < 0.18 && u < 0.45 && Math.abs(u) < 0.92) {
          col = WD[Math.min(WD.length - 1, idx + 1)];
        } else {
          // Subtle oak grain dashes
          const gHash = (Math.floor((y + staveI * 5) / 2) * 13 + Math.floor(frac * 6) * 7 + staveI * 19) & 15;
          if (gHash === 0 && idx >= 1) col = GRAIN;
          else if (gHash === 7 && idx >= 3 && u < 0.1) col = GRAIN_L;
        }

        // Top underside lip shadow right under upper rim
        const lipY = yTop + topRy + topRy * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > lipY && y <= lipY + 2.3) {
          col = SEAM;
        } else if (y > lipY + 2.3 && y <= lipY + 3.6 && idx > 0) {
          col = WD[Math.max(0, idx - 1)];
        }

        // Rightmost outer darkness bevel
        if (u > 0.87) col = WD[0];
        if (y > botY - 1.4 && u > -0.6) col = SEAM;

        setPx(src, x, y, col);
      }
    }

    // Two chunky black iron bands wrapping the curved barrel
    const bands = [
      { yc: 25.0, h: 5.5, arch: 4.0 },
      { yc: 44.5, h: 5.5, arch: 4.6 }
    ];
    for (let bi = 0; bi < bands.length; bi++) {
      const b = bands[bi];
      for (let dy = -6; dy <= 10; dy++) {
        const y = Math.round(b.yc + dy);
        const hw = halfW(y) + 0.9;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          if (Math.abs(u) > 1) continue;
          const sag = b.arch * Math.sqrt(Math.max(0, 1 - u * u));
          const y0 = b.yc - b.h * 0.5 + sag - b.arch * 0.55;
          const y1 = y0 + b.h;
          if (y < y0 - 0.15 || y > y1 + 0.15) continue;

          // Cast shadow underneath iron band onto staves
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          const light = Math.max(0, Math.min(1, -0.58 * u + 0.65 * nz));
          let idx = Math.floor(light * 3.4);
          const relY = (y - y0) / b.h;
          if (relY < 0.24 && u < 0.5) idx = Math.min(4, idx + 1);
          if (relY > 0.78) idx = Math.max(0, idx - 1);

          // Traveling metallic sheen across the black iron band
          const bandShift = u * 1.15 + (bi * 0.22);
          const dist = Math.abs(bandShift - shinePos);
          if (dist < 0.11) idx = 5;
          else if (dist < 0.23) idx = Math.max(idx, 4);
          else if (dist < 0.34) idx = Math.max(idx, 3);

          // Edge crispness
          let col = IRON[Math.max(0, Math.min(5, idx))];
          if (y < y0 + 0.75 || y > y1 - 0.75) {
            if (dist >= 0.23) col = y < y0 + 0.75 && u < 0.3 ? IRON[2] : IRON[0];
          }
          setPx(src, x, y, col);
        }
      }

      // Drop shadow under each hoop on the wooden staves
      for (let x = Math.ceil(cx - halfW(b.yc + 4)); x <= Math.floor(cx + halfW(b.yc + 4)); x++) {
        const hw = halfW(b.yc + 4) + 0.4;
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.96) continue;
        const sag = b.arch * Math.sqrt(Math.max(0, 1 - u * u));
        const yS = Math.round(b.yc + b.h * 0.5 + sag - b.arch * 0.55) + 1;
        if (yS >= 2 && yS < S - 2) {
          const prev = src[yS * S + x];
          if (prev && prev !== IRON[0] && prev !== IRON[1]) src[yS * S + x] = SEAM;
        }
      }

      // Round iron rivets along each band
      const rivets = [-0.68, -0.18, 0.34, 0.78];
      for (const ru of rivets) {
        const hw = halfW(b.yc) + 0.6;
        const rx = Math.round(cx + ru * hw);
        const sag = b.arch * Math.sqrt(Math.max(0, 1 - ru * ru));
        const ry = Math.round(b.yc + sag - b.arch * 0.55);
        setPx(src, rx, ry, IRON[0]);
        setPx(src, rx + 1, ry, IRON[0]);
        setPx(src, rx, ry + 1, IRON[0]);
        setPx(src, rx + 1, ry + 1, IRON[0]);
        const rBright = Math.abs(ru * 1.15 - shinePos) < 0.22;
        setPx(src, rx, ry, rBright ? WHITE : (ru < 0.2 ? IRON[4] : IRON[2]));
      }
    }

    // Little front cork bung stopper between bands
    const bx = 37;
    const by = 35;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d <= 9) {
          const c = d > 5.5 ? BUNG[0] : (dx + dy < -1 ? BUNG[3] : dx + dy < 2 ? BUNG[2] : BUNG[1]);
          setPx(src, bx + dx, by + dy, c);
        }
      }
    }
    setPx(src, bx - 1, by - 1, BUNG[3]);
    setPx(src, bx - 2, by + 2, SEAM);
    setPx(src, bx + 2, by + 2, SEAM);

    // Oval wooden lid recessed inside the top rim
    const lidCy = yTop + topRy;
    for (let y = Math.floor(lidCy - topRy - 1); y <= Math.ceil(lidCy + topRy + 1); y++) {
      for (let x = Math.floor(cx - topRx - 1); x <= Math.ceil(cx + topRx + 1); x++) {
        const u = (x - cx) / topRx;
        const v = (y - lidCy) / topRy;
        const d = u * u + v * v;
        if (d > 1.0) continue;

        // Thick outer wooden rim wall
        if (d > 0.72) {
          const l = -0.55 * u - 0.5 * v + 0.5;
          const ci = Math.max(1, Math.min(5, Math.floor(l * 5.2)));
          setPx(src, x, y, v > 0.3 ? WD[Math.min(4, ci)] : WD[ci]);
          continue;
        }
        // Dark inner rim lip bevel
        if (d > 0.62 && v < 0.25) {
          setPx(src, x, y, SEAM);
          continue;
        }
        // Recessed flat top plank lid
        const plankY = ((y - (lidCy - topRy)) / 3.4);
        const plankI = Math.floor(plankY);
        const pFrac = plankY - plankI;
        if (pFrac < 0.22 && plankI > 0) {
          setPx(src, x, y, SEAM);
        } else {
          const l = 0.52 - 0.3 * u - 0.22 * v + (plankI % 2 === 0 ? 0.08 : -0.06);
          const ci = Math.max(1, Math.min(5, Math.floor(l * 5.5)));
          setPx(src, x, y, WD[ci]);
        }
      }
    }
    // Small top cork plug on lid
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx * 0.6 + dy * dy <= 2.4) {
          setPx(src, cx - 5 + dx, lidCy - 1 + dy, dx + dy < 0 ? BUNG[3] : (dy === 1 ? BUNG[0] : BUNG[1]));
        }
      }
    }
    // Top rim edge separation outline
    for (let y = Math.floor(lidCy - topRy); y <= Math.ceil(lidCy + topRy + 1); y++) {
      for (let x = Math.floor(cx - topRx); x <= Math.ceil(cx + topRx); x++) {
        const u = (x - cx) / topRx;
        const v = (y - lidCy) / topRy;
        const d = u * u + v * v;
        if (v > 0.1 && d >= 0.90 && d <= 1.04) setPx(src, x, y, K);
      }
    }
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(buf, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? IRON[5] : WHITE;
      setPx(buf, x - i, y, col);
      setPx(buf, x + i, y, col);
      setPx(buf, x, y - i, col);
      setPx(buf, x, y + i, col);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    // Playful "ton-ton" rock left-right with tiny double bounce
    const angle = Math.sin(ph) * 0.095;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 2.0);
    const shinePos = -1.6 + (t / 24) * 3.2;

    buildBarrel(shinePos > 1.7 ? -9 : shinePos);

    buf.fill(0);
    // Rotate around bottom center pivot via inverse sampling (zero holes)
    const px = 34;
    const py = 57;
    const cosA = Math.cos(-angle);
    const sinA = Math.sin(-angle);
    for (let y = 3; y <= S - 4; y++) {
      const dy = y - (py - bounce);
      for (let x = 3; x <= S - 4; x++) {
        const dx = x - px;
        const sx = Math.round(px + dx * cosA - dy * sinA);
        const sy = Math.round(py + dx * sinA + dy * cosA);
        if (sx >= 2 && sy >= 2 && sx < S - 2 && sy < S - 2) {
          const v = src[sy * S + sx];
          if (v) buf[y * S + x] = v;
        }
      }
    }

    // Crisp outer dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Glint star on iron band highlight
    if (t >= 7 && t <= 13) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 7];
      sparkle(25, 25 - bounce, r);
    }
    if (t >= 19 && t <= 25) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 19];
      sparkle(43, 45 - bounce, r);
    }

    // Ensure strict edge safety
    for (let i = 0; i < S; i++) {
      view[i] = 0;
      view[(S - 1) * S + i] = 0;
      view[i * S] = 0;
      view[i * S + S - 1] = 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_barrel_16bit;
},
function(){
const tool_wooden_crate_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const TOP = [c32("#8f4b23"), c32("#b56630"), c32("#d48642"), c32("#ebaa5c"), c32("#fad08a")];
  const FR = [c32("#542815"), c32("#783b1c"), c32("#a15528"), c32("#c47136"), c32("#e3984e")];
  const SD = [c32("#381b12"), c32("#4d2616"), c32("#6b361c"), c32("#894a24")];
  const SEAM = c32("#33180f");
  const NAIL = [c32("#1d1c29"), c32("#4b5169"), c32("#99a7c4"), c32("#eef4ff")];
  const GLOW = c32("#fff5c8");
  const WHITE = c32("#ffffff");

  function setPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }

  function fillPoly(pts, fn) {
    let minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      setPx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function nail(x, y, shine) {
    x = Math.round(x);
    y = Math.round(y);
    setPx(x, y, shine ? WHITE : NAIL[2]);
    setPx(x + 1, y, NAIL[1]);
    setPx(x, y + 1, NAIL[1]);
    setPx(x + 1, y + 1, NAIL[0]);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? GLOW : WHITE;
      setPx(x - i, y, c);
      setPx(x + i, y, c);
      setPx(x, y - i, c);
      setPx(x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    buf.fill(0);

    // Gentle lively bounce with tiny landing squash
    let dy = 0, sq = 0;
    if (t >= 2 && t < 6) { dy = 1; sq = 1; }
    else if (t >= 6 && t < 11) { dy = -2; sq = -1; }
    else if (t >= 11 && t < 15) { dy = -3; sq = -1; }
    else if (t >= 15 && t < 19) { dy = -1; sq = 0; }
    else if (t >= 19 && t < 23) { dy = 1; sq = 1; }

    const ox = -sq;
    const oxR = sq;
    // 3/4 cube vertices for chunky isometric crate
    const TL = [23 + ox, 11 + dy];
    const TR = [58 + oxR, 14 + dy];
    const FL = [8 + ox, 23 + dy];
    const FM = [43 + oxR, 27 + dy];
    const BL = [10 + ox, 57 + Math.max(0, dy)];
    const BM = [43 + oxR, 61 + Math.max(0, dy)];
    const BR = [57 + oxR, 47 + Math.max(0, dy)];

    // Sweep position for glossy highlight running across corners
    const sweep = -12 + t * 2.6;

    // 1. TOP FACE (lit honey-oak planks)
    fillPoly([TL, TR, FM, FL], (x, y) => {
      const v = (y - TL[1]) / (FM[1] - TL[1]);
      const u = (x - FL[0]) / (TR[0] - FL[0]);
      // Top frame rails
      const dL = (x - FL[0]) * (TL[1] - FL[1]) - (y - FL[1]) * (TL[0] - FL[0]);
      const dR = (x - FM[0]) * (TR[1] - FM[1]) - (y - FM[1]) * (TR[0] - FM[0]);
      const isTopRim = (y - (TL[1] + (x - TL[0]) * (TR[1] - TL[1]) / (TR[0] - TL[0]))) < 3.6;
      const isBotRim = ((FL[1] + (x - FL[0]) * (FM[1] - FL[1]) / (FM[0] - FL[0])) - y) < 3.4;
      const isLeftRim = Math.abs(dL) < 62;
      const isRightRim = Math.abs(dR) < 62;
      if (isTopRim || isBotRim || isLeftRim || isRightRim) {
        let idx = isLeftRim || isTopRim ? 3 : 2;
        if (isBotRim && u < 0.6) idx = 4;
        if (((x * 3 + y) & 15) === 0 && idx > 1) idx--;
        return TOP[idx];
      }
      // Inner recessed slats
      const slat = Math.floor((y - (TL[1] + 2) - (x - TL[0]) * 0.1) / 3.8);
      const frac = ((y - (TL[1] + 2) - (x - TL[0]) * 0.1) / 3.8) - slat;
      if (frac < 0.24) return SEAM;
      let idx = 2 + (slat % 2 === 0 ? 1 : 0);
      if (u > 0.72) idx = Math.max(1, idx - 1);
      if (((x * 7 + y * 3) & 15) === 2 && idx > 0) idx--;
      return TOP[idx];
    });
    // Subtle dark inner border on top recess
    seg(FL[0] + 6, FL[1] - 1, TL[0] + 4, TL[1] + 3, SEAM);
    seg(TL[0] + 4, TL[1] + 3, TR[0] - 6, TR[1] + 2, SEAM);

    // 2. FRONT FACE (warm oak planks + heavy frame + diagonal cross brace)
    fillPoly([FL, FM, BM, BL], (x, y) => {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const fy = (y - (FL[1] + fx * (FM[1] - FL[1]))) / (BM[1] - FM[1]);
      // Inner horizontal slats
      const plankF = fy * 5;
      const plankI = Math.floor(plankF);
      const pFrac = plankF - plankI;
      if (pFrac < 0.16 && plankI > 0) return SEAM;
      let idx = plankI % 2 === 0 ? 2 : 1;
      if (fx < 0.28) idx = Math.min(3, idx + 1);
      if (fy > 0.72) idx = Math.max(0, idx - 1);
      if (((x * 5 + plankI * 11) & 15) === 1 && idx > 0) idx--;
      if (((x * 3 + y * 5) & 31) === 3) idx = Math.min(3, idx + 1);
      return FR[idx];
    });

    // Diagonal brace on front face (\) with cast shadow underneath
    for (let x = FL[0] + 4; x <= FM[0] - 4; x++) {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yTopL = FL[1] + fx * (FM[1] - FL[1]);
      const yBotL = BL[1] + fx * (BM[1] - BL[1]);
      const center = yTopL + 4 + fx * ((yBotL - yTopL) - 8);
      for (let y = Math.round(center - 4); y <= Math.round(center + 6); y++) {
        if (y < yTopL + 4 || y > yBotL - 4) continue;
        if (y > center + 3.6) {
          setPx(x, y, SEAM);
        } else if (y > center + 2.7 || y < center - 2.9) {
          setPx(x, y, SEAM);
        } else if (y < center - 1.2) {
          setPx(x, y, FR[4]);
        } else if (y > center + 1.2) {
          setPx(x, y, FR[1]);
        } else {
          const g = ((x * 2 + y * 3) & 15) === 0;
          setPx(x, y, g ? FR[1] : (fx < 0.45 ? FR[3] : FR[2]));
        }
      }
    }

    // Perimeter wooden frame rails on front face
    fillPoly([FL, FM, BM, BL], (x, y) => {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yTopL = FL[1] + fx * (FM[1] - FL[1]);
      const yBotL = BL[1] + fx * (BM[1] - BL[1]);
      const xL = FL[0] + (BL[0] - FL[0]) * ((y - yTopL) / (yBotL - yTopL || 1));
      const xR = FM[0] + (BM[0] - FM[0]) * ((y - yTopL) / (yBotL - yTopL || 1));
      const inTop = y < yTopL + 4.8;
      const inBot = y > yBotL - 4.8;
      const inLeft = x < xL + 4.8;
      const inRight = x > xR - 4.8;
      if (!inTop && !inBot && !inLeft && !inRight) return 0;
      // Inner recessed bevel seam
      const edgeInner = (inTop && y >= yTopL + 4.0) || (inBot && y <= yBotL - 4.0) ||
                        (inLeft && x >= xL + 4.0) || (inRight && x <= xR - 4.0);
      if (edgeInner && !((inTop && inLeft) || (inTop && inRight) || (inBot && inLeft) || (inBot && inRight))) {
        return SEAM;
      }
      if (inTop) return y < yTopL + 1.9 ? TOP[4] : (y < yTopL + 3.2 ? FR[4] : FR[3]);
      if (inLeft) return x < xL + 2.0 ? FR[4] : FR[3];
      if (inRight) return x > xR - 1.8 ? FR[1] : FR[2];
      return y > yBotL - 1.6 ? FR[0] : FR[1];
    });

    // 3. RIGHT SIDE FACE (cooler deep chestnut with diagonal brace)
    fillPoly([FM, TR, BR, BM], (x, y) => {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTopL = FM[1] + sx * (TR[1] - FM[1]);
      const yBotL = BM[1] + sx * (BR[1] - BM[1]);
      const sy = (y - yTopL) / (yBotL - yTopL || 1);
      const plankF = sy * 5;
      const plankI = Math.floor(plankF);
      const pFrac = plankF - plankI;
      if (pFrac < 0.16 && plankI > 0) return SEAM;
      let idx = plankI % 2 === 0 ? 2 : 1;
      if (sy > 0.72) idx = 0;
      return SD[idx];
    });
    // Side diagonal brace (/)
    for (let x = FM[0] + 2; x <= TR[0] - 2; x++) {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTopL = FM[1] + sx * (TR[1] - FM[1]);
      const yBotL = BM[1] + sx * (BR[1] - BM[1]);
      const center = yBotL - 4 - sx * ((yBotL - yTopL) - 8);
      for (let y = Math.round(center - 3); y <= Math.round(center + 4); y++) {
        if (y < yTopL + 4 || y > yBotL - 4) continue;
        if (y > center + 2.6 || y < center - 2.3) setPx(x, y, SEAM);
        else if (y < center - 0.6) setPx(x, y, SD[3]);
        else setPx(x, y, SD[2]);
      }
    }
    // Side frame rails
    fillPoly([FM, TR, BR, BM], (x, y) => {
      const sx = (x - FM[0]) / (TR[0] - FM[0]);
      const yTopL = FM[1] + sx * (TR[1] - FM[1]);
      const yBotL = BM[1] + sx * (BR[1] - BM[1]);
      const sy = (y - yTopL) / (yBotL - yTopL || 1);
      if (sx > 0.19 && sx < 0.81 && sy > 0.13 && sy < 0.87) return 0;
      if (sx > 0.15 && sx < 0.85 && sy > 0.10 && sy < 0.90) return SEAM;
      if (sx < 0.19) return SD[3];
      if (sy < 0.13) return SD[3];
      if (sy > 0.87) return SD[0];
      return SD[1];
    });

    // Dark crisp corner separation creases
    seg(FL[0], FL[1], FM[0], FM[1], K);
    seg(FM[0], FM[1], TR[0], TR[1], K);
    seg(FM[0], FM[1], BM[0], BM[1], K);
    // Warm sunlit bevel right along the front-top corner edge
    for (let x = FL[0] + 1; x <= FM[0] - 1; x++) {
      const fx = (x - FL[0]) / (FM[0] - FL[0]);
      const yEdge = Math.round(FL[1] + fx * (FM[1] - FL[1]));
      const d = Math.abs((x - FL[0]) - sweep);
      setPx(x, yEdge - 1, d < 5 ? WHITE : (d < 9 ? GLOW : TOP[4]));
      if (d < 4) setPx(x, yEdge, GLOW);
    }
    // Specular corner shine running down the main vertical ridge
    for (let y = FM[1] + 1; y <= BM[1] - 1; y++) {
      const d = Math.abs((y - FM[1]) - (sweep - 26));
      if (d < 5) setPx(FM[0] - 1, y, d < 2.5 ? WHITE : GLOW);
    }

    // Iron corner nails / rivets
    const nailShine = t >= 12 && t <= 18;
    nail(FL[0] + 2, FL[1] + 2, nailShine);
    nail(FM[0] - 4, FM[1] + 2, nailShine);
    nail(BL[0] + 2, BL[1] - 3, false);
    nail(BM[0] - 4, BM[1] - 4, false);
    nail(FM[0] + 2, FM[1] + 3, false);
    nail(TR[0] - 4, TR[1] + 3, false);
    nail(BR[0] - 3, BR[1] - 4, false);

    // Outer thick dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Corner sparkle glints
    if (t >= 11 && t <= 19) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][t - 11];
      sparkle(FM[0], FM[1], r);
    }
    if (t >= 2 && t <= 8) {
      const r = [0, 1, 2, 2, 1, 0, 0][t - 2];
      if (r > 0) sparkle(FL[0] + 1, FL[1], r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wooden_crate_16bit;
},
function(){
const tool_fishing_rod_wood_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const CORK = [c32("#6e4226"), c32("#a86d3d"), c32("#d4995c"), c32("#f2c88b")];
  const ROD = [c32("#4d2211"), c32("#7d3819"), c32("#ad5626"), c32("#d97e3b"), c32("#f5b162")];
  const WRAP = [c32("#70192b"), c32("#bd2a38"), c32("#f25454")];
  const BLUE = [c32("#102c63"), c32("#1952ad"), c32("#2c82e0"), c32("#5bb5ff"), c32("#a8ddff")];
  const STEEL = [c32("#36415c"), c32("#657599"), c32("#a2b3d1"), c32("#dce6f7"), c32("#ffffff")];
  const LINE = c32("#eef6ff");
  const LINE_OUT = c32("#425878");
  const RED = [c32("#701324"), c32("#b01e2f"), c32("#e6353a"), c32("#ff6864"), c32("#ffb3ac")];
  const WHT = [c32("#9aa8c4"), c32("#d6dff0"), c32("#f6f8ff"), c32("#ffffff")];
  const RIPPLE = c32("#7be0ff");
  const RIPPLE_W = c32("#e3fbff");
  const YEL = c32("#ffd94a");
  const GOLD = c32("#f5a623");
  const WHITE = c32("#ffffff");

  function setPx(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }

  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) setPx(x, y, typeof fn === "function" ? fn(dx, dy, r, d2) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      setPx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function lineSafe(x0, y0, x1, y1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const lx = Math.round(x0 + (x1 - x0) * i / n);
      const ly = Math.round(y0 + (y1 - y0) * i / n);
      if (lx < 3 || ly < 3 || lx > S - 4 || ly > S - 4) continue;
      if (!buf[ly * S + lx]) {
        buf[ly * S + lx] = LINE;
      }
      if (!buf[ly * S + lx + 1]) view[ly * S + lx + 1] = LINE_OUT;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    buf.fill(0);
    view.fill(0);

    // Lively bobber tug cycle: float gently -> sharp fish bite dip! -> pop up -> ripple
    let dip = 0;
    let sway = Math.sin(ph) * 1.1;
    let ripple = 0;
    if (t >= 10 && t < 14) { dip = [1, 3, 5, 4][t - 10]; ripple = 1; }
    else if (t >= 14 && t < 18) { dip = [2, 0, -1, 0][t - 14]; ripple = 2; }
    else if (t >= 20 && t < 24) { dip = [2, 4, 3, 1][t - 20]; ripple = 1; }
    else if (t >= 24 && t < 28) { dip = [-1, 0, 1, 0][t - 24]; ripple = 2; }
    else { dip = Math.round(Math.sin(ph * 2) * 0.8); }

    const bend = 1.0 + dip * 0.85;

    // Quadratic bezier fishing rod curving gracefully from bottom-left to upper-right
    const p0x = 12, p0y = 55;
    const p1x = 25, p1y = 17 + bend * 1.1;
    const p2x = 51 + Math.round(sway * 0.35), p2y = 13 + bend * 2.1;

    function rodPt(u) {
      const m = 1 - u;
      return [
        m * m * p0x + 2 * m * u * p1x + u * u * p2x,
        m * m * p0y + 2 * m * u * p1y + u * u * p2y
      ];
    }

    // Cork grip end-cap brass pommel
    disc(p0x - 1, p0y + 1, 3.0, (dx, dy) => (dx + dy < -1 ? STEEL[4] : dy > 1 ? STEEL[0] : GOLD));

    // Draw rod shaft thick at grip tapering cleanly to supple tip
    const guides = [0.42, 0.64, 0.82, 0.99];
    const guidePts = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const [rx, ry] = rodPt(u);
      let r = 2.9 - u * 1.8;
      if (u < 0.24) r = 3.2; // cork grip thicker
      const cIdx = (dx, dy) => {
        const l = -0.6 * dx - 0.7 * dy;
        if (u < 0.24) {
          // Cork texture speckles
          const grain = ((Math.round(rx) * 5 + Math.round(ry) * 11) & 7) === 0;
          if (grain) return CORK[0];
          return l > 0.8 ? CORK[3] : l > -0.6 ? CORK[2] : l > -1.8 ? CORK[1] : CORK[0];
        }
        // Decorative red silk whipping wraps at reel seat & guides
        if ((u >= 0.24 && u <= 0.29) || (u >= 0.40 && u <= 0.435) || (u >= 0.625 && u <= 0.655)) {
          return l > 0.3 ? WRAP[2] : l > -0.8 ? WRAP[1] : WRAP[0];
        }
        return l > 0.7 ? ROD[4] : l > 0.1 ? ROD[3] : l > -0.8 ? ROD[2] : l > -1.6 ? ROD[1] : ROD[0];
      };
      disc(rx, ry, r, cIdx);
    }

    // Small metal line guide rings along the underside of the rod
    for (let gi = 0; gi < guides.length; gi++) {
      const [gx, gy] = rodPt(guides[gi]);
      const gxx = Math.round(gx + (gi === 3 ? 1 : 0));
      const gyy = Math.round(gy + (gi === 3 ? 2 : 3));
      guidePts.push([gxx, gyy]);
      setPx(gxx, gyy, STEEL[2]);
      setPx(gxx + 1, gyy, STEEL[4]);
      setPx(gxx, gyy - 1, STEEL[1]);
    }

    // Spinning blue fishing reel mounted beneath the upper cork grip
    const [rlX, rlY] = rodPt(0.28);
    const rx = Math.round(rlX + 8);
    const ry = Math.round(rlY + 9);
    // Silver reel mounting foot connecting handle to reel body
    seg(rlX + 1, rlY + 1, rx - 2, ry - 4, STEEL[3]);
    seg(rlX + 2, rlY + 2, rx - 1, ry - 3, STEEL[1]);
    seg(rlX + 3, rlY + 1, rx - 1, ry - 4, STEEL[4]);
    // Main blue reel housing & spool
    disc(rx, ry, 6.2, (dx, dy, r) => {
      const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (r * r)));
      const l = -0.45 * dx / r - 0.55 * dy / r + 0.65 * z;
      return BLUE[Math.max(0, Math.min(4, Math.floor(l * 4.5)))];
    });
    // Spool cylinder lip + wrapped white line glimpse on front
    for (let y = ry - 2; y <= ry + 2; y++) {
      setPx(rx + 4, y, STEEL[3]);
      setPx(rx + 5, y, y < ry ? STEEL[4] : STEEL[1]);
      setPx(rx + 3, y, LINE);
    }
    // Cute silver bail wire arc around reel front
    setPx(rx + 5, ry - 3, STEEL[4]);
    setPx(rx + 4, ry - 4, STEEL[3]);
    setPx(rx + 5, ry + 3, STEEL[1]);
    // Rotating crank handle arm
    const ca = ph;
    const kx = Math.round(rx + Math.cos(ca) * 4.2);
    const ky = Math.round(ry + Math.sin(ca) * 4.2);
    seg(rx, ry, kx, ky, STEEL[3]);
    setPx(rx, ry, STEEL[4]);
    disc(kx, ky, 1.5, (dx, dy) => (dx + dy < 0 ? WHITE : STEEL[1]));

    // Outline the solid rod & reel FIRST so fishing line stays ultra-clean
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Crisp fishing line running from reel spool -> guides -> bobber
    const bobX = Math.round(p2x + sway);
    const bobY = Math.round(44 + dip);
    const prevBuf = buf.slice();
    buf.fill(0);

    // Line segments into fresh layer, then composite neatly with dark backing pixel
    function drawLine(x0, y0, x1, y1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const lx = Math.round(x0 + (x1 - x0) * i / n);
        const ly = Math.round(y0 + (y1 - y0) * i / n);
        if (lx < 3 || ly < 3 || lx > S - 4 || ly > S - 4) continue;
        if (!prevBuf[ly * S + lx]) {
          buf[ly * S + lx] = LINE;
        }
      }
    }
    drawLine(rx + 4, ry - 4, guidePts[0][0], guidePts[0][1]);
    drawLine(guidePts[0][0], guidePts[0][1], guidePts[1][0], guidePts[1][1]);
    drawLine(guidePts[1][0], guidePts[1][1], guidePts[2][0], guidePts[2][1]);
    drawLine(guidePts[2][0], guidePts[2][1], guidePts[3][0], guidePts[3][1]);
    drawLine(guidePts[3][0], guidePts[3][1], bobX, bobY - 12);

    // Subtle dark slate backing next to fishing line so white thread reads clearly on light bg
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) {
          if (!view[i + 1] && !buf[i + 1]) view[i + 1] = LINE_OUT;
          if (!view[i] || view[i] === K) view[i] = LINE;
          view[i] = LINE;
        }
      }
    }

    // Classic chunky round red-and-white bobber float hanging at the tip!
    const bBuf = new Uint32Array(S * S);
    function bPx(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) bBuf[y * S + x] = c;
    }
    // Tiny top stick stem antenna
    for (let y = bobY - 12; y <= bobY - 7; y++) {
      bPx(bobX, y, y < bobY - 10 ? YEL : RED[2]);
      bPx(bobX + 1, y, y < bobY - 10 ? GOLD : RED[0]);
    }
    // Little bottom brass eyelet weight stem
    bPx(bobX, bobY + 8, STEEL[3]);
    bPx(bobX, bobY + 9, STEEL[1]);
    // Plump 2-tone sphere (top red, bottom cream-white)
    const br = 7.4;
    for (let y = Math.floor(bobY - br); y <= Math.ceil(bobY + br); y++) {
      for (let x = Math.floor(bobX - br); x <= Math.ceil(bobX + br); x++) {
        const dx = x - bobX;
        const dy = y - bobY;
        const d2 = dx * dx + dy * dy;
        if (d2 > br * br) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / (br * br)));
        const l = Math.max(0, Math.min(1, -0.45 * dx / br - 0.52 * dy / br + 0.68 * z));
        if (dy < 0.4) {
          // Glossy red top hemisphere
          let c = RED[Math.max(0, Math.min(3, Math.floor(l * 4.2)))];
          if (dx >= -4.5 && dx <= -1.8 && dy >= -4.8 && dy <= -2.1) c = RED[4];
          if (dx >= -4.0 && dx <= -2.8 && dy >= -4.2 && dy <= -3.2) c = WHITE;
          if (dy > -0.6) c = RED[0];
          bPx(x, y, c);
        } else {
          // Creamy white bottom hemisphere
          let c = WHT[Math.max(0, Math.min(3, Math.floor(l * 3.8)))];
          if (dx >= -3.5 && dx <= -1.5 && dy >= 1.5 && dy <= 3.0) c = WHITE;
          bPx(x, y, c);
        }
      }
    }
    // Composite bobber with crisp dark outline
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (bBuf[i]) { view[i] = bBuf[i]; continue; }
        if (bBuf[i - 1] || bBuf[i + 1] || bBuf[i - S] || bBuf[i + S]) view[i] = K;
      }
    }

    // Playful tiny cyan splash droplets & ripple arcs on fish tug!
    if (ripple > 0) {
      const rw = ripple === 1 ? 10 : 12;
      const ry0 = bobY + 4;
      for (let dx = -rw; dx <= rw; dx++) {
        const adx = Math.abs(dx);
        if (adx < 8) continue;
        const ryR = Math.round(ry0 + (adx - 8) * 0.4);
        if (dx === -rw || dx === rw) {
          if (ryR >= 2 && ryR < S - 2 && bobX + dx >= 2 && bobX + dx < S - 2) {
            view[ryR * S + (bobX + dx)] = RIPPLE_W;
          }
        } else if (adx >= 9 && adx < rw) {
          if (ryR + 2 >= 2 && ryR + 2 < S - 2 && bobX + dx >= 2 && bobX + dx < S - 2) {
            view[(ryR + 2) * S + (bobX + dx)] = RIPPLE;
          }
        }
      }
      // Small splashing water beads
      const lift = ripple === 1 ? -4 : -7;
      for (const sx of [-9, 9]) {
        const px = bobX + sx;
        const py = bobY + lift;
        if (px >= 2 && py >= 2 && px < S - 2 && py < S - 2) {
          view[py * S + px] = RIPPLE_W;
          view[(py + 1) * S + px] = RIPPLE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_fishing_rod_wood_16bit;
},
function(){
const tool_hammer_wood_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const src = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const WD = [c32("#542815"), c32("#80401e"), c32("#b0622d"), c32("#d88e47"), c32("#f4be73")];
  const GRIP = [c32("#2a1e2e"), c32("#45334a"), c32("#684e6e")];
  const IRON = [c32("#181924"), c32("#282a3b"), c32("#414761"), c32("#667191"), c32("#9daac7"), c32("#dfe8f7")];
  const BRASS = [c32("#7d4f16"), c32("#c28a29"), c32("#f2c855")];
  const GOLD = c32("#ffe359");
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  // Build upright hammer template once (centered vertically so clean rotation is effortless)
  function buildTemplate() {
    src.fill(0);
    const cx = 34;

    // 1. Ergonomic wooden handle from y=14 to y=60
    for (let y = 14; y <= 60; y++) {
      const t = (y - 14) / 46;
      // Contoured grip flare at bottom, slight pinch in neck
      let hw = 3.6 + (t > 0.55 ? (t - 0.55) * 4.2 : Math.sin(t * Math.PI) * -0.4);
      if (y > 57) hw -= (y - 57) * 0.9;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        // Cylindrical oak shading from left
        const l = -0.62 * u + 0.55;
        let idx = Math.max(0, Math.min(4, Math.floor(l * 4.6)));
        // Lower handle dark leather grip band
        if (y >= 46 && y <= 56) {
          const rib = ((y - 46) % 3 === 0) ? -1 : 0;
          const gi = Math.max(0, Math.min(2, (u < 0.05 ? 2 : u < 0.55 ? 1 : 0) + rib));
          setPx(src, x, y, GRIP[gi]);
          continue;
        }
        // Subtle wood grain line
        if ((x === cx - 1 && y % 6 < 3) || (x === cx + 1 && (y + 3) % 7 < 3)) {
          idx = Math.max(0, idx - 1);
        }
        setPx(src, x, y, WD[idx]);
      }
    }
    // Small decorative brass collar ferrule below the head
    for (let y = 24; y <= 26; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        setPx(src, x, y, x < cx ? BRASS[2] : (x < cx + 2 ? BRASS[1] : BRASS[0]));
      }
    }

    // 2. Heavy forged black iron hammer head centered around y=19
    // Left side: chunky bell striking face with beveled silver collar
    for (let y = 13; y <= 25; y++) {
      const dy = y - 19;
      if (Math.abs(dy) > 5.8) continue;
      for (let x = 14; x <= 25; x++) {
        let topY = 14.5, botY = 23.5;
        if (x <= 18) { topY = 13; botY = 25; }
        else if (x <= 21) { topY = 14.5; botY = 23.5; }
        else { topY = 15.8; botY = 22.2; }
        if (y < topY || y > botY) continue;
        // Lighting across cylindrical poll & flat striking face
        const v = (y - topY) / (botY - topY || 1);
        let idx = v < 0.25 ? 4 : v < 0.45 ? 3 : v < 0.72 ? 2 : v < 0.88 ? 1 : 0;
        if (x <= 15) idx = v < 0.4 ? 5 : v < 0.75 ? 4 : 2; // bright beveled strike edge
        if (x === 18) idx = Math.max(0, idx - 1);
        setPx(src, x, y, IRON[idx]);
      }
    }

    // Center forged eye cheek block
    for (let y = 13; y <= 25; y++) {
      const dy = y - 19;
      for (let x = 25; x <= 41; x++) {
        const halfH = (x >= 28 && x <= 39) ? 5.8 : 4.6;
        if (Math.abs(dy) > halfH) continue;
        const v = (dy + halfH) / (halfH * 2);
        let idx = v < 0.22 ? 4 : v < 0.42 ? 3 : v < 0.72 ? 2 : v < 0.88 ? 1 : 0;
        if (x >= 29 && x <= 38 && dy >= -2 && dy <= 2) {
          // Subtle inner beveled side cheek facet
          if (Math.abs(dy) === 2) idx = dy < 0 ? 4 : 0;
          else idx = Math.max(1, idx);
        }
        setPx(src, x, y, IRON[idx]);
      }
    }
    // Small brass wedge peak visible at top eye
    for (let x = cx - 2; x <= cx + 2; x++) {
      setPx(src, x, 13, x < cx + 1 ? BRASS[2] : BRASS[1]);
    }

    // Right side: gracefully curved split nail-pulling claw!
    for (let x = 40; x <= 55; x++) {
      const u = (x - 40) / 15;
      const yMid = 18.0 + u * u * 11.0;
      const halfH = 4.3 * (1 - u * 0.72);
      for (let y = Math.floor(yMid - halfH - 0.5); y <= Math.ceil(yMid + halfH + 0.5); y++) {
        const v = (y - (yMid - halfH)) / (halfH * 2 || 1);
        // Tiny dark V-notch showing split dual claw prongs near tip
        if (u > 0.58 && Math.abs(v - 0.52) < 0.14) {
          setPx(src, x, y, IRON[0]);
          continue;
        }
        let idx = v < 0.26 ? 4 : v < 0.48 ? 3 : v < 0.76 ? 2 : 0;
        if (u > 0.78 && v < 0.45) idx = 5;
        setPx(src, x, y, IRON[idx]);
      }
    }

    // Crisp interior dark edge separating head underside and wood neck
    for (let x = 29; x <= 39; x++) {
      setPx(src, x, 24, IRON[0]);
    }
  }

  buildTemplate();

  function spark(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? GOLD : WHITE;
      setPx(view, x - i, y, c);
      setPx(view, x + i, y, c);
      setPx(view, x, y - i, c);
      setPx(view, x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);

    // Double "ton-ton" light tapping swing angle (pivoting at lower grip!)
    // Resting tilt keeps full forged striking face, cheek, and split claw cleanly centered!
    const swingSeq = [
      0.0, 0.08, 0.14, -0.02, -0.22, -0.25, -0.12, 0.02,
      0.08, 0.15, -0.02, -0.23, -0.26, -0.10, 0.0, 0.04,
      0.05, 0.03, 0.01, -0.01, -0.02, -0.02, -0.01, 0.0
    ];
    const angle = -0.36 + swingSeq[t];
    const pivotX = 34;
    const pivotY = 52;
    const destX = 43;
    const destY = 53;

    const cosA = Math.cos(-angle);
    const sinA = Math.sin(-angle);
    for (let y = 3; y <= S - 4; y++) {
      const dy = y - destY;
      for (let x = 3; x <= S - 4; x++) {
        const dx = x - destX;
        const sx = Math.round(pivotX + dx * cosA - dy * sinA);
        const sy = Math.round(pivotY + dx * sinA + dy * cosA);
        if (sx >= 2 && sy >= 2 && sx < S - 2 && sy < S - 2) {
          const v = src[sy * S + sx];
          if (v) buf[y * S + x] = v;
        }
      }
    }

    // Thick crisp dark outline after rotation
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Small crisp gold-white tap sparks on each "ton!" strike beat near striking face
    if (t === 4 || t === 5 || t === 11 || t === 12) {
      const big = t === 4 || t === 11;
      spark(8, 39, big ? 3 : 2);
      setPx(view, 7, 33, GOLD);
      setPx(view, 11, 45, WHITE);
      if (big) {
        setPx(view, 6, 40, GOLD);
        setPx(view, 10, 31, WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hammer_wood_16bit;
},
function(){
const tool_wrench_silver_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const src = new Uint32Array(S * S);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const ST = [c32("#354059"), c32("#526180"), c32("#7889ab"), c32("#a7b7d4"), c32("#d5e1f5"), c32("#f4f8ff"), c32("#ffffff")];
  const CHAN = c32("#5f6e8f");
  const WHITE = c32("#ffffff");
  const CYAN = c32("#c2e5ff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  // Build crisp horizontal double-ended forged wrench template, then rotate smoothly
  function buildTemplate() {
    src.fill(0);
    const cy = 34;

    // Central shaft (x: 19..49) with beveled edges and classic recessed I-beam channel
    for (let x = 18; x <= 50; x++) {
      const halfH = 4.6;
      for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
        const v = (y - (cy - halfH)) / (halfH * 2);
        let c;
        if (v < 0.22) c = ST[5];
        else if (v < 0.34) c = ST[3];
        else if (v < 0.66) c = CHAN;
        else if (v < 0.79) c = ST[2];
        else c = ST[0];
        // Rounded channel ends
        if ((x === 21 || x === 47) && v >= 0.34 && v < 0.66) c = ST[1];
        if ((x < 21 || x > 47) && v >= 0.34 && v < 0.66) c = ST[3];
        setPx(src, x, y, c);
      }
    }

    // Left C/U-shaped open jaw (slightly larger head, classic 15° tilt!)
    function jaw(cx, rOut, rIn, openAng, slotW) {
      const ca = Math.cos(openAng), sa = Math.sin(openAng);
      for (let y = Math.floor(cy - rOut - 1); y <= Math.ceil(cy + rOut + 1); y++) {
        for (let x = Math.floor(cx - rOut - 1); x <= Math.ceil(cx + rOut + 1); x++) {
          const dx = x - cx, dy = y - cy;
          // Slightly elliptical chunky jaw shape
          const d = Math.hypot(dx * 0.94, dy * 1.0);
          if (d > rOut) continue;
          // U-slot opening oriented along openAng
          const proj = dx * ca + dy * sa;
          const perp = -dx * sa + dy * ca;
          if (proj > -rIn * 0.52 && Math.abs(perp) < slotW) continue;

          // Forged bevel lighting
          const l = -0.4 * dx / rOut - 0.7 * dy / rOut + 0.5;
          let idx = Math.max(0, Math.min(5, Math.floor(l * 5.2)));
          // Crisp highlight around outer upper lip & inner jaw edge
          if (d > rOut - 1.4 && dy < 0) idx = 5;
          else if (d > rOut - 1.4 && dy > 2) idx = 0;
          if (Math.abs(Math.abs(perp) - slotW) < 1.1 && proj > -rIn * 0.55) {
            idx = perp < 0 ? 1 : 4;
          }
          setPx(src, x, y, ST[idx]);
        }
      }
    }

    jaw(13.5, 10.6, 5.2, Math.PI + 0.28, 4.3);
    jaw(54.5, 9.6, 4.6, 0.28, 3.8);

    // Smooth fillets joining jaws seamlessly to shaft
    for (let x = 18; x <= 23; x++) {
      const h = 4.6 + (23 - x) * 0.5;
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) {
        const v = (y - (cy - h)) / (h * 2);
        if (Math.abs(v - 0.5) < 0.2 && x >= 21) continue;
        setPx(src, x, y, v < 0.25 ? ST[4] : v > 0.78 ? ST[0] : ST[3]);
      }
    }
    for (let x = 45; x <= 50; x++) {
      const h = 4.6 + (x - 45) * 0.5;
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) {
        const v = (y - (cy - h)) / (h * 2);
        if (Math.abs(v - 0.5) < 0.2 && x <= 47) continue;
        setPx(src, x, y, v < 0.25 ? ST[4] : v > 0.78 ? ST[0] : ST[3]);
      }
    }
  }

  buildTemplate();

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(view, x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? CYAN : WHITE;
      setPx(view, x - i, y, c);
      setPx(view, x + i, y, c);
      setPx(view, x, y - i, c);
      setPx(view, x, y + i, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);

    // Gentle rocking tilt around diagonal -45° + subtle 1px float
    const angle = -0.78 + Math.sin(ph) * 0.14;
    const bob = Math.round(Math.sin(ph * 2) * 1.0);
    const cx = 34, cy = 34;
    const shinePos = -32 + t * 2.4;

    const cosA = Math.cos(-angle);
    const sinA = Math.sin(-angle);
    for (let y = 3; y <= S - 4; y++) {
      const dy = y - (cy + bob);
      for (let x = 3; x <= S - 4; x++) {
        const dx = x - cx;
        const rx = dx * cosA - dy * sinA;
        const ry = dx * sinA + dy * cosA;
        const sx = Math.round(cx + rx);
        const sy = Math.round(cy + ry);
        if (sx >= 2 && sy >= 2 && sx < S - 2 && sy < S - 2) {
          let v = src[sy * S + sx];
          if (v) {
            // Bright diagonal metallic sheen sweeping smoothly across steel
            const dist = Math.abs(rx + ry * 0.3 - shinePos);
            if (dist < 2.2) v = WHITE;
            else if (dist < 4.5 && v !== ST[0]) v = ST[5];
            else if (dist < 6.4 && (v === ST[2] || v === CHAN)) v = ST[4];
            buf[y * S + x] = v;
          }
        }
      }
    }

    // Crisp outer dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Twinkling steel glints at jaw tips
    if (t >= 2 && t <= 9) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0][t - 2];
      sparkle(18, 52 + bob, r);
    }
    if (t >= 18 && t <= 25) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0][t - 18];
      sparkle(49, 15 + bob, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wrench_silver_16bit;
},
function(){
const tool_screwdriver_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const RED = [c32("#5e1120"), c32("#8f182a"), c32("#c42530"), c32("#eb3f40"), c32("#ff736b"), c32("#ffb5a8")];
  const RUB = [c32("#221b29"), c32("#382f42"), c32("#594e66"), c32("#877a96")];
  const ST = [c32("#38435e"), c32("#5c6b8c"), c32("#8c9dbf"), c32("#c4d2eb"), c32("#edf3ff"), c32("#ffffff")];
  const WHITE = c32("#ffffff");
  const ICE = c32("#c8ebff");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    setPx(x, y, WHITE);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? ICE : WHITE;
      if (x - i >= 2) view[y * S + (x - i)] = c;
      if (x + i < S - 2) view[y * S + (x + i)] = c;
      if (y - i >= 2) view[(y - i) * S + x] = c;
      if (y + i < S - 2) view[(y + i) * S + x] = c;
    }
    view[y * S + x] = WHITE;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);

    // Axis oriented diagonally bottom-left -> top-right (~45 deg)
    const ox = 34, oy = 34;
    const angle = -0.785;
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    // Tiny subtle turn bob
    const bobY = Math.round(Math.sin(ph * 2) * 0.6);

    // Scan destination pixels directly in local tool coordinates (u along axis, v perpendicular)
    for (let y = 3; y <= S - 4; y++) {
      for (let x = 3; x <= S - 4; x++) {
        const dx = x - ox;
        const dy = y - (oy + bobY);
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;

        // 1. Red molded fluted grip handle: u in [-31 .. -4]
        if (u >= -31 && u <= -4) {
          let r;
          if (u < -26) {
            // Rounded butt cap dome
            const tt = (u + 31) / 5;
            r = 7.4 * Math.sqrt(Math.max(0, tt * (2 - tt)));
          } else if (u < -22) {
            r = 7.4;
          } else if (u < -11) {
            r = 7.4 - ((u + 22) / 11) * 0.4;
          } else if (u < -8) {
            // Narrow ergonomic waist flare
            r = 7.0 - Math.sin(((u + 11) / 3) * Math.PI) * 1.4;
          } else {
            // Front flanged finger bolster guard
            r = 7.8 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 7) / 4.2, 2) * 0.45));
          }

          if (Math.abs(v) > r) continue;
          const nv = v / (r || 1);
          const nz = Math.sqrt(Math.max(0, 1 - nv * nv));
          // Rotating anti-slip groove phase (bold crisp longitudinal ridges!)
          const theta = Math.asin(Math.max(-1, Math.min(1, nv))) + ph;
          const inFluteZone = u >= -24.5 && u <= -10.5;
          const groove = inFluteZone ? Math.cos(theta * 5.0) : 0;

          // Cylindrical red plastic shading (top-left bright!)
          let light = 0.56 - 0.50 * nv + 0.32 * nz;
          if (inFluteZone) {
            if (groove < -0.42) light -= 0.44;
            else if (groove < -0.15) light -= 0.22;
            else if (groove > 0.55) light += 0.16;
          }

          // Glossy rotating specular streak down the red grip
          const specDist = Math.abs(Math.sin(theta - 0.6));
          if (specDist < 0.14 && nv < 0.25 && groove >= -0.4) {
            setPx(x, y, nv < -0.35 ? WHITE : RED[5]);
            continue;
          }

          // Dark rubber bolster trim ring near front of handle
          if (u >= -10.2 && u <= -8.1) {
            const ri = Math.max(0, Math.min(3, Math.floor((0.6 - 0.5 * nv) * 3.8)));
            setPx(x, y, RUB[ri]);
            continue;
          }

          // Subtle butt end groove seam
          if (Math.abs(u + 25.5) < 0.55) {
            setPx(x, y, RED[0]);
            continue;
          }

          const ri = Math.max(0, Math.min(5, Math.floor(light * 5.4)));
          setPx(x, y, RED[ri]);
          continue;
        }

        // 2. Front silver ferrule collar ring: u in [-4 .. -0.5]
        if (u > -4 && u <= -0.5) {
          const r = 3.8 - (u + 4) * 0.16;
          if (Math.abs(v) > r) continue;
          const nv = v / (r || 1);
          const l = 0.55 - 0.58 * nv;
          const si = Math.max(0, Math.min(5, Math.floor(l * 5.4)));
          setPx(x, y, ST[si]);
          continue;
        }

        // 3. Long silver steel cylindrical shaft: u in [-0.5 .. 23.5]
        if (u > -0.5 && u <= 23.5) {
          const r = 2.6;
          if (Math.abs(v) > r) continue;
          const nv = v / r;
          // Rotating steel sheen band wrapping around the shaft
          const spinWave = Math.sin(nv * 2.2 + ph * 2.0);
          let si = Math.max(0, Math.min(4, Math.floor((0.55 - 0.55 * nv) * 4.5)));
          if (spinWave > 0.72 && nv < 0.45) si = 5;
          else if (spinWave > 0.35 && si < 4) si = Math.max(si, 4);
          setPx(x, y, ST[si]);
          continue;
        }

        // 4. Sculpted Phillips cross-head (+) tip: u in [23.5 .. 33.5]
        if (u > 23.5 && u <= 33.5) {
          const tt = (u - 23.5) / 10.0;
          const r = 2.9 * (1 - tt * 0.74);
          if (Math.abs(v) > r) continue;
          const nv = v / (r || 1);
          // Alternating cross-flute shadows rotating with phase
          const rot = Math.cos(nv * 3.0 + ph * 2.0);
          let c;
          if (u > 31.5) c = nv < 0 ? ST[5] : ST[1];
          else if (Math.abs(nv) < 0.38 && rot > -0.25) c = ST[0]; // dark carved X groove!
          else if (rot < -0.5) c = ST[1];
          else c = nv < 0 ? ST[5] : ST[2];
          setPx(x, y, c);
        }
      }
    }

    // Thick crisp dark outline
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }

    // Twinkling metal glint at the spinning Phillips tip & shaft
    if (t >= 4 && t <= 11) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 4];
      if (r > 0) sparkle(55, 11 + bobY, r);
    }
    if (t >= 19 && t <= 25) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 19];
      if (r > 0) sparkle(44, 21 + bobY, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_screwdriver_red_16bit;
},
function(){
const tool_paint_bucket_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const TIN = [c32("#38435e"), c32("#5b6b8f"), c32("#8b9dc2"), c32("#c2d0ea"), c32("#edf3ff"), c32("#ffffff")];
  const BLUE = [c32("#0c3378"), c32("#1255ba"), c32("#1e82f0"), c32("#4bb5ff"), c32("#9ce0ff"), c32("#e8faff")];
  const RED = [c32("#691124"), c32("#a61c31"), c32("#de313c"), c32("#ff6661"), c32("#ffaaa0")];
  const BRIS = [c32("#876747"), c32("#b89568"), c32("#e0c496"), c32("#f7e7c6")];
  const WHITE = c32("#ffffff");

  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) buf[y * S + x] = c;
  }

  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) setPx(x, y, typeof fn === "function" ? fn(dx, dy, r) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, c);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const wobble = Math.sin(ph) * 1.1;
    buf.fill(0);

    // 1. Silver round paint can (centered slightly left at cx=27 so brush fits nicely on right)
    const cx = 27;
    const yTop = 21;
    const yBot = 57;
    const rx = 18.2;
    const ry = 6.2;

    // Back wire bail ear hints
    setPx(cx - 19, yTop + 4, TIN[2]);
    setPx(cx + 19, yTop + 4, TIN[0]);

    // Cylindrical silver metal wall with horizontal reinforcement ribs
    for (let y = yTop; y <= yBot; y++) {
      const botArc = yBot - 1 + ry * 0.85 * Math.sqrt(1);
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const yMax = (yBot - ry * 0.72) + ry * 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > yMax + 0.3) continue;

        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let l = -0.5 * u + 0.65 * nz;
        // Crisp bright metallic reflection column near u = -0.45
        if (u >= -0.56 && u <= -0.34) l += 0.32;
        if (u >= -0.18 && u <= -0.06) l -= 0.14;
        if (u >= 0.42 && u <= 0.56) l += 0.12;
        let idx = Math.max(0, Math.min(5, Math.floor(l * 4.9)));

        // Raised horizontal metal stamping ribs near top & bottom
        const yRimBase = yTop + ry + ry * Math.sqrt(Math.max(0, 1 - u * u));
        if (Math.abs(y - (yRimBase + 2)) < 0.8 || Math.abs(y - (yMax - 3)) < 0.9) {
          idx = u < 0.25 ? Math.min(5, idx + 1) : Math.max(0, idx - 1);
        }
        if (y > yMax - 1.6) idx = Math.max(0, idx - 1);
        if (u > 0.86) idx = 0;

        setPx(x, y, TIN[idx]);
      }
    }

    // Thick rim steel lip around the top opening
    for (let y = Math.floor(yTop - ry - 1); y <= Math.ceil(yTop + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 1.2); x <= Math.ceil(cx + rx + 1.2); x++) {
        const u = (x - cx) / (rx + 0.6);
        const v = (y - yTop) / (ry + 0.4);
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d > 0.72) {
          const ci = u < -0.2 ? 5 : u < 0.3 ? 3 : u < 0.65 ? 2 : 0;
          setPx(x, y, TIN[ci]);
        }
      }
    }

    // 2. Brimming vivid glossy BLUE paint pool inside the top opening (gentle wobble!)
    for (let y = Math.floor(yTop - ry); y <= Math.ceil(yTop + ry); y++) {
      for (let x = Math.floor(cx - rx + 1); x <= Math.ceil(cx + rx - 1); x++) {
        const u = (x - cx) / (rx - 1.1);
        const v = (y - yTop) / (ry - 0.9);
        const d = u * u + v * v;
        if (d > 1.0) continue;
        const wave = Math.sin(u * 4.5 + ph * 2.0) * 0.14;
        let l = 0.52 - 0.25 * u - 0.35 * v + wave;
        let idx = Math.max(0, Math.min(4, Math.floor(l * 4.8)));
        // Glossy bright sky-blue surface highlight crescent
        if (d < 0.62 && v < 0.1 && u < 0.2 && u > -0.68) idx = 4;
        if (u > -0.58 && u < -0.28 && v > -0.45 && v < -0.1) idx = 5;
        setPx(x, y, BLUE[idx]);
      }
    }

    // Glossy thick overflowing blue paint drips cascading down the silver front!
    const dripStretch = Math.sin(ph) * 2.2;
    const drips = [
      { ox: -10, w: 4.3, len: 10.5 + Math.sin(ph + 1.0) * 1.2 },
      { ox: -1, w: 5.0, len: 19.0 + dripStretch },
      { ox: 8, w: 4.2, len: 14.0 - Math.sin(ph + 0.5) * 1.5 },
      { ox: 14, w: 2.8, len: 7.5 + Math.sin(ph + 2.0) * 0.8 }
    ];
    for (let x = Math.floor(cx - rx + 1); x <= Math.floor(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.95) continue;
      const yRim = yTop + ry * Math.sqrt(Math.max(0, 1 - u * u)) - 1;
      let dripBottom = yRim + 3.0 + Math.sin(u * 6.0) * 0.8;
      let dropCenter = 0;
      let isEdge = false;
      for (const dr of drips) {
        const dx = (x - (cx + dr.ox)) / dr.w;
        if (Math.abs(dx) < 1.0) {
          const lobe = Math.sqrt(Math.max(0, 1 - dx * dx)) * dr.len;
          if (yRim + lobe > dripBottom) {
            dripBottom = yRim + lobe;
            dropCenter = dx;
            isEdge = Math.abs(dx) > 0.72;
          }
        }
      }
      for (let y = Math.floor(yRim); y <= Math.ceil(dripBottom); y++) {
        const relY = (y - yRim) / (dripBottom - yRim || 1);
        // Dark cast shadow directly under paint overhang
        if (y === Math.ceil(yRim + 1) && y === Math.ceil(dripBottom)) {
          setPx(x, y + 1, TIN[0]);
        }
        let c;
        if (relY > 0.88 || dropCenter > 0.65) c = BLUE[0];
        else if (dropCenter < -0.25 && dropCenter > -0.6 && relY < 0.78) c = BLUE[4];
        else if (dropCenter < -0.3 && relY < 0.45 && relY > 0.15) c = WHITE;
        else if (u < -0.2 && relY < 0.6) c = BLUE[3];
        else if (u < 0.35) c = BLUE[2];
        else c = BLUE[1];
        if (isEdge && dropCenter > 0.7) c = BLUE[0];
        setPx(x, y, c);
      }
      // Subtle 1px shadow right below each drip
      const shY = Math.ceil(dripBottom) + 1;
      if (shY <= yBot - 4) setPx(x, shY, TIN[0]);
    }

    // Detached falling blue droplet "potari!" near middle drip
    if (t >= 10 && t <= 26) {
      const fProg = (t - 10) / 16;
      const dy = Math.round(45 + fProg * 8.5);
      const dx = cx - 1;
      if (dy <= yBot - 2) {
        setPx(dx, dy, BLUE[1]);
        setPx(dx - 1, dy, BLUE[3]);
        setPx(dx - 1, dy - 1, WHITE);
        setPx(dx, dy + 1, BLUE[0]);
        setPx(dx - 1, dy + 1, BLUE[2]);
      }
    }

    // Wire bail handle hanging gracefully across the lower left-front side
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI * (i / 48);
      const hx = cx - Math.cos(a) * (rx + 1.8);
      const hy = yTop + 4 + Math.sin(a) * 19.5;
      if (a > 0.12 && a < Math.PI - 0.12) {
        setPx(hx, hy, a < 1.2 ? TIN[4] : TIN[2]);
        setPx(hx, hy + 1, TIN[0]);
      }
    }
    // Riveted wire bracket ears
    disc(cx - 18, yTop + 4, 2.0, (dx, dy) => (dx + dy < 0 ? TIN[4] : TIN[0]));
    disc(cx + 18, yTop + 4, 2.0, (dx, dy) => (dx + dy < 0 ? TIN[3] : TIN[0]));

    // 3. Cute DIY Paintbrush with RED wooden handle resting diagonally on the right!
    const bBuf = new Uint32Array(S * S);
    function bPx(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) bBuf[y * S + x] = c;
    }

    const tilt = Math.sin(ph) * 0.04;
    const pivotX = 52, pivotY = 56;
    const bx = 52, by = 34;
    for (let y = 7; y <= 60; y++) {
      for (let x = 40; x <= 64; x++) {
        const dx = x - pivotX;
        const dy = y - pivotY;
        const ca = Math.cos(-tilt), sa = Math.sin(-tilt);
        const rx2 = pivotX + dx * ca - dy * sa;
        const ry2 = pivotY + dx * sa + dy * ca;
        // Shift slight lean left toward bucket top
        const u = ry2; // vertical 7..60
        const v = rx2 - (56 - (u - 7) * 0.16);

        // Red wooden handle (u: 7..36)
        if (u >= 7 && u <= 36) {
          let w = 2.6;
          if (u < 14) w = 3.2 * Math.sqrt(Math.max(0, (u - 6.5) / 7.5));
          else if (u < 24) w = 3.2 - (u - 14) * 0.12;
          else if (u < 30) w = 2.0 + (u - 24) * 0.45;
          else w = 4.7;
          if (Math.abs(v) > w) continue;
          // Hanging hole near top of red handle
          if (Math.hypot(v, u - 12.2) < 1.15) continue;
          const nv = v / (w || 1);
          const ri = Math.max(0, Math.min(4, Math.floor((0.55 - 0.58 * nv) * 4.5)));
          bPx(x, y, RED[ri]);
          continue;
        }
        // Silver metal ferrule collar (u: 36..43)
        if (u > 36 && u <= 43) {
          const w = 4.8 + (u - 36) * 0.08;
          if (Math.abs(v) > w) continue;
          const nv = v / w;
          const ridge = Math.abs(u - 38.5) < 0.7 || Math.abs(u - 41.2) < 0.7;
          const si = ridge ? 1 : Math.max(0, Math.min(5, Math.floor((0.58 - 0.58 * nv) * 5.2)));
          bPx(x, y, TIN[si]);
          continue;
        }
        // Flared bristles (u: 43..59) heavily dipped in wet vivid blue paint!
        if (u > 43 && u <= 59) {
          const bt = (u - 43) / 16;
          const w = 5.2 + bt * 2.0;
          if (Math.abs(v) > w) continue;
          // Scalloped soft bristle tips at very bottom
          const tipCut = 59 - Math.abs(Math.sin(v * 1.4)) * 1.6;
          if (u > tipCut) continue;
          const nv = v / w;
          const strand = Math.sin(v * 2.5);
          // Upper bristles: warm cream; lower half: drenched wet cobalt-sky blue!
          const dipLine = 49.5 + Math.sin(v * 1.1) * 1.4;
          if (u < dipLine) {
            let bi = nv < -0.25 ? 3 : nv < 0.3 ? 2 : nv < 0.7 ? 1 : 0;
            if (strand < -0.55 && bi > 0) bi--;
            bPx(x, y, BRIS[bi]);
          } else {
            let bl = nv < -0.35 ? 4 : nv < 0.2 ? 3 : nv < 0.68 ? 2 : 1;
            if (u > 56.5) bl = Math.max(0, bl - 1);
            if (strand < -0.6 && bl > 0) bl--;
            if (nv >= -0.42 && nv <= -0.18 && u >= 52 && u <= 54.5) bl = 5;
            bPx(x, y, BLUE[bl]);
          }
        }
      }
    }

    // Outline the paint can first, then composite outlined brush cleanly in front
    view.set(buf);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) view[i] = K;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (bBuf[i]) { view[i] = bBuf[i]; continue; }
        if (bBuf[i - 1] || bBuf[i + 1] || bBuf[i - S] || bBuf[i + S]) view[i] = K;
      }
    }

    // Specular wet twinkle on blue paint brim
    if (t >= 2 && t <= 9) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 2];
      if (r > 0) {
        const sx = 24, sy = 20;
        view[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          view[sy * S + (sx - k)] = k === r ? BLUE[5] : WHITE;
          view[sy * S + (sx + k)] = k === r ? BLUE[5] : WHITE;
          view[(sy - k) * S + sx] = k === r ? BLUE[5] : WHITE;
          view[(sy + k) * S + sx] = k === r ? BLUE[5] : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_paint_bucket_16bit;
},
function(){
const tool_feather_quill_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const fBuf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const GLASS = [c32("#52688a"), c32("#7fa0c4"), c32("#b4d3eb"), c32("#e0f1ff"), c32("#ffffff")];
  const INK = [c32("#081136"), c32("#0f225c"), c32("#1c3d8f"), c32("#3062bf"), c32("#5b94eb")];
  const GOLD = [c32("#6e4414"), c32("#ab7120"), c32("#e0a63a"), c32("#f7d674")];
  const FEA = [c32("#8f9cb8"), c32("#b9c4d9"), c32("#dbe2f0"), c32("#f2f5fc"), c32("#ffffff")];
  const QUILL = [c32("#6d6278"), c32("#a89fb5"), c32("#d8d1e0"), c32("#fff8f0")];
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function composeOutlined(layer) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) { view[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) view[i] = K;
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;
    const slosh = Math.sin(ph - 0.5) * 0.9;
    buf.fill(0);
    fBuf.fill(0);
    view.fill(0);

    // 1. Square faceted glass inkwell bottle (bottom-left, firmly grounded)
    const cx = 25;
    const yBodyTop = 36;
    const yBot = 59;

    // Bottle beveled square shoulders & thick glass body
    for (let y = 28; y <= yBot; y++) {
      let hw;
      if (y < 32) {
        // Flared glass mouth lip & neck collar
        hw = y < 30 ? 8.2 : 6.4;
      } else if (y < 37) {
        // Sloped beveled glass shoulder widening into square bottle
        hw = 6.4 + (y - 32) * 1.9;
      } else if (y < 56) {
        hw = 15.8;
      } else {
        // Chamfered heavy glass base
        hw = 15.8 - (y - 56) * 0.7;
      }

      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;

        // Metal/brass collar neck band
        if (y >= 28 && y <= 31) {
          if (y === 28 || y === 31) {
            const gi = u < -0.2 ? 3 : u < 0.35 ? 2 : u < 0.7 ? 1 : 0;
            setPx(buf, x, y, GOLD[gi]);
          } else {
            const gi = u < -0.35 ? 3 : u < 0.15 ? 2 : u < 0.6 ? 1 : 0;
            setPx(buf, x, y, GOLD[gi]);
          }
          continue;
        }

        // Glass bottle walls and beveled facet corners
        const isThickWall = Math.abs(u) > 0.78 || y >= 55 || (y >= 32 && y <= 36 && Math.abs(u) > 0.65);
        const inkLevel = 42.5 + slosh * u;
        if (!isThickWall && y >= inkLevel && y < 55) {
          // Deep royal-indigo-blue ink liquid inside the clear glass!
          const depth = (y - inkLevel) / (55 - inkLevel);
          if (y < inkLevel + 1.9) {
            // Luminous curved ink meniscus surface!
            const mi = u < -0.25 ? 4 : u < 0.25 ? 3 : 2;
            setPx(buf, x, y, INK[mi]);
          } else {
            let ii = depth > 0.6 ? 0 : depth > 0.28 ? 1 : 2;
            if (u < -0.45 && depth < 0.55) ii = 3;
            if (u > 0.45) ii = Math.max(0, ii - 1);
            // Tiny submerged quill nib hint visible inside glass
            const nibX = cx + 2 - (y - 36) * 0.28;
            if (Math.abs(x - nibX) < 1.0 && y < 51) {
              setPx(buf, x, y, y < 48 ? INK[3] : INK[4]);
            } else {
              setPx(buf, x, y, INK[ii]);
            }
          }
        } else if (isThickWall) {
          // Thick beveled icy-blue glass corner facets
          let gi = 2;
          if (u < -0.78) gi = u < -0.88 ? 4 : 3;
          else if (u > 0.78) gi = u > 0.9 ? 0 : 1;
          if (y >= 55) gi = y === 55 ? 2 : (u < 0 ? 1 : 0);
          if (y >= 32 && y <= 35 && u < -0.3) gi = 4;
          else if (y >= 32 && y <= 35 && u > 0.5) gi = 1;
          setPx(buf, x, y, GLASS[gi]);
        } else {
          // Clear airy glass interior above the ink line
          let gi = 3;
          if (u < -0.45) gi = 4;
          else if (u > 0.52) gi = 2;
          if (y === 37 || y === 38) gi = u < 0 ? 4 : 2;
          setPx(buf, x, y, GLASS[gi]);
        }
      }
    }

    // Diagonal bright white glass glare reflection highlights on bottle front
    for (let y = 39; y <= 52; y++) {
      if (y === 45) continue;
      setPx(buf, cx - 10, y, WHITE);
      if (y >= 40 && y <= 49) setPx(buf, cx - 9, y, GLASS[3]);
    }
    setPx(buf, cx - 11, 35, WHITE);
    setPx(buf, cx - 10, 34, WHITE);
    setPx(buf, cx + 10, 41, GLASS[3]);
    setPx(buf, cx + 10, 42, GLASS[2]);

    // Front brass decorative square plate seal? No — keep crisp glass look + slight vertical facet line
    for (let y = 37; y <= 55; y++) {
      setPx(buf, cx - 12, y, GLASS[4]);
      setPx(buf, cx + 12, y, GLASS[1]);
    }

    // 2. Graceful snowy-white bird feather quill emerging diagonally from the bottle neck!
    // Base seated inside inkwell mouth (25, 29) sweeping up-right with gentle secondary sway wave!
    function spinePt(u) {
      // u: 0 (in bottle neck) -> 1 (graceful feather tip upper right)
      const tipLag = Math.sin(ph - 0.85) * 2.6;
      const dx = sway * u * u + tipLag * Math.pow(u, 3);
      const dy = -Math.sin(ph) * 0.7 * u * u;
      return [
        25.0 + u * 31.5 + dx * 0.75,
        29.5 - u * 21.0 - Math.sin(u * Math.PI * 0.85) * 7.0 + dy
      ];
    }

    // Draw feather barbs first via parametric scan around the spine curve
    for (let i = 10; i <= 140; i++) {
      const u = i / 140;
      const [sx, sy] = spinePt(u);
      // Tangent vector
      const [sx2, sy2] = spinePt(Math.min(1.01, u + 0.01));
      const tx = sx2 - sx, ty = sy2 - sy;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len; // normal pointing up-left

      // Plump elegant plume silhouette envelope
      let wTop = 0, wBot = 0;
      if (u >= 0.24) {
        const bu = (u - 0.24) / 0.76;
        const env = Math.sin(Math.pow(bu, 0.68) * Math.PI);
        wTop = env * 11.2;
        wBot = env * 8.6;
        // Delicate realistic bird-feather V-notches along both edges!
        if ((Math.abs(bu - 0.28) < 0.032) || (Math.abs(bu - 0.62) < 0.028)) wBot *= 0.56;
        if (Math.abs(bu - 0.45) < 0.026) wTop *= 0.62;
        if (Math.abs(bu - 0.76) < 0.022) wTop *= 0.68;
      }

      // Draw upper barb side (bright snowy white) & lower barb side (soft periwinkle-silver shade)
      for (let d = -wBot; d <= wTop; d += 0.45) {
        const px = sx + nx * d;
        const py = sy + ny * d;
        const ad = d >= 0 ? d / (wTop || 1) : -d / (wBot || 1);
        // Subtle barb striation diagonals
        const barb = Math.sin((u * 38.0 - ad * 7.5)) > 0.62;
        let col;
        if (d > 0) {
          col = ad > 0.72 ? FEA[4] : ad > 0.35 ? FEA[3] : FEA[2];
          if (barb && ad > 0.2) col = FEA[2];
          if (u > 0.88 && d > 0) col = FEA[4];
        } else {
          col = ad > 0.7 ? FEA[0] : ad > 0.35 ? FEA[1] : FEA[2];
          if (barb && ad > 0.25) col = FEA[0];
        }
        setPx(fBuf, px, py, col);
      }
    }

    // Draw the smooth central curved feather rachis (shaft) cleanly on top
    for (let i = 0; i <= 140; i++) {
      const u = i / 140;
      const [sx, sy] = spinePt(u);
      const r = u < 0.25 ? 1.25 : 0.9 - u * 0.45;
      const sc = u < 0.24 ? (u < 0.08 ? INK[2] : QUILL[3]) : FEA[1];
      setPx(fBuf, sx, sy, sc);
      if (r >= 0.8) {
        setPx(fBuf, sx + 1, sy, u < 0.24 ? QUILL[1] : FEA[2]);
        setPx(fBuf, sx, sy + 1, u < 0.24 ? QUILL[0] : FEA[0]);
      }
    }

    // Composite glass inkwell with crisp dark outline, then feather quill in front!
    composeOutlined(buf);
    // Keep front lip rim cleanly over shaft base so quill visibly goes INSIDE the neck
    for (let x = cx - 7; x <= cx + 7; x++) {
      const u = (x - cx) / 7.5;
      const c = u < -0.2 ? GOLD[3] : u < 0.35 ? GOLD[2] : GOLD[0];
      if (view[29 * S + x]) view[29 * S + x] = c;
    }
    composeOutlined(fBuf);
    // Re-stamp tiny front lip rim pixels so quill clearly dips into the inkwell mouth
    for (let x = cx - 7; x <= cx + 7; x++) {
      const u = (x - cx) / 7.5;
      view[30 * S + x] = u < -0.2 ? GOLD[3] : u < 0.3 ? GOLD[2] : GOLD[1];
      view[31 * S + x] = K;
    }

    // Tiny white glint star twinkling near feather crest & bottle shoulder
    if (t >= 8 && t <= 15) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t - 8];
      if (r > 0) {
        const sx = 47, sy = 10;
        view[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          view[sy * S + (sx - k)] = WHITE;
          view[sy * S + (sx + k)] = WHITE;
          view[(sy - k) * S + sx] = WHITE;
          view[(sy + k) * S + sx] = WHITE;
        }
      }
    }
    if (t >= 22 && t <= 28) {
      const r = [0, 1, 2, 1, 0, 0, 0][t - 22];
      if (r > 0) {
        const sx = 14, sy = 36;
        view[sy * S + sx] = WHITE;
        for (let k = 1; k <= r; k++) {
          view[sy * S + (sx - k)] = GLASS[4];
          view[sy * S + (sx + k)] = GLASS[4];
          view[(sy - k) * S + sx] = GLASS[4];
          view[(sy + k) * S + sx] = GLASS[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_feather_quill_16bit;
},
function(){
const ui_home_solid_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const rBuf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const BLUE = [c32("#102c66"), c32("#184ba6"), c32("#2474db"), c32("#3fa2ff"), c32("#78caff"), c32("#c2e9ff")];
  const WALL = [c32("#9d9fb8"), c32("#c7c9dc"), c32("#e6e2dc"), c32("#f7f1e6"), c32("#fffcf5")];
  const BASE = [c32("#454c66"), c32("#697391"), c32("#96a0bd")];
  const DOOR = [c32("#472115"), c32("#733820"), c32("#a8582b"), c32("#d67e3e")];
  const GOLD = [c32("#cf7c17"), c32("#f5b82e"), c32("#ffe359"), c32("#fff8c7")];
  const WHITE = c32("#ffffff");

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function composeOutlined(layer) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) { view[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) view[i] = K;
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);
    rBuf.fill(0);
    view.fill(0);

    // Roof pops lightly ("pon!") while house wall gently breathes
    const popSeq = [0, 0, -1, -2, -3, -2, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const roofDy = popSeq[t];
    const wallSq = roofDy === 1 ? 1 : 0;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    const cx = 34;

    // 1. Rounded cream-ivory house body + sturdy slate plinth
    const wTop = 27 + wallSq;
    const wBot = 57;
    const wLeft = 17 - wallSq;
    const wRight = 51 + wallSq;
    for (let y = wTop; y <= wBot; y++) {
      for (let x = wLeft; x <= wRight; x++) {
        // Softly rounded bottom corners
        if (y > wBot - 2 && (x === wLeft || x === wRight)) continue;
        const u = (x - wLeft) / (wRight - wLeft);
        if (y >= 53) {
          // Grounded stone plinth base
          let bi = y === 53 ? 2 : (y >= 56 ? 0 : (u > 0.72 ? 0 : u < 0.25 ? 2 : 1));
          setPx(buf, x, y, BASE[bi]);
          continue;
        }
        // Subtle eaves shadow directly under the roof
        if (y < wTop + 4) {
          setPx(buf, x, y, WALL[y < wTop + 2 ? 0 : 1]);
          continue;
        }
        let wi = u < 0.22 ? 4 : u < 0.65 ? 3 : u < 0.85 ? 2 : 1;
        if (y > 49 && u > 0.6) wi = 0;
        // Subtle masonry block bevel lines on lower corners
        if ((y === 41 || y === 47) && (x < wLeft + 5 || x > wRight - 5)) wi = Math.max(1, wi - 1);
        setPx(buf, x, y, WALL[wi]);
      }
    }

    // Warm golden ambient glow halo spilling lightly onto the wall around the door pane
    const winCx = cx, winCy = 42 + wallSq;
    if (glow > 0.35) {
      for (let y = winCy - 6; y <= winCy + 6; y++) {
        for (let x = winCx - 7; x <= winCx + 7; x++) {
          const d = Math.hypot(x - winCx, y - winCy);
          if (d >= 4.2 && d <= 6.2 && buf[y * S + x] === WALL[3]) {
            if (glow > 0.72 && d < 5.3) setPx(buf, x, y, GOLD[3]);
          }
        }
      }
    }

    // 2. Centered chunky arched wooden door with warmly glowing pane!
    for (let y = 37 + wallSq; y <= 55; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        // Arched rounded top
        const dy = y - (43 + wallSq);
        const dx = x - cx;
        if (dy < 0 && dx * dx + dy * dy > 36) continue;
        // Door dark frame trim
        const onFrame = (dy < 0 && dx * dx + dy * dy > 25) || Math.abs(dx) === 6;
        if (onFrame) {
          setPx(buf, x, y, dx < 0 ? DOOR[2] : DOOR[0]);
          continue;
        }
        // Vertical wooden plank seam
        let di = dx < -1 ? 3 : dx < 3 ? 2 : 1;
        if (dx === 0 && y > 47 + wallSq) di = 0;
        if (y >= 54) di = 0;
        setPx(buf, x, y, DOOR[di]);
      }
    }
    // Small brass doorknob
    setPx(buf, cx + 3, 49 + wallSq, GOLD[2]);
    setPx(buf, cx + 3, 50 + wallSq, GOLD[0]);
    // Door step sill
    for (let x = cx - 7; x <= cx + 7; x++) setPx(buf, x, 56, x < cx + 3 ? BASE[2] : BASE[0]);
    setPx(buf, cx - 7, 57, BASE[1]);
    setPx(buf, cx + 7, 57, BASE[0]);

    // Warmly glowing small rounded pane inside the door!
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && (dy === -3 || dy === 2)) continue;
        const wx = winCx + dx, wy = winCy + dy;
        if (dx === 0 || dy === -1) {
          setPx(buf, wx, wy, DOOR[0]); // cute cross mullion bar
        } else {
          const col = glow > 0.65 ? (dx < 0 && dy < -1 ? WHITE : GOLD[3]) :
                      glow > 0.3 ? (dx < 0 ? GOLD[3] : GOLD[2]) :
                      (dx < 0 ? GOLD[2] : GOLD[1]);
          setPx(buf, wx, wy, col);
        }
      }
    }

    // 3. Cute little rounded chimney on the right slope of the roof
    for (let y = 13 + roofDy; y <= 24 + roofDy; y++) {
      for (let x = 42; x <= 49; x++) {
        const cap = y <= 15 + roofDy;
        const ci = cap ? (x < 45 ? 4 : x < 48 ? 2 : 1) : (x < 44 ? 3 : x < 47 ? 2 : 0);
        setPx(rBuf, x, y, BLUE[ci]);
        if (y === 16 + roofDy) setPx(rBuf, x, y, BLUE[0]);
      }
    }

    // 4. Plump rounded cerulean-blue triangular gable roof!
    for (let y = 9 + roofDy; y <= 33 + roofDy; y++) {
      const ry = y - (9 + roofDy);
      // Softly rounded apex + cozy rounded overhanging eaves
      let hw;
      if (ry < 3) hw = 3.0 + ry * 2.0;
      else if (ry < 21) hw = 7.0 + (ry - 2) * 0.86;
      else hw = 23.0;

      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        // Rounded eaves curl tips & curved arch underneath center
        const botLimit = ry > 20 ? 32 + roofDy - Math.max(0, (adx - 18) * 0.45) : 99;
        if (y > botLimit) continue;
        // Soft curve upward slightly at very bottom center for friendly rounded icon feel
        if (y > 30 + roofDy && adx < 18) continue;

        // 3D beveled blue roof shading (left slope bright sky-blue, right slope deep royal blue!)
        let bi;
        if (ry <= 1) bi = 5;
        else if (dx < 0) {
          bi = adx > hw - 2.6 ? 5 : adx > hw - 5.2 ? 4 : (ry < 10 ? 4 : 3);
        } else if (dx <= 1.2) {
          bi = 4; // center ridge crest
        } else {
          bi = adx > hw - 2.8 ? 0 : ry > 18 ? 1 : 2;
        }
        // Subtle stylized horizontal shingle step bands for rich 16bit craft!
        const sh = (ry + 1) % 5;
        if (sh === 0 && ry >= 5 && ry <= 20) bi = Math.max(0, bi - 1);
        else if (sh === 1 && ry >= 6 && ry <= 21 && dx < 0) bi = Math.min(5, bi + 1);
        // Thick glossy curved lip along the lower eaves
        if (y >= 29 + roofDy && y <= 31 + roofDy) {
          bi = y === 29 + roofDy ? (dx < 2 ? 5 : 3) : (dx < 0 ? 1 : 0);
        }
        setPx(rBuf, x, y, BLUE[bi]);
      }
    }

    // Glossy specular pill highlight on the left blue roof slope
    for (let k = 0; k < 6; k++) {
      setPx(rBuf, 30 - k * 1.15, 15 + roofDy + k * 1.6, WHITE);
      setPx(rBuf, 31 - k * 1.15, 15 + roofDy + k * 1.6, BLUE[5]);
    }

    // Composite body first, then chunky rounded roof popping happily on top!
    composeOutlined(buf);
    composeOutlined(rBuf);

    // Subtle warm sparkle dot near door pane at peak glow
    if (glow > 0.85) {
      const sx = cx - 4, sy = 36 + wallSq;
      view[sy * S + sx] = WHITE;
      view[(sy - 1) * S + sx] = GOLD[3];
      view[(sy + 1) * S + sx] = GOLD[3];
      view[sy * S + (sx - 1)] = GOLD[3];
      view[sy * S + (sx + 1)] = GOLD[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_home_solid_16bit;
},
function(){
const ui_settings_sliders_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const view = new Uint32Array(img.data.buffer);
  const tBuf = new Uint32Array(S * S);
  const kBuf = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const TRK = [c32("#2f3852"), c32("#444f70"), c32("#617096"), c32("#8b9bbf"), c32("#c2d0eb")];
  const FILL = [c32("#12479c"), c32("#1e72d9"), c32("#3fa2ff"), c32("#7fd0ff"), c32("#cceeff")];
  const KNOB = [c32("#0f2e6e"), c32("#1954ba"), c32("#2886f0"), c32("#5cb8ff"), c32("#a8e0ff"), c32("#ffffff")];
  const RIM = [c32("#8b9ec4"), c32("#d8e4f7"), c32("#ffffff")];

  function setPx(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) arr[y * S + x] = c;
  }

  function composeOutlined(layer) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (layer[i]) { view[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) view[i] = K;
      }
    }
  }

  function drawPillTrack(cy, knobX) {
    const x0 = 13, x1 = 55, r = 4.2;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      const dy = y - cy;
      for (let x = Math.floor(x0 - r); x <= Math.ceil(x1 + r); x++) {
        const dx = x < x0 ? x - x0 : x > x1 ? x - x1 : 0;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        // Recessed 3D channel housing rim
        if (d > r - 1.2) {
          setPx(tBuf, x, y, dy < 0 ? TRK[0] : TRK[4]);
          continue;
        }
        // Left of knob = glowing vibrant blue active track; right = cool slate groove!
        if (x <= knobX) {
          const fi = dy < -1.8 ? 0 : dy < -0.5 ? 3 : dy < 1.2 ? 2 : 1;
          setPx(tBuf, x, y, FILL[fi]);
        } else {
          const ti = dy < -1.4 ? 0 : dy < 1.2 ? 1 : 2;
          setPx(tBuf, x, y, TRK[ti]);
        }
      }
    }
  }

  function drawKnob(cx, cy, sheen) {
    const r = 6.9;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        // Crisp metallic pearl outer bevel ring
        if (d > r - 1.4) {
          const ri = dx + dy < -2 ? 2 : dx + dy < 3 ? 1 : 0;
          setPx(kBuf, x, y, RIM[ri]);
          continue;
        }

        // Plump glossy spherical blue adjustment knob!
        const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / ((r - 1.3) * (r - 1.3))));
        const l = -0.45 * dx / r - 0.55 * dy / r + 0.68 * z;
        let ki = Math.max(0, Math.min(4, Math.floor(l * 4.8)));
        if (Math.hypot(dx + 2.2, dy + 2.2) < 1.55) ki = 5;
        else if (Math.hypot(dx + 1.8, dy + 1.8) < 2.6) ki = 4;
        // Subtle tactile center dimple sheen
        if (sheen > 0.7 && Math.abs(dx + dy) < 1.5 && d < 4.5) ki = Math.min(5, ki + 1);
        setPx(kBuf, x, y, KNOB[ki]);
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    tBuf.fill(0);
    kBuf.fill(0);
    view.fill(0);

    // Three evenly spaced horizontal sliders gliding smoothly out of phase
    const rows = [
      { y: 17, x: 26 + Math.sin(ph) * 11.5, s: Math.sin(ph) },
      { y: 34, x: 42 + Math.sin(ph + 2.15) * 11.5, s: Math.sin(ph + 2.15) },
      { y: 51, x: 31 + Math.sin(ph + 4.25) * 11.5, s: Math.sin(ph + 4.25) }
    ];

    for (const r of rows) {
      drawPillTrack(r.y, r.x);
      drawKnob(r.x, r.y, Math.abs(r.s));
    }

    // Crisp dark outline on tracks, then glossy knobs floating cleanly above
    composeOutlined(tBuf);
    composeOutlined(kBuf);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_settings_sliders_16bit;
}
]);
