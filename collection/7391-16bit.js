window.pixelBatch("7391-16bit",[
function(){
const boss_phase_skull_crown_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#26101c", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x) + ox, ry = Math.round(y) + oy;
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BONE = ["#8a8aa8", "#bfc2d9", "#e6e9f5", "#f8f9ff", "#ffffff"];
  const GOLD = ["#7a4810", "#b87a1c", "#e8b434", "#ffde66", "#fff6b0"];
  const FLAME = ["#590a1d", "#9c1428", "#d92b2b", "#f76325", "#ffaa2e", "#ffe86b"];
  const RUBY = ["#6e0d24", "#c91c3c", "#ff526b", "#ffc4d0"];
  const SAPPH = ["#143a7a", "#2b6ec9", "#6ec4ff", "#d4f2ff"];

  const heatBuf = new Float32Array(S * S);
  const tongues = [
    { bx: 17, by: 48, topY: 16, w: 7.5, sway: 2.8, ph: 0.4 },
    { bx: 24, by: 49, topY: 8,  w: 8.5, sway: 2.2, ph: 1.5 },
    { bx: 34, by: 51, topY: 6,  w: 10.5, sway: 1.8, ph: 2.8 },
    { bx: 44, by: 49, topY: 8,  w: 8.5, sway: -2.2, ph: 0.9 },
    { bx: 51, by: 48, topY: 17, w: 7.5, sway: -2.8, ph: 2.1 },
    { bx: 14, by: 50, topY: 31, w: 6.0, sway: 2.0, ph: 3.4 },
    { bx: 54, by: 50, topY: 31, w: 6.0, sway: -2.0, ph: 4.1 }
  ];

  function drawAura(f) {
    const p = f * Math.PI * 2 / 48;
    const CX = 34;
    heatBuf.fill(0);
    // stamp each flame tongue row-by-row with zero trig inside inner x loop!
    for (let ti = 0; ti < tongues.length; ti++) {
      const t = tongues[ti];
      const tipShift = Math.sin(p * 3 + t.ph) * 2.2;
      const hTot = t.by - t.topY + Math.sin(p * 2 + t.ph) * 2.4;
      const yMin = Math.max(5, Math.floor(t.by - hTot));
      const yMax = Math.min(56, t.by + 2);
      for (let y = yMin; y <= yMax; y++) {
        const u = (t.by - y) / hTot;
        if (u < 0 || u > 1) continue;
        const centerX = t.bx + Math.sin(u * Math.PI * 1.1 + p * 3 + t.ph) * t.sway * u + tipShift * u * u;
        const halfW = t.w * Math.pow(1 - u, 0.72) * (1 + Math.sin(u * 6 - p * 4 + t.ph) * 0.14);
        if (halfW <= 0.1) continue;
        const x0 = Math.max(8, Math.floor(centerX - halfW));
        const x1 = Math.min(60, Math.ceil(centerX + halfW));
        const rowOff = y * S;
        const scale = 1 - u * 0.62;
        const invW = 1 / halfW;
        for (let x = x0; x <= x1; x++) {
          const dx = Math.abs(x - centerX);
          if (dx > halfW) continue;
          const hVal = (1 - dx * invW) * scale;
          if (hVal > heatBuf[rowOff + x]) heatBuf[rowOff + x] = hVal;
        }
      }
    }
    // soft round base halo cradling jaw bottom
    for (let y = 34; y <= 56; y++) {
      const dy = (y - 45) / 12;
      const dy2 = dy * dy;
      if (dy2 >= 1) continue;
      const maxDx = Math.sqrt(1 - dy2) * 18;
      const x0 = Math.max(8, Math.floor(CX - maxDx));
      const x1 = Math.min(60, Math.ceil(CX + maxDx));
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - CX) / 18;
        const d2 = dx * dx + dy2;
        if (d2 >= 1) continue;
        const bh = (1 - Math.sqrt(d2)) * 0.85;
        if (bh > heatBuf[rowOff + x]) heatBuf[rowOff + x] = bh;
      }
    }
    // single flat color pass
    for (let y = 5; y <= 56; y++) {
      const rowOff = y * S;
      for (let x = 8; x <= 60; x++) {
        const h = heatBuf[rowOff + x];
        if (h < 0.08) continue;
        base[rowOff + x] = h < 0.24 ? FLAME[0] : h < 0.44 ? FLAME[1] : h < 0.64 ? FLAME[2] : h < 0.80 ? FLAME[3] : h < 0.91 ? FLAME[4] : FLAME[5];
      }
    }
    // bright floating ember sparks soaring off flame tips
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 10) % 48;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = CX + side * (12 + (i % 3) * 4 + Math.sin(t * 0.35 + i) * 2.5);
      const ey = 26 - t * 0.42;
      if (t < 30 && ey >= 7) {
        glint(ex, ey, t < 11 ? FLAME[5] : t < 20 ? FLAME[3] : FLAME[2]);
      }
    }
  }

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    // boss flame aura stays centered behind shaking skull
    ox = 0; oy = 0;
    drawAura(f);

    // regal intimidation shake right during the eye-flash pulse!
    const flash = (f >= 10 && f <= 20) || (f >= 34 && f <= 42);
    const peakFlash = f === 14 || f === 15 || f === 38;
    ox = flash ? (f % 2 === 0 ? -1 : 1) : 0;
    oy = Math.round(Math.sin(p * 2) * 0.8);

    // 1. Small white gothic skull
    part(() => {
      // rounded dome cranium
      ell(34, 34, 13.5, 11.2, BONE);
      // wide flared cheekbones
      ell(25, 41, 6.2, 5.2, BONE);
      ell(43, 41, 6.2, 5.2, BONE);
      // solid upper jaw & chin
      poly([[26, 42], [42, 42], [41, 52], [27, 52]], BONE);
      rect(27, 49, 14, 4, BONE[1]);
      // skull dome highlight crescent
      seg(26, 26, 36, 24, W);
      seg(25, 28, 30, 26, W);
      // subtle temporal cracks/shading
      px(42, 29, BONE[0]); px(43, 30, BONE[0]); px(44, 32, BONE[0]);
      // deep dark jaw recess & crisp teeth rows
      rect(28, 46, 12, 4, "#241222");
      for (const tx of [29, 32, 35, 38]) {
        rect(tx, 46, 2, 3, BONE[3]);
        px(tx, 48, BONE[1]);
        px(tx, 50, BONE[2]);
      }
      // nasal hollow (inverted heart/triangle)
      poly([[34, 39], [31, 44], [37, 44]], "#26101c");
      px(34, 41, "#4a1b2b");

      // deep abyssal eye sockets
      ell(27.5, 36.5, 4.3, 4.1, "#1e0c18");
      ell(40.5, 36.5, 4.3, 4.1, "#1e0c18");
      // angry angled brow shadow ridge over sockets
      seg(23, 32, 31, 34, BONE[0]);
      seg(45, 32, 37, 34, BONE[0]);
    }, "#3b233a");

    // 2. Piercing red eye socket flare!
    const eyeR = peakFlash ? 2.6 : flash ? 2.1 : 1.2;
    ell(27.5, 36.5, eyeR, eyeR, "#d91c34");
    ell(40.5, 36.5, eyeR, eyeR, "#d91c34");
    px(27, 36, flash ? W : "#ff6b6b");
    px(40, 36, flash ? W : "#ff6b6b");
    if (flash) {
      // horizontal piercing boss glint across both eyes!
      const len = peakFlash ? 7 : 4;
      for (let k = -len; k <= len; k++) {
        glint(27.5 + k, 36, Math.abs(k) < 2 ? W : "#ff4757");
        glint(40.5 + k, 36, Math.abs(k) < 2 ? W : "#ff4757");
      }
      if (peakFlash) {
        for (let k = -3; k <= 3; k++) {
          glint(27.5, 36 + k, Math.abs(k) < 2 ? W : "#ff7582");
          glint(40.5, 36 + k, Math.abs(k) < 2 ? W : "#ff7582");
        }
      }
    }

    // 3. Ornate golden crown perched regally atop the skull!
    part(() => {
      // back red velvet cap peeking subtly inside crown
      poly([[22, 23], [46, 23], [44, 17], [24, 17]], "#6b1124");
      // three majestic gold peaks
      poly([
        [20, 26], [19, 13], [27, 19],
        [34, 10], [41, 19], [49, 13],
        [48, 26]
      ], GOLD);
      // heavy royal base rim band
      rect(20, 22, 28, 4, GOLD[1]);
      rect(21, 22, 26, 2, GOLD[3]);
      rect(21, 25, 26, 1, GOLD[0]);
      // specular bevel edges
      seg(34, 11, 33, 21, GOLD[4]);
      seg(19, 14, 21, 21, GOLD[4]);
      // ball finials on crown spikes
      ell(19, 12.5, 2.0, 2.0, GOLD);
      ell(34, 9.5, 2.3, 2.3, GOLD);
      ell(49, 12.5, 2.0, 2.0, GOLD);
      px(33, 9, W); px(18, 12, W);
      // embedded gems (center ruby, side sapphires)
      ell(34, 23.5, 2.2, 1.9, RUBY); px(33, 23, W);
      ell(25, 23.5, 1.6, 1.5, SAPPH); px(24, 23, W);
      ell(43, 23.5, 1.6, 1.5, SAPPH); px(42, 23, W);
    }, "#4f2c08");

    // crown sparkle gleam cycling across top spikes
    const cg = f % 24;
    if (cg >= 2 && cg <= 6) {
      glint(34, 8, W);
      if (cg === 4) {
        glint(33, 8, GOLD[4]); glint(35, 8, GOLD[4]);
        glint(34, 7, GOLD[4]); glint(34, 9, GOLD[4]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return boss_phase_skull_crown_16bit;
},
function(){
const dual_battery_charger_bay_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f2336", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rrect(x, y, w, h, r, ramp) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => {
      const cx = Math.max(x + r, Math.min(x + w - 1 - r, px0));
      const cy = Math.max(y + r, Math.min(y + h - 1 - r, py0));
      if (Math.hypot(px0 - cx, py0 - cy) > r) return null;
      if (typeof ramp === "string") return ramp;
      const t = (px0 - x) / w * 0.42 + (py0 - y) / h * 0.58;
      return tone(ramp, Math.floor((1 - t) * ramp.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const CASE = ["#7d879e", "#a8b3c9", "#cfd7e8", "#eaeff8", "#ffffff"];
  const BAY = ["#1c2030", "#2a3045", "#3c4560"];
  const SILVER = ["#6a748a", "#98a4bd", "#cbd5e8", "#f0f5ff"];
  const GREEN = ["#165432", "#22854b", "#3cc46a", "#7bf099", "#c8ffd6"];
  const YELLOW = ["#94630c", "#c99018", "#f0be2e", "#ffe269", "#fff7bd"];
  const LED_OFF = "#2b3242";
  const LED_COLS = ["#ff9d3b", "#ffe047", "#7ef259", "#30e886"];

  function drawBattery(x, y, pal, bandCol, f, phase) {
    part(() => {
      // top positive metallic terminal nub
      rect(x + 3, y - 2, 6, 3, SILVER[1]);
      rect(x + 4, y - 2, 3, 2, SILVER[3]);
      px(x + 4, y - 2, W);
      // silver top cap rim
      rect(x, y + 1, 12, 3, SILVER[1]);
      rect(x + 1, y + 1, 8, 2, SILVER[3]);
      // main cylindrical wrap shaded left-to-right!
      for (let j = 4; j < 29; j++) {
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          let ci = u < 0.2 ? 3 : u < 0.45 ? 2 : u < 0.78 ? 1 : 0;
          if (i === 2) ci = 4; // glossy highlight stripe
          px(x + i, y + j, pal[ci]);
        }
      }
      // decorative wrap band near bottom
      rect(x, y + 22, 12, 5, bandCol);
      rect(x + 2, y + 22, 2, 5, W);
      // crisp "+" mark on upper cylinder
      px(x + 6, y + 8, W); px(x + 6, y + 9, W); px(x + 6, y + 10, W);
      px(x + 5, y + 9, W); px(x + 7, y + 9, W);
      // tiny "-" mark near bottom
      rect(x + 5, y + 24, 3, 1, "#1e2230");
      // silver bottom negative cap
      rect(x, y + 28, 12, 2, SILVER[0]);
      rect(x + 1, y + 28, 6, 1, SILVER[2]);

      // moving glossy cylinder sheen
      const sy = y + 4 + ((f + phase) % 24);
      if (sy < y + 26) {
        px(x + 3, sy, W);
        px(x + 4, sy, pal[4]);
      }
    }, pal[0]);
  }

  function drawLedBar(cx, topY, level, full) {
    // 4 stacked wider LED bars lighting from bottom (idx 0) to top (idx 3)
    for (let i = 0; i < 4; i++) {
      const sy = topY + (3 - i) * 3;
      const lit = i < level;
      const col = !lit ? LED_OFF : (full ? "#47ff9c" : LED_COLS[i]);
      const hi = !lit ? "#434f69" : (full ? W : "#fffbe0");
      rect(cx - 5, sy, 10, 2, col);
      px(cx - 4, sy, hi); px(cx - 3, sy, hi);
    }
  }

  function scene(f) {
    // start on active 2-bar state so frame 0 reads clearly as charging, sweeping 2->3->4->FULL->1->2!
    const ff = (f + 6) % 48;
    const levelL = ff < 6 ? 1 : ff < 12 ? 2 : ff < 18 ? 3 : ff < 40 ? 4 : ff < 44 ? 2 : 1;
    const levelR = ff < 8 ? 1 : ff < 15 ? 2 : ff < 21 ? 3 : ff < 40 ? 4 : ff < 44 ? 2 : 1;
    const fullL = levelL === 4;
    const fullR = levelR === 4;

    // 1. Sleek compact white rapid charger body (side bevel + rounded front)
    part(() => {
      // slight 3/4 rear/top depth lip
      rrect(12, 8, 44, 49, 6, CASE[1]);
      rrect(12, 8, 44, 14, 6, CASE[3]);
      // main front face
      rrect(12, 10, 44, 49, 6, CASE);
      // subtle side rail groove shading
      rect(14, 16, 2, 37, CASE[4]);
      rect(52, 16, 2, 37, CASE[1]);
      // lower brand accent vent slots
      for (let i = 0; i < 4; i++) {
        rect(22 + i * 7, 55, 4, 2, CASE[0]);
      }
      // top rim highlight
      seg(18, 9, 49, 9, W);
    }, "#424a61");

    // 2. Dark sleek upper LED indicator bezel panel
    part(() => {
      rrect(17, 12, 34, 13, 3, BAY[0]);
      rect(18, 13, 32, 11, BAY[1]);
      seg(19, 13, 48, 13, BAY[2]);
      // little white bolt icon centered between the two LED bars
      px(34, 15, "#ffe466"); px(33, 16, "#ffe466"); px(34, 17, "#ffe466");
      px(35, 17, "#ffe466"); px(34, 18, "#ffe466"); px(33, 19, "#ffe466");
      // subtle dividing notch
      px(26, 24, "#141824"); px(41, 24, "#141824");
    }, "#151926");

    // Animated bottom-to-top LED charge bars!
    drawLedBar(24, 13, levelL, fullL && (f % 6 < 4));
    drawLedBar(43, 13, levelR, fullR && (f % 6 < 4));

    // 3. Recessed twin charging slot cavities
    part(() => {
      rrect(17, 26, 15, 28, 2, BAY[0]);
      rect(18, 27, 13, 26, BAY[1]);
      rrect(36, 26, 15, 28, 2, BAY[0]);
      rect(37, 27, 13, 26, BAY[1]);
      // brass/silver contact spring tabs visible at top & bottom
      rect(22, 26, 5, 2, SILVER[2]);
      rect(41, 26, 5, 2, SILVER[2]);
      rect(21, 52, 7, 2, SILVER[1]);
      rect(40, 52, 7, 2, SILVER[1]);
    }, "#141824");

    // 4. Twin AA rechargeable batteries (Green left, Yellow right!)
    drawBattery(18.5, 28, GREEN, "#f0f5ff", f, 0);
    drawBattery(37.5, 28, YELLOW, "#32384c", f, 11);

    // 5. Crisp charging completion sparkle when both bars hit FULL!
    if (fullL && fullR) {
      const k = f - 21;
      if (k >= 1 && k <= 14) {
        const s = k % 7;
        glint(24, 11, W);
        glint(43, 11, W);
        if (s >= 2 && s <= 4) {
          glint(23, 11, "#7bffb0"); glint(25, 11, "#7bffb0");
          glint(42, 11, "#7bffb0"); glint(44, 11, "#7bffb0");
          glint(24, 10, "#7bffb0"); glint(43, 10, "#7bffb0");
        }
      }
      // soft green aura dots right above top full LEDs
      glint(20, 14, "#47ff9c");
      glint(47, 14, "#47ff9c");
    }

    // subtle sheen glide across white casing
    const sh = 14 + (f % 48);
    if (sh >= 16 && sh <= 50) {
      glint(sh, 10, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return dual_battery_charger_bay_16bit;
},
function(){
const porcelain_spoon_rest_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f2e4a", W = "#ffffff";
  const base = new Array(S * S);
  const rgb = {};
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = c;
  }
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // precompute graceful diagonal spoon-shaped ceramic rest silhouette!
  // bowl lower-left around (24,43), slender neck & rounded handle tip upper-right (53,15)
  const MASK = new Uint8Array(S * S);     // 1 = spoon top, 2 = lower rim thickness skirt
  const EDGE = new Uint8Array(S * S);     // 1 = cobalt blue rim stripe
  const HEIGHT = new Float32Array(S * S); // concave basin height
  const PROG = new Float32Array(S * S);   // diagonal position for sliding gloss highlight

  const ANG = -0.74; // tilted toward upper-right
  const CA = Math.cos(-ANG), SA = Math.sin(-ANG);
  const OX = 22.5, OY = 45.5;

  function spoonDist(x, y) {
    // transform into local coords where u runs from bowl back (-17) to handle tip (+46)
    const dx = x - OX, dy = y - OY;
    const u = dx * CA - dy * SA;
    const v = dx * SA + dy * CA;
    let halfW = 0;
    if (u >= -17.0 && u <= 46.5) {
      const bu = (u + 1.0) / 16.0;
      const bowl = bu * bu <= 1 ? 15.2 * Math.sqrt(Math.max(0, 1 - bu * bu)) : 0;
      let handle = 0;
      if (u >= 7 && u <= 46.5) {
        const t = (u - 7) / 39.5;
        handle = 3.8 + t * 2.3 + Math.sin(t * Math.PI) * 0.6;
        if (u > 40.5) {
          const tip = (u - 40.5) / 6.0;
          handle *= Math.sqrt(Math.max(0, 1 - tip * tip));
        }
      }
      halfW = Math.max(bowl, handle);
      if (u > 8 && u < 18 && bowl < 9.5) {
        halfW = Math.max(halfW, 4.6 + Math.pow((18 - u) / 10, 2) * 4.2);
      }
      if (Math.hypot(u - 39.8, v) < 2.05) return { hit: false, hole: true };
      if (Math.abs(v) <= halfW) {
        const rimRatio = Math.abs(v) / (halfW || 1);
        const bowlDepth = u < 13 ? Math.max(0, 1 - Math.hypot((u + 0.5) / 13.0, v / 11.8)) : 0;
        return { hit: true, u, v, rimRatio, bowlDepth, halfW };
      }
    }
    return { hit: false, hole: false };
  }

  for (let y = 4; y < 64; y++) {
    for (let x = 4; x < 64; x++) {
      const i = y * S + x;
      const res = spoonDist(x, y);
      if (res.hit) {
        MASK[i] = 1;
        PROG[i] = res.u;
        HEIGHT[i] = 1.0 - res.bowlDepth * 0.85;
        if (res.rimRatio > 0.85 || res.u < -15.0 || (res.u > 44.0)) EDGE[i] = 1;
      }
    }
  }
  for (let y = 7; y < 65; y++) {
    for (let x = 4; x < 64; x++) {
      const i = y * S + x;
      if (MASK[i] === 1) continue;
      if (MASK[(y - 1) * S + x] === 1 || MASK[(y - 2) * S + x] === 1 || MASK[(y - 3) * S + x] === 1) {
        const test = spoonDist(x, y);
        if (!test.hole) MASK[i] = 2;
      }
    }
  }

  // rich cobalt-blue floral motif painted clearly on white porcelain!
  const BLUE_D = "#153278";
  const BLUE_M = "#285bc2";
  const BLUE_L = "#629cf0";
  const LEAF_C = "#2e73a3";
  const GOLD = "#e8bc48";

  function drawFlower(cx, cy, r, big) {
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5 - Math.PI / 2;
      const px0 = Math.round(cx + Math.cos(a) * r);
      const py0 = Math.round(cy + Math.sin(a) * r);
      px(px0, py0, BLUE_M);
      if (big) {
        px(px0 - 1, py0, BLUE_L); px(px0 + 1, py0, BLUE_D);
        px(px0, py0 - 1, BLUE_L); px(px0, py0 + 1, BLUE_D);
        const mx = Math.round(cx + Math.cos(a) * (r * 0.55));
        const my = Math.round(cy + Math.sin(a) * (r * 0.55));
        px(mx, my, BLUE_L);
      } else {
        px(px0 + 1, py0, BLUE_L); px(px0, py0 + 1, BLUE_D);
      }
    }
    px(cx, cy, big ? GOLD : W);
    if (big) {
      px(cx - 1, cy, BLUE_D); px(cx + 1, cy, BLUE_D);
      px(cx, cy - 1, BLUE_D); px(cx, cy + 1, BLUE_D);
    }
  }

  const PORC = ["#8c9db8", "#b4c3db", "#d7e2f2", "#eef4fc", "#ffffff"];

  function scene(f) {
    // smooth glossy white highlight sweeping along curved spoon body from bowl to handle!
    const gloss = (f / 48) * 76 - 22;

    for (let y = 5; y < 64; y++) {
      for (let x = 5; x < 63; x++) {
        const i = y * S + x;
        if (MASK[i] === 1) {
          const h = HEIGHT[i];
          const u = PROG[i];
          if (EDGE[i]) {
            // hand-painted cobalt blue border rim!
            const shine = Math.abs(u - gloss) < 4.5;
            px(x, y, shine ? "#96c7ff" : (y > OY - 2 && x > 22 ? BLUE_D : BLUE_M));
          } else {
            // concave white porcelain shading
            const light = (1 - h) * -0.18 + (34 - x) * 0.01 + (30 - y) * 0.012;
            let ci = Math.floor((0.78 + light) * 4.4);
            if (h > 0.85 && y < 38) ci += 1;
            if (ci < 1) ci = 1; if (ci > 4) ci = 4;
            let col = PORC[ci];
            // soft curved highlight sweeping along the glaze!
            const dG = Math.abs(u - gloss);
            if (dG < 3.6 && h > 0.2) col = W;
            else if (dG < 6.0 && ci < 4) col = PORC[4];
            px(x, y, col);
          }
        } else if (MASK[i] === 2) {
          // soft glazed ceramic underside thickness
          const down = MASK[(y - 1) * S + x] === 1 ? 1 : 0;
          px(x, y, down ? PORC[1] : PORC[0]);
        }
      }
    }

    // delicate hand-painted cobalt blue vine & leaf sprigs trailing up handle
    const leaves = [
      [27, 40], [28, 39], [30, 37], [32, 35], [34, 33], [37, 30], [39, 28], [42, 25], [44, 23]
    ];
    for (const [lx, ly] of leaves) px(lx, ly, LEAF_C);
    px(29, 36, BLUE_M); px(30, 35, BLUE_M); px(31, 35, BLUE_L);
    px(33, 38, BLUE_M); px(34, 37, BLUE_M);
    px(37, 27, BLUE_M); px(38, 26, BLUE_M);
    px(40, 29, BLUE_M); px(41, 28, BLUE_M);

    // bolder cute blue floral blossoms inside concave bowl & handle!
    drawFlower(20.5, 45.5, 3.8, true);
    drawFlower(27.5, 51.5, 2.3, false);
    drawFlower(14.5, 39.0, 2.2, false);
    drawFlower(46.0, 21.5, 2.1, false);

    // crisp static rim white glaze dot + animated traveling porcelain sparkles!
    px(14, 34, W); px(15, 34, W); px(14, 35, W);
    // glossy curve highlight gliding smoothly on top of floral glaze
    const glX = Math.round(OX + gloss * Math.cos(ANG) - 3 * Math.sin(ANG));
    const glY = Math.round(OY + gloss * Math.sin(ANG) + 3 * Math.cos(ANG));
    if (gloss > -13 && gloss < 35 && glX >= 4 && glY >= 4 && glX < S - 4 && glY < S - 4) {
      if (MASK[glY * S + glX] === 1) {
        glint(glX, glY, W);
        glint(glX + 1, glY - 1, W);
      }
    }
    if (f >= 10 && f <= 16) {
      const s = f - 10;
      glint(16, 33, W);
      if (s >= 2 && s <= 4) {
        glint(15, 33, "#dff0ff"); glint(17, 33, "#dff0ff");
        glint(16, 32, "#dff0ff"); glint(16, 34, "#dff0ff");
      }
    }
    if (f >= 32 && f <= 38) {
      glint(47, 18, W);
      if (f >= 34 && f <= 36) {
        glint(46, 18, "#dff0ff"); glint(48, 18, "#dff0ff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return porcelain_spoon_rest_16bit;
},
function(){
const suburban_mail_news_post_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#261724", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const POST = ["#8c97ad", "#bdc7db", "#e2e8f5", "#ffffff"];
  const RED = ["#751220", "#b0202e", "#e03840", "#ff6d66", "#ffb8ad"];
  const DARK = ["#221d2b", "#393045", "#564a66"];
  const BRASS = ["#8f641c", "#cfa036", "#ffe275"];
  const PAPER = ["#a5adb8", "#cfd6e0", "#ebf0f7", "#ffffff"];
  const GRASS = ["#2d6b38", "#4ca34c", "#80d164"];

  function drawFlag(angle) {
    // bright crimson alert flag pivoting cleanly at outer edge of red box so silhouette always pops!
    const px0 = 43, py0 = 23;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const pt = (lx, ly) => [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];
    part(() => {
      const p1 = pt(0, 0), p2 = pt(0, -14);
      seg(p1[0], p1[1], p2[0], p2[1], "#4a0c18");
      seg(p1[0] + 1, p1[1], p2[0] + 1, p2[1], "#ffd95e");
      poly([pt(-1, -15), pt(8, -15), pt(8, -10), pt(-1, -10)], ["#a81628", "#e83440", "#ff7066", "#ffc2b8"]);
      const h0 = pt(0, -14), h1 = pt(6, -14);
      seg(h0[0], h0[1], h1[0], h1[1], W);
      ell(px0, py0, 1.8, 1.8, BRASS);
    }, "#3b0a14");
  }

  function scene(f) {
    const p = f * Math.PI * 2 / 48;
    // red flag swings briskly upward, pauses proud & tall, then gently eases back!
    let flagAng = Math.PI / 2 - 0.35; // clearly visible resting diagonal angle past box silhouette
    let sparkle = false;
    if (f >= 12 && f <= 20) {
      const t = (f - 12) / 8;
      // slight playful overshoot bounce
      const ease = 1 - Math.pow(1 - t, 3) + Math.sin(t * Math.PI) * 0.12;
      flagAng = (Math.PI / 2 - 0.12) * (1 - ease);
    } else if (f > 20 && f < 36) {
      flagAng = Math.sin((f - 20) * 0.6) * 0.05;
      if (f >= 21 && f <= 26) sparkle = true;
    } else if (f >= 36 && f <= 44) {
      const t = (f - 36) / 8;
      flagAng = (Math.PI / 2 - 0.12) * (t * t);
    }

    // subtle breeze fluttering the protruding rolled newspaper edge
    const flutter = Math.sin(p * 3) * 1.1;

    // 1. Slender white wooden gate post & mounting bracket
    part(() => {
      // sturdy bottom footing plinth
      rect(27, 56, 13, 4, "#6d7485");
      rect(28, 56, 11, 2, "#a2abbd");
      // tall slender white wooden post
      rect(30, 31, 7, 26, POST[1]);
      rect(31, 31, 3, 26, POST[3]);
      rect(35, 31, 2, 26, POST[0]);
      // decorative cross bracket arm
      poly([[25, 32], [44, 32], [44, 35], [25, 35]], POST[2]);
      seg(26, 32, 43, 32, W);
      // cute little grass tufts around post footing
      px(26, 59, GRASS[0]); px(27, 58, GRASS[1]); px(26, 57, GRASS[2]);
      px(40, 59, GRASS[0]); px(40, 58, GRASS[1]); px(41, 57, GRASS[2]);
    }, "#424a5e");

    // 2. Round cylindrical RED newspaper tube mounted directly underneath mailbox!
    part(() => {
      // angled cylinder body extending rightward from front opening
      poly([[20, 35], [47, 35], [47, 45], [20, 45]], RED);
      // glossy curved cylinder shading stripes
      seg(21, 37, 46, 37, RED[3]);
      seg(21, 38, 46, 38, RED[4]);
      seg(21, 43, 46, 43, RED[0]);
      // back cap end
      ell(47, 40, 2.2, 5.0, RED[1]);
      // metal mount strap holding tube to white post
      rect(32, 34, 3, 12, DARK[1]);
      // open dark hollow mouth facing lower-left
      ell(20, 40, 4.4, 5.2, RED[0]);
      ell(20.4, 40, 3.3, 4.1, DARK[0]);
    }, "#4a0c18");

    // rolled newspaper peeking out of the tube & gently fluttering in the wind!
    part(() => {
      const fx = Math.round(flutter * 0.5);
      const fy = Math.round(flutter * 0.8);
      // crisp folded paper body peeking left
      poly([[12 + fx, 38 + fy], [22, 38], [22, 42], [13 + fx, 43 + fy]], PAPER);
      // inner spiral curl at edge
      ell(13 + fx, 40.5 + fy, 1.5, 2.4, PAPER[1]);
      px(13 + fx, 40 + fy, DARK[0]);
      // faint headline & text ink stripes on newspaper
      seg(15 + fx, 39 + fy, 20, 39, "#6c768a");
      seg(15 + fx, 41 + fy, 19, 41, "#5472b5");
      // bright top edge fluttering highlight
      seg(13 + fx, 38 + fy, 21, 38, W);
    }, "#5c6475");

    // 3. Classic bright RED arched mailbox mounted on top of the post!
    part(() => {
      // side/roof rounded barrel body
      poly([[16, 20], [49, 20], [49, 31], [16, 31]], RED);
      // curved top arch roof
      ell(46.5, 21.5, 3.2, 7.6, RED);
      poly([[16, 14], [47, 14], [49, 21], [14, 21]], RED);
      // bright curved specular sheen strip running along arched red roof!
      seg(17, 16, 46, 16, RED[3]);
      seg(18, 17, 45, 17, RED[4]);
      // subtle moving sunlit sheen sweep
      const sh = 18 + (f % 28);
      if (sh < 46) {
        px(sh, 15, W); px(sh + 1, 16, W);
      }
      // darker underside belly lip
      rect(15, 29, 34, 2, RED[0]);
      // front hinged rounded mailbox door facing lower-left
      ell(16.5, 22, 5.2, 8.2, RED[0]);
      rect(11.5, 22, 10.5, 9, RED[0]);
      ell(16.2, 22, 4.4, 7.3, RED[2]);
      rect(12, 22, 8.5, 8.2, RED[2]);
      // recessed inner door rim highlight
      seg(13, 18, 13, 29, RED[3]);
      // cute brass latch pull knob on upper door lip
      ell(16.2, 19, 1.5, 1.4, BRASS);
      px(15.5, 18.5, W);
      // crisp tiny door hinge pins on bottom
      rect(13, 29, 6, 1, DARK[2]);
      // tiny neat white address label plate on side
      rect(27, 23, 8, 4, W);
      seg(28, 25, 33, 25, "#5d6880");
    }, "#4a0c18");

    // 4. Red alert flag mounted on right side
    drawFlag(flagAng);

    // cheerful sparkle near the raised flag tip!
    if (sparkle) {
      glint(42, 8, W);
      if (f === 23 || f === 24) {
        glint(41, 8, "#ffe466"); glint(43, 8, "#ffe466");
        glint(42, 7, "#ffe466"); glint(42, 9, "#ffe466");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return suburban_mail_news_post_16bit;
},
function(){
const electric_churro_iron_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#261b18", W = "#ffffff";
  const base = new Array(S * S);
  let g = base;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0]; if (q[1] < b) b = q[1];
      if (q[0] > c) c = q[0]; if (q[1] > d) d = q[1];
    }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) {
    const rx = Math.round(x), ry = Math.round(y);
    if (rx >= 2 && ry >= 2 && rx < S - 2 && ry < S - 2) post.push([rx, ry, c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
      const sx = Math.round(x + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.4);
      const sy = Math.round(y - k);
      if (sx >= 3 && sy >= 3 && sx < S - 3 && sy < S - 3) {
        mist.push([sx, sy]);
        if (k < h - 3) mist.push([sx + 1, sy]);
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x < S - 2 && y < S - 2;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#a39bb8";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f5f7ff";
    for (const q of post) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const YELLOW = ["#9e6c14", "#cc921f", "#f2c134", "#ffe16b", "#fff6b8"];
  const IRON = ["#181621", "#262333", "#38354a", "#524f69", "#73708c"];
  const WARM_IRON = ["#42261c", "#6e3e24", "#9e5c2c"];
  const DARK = ["#231e2b", "#3d364a", "#5c536e"];

  function drawGroove(x0, y0, len, horizontal, f, seed) {
    // crisp fluted zigzag groove sculpted into non-stick cast iron plate!
    const pulse = 0.5 + 0.5 * Math.sin(f * Math.PI * 2 / 24 + seed);
    if (horizontal) {
      for (let i = 0; i < len; i++) {
        const zig = i % 2 === 0 ? 0 : 1;
        px(x0 + i, y0 - 1, "#84809e");
        px(x0 + i, y0, zig ? WARM_IRON[pulse > 0.5 ? 2 : 1] : "#110f18");
        px(x0 + i, y0 + 1, zig ? "#110f18" : IRON[1]);
        px(x0 + i, y0 + 2, zig ? "#6e6a87" : IRON[2]);
      }
      px(x0 - 1, y0, IRON[0]); px(x0 + len, y0, IRON[0]);
    } else {
      for (let j = 0; j < len; j++) {
        const zig = j % 2 === 0 ? 0 : 1;
        px(x0 - 1, y0 + j, zig ? "#9692b0" : "#5c5873");
        px(x0, y0 + j, zig ? WARM_IRON[pulse > 0.5 ? 2 : 1] : "#110f18");
        px(x0 + 1, y0 + j, zig ? "#110f18" : "#262333");
        px(x0 + 2, y0 + j, zig ? "#8a86a3" : IRON[2]);
      }
    }
  }

  function scene(f) {
    // green READY completion lamp stays clearly active through most of loop including frame 0!
    const ff = (f + 22) % 48;
    const readyOn = (ff >= 14 && ff <= 43);
    const readyBright = (ff >= 18 && ff <= 40);

    // 1. Opened upper lid tilted gracefully upward in 3/4 view!
    part(() => {
      // outer yellow rounded lid shell
      poly([[11, 14], [57, 14], [55, 36], [13, 36]], YELLOW);
      // upper curved rim highlight
      seg(13, 14, 55, 14, YELLOW[4]);
      // cool-touch black top lid handle peeking center-top
      poly([[27, 10], [41, 10], [43, 14], [25, 14]], DARK);
      seg(28, 10, 40, 10, "#837896");

      // upper dark cast-iron plate inset inside yellow bezel
      poly([[15, 17], [53, 17], [51, 34], [17, 34]], IRON[2]);
      rect(17, 18, 34, 15, IRON[1]);

      // FOUR vertical-slanted jagged zigzag grooves inside open upper iron plate!
      for (let k = 0; k < 4; k++) {
        drawGroove(20 + k * 8.5, 20, 12, false, f, k * 0.7);
      }
      // top metallic plate lip highlight
      seg(17, 17, 51, 17, IRON[4]);
    }, "#5e3e0c");

    // 2. Sturdy rear hinge connecting lid & base
    rect(21, 34, 7, 4, DARK[1]); px(22, 34, DARK[2]);
    rect(40, 34, 7, 4, DARK[1]); px(41, 34, DARK[2]);

    // 3. Elongated yellow lower baking body base!
    part(() => {
      // rubber feet
      rect(13, 55, 6, 3, DARK[0]);
      rect(49, 55, 6, 3, DARK[0]);

      // lower rounded front skirt
      poly([[7, 48], [61, 48], [59, 56], [9, 56]], [YELLOW[0], YELLOW[1], YELLOW[2]]);
      // upper deck surface sloping slightly back
      poly([[11, 36], [57, 36], [61, 48], [7, 48]], YELLOW);
      // front edge rim highlight
      seg(9, 48, 59, 48, YELLOW[4]);
      // cool-touch black front latch handle
      poly([[26, 49], [42, 49], [41, 54], [27, 54]], DARK);
      seg(27, 50, 40, 50, "#857a99");

      // lower dark cast-iron baking plate with FOUR parallel jagged horizontal grooves!
      poly([[14, 38], [54, 38], [57, 47], [11, 47]], IRON[2]);
      poly([[15, 39], [53, 39], [55, 46], [13, 46]], IRON[1]);

      // draw 4 unmistakable long horizontal star-toothed grooves side-by-side vertically?
      // wait: 4 parallel vertical grooves match the open lid grooves directly when closed!
      poly([[15, 39], [53, 39], [55, 46], [13, 46]], IRON[1]);
      for (let k = 0; k < 4; k++) {
        const gx = 17 + k * 9.5;
        for (let j = 0; j < 7; j++) {
          const zig = j % 2 === 0 ? 0 : 1;
          const x = Math.round(gx + (k - 1.5) * j * 0.16);
          const y = 39 + j;
          px(x - 1, y, IRON[4]);
          px(x, y, zig ? "#804724" : IRON[0]);
          px(x + 1, y, zig ? IRON[0] : "#5e331c");
          px(x + 2, y, zig ? IRON[3] : IRON[2]);
        }
      }
      // warm tiny golden-brown baked sheen specks peeking in grooves
      if (f % 16 < 10) {
        px(17, 42, "#e8a83c"); px(27, 43, "#e8a83c");
        px(36, 41, "#e8a83c"); px(46, 42, "#e8a83c");
      }

      // subtle power cord stub peeking left side
      rect(7, 44, 2, 3, DARK[1]);

      // front bezel indicator lights: red power (left) + GREEN READY completion lamp (right)!
      ell(17, 52, 2.2, 1.8, "#52141c");
      ell(17, 52, 1.4, 1.1, "#ff4d57");
      px(16.5, 51.5, "#ffd4d6");

      ell(51, 52, 2.7, 2.2, readyOn ? "#144d2a" : "#223029");
      ell(51, 52, 1.9, 1.5, readyBright ? "#42ff8a" : readyOn ? "#26ba5c" : "#3a4d42");
      if (readyOn) px(50.5, 51.5, readyBright ? W : "#b8ffd1");
    }, "#5e3e0c");

    // green indicator gleam sparkle when completion lamp lights up!
    if (readyBright && f % 12 < 5) {
      glint(51, 50, "#9effc2");
      if (f % 12 === 2) {
        glint(50, 50, W); glint(52, 50, W);
        glint(51, 49, W); glint(51, 51, W);
      }
    }

    // 4. Delicate sweet white steam wisps rising gracefully between the four iron grooves!
    steam(23, 38, 12, f, 0);
    steam(33, 37, 14, f, 1);
    steam(43, 38, 12, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_churro_iron_16bit;
},
function(){
const bamboo_tea_drying_hut_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#e9ffb8" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function teaSteam(x, y, h, f, seed, green) {
    for (let k = 0; k < h; k++) {
      const cyc = (k - Math.floor(f / 2) + seed * 7 + 48) % 14;
      if (cyc >= 9) continue;
      const drift = Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.9 + k * 0.08;
      const sx = Math.round(x + drift);
      const sy = Math.round(y - k);
      const col = green ? (k < h * 0.55 ? "#c8f0b4" : "#e8f9db") : (k < h * 0.4 ? "#dcf6cd" : "#f5fff0");
      if (sx >= 5 && sx <= 62 && sy >= 5 && sy <= 62) mist.push([sx, sy, col]);
      if (k < h - 3 && sx + 1 <= 62 && sy >= 5 && sy <= 62) mist.push([sx + 1, sy, k < 4 ? "#b8e6a0" : "#f5fff0"]);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#5a7c5a";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = m[2];
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STONE = ["#4d5258", "#696e73", "#888e91", "#a9afb0"];
  const EARTH = ["#5b4331", "#78583e", "#946f4f"];
  const BAMBOO = ["#29593b", "#3f804e", "#63aa61", "#93ce75"];
  const THATCH = ["#5d4126", "#7f5b34", "#a87d45", "#cba25a", "#e4c47a"];
  const CLAY = ["#4f3c33", "#6d5144", "#8c6b59", "#a9856e"];
  const LEAF = ["#2f6c33", "#4c943e", "#76be4f", "#a9de6a"];
  const MOSS = ["#366335", "#518a43", "#7db554"];
  const ROPE = ["#3b2a1c", "#5e432d"];

  function pole(x, y0, y1, w) {
    for (let y = y0; y <= y1; y++) {
      const isNode = (y - y0) % 7 === 4 && y > y0 + 2 && y < y1 - 1;
      for (let dx = 0; dx < w; dx++) {
        let c = dx === 0 ? BAMBOO[3] : dx === w - 1 ? BAMBOO[0] : (dx === 1 ? BAMBOO[2] : BAMBOO[1]);
        if (isNode) c = dx === 0 ? BAMBOO[2] : "#1d3d28";
        px(x + dx, y, c);
      }
    }
  }

  function scene(f) {
    // Stone & earth ground base
    part(() => {
      poly([[9, 53], [59, 53], [61, 59], [7, 59]], EARTH);
      rect(10, 52, 48, 3, STONE[2]);
      rect(10, 54, 48, 1, STONE[1]);
      for (let x = 13; x < 55; x += 8) {
        seg(x, 52, x, 55, STONE[0]);
        px(x + 2, 53, STONE[3]);
      }
      // Side moss tufts
      ell(11, 53, 3.2, 2.0, MOSS);
      ell(57, 53, 3.0, 1.8, MOSS);
      ell(15, 57, 2.5, 1.5, MOSS);
      ell(52, 57, 2.8, 1.5, MOSS);
    }, "#2e241f");

    // Back bamboo frame & dark interior shade
    part(() => {
      pole(18, 28, 52, 3);
      pole(47, 28, 52, 3);
      seg(18, 33, 50, 33, BAMBOO[1]);
      seg(18, 32, 50, 32, BAMBOO[2]);
      seg(21, 34, 28, 43, BAMBOO[1]);
      seg(47, 34, 40, 43, BAMBOO[1]);
    }, "#1f3c26");

    // Side woven bamboo tray leaning near back-left
    part(() => {
      ell(17, 46, 3.5, 5.2, ["#8a6939", "#b38c4e", "#d4b06b"]);
      for (let y = 43; y <= 49; y += 2) seg(15, y, 19, y, "#6d5028");
    }, "#3d2d18");

    // Round clay roasting hearth (hoiro) inside hut
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    part(() => {
      poly([[24, 42], [44, 42], [46, 52], [22, 52]], CLAY);
      rect(23, 49, 22, 3, CLAY[0]);
      // Arch fire opening showing warm glowing embers
      poly([[30, 52], [30, 47], [32, 45], [36, 45], [38, 47], [38, 52]], "#2a1210");
      rect(31, 48, 6, 4, pulse > 0.5 ? "#ff7728" : "#d94f1c");
      rect(32, 49, 4, 3, pulse > 0.5 ? "#ffd452" : "#ff9b38");
      if (pulse > 0.65) px(34, 50, "#fff7b8");
      // Hearth rim highlight
      seg(24, 42, 43, 42, "#bd9982");
      seg(25, 43, 43, 43, "#5e4336");
    }, "#33221a");

    // Woven bamboo basket piled with fresh tea leaves on top
    part(() => {
      poly([[22, 39], [46, 39], [45, 43], [23, 43]], ["#75532c", "#a37841", "#cc9e5a"]);
      for (let x = 25; x < 44; x += 3) seg(x, 39, x, 42, "#593e20");
      ell(34, 39, 10.5, 3.2, LEAF);
      for (let i = 0; i < 16; i++) {
        const lx = 26 + (i * 5) % 17;
        const ly = 37 + (i * 3) % 4;
        px(lx, ly, i % 3 === 0 ? LEAF[3] : (i % 2 === 0 ? LEAF[2] : LEAF[0]));
      }
      // Subtle roasted shimmer spot moving across leaves
      const sx = 27 + Math.floor((f % 24) * 0.6);
      px(sx, 38, "#d4f59a");
    }, "#274723");

    // Stacked dried tea crate / basket on front-right inside hut
    part(() => {
      poly([[46, 45], [53, 45], [54, 52], [45, 52]], ["#73522b", "#9c7340", "#c29659"]);
      ell(49.5, 45, 3.8, 1.5, ["#3b7537", "#67a84e", "#95cc66"]);
      seg(46, 48, 53, 48, "#583d1f");
    }, "#382616");

    // Fragrant pale-green & white tea steam rising BEFORE front eaves or peeking out
    teaSteam(29, 36, 11, f, 0, true);
    teaSteam(35, 35, 13, f, 2, false);
    teaSteam(40, 36, 10, f, 4, true);

    // Front green bamboo pillars and crossbar
    part(() => {
      pole(12, 27, 52, 4);
      pole(52, 27, 52, 4);
      // Horizontal green bamboo beam
      rect(11, 29, 46, 3, BAMBOO[2]);
      rect(11, 29, 46, 1, BAMBOO[3]);
      rect(11, 31, 46, 1, BAMBOO[0]);
      // Cross braces
      seg(15, 35, 22, 31, BAMBOO[1]);
      seg(15, 36, 22, 32, BAMBOO[0]);
      seg(52, 35, 45, 31, BAMBOO[1]);
      seg(52, 36, 45, 32, BAMBOO[0]);
      // Rope lashings at joints
      rect(12, 29, 4, 2, ROPE[1]);
      rect(52, 29, 4, 2, ROPE[1]);
      px(13, 30, ROPE[0]); px(53, 30, ROPE[0]);
    }, "#1e3a24");

    // Iconic thick thatched gable roof (kayabuki)
    part(() => {
      // Dark under-eave shadow band
      poly([[7, 29], [61, 29], [58, 32], [10, 32]], "#3b2716");
      // Main thick sloped thatch body
      poly([[34, 10], [50, 18], [61, 29], [7, 29], [18, 18]], THATCH);
      // Layered straw courses and sunlit upper-left strands
      for (let row = 0; row < 5; row++) {
        const y = 14 + row * 3;
        const span = 7 + row * 5.2;
        for (let x = Math.round(34 - span); x <= Math.round(34 + span); x += 2) {
          const left = x < 34;
          const col = left ? (row < 3 ? THATCH[4] : THATCH[3]) : (row > 2 ? THATCH[1] : THATCH[2]);
          if ((x + row) % 3 !== 0) seg(x, y, x + (left ? -1 : 1), y + 2, col);
        }
        // Horizontal course shadow notch
        seg(34 - span + 2, y + 2, 34 + span - 2, y + 2, THATCH[1]);
      }
      // Jagged straw eaves tips
      for (let x = 8; x <= 60; x += 2) {
        const drop = (x % 4 === 0) ? 2 : 1;
        rect(x, 29, 1, drop, x < 34 ? THATCH[2] : THATCH[0]);
      }
      // Bamboo ridge poles and crossed finial pins (chigi-like)
      rect(18, 11, 32, 3, BAMBOO[2]);
      rect(18, 11, 32, 1, BAMBOO[3]);
      rect(18, 13, 32, 1, BAMBOO[0]);
      // Crossed bamboo ridge pins tied with rope
      for (const rx of [23, 34, 45]) {
        seg(rx - 2, 9, rx + 2, 15, BAMBOO[2]);
        seg(rx + 2, 9, rx - 2, 15, BAMBOO[1]);
        rect(rx - 1, 11, 3, 2, ROPE[1]);
      }
      // Upper-left roof crest highlight
      seg(19, 11, 34, 11, "#d9f09c");
    }, "#3b2615");

    // Soft rising upper aroma puffs above the right eaves
    teaSteam(25, 16, 6, f + 4, 1, true);
    teaSteam(43, 17, 7, f + 10, 3, false);

    // Subtle sparkle on fresh tea aroma
    const t1 = (f - 10 + 48) % 48;
    if (t1 < 8) star(27, 13, [0, 1, 2, 2, 1, 1, 0, 0][t1], "#d8f8b0");
    const t2 = (f - 30 + 48) % 48;
    if (t2 < 8) star(41, 15, [0, 1, 2, 2, 1, 1, 0, 0][t2], "#fff4cc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_tea_drying_hut_16bit;
},
function(){
const dental_mouth_guard_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f2538", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#b8f6ff" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Smooth U-shaped dental mouthguard geometry (3/4 elevated view)
  // Parametric spine u in [-1, 1]: -1 is left molar, 0 is front incisor arch, +1 is right molar
  function archPt(u) {
    const ang = u * Math.PI * 0.56;
    const x = 34 + Math.sin(ang) * 19.5;
    const y = 19 + Math.pow(Math.abs(u), 1.45) * 3.0 + (Math.cos(ang)) * 18.5;
    // Slight diagonal tilt for lively perspective
    const rx = x - 34, ry = y - 34;
    const ca = Math.cos(-0.14), sa = Math.sin(-0.14);
    return [34 + rx * ca - ry * sa, 31 + rx * sa + ry * ca];
  }

  function wallPt(u, rOff, zOff) {
    const ang = u * Math.PI * 0.56;
    const nx = Math.sin(ang);
    const ny = Math.cos(ang) * 0.85;
    const baseP = archPt(u);
    return [baseP[0] + nx * rOff, baseP[1] + ny * rOff + zOff];
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * Math.PI / 24) * 1.1);
    oy = bob;
    // Highlight phase glides smoothly from left molar (-1.2) to right molar (+1.2)
    const sheenU = -1.25 + ((f % 36) / 36) * 2.5;
    const steps = 110;

    // 1) Outer lower front skirt wall (deep translucent aqua base bevel)
    part(() => {
      for (let i = 0; i <= steps; i++) {
        const u = -1 + (i / steps) * 2;
        const capR = Math.pow(Math.max(0, 1 - Math.abs(u) * 0.92), 0.25);
        const h = 11 + Math.round(3.5 * Math.cos(u * Math.PI * 0.5));
        const pTop = wallPt(u, 4.6 * capR, 0);
        for (let z = 0; z <= h; z++) {
          const x = Math.round(pTop[0] - z * 0.04);
          const y = Math.round(pTop[1] + z);
          const distS = Math.abs(u - sheenU);
          let c;
          if (z >= h - 1) c = "#2c6d92";
          else if (z >= h - 3) c = "#4393bb";
          else if (z <= 2) c = u < 0.2 ? "#c7f4ff" : "#96dff6";
          else c = u < -0.15 ? "#87d6f2" : (u < 0.45 ? "#69bedf" : "#4da2cb");
          // Tooth scallop subtle vertical impression lines along outer front wall
          const toothPhase = ((u + 1) * 4.5) % 1;
          if (z >= 3 && z <= h - 3 && Math.abs(toothPhase - 0.5) > 0.42 && Math.abs(u) < 0.88) {
            c = "#a6e6fb";
          }
          // Translucent lower inner glow rim
          if (z === h - 4 && Math.abs(u) < 0.78) c = "#8ee1f7";
          // Gliding bright white highlight ribbon
          const skew = (z / h) * 0.14;
          const ds = Math.abs((u - skew) - sheenU);
          if (ds < 0.08 && z < h - 1) c = W;
          else if (ds < 0.16 && z < h - 2) c = "#d9fbff";
          px(x, y, c);
        }
      }
      // Rounded thick rear molar caps
      for (const side of [-1, 1]) {
        const cap = wallPt(side * 0.99, 0, 0);
        for (let dy = -3; dy <= 12; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = (dx * dx) / 22 + ((dy - 4) * (dy - 4)) / 42;
            if (d <= 1) {
              let c = dy < 1 ? "#bceeff" : (dy < 6 ? "#6ec4e4" : "#3b84ad");
              if (side === -1 && dx < -1 && dy < 4) c = "#e6fbff";
              px(cap[0] + dx, cap[1] + dy, c);
            }
          }
        }
      }
    }, K);

    // 2) Inner recessed U-channel trough (tooth biting tray cavity)
    part(() => {
      for (let i = 0; i <= steps; i++) {
        const u = -0.95 + (i / steps) * 1.9;
        for (let r = -3.8; r <= 3.8; r += 0.7) {
          const p = wallPt(u, r, 0.8);
          const edge = Math.abs(r) / 3.8;
          let c;
          // Scalloped tooth pockets inside the translucent blue channel
          const pocket = Math.sin((u + 1) * Math.PI * 5.0);
          if (edge > 0.72) c = "#2f759c";
          else if (r < -0.5) c = pocket > 0.45 ? "#4f9ec4" : "#3b86af";
          else c = pocket > 0.55 ? "#a9e8fc" : "#78cceb";
          px(p[0], p[1], c);
        }
      }
    }, "#265f82");

    // 3) Smooth glossy top lip rims (outer & inner arch bevels)
    part(() => {
      for (const rRing of [-4.1, 4.3]) {
        for (let i = 0; i <= steps; i++) {
          const u = -0.98 + (i / steps) * 1.96;
          const p = wallPt(u, rRing, rRing < 0 ? -0.8 : -0.2);
          const ds = Math.abs(u - sheenU);
          let c = rRing > 0 ? "#e2faff" : "#b8eeff";
          if (ds < 0.14) c = W;
          px(p[0], p[1], c);
          px(p[0], p[1] + 1, rRing > 0 ? "#9be2f7" : "#67badc");
          if (rRing > 0 && u < 0.35 && u > -0.75) {
            px(p[0], p[1] - 1, ds < 0.22 ? W : "#f0fdff");
          }
        }
      }
      // Crisp inner arch specular sweep dot
      for (let i = 0; i <= steps; i++) {
        const u = -0.9 + (i / steps) * 1.8;
        const p = wallPt(u, -1.6, 2.3);
        const tooth = Math.sin((u + 1) * Math.PI * 5.0);
        if (tooth > 0.65) px(p[0], p[1], "#c7f5ff");
      }
    }, "#2b6e94");

    // 4) Soft bottom edge bounce highlight (gives crisp clear silicone depth)
    for (let i = 0; i <= 70; i++) {
      const u = -0.88 + (i / 70) * 1.76;
      const h = 11 + Math.round(3.5 * Math.cos(u * Math.PI * 0.5));
      const p = wallPt(u, 4.5, h - 2);
      if (Math.abs(u - sheenU) < 0.26) px(p[0], p[1], "#e0fbff");
      else if (Math.abs(u) < 0.72 && (i % 2 === 0)) px(p[0], p[1], "#7cd3ee");
    }

    // 5) Crisp inner lower edge back wall visible inside the curve
    part(() => {
      for (let i = 0; i <= 70; i++) {
        const u = -0.82 + (i / 70) * 1.64;
        const p = wallPt(u, -4.4, 3.2);
        for (let z = 0; z < 4; z++) {
          px(p[0], p[1] + z, z === 0 ? "#85d7f2" : (z === 1 ? "#5ab0d6" : "#3a83ab"));
        }
      }
    }, "#265f82");

    // Sparkle glints dancing near the traveling highlight
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 10) star(21, 31, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][t1], "#a8f2ff");
    const t2 = (f - 22 + 48) % 48;
    if (t2 < 10) star(41, 41, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][t2], "#d8fbff");
    const t3 = (f - 36 + 48) % 48;
    if (t3 < 8) star(52, 24, [0, 1, 2, 2, 1, 1, 0, 0][t3], "#a8f2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return dental_mouth_guard_16bit;
},
function(){
const botanical_bonsai_master_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#d9ffad" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#3d231a", "#5c3626", "#804e34", "#a36a48"];
  const POT = ["#263245", "#3a4d68", "#546e8f", "#7693b5"];
  const BARK = ["#3b2820", "#5b3e30", "#7c5743", "#9c7258"];
  const PINE = ["#1f4f2f", "#2e733e", "#4ca04c", "#7cc962", "#ade37d"];
  const MOSS = ["#3b6e35", "#60a145", "#8fd15a"];
  const SAMUE = ["#17382c", "#21503d", "#316e53", "#498f6d"];
  const SKIN = ["#c98a6b", "#e3a884", "#f6c9a5", "#ffe0c4"];
  const HAIR = ["#7e8592", "#a5acb8", "#cdd3de", "#eef2f8"];
  const STEEL = ["#4c5360", "#7c8696", "#bac4d4", "#eef4ff"];

  function needlePad(cx, cy, rx, ry) {
    ell(cx - 2, cy + 1.2, rx * 0.68, ry * 0.78, PINE[0]);
    ell(cx + 2, cy + 0.8, rx * 0.65, ry * 0.76, PINE[1]);
    ell(cx, cy, rx, ry, PINE);
    // Crisp layered pine needle tuft tips
    for (let i = -Math.floor(rx) + 2; i <= Math.floor(rx) - 2; i += 2) {
      const topY = cy - Math.sqrt(Math.max(0, 1 - (i / rx) * (i / rx))) * ry;
      px(cx + i, topY - 1, i < 1 ? PINE[4] : PINE[3]);
      px(cx + i, topY + 2, i % 4 === 0 ? PINE[0] : PINE[2]);
    }
  }

  function scene(f) {
    // Two snip beats per 48-frame cycle (f=10 and f=32)
    const snip1 = f >= 9 && f <= 13 ? 1 : 0;
    const snip2 = f >= 31 && f <= 35 ? 1 : 0;
    const snip = snip1 || snip2;
    const sway1 = f >= 10 && f <= 18 ? Math.sin((f - 10) * Math.PI / 4) * 1.3 : 0;
    const sway2 = f >= 32 && f <= 40 ? Math.sin((f - 32) * Math.PI / 4) * 1.3 : 0;
    const padSway = Math.round(sway1 + sway2);
    const lean = snip ? -1 : 0;
    const blink = f >= 40 && f <= 42;

    // Grounded wooden display table (left side)
    part(() => {
      // Legs
      rect(11, 47, 4, 12, WOOD[1]);
      rect(11, 47, 1, 12, WOOD[2]);
      rect(31, 47, 4, 12, WOOD[0]);
      rect(14, 52, 18, 2, WOOD[0]);
      // Table top & apron
      poly([[8, 43], [38, 43], [38, 48], [8, 48]], WOOD);
      rect(8, 43, 30, 2, WOOD[3]);
      rect(9, 46, 28, 2, WOOD[0]);
      // Subtle top edge highlight
      seg(9, 43, 36, 43, "#c48a62");
    }, "#2e1a12");

    // Glazed dark blue bonsai pot & moss mound
    part(() => {
      poly([[11, 35], [35, 35], [33, 42], [13, 42]], POT);
      rect(10, 34, 26, 2, POT[3]);
      rect(11, 41, 24, 2, POT[0]);
      // Small ceramic feet
      rect(13, 42, 3, 2, POT[0]);
      rect(30, 42, 3, 2, POT[0]);
      // Highlight dot
      seg(13, 37, 16, 37, "#9bb7d6");
      // Lush moss soil mound
      ell(23, 34.5, 10.5, 2.5, MOSS);
      px(18, 33, MOSS[2]); px(25, 33, MOSS[2]);
    }, "#1c2433");

    // Expressive windswept S-curved pine trunk & branches
    part(() => {
      cap(22, 34, 17, 29, 3.2, 2.4, BARK);
      cap(17, 29, 25, 23, 2.5, 2.0, BARK);
      cap(25, 23, 21, 16, 2.0, 1.4, BARK);
      // Secondary boughs reaching gracefully left and right
      cap(18, 28, 12, 26, 1.5, 0.9, BARK);
      cap(24, 24, 31, 21, 1.6, 0.9, BARK);
      cap(21, 18, 28, 15, 1.3, 0.8, BARK);
      // Root grip highlights
      seg(19, 34, 21, 33, BARK[3]);
      seg(24, 34, 26, 33, BARK[2]);
    }, "#2b1c15");

    // Layered pine foliage cloud pads (sway softly after snip!)
    part(() => {
      off(padSway * 0.5, 0, () => needlePad(13, 24.5, 6.2, 3.3));
      off(padSway, 0, () => needlePad(21, 14.5, 7.6, 3.8));
      off(padSway, snip ? 1 : 0, () => needlePad(30.5, 19.5, 6.5, 3.4));
      // Accent top sprig
      off(padSway, 0, () => needlePad(28.5, 13.5, 4.2, 2.4));
    }, "#163822");

    // Tiny flying snipped leaf clippings after each snip!
    for (const start of [11, 33]) {
      const dt = f - start;
      if (dt >= 0 && dt <= 9) {
        const lx1 = 33 - dt * 0.6;
        const ly1 = 21 + dt * 1.1;
        const lx2 = 36 + dt * 0.35;
        const ly2 = 18 + dt * 1.25;
        if (ly1 < 42) { px(lx1, ly1, PINE[3]); px(lx1 + 1, ly1, PINE[2]); }
        if (ly2 < 42) { px(lx2, ly2, PINE[4]); }
      }
    }

    // Bonsai Master (right side, deep green samue, smiling serene face)
    off(lean, 0, () => {
      // Lower hakama / trousers & feet
      part(() => {
        poly([[41, 46], [56, 46], [58, 59], [40, 59]], ["#18242e", "#263645", "#384d5e"]);
        rect(42, 57, 5, 2, "#3a2d28");
        rect(51, 57, 5, 2, "#3a2d28");
      }, "#141d26");

      // Torso: deep forest-green samue jacket with white undershirt & sash
      part(() => {
        poly([[41, 29], [57, 29], [58, 48], [40, 48]], SAMUE);
        // Cream collar peeking under kimono wrap
        seg(46, 29, 49, 34, "#edf0e6");
        seg(51, 29, 48, 35, "#cfd6c9");
        // Overlapped front lapel (left over right!)
        seg(45, 30, 50, 39, SAMUE[0]);
        seg(44, 30, 49, 39, SAMUE[3]);
        // Obi sash
        rect(40, 42, 18, 4, "#2d2a3a");
        rect(40, 42, 18, 1, "#4b465e");
        // Sleeves draped nicely
        poly([[53, 30], [59, 34], [58, 43], [52, 41]], SAMUE);
        seg(57, 32, 58, 41, SAMUE[0]);
      }, "#10281f");

      // Extended arm & hand holding small pruning shears toward the pine pad
      part(() => {
        cap(44, 32, 39, 27, 4.0, 3.0, SAMUE);
        ell(37.5, 26.5, 2.7, 2.3, SKIN);
      }, "#10281f");

      // Head: warm smiling master face, tidy grey hair & white beard/mustache
      part(() => {
        ell(48.5, 20.5, 6.8, 6.8, SKIN);
        // Ears
        ell(55, 21.5, 1.8, 2.2, SKIN[1]);
        // Neat grey-silver hair crown
        poly([[43, 16], [46, 12], [53, 12], [56, 17], [55, 21], [53, 18], [49, 15], [44, 17]], HAIR);
        seg(45, 13, 52, 13, HAIR[3]);
        // Friendly sage eyebrows (silver)
        seg(44, 19, 46, 19, HAIR[2]);
        seg(49, 19, 51, 19, HAIR[2]);
        // Eyes (gentle blink)
        if (blink) {
          seg(44, 21, 46, 21, K);
          seg(49, 21, 51, 21, K);
        } else {
          rect(44, 21, 2, 2, K); px(44, 21, W);
          rect(49, 21, 2, 2, K); px(49, 21, W);
        }
        // Rosy serene cheek & gentle beard
        px(43, 23, "#e8927c");
        px(51, 23, "#e8927c");
        poly([[43, 25], [45, 24], [49, 24], [52, 25], [51, 28], [47, 29], [44, 28]], HAIR);
        seg(45, 25, 49, 25, HAIR[3]);
        // Warm subtle smile peeking through mustache
        seg(45, 26, 48, 26, "#8c4a40");
      }, "#42271e");

      // Small dark-steel pruning shears (animated open/closed!)
      part(() => {
        // Loop handles in master's hand
        px(38, 25, STEEL[1]); px(39, 26, STEEL[0]);
        px(38, 28, STEEL[1]); px(39, 27, STEEL[0]);
        // Scissor blades reaching left to snip the pine pad
        if (snip) {
          seg(37, 25, 32, 21, STEEL[3]);
          seg(37, 26, 32, 21, STEEL[1]);
        } else {
          seg(37, 25, 32, 20, STEEL[3]);
          seg(37, 27, 32, 23, STEEL[2]);
        }
        px(36, 24, "#2d3138");
      }, "#1f242d");
    });

    // Crisp snip flash spark right at the scissor tip!
    if (snip1) star(32, 20, f === 11 ? 2 : 1, "#d9ffad");
    if (snip2) star(32, 20, f === 33 ? 2 : 1, "#d9ffad");
    // Refreshing subtle sparkle on the sunlit pine crown
    const ts = (f - 20 + 48) % 48;
    if (ts < 8) star(20, 12, [0, 1, 2, 2, 1, 1, 0, 0][ts], "#e2ffba");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return botanical_bonsai_master_16bit;
},
function(){
const silver_olive_branch_duo_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#f0ffba" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const TWIG = ["#403125", "#614b37", "#876b4e", "#ab8e6c"];
  const LEAF_DARK = ["#325242", "#4d785b", "#77a17d", "#a9cbb0"];
  const LEAF_SILVER = ["#5e7d73", "#83a698", "#aecbc0", "#d9ebe3"];
  const OLIVE_GREEN = ["#4a6319", "#6f9224", "#98be3a", "#c4e065", "#e4f799"];
  const OLIVE_BLACK = ["#1f1526", "#372342", "#593866", "#805891", "#a982b8"];

  function drawLeaf(bx, by, len, wid, ang, silver) {
    const pal = silver ? LEAF_SILVER : LEAF_DARK;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    area(bx - len - 2, by - len - 2, bx + len + 2, by + len + 2, (x, y) => {
      const dx = x - bx, dy = y - by;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      if (u < 0 || u > len) return null;
      const t = u / len;
      const w = Math.sin(t * Math.PI) * wid * (0.85 + 0.3 * (1 - t));
      if (Math.abs(v) > w) return null;
      if (Math.abs(v) < 0.7 && t > 0.08 && t < 0.88) return silver ? "#e5f5ee" : "#b8d9a6";
      const lit = v < 0 ? 1 : 0;
      const shade = lit ? (t > 0.25 && t < 0.78 ? 3 : 2) : (t > 0.65 ? 1 : 0);
      return pal[shade];
    });
  }

  function oliveFruit(cx, cy, rx, ry, ang, ramp, shShift) {
    ell(cx, cy, rx, ry, ramp, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Tiny dimple stem spot at top
    const tx = cx - ca * (rx * 0.85);
    const ty = cy - sa * (rx * 0.85);
    px(tx, ty, "#3d3320");
    // Glossy curved white specular highlight gliding subtly with sway
    const hx = cx - rx * 0.28 + shShift * 0.7;
    const hy = cy - ry * 0.32 + shShift * 0.25;
    px(hx, hy, W);
    px(hx + 1, hy, W);
    px(hx, hy + 1, W);
    px(hx - 1, hy + 1, ramp[4]);
    px(hx + 2, hy - 1, ramp[4]);
    // Lower subtle rim reflection
    px(cx + rx * 0.25, cy + ry * 0.55, ramp[3]);
  }

  function scene(f) {
    const sway = Math.sin(f * Math.PI / 24);
    const dxTip = sway * 1.9;
    const dyTip = Math.cos(f * Math.PI / 24) * 0.8;
    const sx = (t) => dxTip * t;
    const sy = (t) => dyTip * t;

    // Silvery back leaves (opposite pairs along curved branch)
    part(() => {
      drawLeaf(18 + sx(0.2), 45 + sy(0.2), 14, 3.6, -2.55 + sway * 0.04, true);
      drawLeaf(27 + sx(0.4), 37 + sy(0.4), 15, 3.8, -2.05 + sway * 0.05, true);
      drawLeaf(36 + sx(0.65), 29 + sy(0.65), 16, 3.8, -1.78 + sway * 0.06, false);
      drawLeaf(44 + sx(0.8), 22 + sy(0.8), 15, 3.6, -1.35 + sway * 0.06, true);
      drawLeaf(48 + sx(0.92), 19 + sy(0.92), 13, 3.4, -0.58 + sway * 0.07, false);
    }, "#263d33");

    // Main curved woody olive branch & secondary twigs
    part(() => {
      cap(10, 56, 23 + sx(0.3), 43 + sy(0.3), 1.8, 1.5, TWIG);
      cap(23 + sx(0.3), 43 + sy(0.3), 38 + sx(0.65), 29 + sy(0.65), 1.5, 1.2, TWIG);
      cap(38 + sx(0.65), 29 + sy(0.65), 52 + sx(1.0), 17 + sy(1.0), 1.2, 0.8, TWIG);
      // Lower side twig supporting the foreground olives
      cap(28 + sx(0.42), 38 + sy(0.42), 39 + sx(0.55), 42 + sy(0.55), 1.0, 0.7, TWIG);
      // Short pedicel stems holding the olives
      seg(32 + sx(0.5), 34 + sy(0.5), 29 + sx(0.55), 44 + sy(0.55), TWIG[1]);
      seg(39 + sx(0.55), 42 + sy(0.55), 43 + sx(0.65), 46 + sy(0.65), TWIG[1]);
      seg(43 + sx(0.75), 25 + sy(0.75), 49 + sx(0.82), 31 + sy(0.82), TWIG[1]);
    }, "#2c1e16");

    // Foreground silvery-sage leaves framing the fruits cleanly
    part(() => {
      drawLeaf(19 + sx(0.22), 47 + sy(0.22), 15, 3.8, 0.55 + sway * 0.04, false);
      drawLeaf(36 + sx(0.62), 31 + sy(0.62), 15, 3.8, 0.85 + sway * 0.05, true);
      drawLeaf(44 + sx(0.78), 24 + sy(0.78), 14, 3.6, 0.18 + sway * 0.06, true);
      drawLeaf(50 + sx(0.95), 18 + sy(0.95), 11, 3.2, -0.05 + sway * 0.07, false);
      drawLeaf(24 + sx(0.32), 42 + sy(0.32), 13, 3.5, -2.92 + sway * 0.04, false);
    }, "#263d33");

    // Focal trio of plump glossy olives (large yellow-green & black-purple duo!)
    const sh = Math.sin(f * Math.PI / 24);
    part(() => {
      // Secondary small yellow-green olive upper-right
      oliveFruit(49 + sx(0.82), 34 + sy(0.82), 5.8, 4.4, 1.32, OLIVE_GREEN, sh * 0.6);
    }, "#2a3b14");

    part(() => {
      // Hero yellow-green oval olive (center-left)
      oliveFruit(28 + sx(0.55), 47 + sy(0.55), 8.2, 6.2, 1.25, OLIVE_GREEN, sh);
    }, "#2a3b14");

    part(() => {
      // Hero deep black-purple glossy olive (center-right)
      oliveFruit(42 + sx(0.65), 49 + sy(0.65), 8.4, 6.3, 1.82, OLIVE_BLACK, -sh * 0.8);
    }, "#170e1d");

    // Delicate white glossy glints on both hero olives
    const t1 = (f - 8 + 48) % 48;
    if (t1 < 8) star(26 + sx(0.55), 44 + sy(0.55), [0, 1, 2, 2, 1, 1, 0, 0][t1], "#eeffad");
    const t2 = (f - 28 + 48) % 48;
    if (t2 < 8) star(40 + sx(0.65), 46 + sy(0.65), [0, 1, 2, 2, 1, 1, 0, 0][t2], "#f0d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return silver_olive_branch_duo_16bit;
},
function(){
const hot_peppermint_cocoa_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#b8ffdf" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 13 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.8) + ox;
      const sy = Math.round(y - k) + oy;
      if (sx >= 5 && sx <= 62 && sy >= 5 && sy <= 62) {
        mist.push([sx, sy]);
        if (k < h - 4 && sx + 1 <= 62) mist.push([sx + 1, sy]);
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#c4dce3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f5fbff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const MUG = ["#12382b", "#1c543f", "#2d7859", "#469e76", "#74c298"];
  const COCOA = ["#2d1610", "#4a2419", "#693727"];
  const CREAM = ["#c7c2d4", "#e3e0ee", "#f6f5ff", W];
  const MINT = ["#267d53", "#40b575", "#7ce3a2"];

  function candyCane(f) {
    // Diagonal stick tucked into the cocoa rising up-right into a J-hook
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push([36 + t * 11, 29 - t * 15]);
    }
    // J-hook arc curving right and slightly down
    for (let i = 1; i <= 16; i++) {
      const a = -Math.PI * 0.8 + (i / 16) * Math.PI * 1.15;
      pts.push([50.8 + Math.cos(a) * 4.4, 15.2 + Math.sin(a) * 4.4]);
    }
    const shinePos = (f % 36) / 36 * pts.length;
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const [cx, cy] = pts[i];
        const stripe = ((Math.floor(i * 0.65) % 4) < 2);
        const isRed = stripe;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 5) {
              let c;
              if (isRed) c = (dx + dy < 0) ? "#e83f4d" : "#a81a2c";
              else c = (dx + dy < 0) ? W : "#dce3ee";
              if (Math.abs(i - shinePos) < 2.2 && dx < 1 && dy < 1) c = W;
              px(cx + dx, cy + dy, c);
            }
          }
        }
      }
    }, "#421520");
  }

  function scene(f) {
    const jiggle = Math.round(Math.sin(f * Math.PI / 12) * 0.8);
    const squash = f % 24 < 12 ? 0 : 1;

    // Gentle sweet white steam curling up from hot cocoa
    steam(21, 22, 13, f, 0);
    steam(33, 14, 7, f + 5, 2);

    // Sturdy deep green ceramic mug handle (right side)
    part(() => {
      area(43, 35, 57, 52, (x, y) => {
        const u = (x - 45) / 10.5, v = (y - 43.5) / 7.5;
        const d = u * u + v * v;
        if (d > 1.0 || d < 0.34 || x < 45) return null;
        if (y < 40) return MUG[3];
        if (d > 0.78 && y > 44) return MUG[0];
        return MUG[2];
      });
    }, "#0d261d");

    // Deep forest-green mug body (centered slightly left to balance handle)
    part(() => {
      poly([[15, 31], [47, 31], [46, 56], [43, 59], [19, 59], [16, 56]], MUG);
      // Cylindrical left-to-right shading bands
      area(16, 32, 46, 58, (x, y) => {
        if (y > 57 && (x < 19 || x > 43)) return null;
        const tx = (x - 16) / 30;
        let c = tx < 0.16 ? MUG[2] : tx < 0.28 ? MUG[4] : tx < 0.44 ? MUG[3] : tx < 0.74 ? MUG[2] : tx < 0.88 ? MUG[1] : MUG[0];
        // Glossy vertical ceramic highlight strip
        if (x >= 20 && x <= 22 && y >= 35 && y <= 54) c = MUG[4];
        if (x === 20 && y >= 36 && y <= 51) c = "#b8f0d0";
        // Subtle cream winter rim trim band
        if (y === 53 || y === 54) c = tx > 0.75 ? "#b09878" : "#e8d8bd";
        return c;
      });
      // Cute cream snowflake emblem centered on the mug front
      const cx = 31, cy = 44;
      for (let d = -4; d <= 4; d++) {
        px(cx + d, cy, "#f2f7f5");
        px(cx, cy + d, "#f2f7f5");
      }
      for (let d = -2; d <= 2; d++) {
        px(cx + d, cy + d, "#c7e6dc");
        px(cx + d, cy - d, "#c7e6dc");
      }
      px(cx, cy, W);
    }, "#0d261d");

    // Mug inner opening rim & dark rich chocolate cocoa pool
    part(() => {
      ell(31, 31, 16, 4.4, MUG[4]);
      ell(31, 31.3, 14.3, 3.4, COCOA);
      // Warm cocoa glint arcs along left & right rim
      seg(19, 31, 22, 31, "#9c624d");
      seg(39, 31, 42, 31, "#7c4636");
    }, "#0d261d");

    // Striped red-and-white candy cane tucked behind the right cream swirl
    candyCane(f);

    // Lush swirled whipped cream mound (soft breathing bob/jiggle!)
    part(() => {
      off(0, jiggle, () => {
        // Bottom plump swirl ring
        ell(30.5, 29.2, 12.2 + squash * 0.4, 4.6, CREAM);
        // Middle swirl ring
        ell(30.5, 24.5, 9.2, 4.2 - squash * 0.2, CREAM);
        // Upper peak swirl & cute curved soft tip
        ell(29.8, 20.5, 5.8, 3.5, CREAM);
        poly([[26, 19], [31, 14], [33, 15], [32, 20]], CREAM);
        // Soft curved swirl crease lines for fluffy definition
        seg(22, 28, 32, 29, CREAM[0]);
        seg(24, 24, 34, 25, CREAM[0]);
        seg(27, 20, 32, 21, CREAM[0]);
        // Bright sunlit upper-left cream crests
        px(24, 26, W); px(25, 26, W);
        px(26, 22, W); px(27, 22, W);
        px(29, 17, W); px(30, 16, W);
        // Crushed red & green peppermint candy sprinkles dusted across cream
        px(25, 27, "#e83f4d"); px(34, 27, "#40b575");
        px(28, 23, "#e83f4d"); px(32, 22, "#40b575");
        px(29, 19, "#e83f4d"); px(36, 28, "#e83f4d");
      });
    }, "#736c8a");

    // Fresh twin peppermint leaves perched at the front-left rim
    part(() => {
      off(0, jiggle, () => {
        ell(20.5, 27.5, 4.4, 2.2, MINT, -0.45);
        ell(22.5, 29.8, 3.8, 1.9, MINT, 0.35);
        seg(18, 28, 22, 26.5, MINT[2]);
        seg(20, 29.5, 24, 30, MINT[2]);
      });
    }, "#14422a");

    // Cozy sparkles near candy cane & peppermint leaves
    const t1 = (f - 6 + 48) % 48;
    if (t1 < 8) star(47, 11, [0, 1, 2, 2, 1, 1, 0, 0][t1], "#ffcfd6");
    const t2 = (f - 26 + 48) % 48;
    if (t2 < 8) star(19, 25, [0, 1, 2, 2, 1, 1, 0, 0][t2], "#b8ffdf");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return hot_peppermint_cocoa_16bit;
}
]);
