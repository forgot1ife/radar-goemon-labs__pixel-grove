window.pixelBatch("6621-16bit",[
function(){
const vintage_sidecar_moto_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const puffs = [];
  const post = [];

  function px(x, y, c) {
    if (c == null) return;
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    // Exhaust smoke puffs with soft cool-slate outlines
    const pEdge = col("#6c728a"), pShade = col("#cfd6e8"), pCore = col("#f7f9ff");
    for (let i = 0; i < puffs.length; i += 3) {
      const cx = puffs[i], cy = puffs[i + 1], r = puffs[i + 2];
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          const d = dx * dx + dy * dy;
          if (d <= (r + 1.0) * (r + 1.0) && !out[y * S + x]) out[y * S + x] = pEdge;
        }
      }
    }
    for (let i = 0; i < puffs.length; i += 3) {
      const cx = puffs[i], cy = puffs[i + 1], r = puffs[i + 2];
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          if (dx * dx + dy * dy <= r * r) {
            out[y * S + x] = (dy > r * 0.2 || dx > r * 0.3) ? pShade : pCore;
          }
        }
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const GRN = ["#0e2b20", "#174733", "#236b47", "#36945f", "#66bd83"];
  const LTH = ["#472216", "#783a20", "#ad5c31", "#db864d"];
  const CHROME = ["#464d61", "#7a859e", "#b5c2d9", "#eef4ff"];
  const TIRE = ["#1d1924", "#2e2a38", "#474254"];
  const GOLD = ["#8a541a", "#d1932d", "#f5cd58"];
  const GLASS = ["#4d9bbf", "#8ed6f2", "#e6faff"];

  function wheel(cx, cy, r, ang) {
    part(() => {
      // Tire rubber ring
      ell(cx, cy, r, r, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) {
          const lug = Math.sin(Math.atan2(v, u) * 10 - ang * 2) > 0.2;
          return lug ? TIRE[2] : (v < 0 ? TIRE[1] : TIRE[0]);
        }
        if (d > 0.56) return "#d9ceb8"; // vintage cream rim stripe
        if (d > 0.44) return CHROME[1];
        return "#2d3242";
      });
      // Rotating chrome spokes
      const spR = r * 0.65;
      for (let k = 0; k < 6; k++) {
        const a = ang + k * Math.PI / 3;
        seg(cx, cy, cx + Math.cos(a) * spR, cy + Math.sin(a) * spR, k % 2 ? CHROME[2] : CHROME[3]);
      }
      // Hub cap
      ell(cx, cy, 2.2, 2.2, (x, y, u, v) => v < 0 ? GOLD[2] : GOLD[0]);
      px(cx - 1, cy - 1, "#ffffff");
    }, K);
  }

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    // Gentle engine chug vibration
    const vib = (f % 4 < 2) ? 0 : -1;
    // Continuous smooth forward wheel spin (2 full turns per 48 frames)
    const wAng = phase * 2;

    // 1. Rear motorcycle wheel (far-left)
    wheel(19, 44 + vib, 8.2, wAng);

    // 2. Twin chrome exhaust pipe sticking out back-left
    part(() => {
      poly([[11, 39 + vib], [25, 42 + vib], [25, 45 + vib], [10, 42 + vib]], (x, y) => {
        const ly = y - (40 + vib);
        return ly <= 0 ? CHROME[3] : (ly === 1 ? CHROME[2] : CHROME[0]);
      });
      px(10, 40 + vib, "#1a1421");
      px(10, 41 + vib, "#1a1421");
    }, K);

    // 3. Front motorcycle wheel (far-right)
    wheel(51, 41 + vib, 8.4, wAng);

    // 4. Motorcycle main frame, fenders, tank, seat, handlebar, headlight!
    part(() => {
      // Rear fender arch over back wheel
      ell(19, 40 + vib, 9.2, 5.2, (x, y, u, v) => v > 0.15 ? null : (v < -0.5 ? GRN[3] : GRN[1]));
      // Front fender arch over front wheel
      ell(51, 36 + vib, 9.2, 5.2, (x, y, u, v) => v > 0.1 ? null : (v < -0.5 ? GRN[3] : GRN[1]));
      // Chrome front fork descending to hub
      seg(45, 22 + vib, 51, 40 + vib, CHROME[2]);
      seg(44, 22 + vib, 50, 40 + vib, CHROME[1]);
      // Engine block under tank
      poly([[25, 31 + vib], [37, 31 + vib], [38, 41 + vib], [24, 41 + vib]], (x, y) => {
        if (y % 2 === 0 && x > 26 && x < 36) return CHROME[0];
        return x < 31 ? CHROME[2] : CHROME[1];
      });
      // Classic teardrop deep-green fuel tank
      ell(35, 26 + vib, 9.5, 5.2, (x, y, u, v) => {
        if (v < -0.55) return GRN[4];
        if (v < -0.15) return GRN[3];
        if (v > 0.45) return GRN[0];
        return GRN[2];
      });
      // Cream vintage tank stripe & gold badge
      seg(29, 25 + vib, 41, 25 + vib, "#f0e3c0");
      px(36, 26 + vib, GOLD[2]); px(37, 26 + vib, GOLD[1]);
      // Brown leather sprung saddle seat
      poly([[20, 26 + vib], [30, 26 + vib], [31, 30 + vib], [19, 30 + vib]], (x, y) => y < 27 + vib ? LTH[3] : (y === 28 + vib ? LTH[2] : LTH[0]));
      // Swept chrome handlebars + dark grips
      seg(40, 21 + vib, 44, 22 + vib, CHROME[3]);
      seg(36, 19 + vib, 40, 21 + vib, CHROME[2]);
      seg(34, 19 + vib, 37, 19 + vib, "#2d2430");
      // Round vintage headlight housing + glowing glass lens
      ell(49, 25 + vib, 4.2, 4.2, (x, y, u, v) => {
        if (u > 0.15) return (f % 16 < 8) ? "#fffbe0" : "#ffea94";
        return v < -0.2 ? GOLD[2] : (v > 0.35 ? GRN[0] : GRN[2]);
      });
      px(50, 24 + vib, "#ffffff");
    }, K);

    // 5. Sturdy iron chassis struts connecting sidecar to motorcycle
    seg(34, 41 + vib, 36, 46 + vib, "#33394a");
    seg(35, 42 + vib, 37, 47 + vib, "#566078");
    seg(21, 41 + vib, 24, 47 + vib, "#33394a");

    // 6. Classic rounded deep-green SIDE-CAR tub in near foreground!
    part(() => {
      // Interior dark seat back shadow
      poly([[15, 36 + vib], [31, 36 + vib], [30, 41 + vib], [16, 41 + vib]], "#12171c");
      // Cozy brown leather passenger backrest sticking above tub rim
      poly([[15, 32 + vib], [22, 32 + vib], [22, 39 + vib], [14, 39 + vib]], (x, y) => x < 17 ? LTH[3] : (x < 20 ? LTH[2] : LTH[0]));
      // Bullet-nosed rounded sidecar hull body
      poly([
        [11, 39 + vib], [23, 39 + vib], [34, 37 + vib],
        [45, 39 + vib], [50, 42 + vib], [50, 46 + vib],
        [45, 50 + vib], [14, 50 + vib], [10, 46 + vib]
      ], (x, y) => {
        if (y <= 39 + vib) return GRN[4];
        if (y <= 41 + vib) return GRN[3];
        if (y === 44 + vib) return "#f0e3c0"; // crisp vintage cream racing stripe!
        if (y >= 48 + vib) return GRN[0];
        if (y >= 46 + vib) return GRN[1];
        return GRN[2];
      });
      // Nose highlight bevel
      seg(43, 40 + vib, 48, 42 + vib, GRN[4]);
      px(48, 43 + vib, GOLD[2]); // tiny front sidecar running light
      px(49, 43 + vib, "#fff4b8");
      // Small angled windscreen mounted in front of passenger cockpit
      poly([[30, 31 + vib], [35, 31 + vib], [33, 37 + vib], [28, 37 + vib]], (x, y) => {
        if (x === 31 && y < 35 + vib) return GLASS[2];
        return y < 34 + vib ? GLASS[1] : GLASS[0];
      });
      seg(29, 31 + vib, 35, 31 + vib, CHROME[3]);
      seg(28, 37 + vib, 33, 37 + vib, CHROME[1]);
    }, K);

    // 7. Prominent outer sidecar wheel overlapping bottom edge
    part(() => {
      ell(27, 48 + vib, 8.2, 4.4, (x, y, u, v) => v > 0.1 ? null : (v < -0.45 ? GRN[3] : GRN[1]));
    }, K);
    wheel(27, 50 + vib, 7.6, wAng);

    // 8. Fluffy poof-poof exhaust smoke clouds drifting back-left!
    for (let i = 0; i < 3; i++) {
      const cyc = (f + i * 16) % F;
      if (cyc < 30) {
        const t = cyc / 29;
        const px0 = Math.round(9 - t * 4);
        const py0 = Math.round(38 - t * 18 + Math.sin(t * 5 + i) * 1.4);
        const r = t < 0.25 ? 1.8 + t * 6 : (t < 0.65 ? 3.3 : Math.max(0.8, 3.3 * (1 - (t - 0.65) / 0.35)));
        puffs.push(px0, py0, r);
      }
    }

    // Headlight twinkle glint
    const tw = (f - 10 + F) % F;
    if (tw < 8) star(54, 24 + vib, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#ffe485", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    puffs.length = 0;
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return vintage_sidecar_moto_16bit;
},
function(){
const timber_watermill_hut_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];
  const mist = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    // Chimney smoke wisps
    const mO = col("#7f879c"), mC = col("#f2f5ff");
    for (let i = 0; i < mist.length; i += 2) {
      const mx = mist[i], my = mist[i + 1];
      if (mx < 3 || my < 3 || mx >= S - 3 || my >= S - 3) continue;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (my + ay) * S + (mx + ax);
        if (!out[idx]) out[idx] = mO;
      }
    }
    for (let i = 0; i < mist.length; i += 2) {
      const mx = mist[i], my = mist[i + 1];
      if (mx >= 3 && my >= 3 && mx < S - 3 && my < S - 3) out[my * S + mx] = mC;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const ROOF = ["#6e1a24", "#9c242c", "#c93836", "#e85d46", "#f79268"];
  const PLASTER = ["#b89f82", "#dbc5a6", "#f0dec0", "#fff1d9"];
  const STONE = ["#4b4554", "#6b6575", "#8f8a9c", "#b5afc0"];
  const WOOD = ["#3d2118", "#5e331f", "#8a4f2b", "#b8743d", "#dba05e"];
  const WATER = ["#17548f", "#2380c9", "#4ab6f0", "#a6e6ff", "#ffffff"];

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;

    // 1. Cozy stone chimney rising from left-back roof ridge
    part(() => {
      rect(47, 13, 6, 13, STONE[1]);
      rect(47, 13, 2, 13, STONE[2]);
      rect(51, 13, 2, 13, STONE[0]);
      rect(46, 12, 8, 2, STONE[3]);
      rect(47, 14, 6, 1, STONE[0]);
    }, K);

    // 2. Main stone & plaster cottage body (right side)
    part(() => {
      // Lower cobblestone foundation wall
      rect(26, 44, 29, 13, STONE[1]);
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 6; i++) {
          const bx = 26 + i * 5 + (row % 2) * 2;
          const by = 44 + row * 4;
          if (bx < 53) {
            rect(bx, by, 4, 3, (i + row) % 3 === 0 ? STONE[2] : ((i + row) % 2 ? STONE[3] : STONE[1]));
            px(bx, by, "#c8c4d4");
            px(bx + 3, by + 2, STONE[0]);
          }
        }
      }
      // Upper plaster wall + gable triangle
      poly([[27, 29], [54, 29], [54, 44], [27, 44]], (x, y) => {
        if (y < 32) return PLASTER[0]; // eave shadow
        if (x > 51) return PLASTER[1];
        return PLASTER[2];
      });
      // Timber cross-beams
      rect(26, 29, 29, 2, WOOD[1]);
      rect(26, 43, 29, 2, WOOD[1]);
      rect(27, 29, 2, 15, WOOD[1]);
      rect(52, 29, 2, 15, WOOD[1]);
      seg(29, 32, 34, 42, WOOD[2]);
      seg(51, 32, 46, 42, WOOD[2]);
      // Side wooden shadow extension wall behind waterwheel
      rect(23, 30, 5, 27, WOOD[0]);
      // Cozy arched oak mill door
      poly([[37, 47], [40, 44], [43, 44], [46, 47], [46, 56], [37, 56]], (x, y) => x < 40 ? WOOD[3] : (x > 44 ? WOOD[1] : WOOD[2]));
      seg(41, 45, 41, 56, WOOD[0]);
      px(44, 51, "#f5cd58"); // brass doorknob
      // Warm glowing glass pane left of door
      const flicker = (f % 12 < 6) ? 1 : 0;
      rect(30, 34, 7, 7, WOOD[0]);
      rect(31, 35, 5, 5, flicker ? "#ffda75" : "#ffc54d");
      px(32, 36, "#fff8cf"); px(33, 36, "#fff8cf");
      rect(33, 35, 1, 5, WOOD[1]);
      rect(31, 37, 5, 1, WOOD[1]);
      rect(30, 41, 7, 1, WOOD[3]); // wooden sill
      // Second glass pane right of door
      rect(44, 34, 7, 7, WOOD[0]);
      rect(45, 35, 5, 5, flicker ? "#ffe38f" : "#ffcf61");
      px(46, 36, "#ffffff");
      rect(47, 35, 1, 5, WOOD[1]);
      rect(45, 37, 5, 1, WOOD[1]);
      rect(44, 41, 7, 1, WOOD[3]);
    }, K);

    // 3. Steep red terracotta tiled pitched roof!
    part(() => {
      poly([
        [40, 11], [42, 11], [59, 31], [57, 33], [24, 33], [22, 31]
      ], (x, y) => {
        const row = Math.floor((y - 12) / 4);
        const colTile = (x + row * 3) % 5;
        if (y >= 31) return ROOF[0];
        if (x > 49) return colTile === 0 ? ROOF[0] : ROOF[1];
        if (colTile === 0) return ROOF[1];
        if (y - 12 - row * 4 === 0) return ROOF[4];
        if (y < 20) return ROOF[3];
        return ROOF[2];
      });
      // Sunlit roof ridge cap tiles
      seg(40, 11, 22, 31, ROOF[4]);
      seg(42, 11, 58, 31, ROOF[1]);
      // Scalloped red gable eave overhang highlights
      for (let x = 25; x <= 56; x += 4) {
        px(x, 31, ROOF[3]);
        px(x + 1, 32, ROOF[0]);
      }
    }, K);

    // 4. Little wooden millrace spout pouring blue stream onto the upper-left wheel!
    part(() => {
      poly([[15, 29], [28, 30], [28, 34], [15, 33]], WOOD[1]);
      seg(15, 30, 27, 31, WATER[2]);
      seg(16, 30, 25, 31, (f % 4 < 2) ? WATER[4] : WATER[3]);
    }, K);

    // 5. GIANT ROTATING WOODEN WATERWHEEL (center 18, 43, radius 12)
    const wcx = 18, wcy = 43, wr = 11.5;
    // Rotation advances seamlessly (2*PI/8 per 12 frames = 4 full paddle steps per 48 frames!)
    const wheelAng = phase;
    part(() => {
      // 8 heavy paddle blades sticking outside rim
      for (let i = 0; i < 8; i++) {
        const a = wheelAng + i * Math.PI / 4;
        const x1 = wcx + Math.cos(a) * (wr - 2);
        const y1 = wcy + Math.sin(a) * (wr - 2);
        const x2 = wcx + Math.cos(a) * (wr + 2.8);
        const y2 = wcy + Math.sin(a) * (wr + 2.8);
        const wet = y2 > 44;
        seg(x1, y1, x2, y2, wet ? WOOD[0] : WOOD[3]);
        seg(x1 - Math.sin(a), y1 + Math.cos(a), x2 - Math.sin(a), y2 + Math.cos(a), wet ? WATER[2] : WOOD[1]);
        // Droplet clinging to descending blade tip!
        if (Math.sin(a) > 0.25 && Math.cos(a) > -0.6) {
          ppx(Math.round(x2), Math.round(y2), WATER[3]);
        }
      }
      // Rotating wooden spokes
      for (let i = 0; i < 8; i++) {
        const a = wheelAng + i * Math.PI / 4;
        seg(wcx, wcy, wcx + Math.cos(a) * wr, wcy + Math.sin(a) * wr, i % 2 ? WOOD[2] : WOOD[3]);
      }
      // Heavy circular outer rim hoop
      for (let deg = 0; deg < 64; deg++) {
        const a = deg / 64 * Math.PI * 2;
        const rx = Math.round(wcx + Math.cos(a) * (wr - 0.5));
        const ry = Math.round(wcy + Math.sin(a) * (wr - 0.5));
        const ix = Math.round(wcx + Math.cos(a) * (wr - 2.2));
        const iy = Math.round(wcy + Math.sin(a) * (wr - 2.2));
        const lit = Math.sin(a) < -0.1 && Math.cos(a) < 0.3;
        px(rx, ry, lit ? WOOD[4] : (ry > 48 ? WOOD[0] : WOOD[2]));
        px(ix, iy, WOOD[1]);
      }
      // Wet iron central axle hub
      ell(wcx, wcy, 2.8, 2.8, (x, y, u, v) => v < 0 ? "#9ca6b8" : "#444c5e");
      px(wcx - 1, wcy - 1, "#ffffff");
    }, K);

    // 6. Sparkling cyan millstream water pool & foaming white splashes!
    part(() => {
      poly([[5, 53], [32, 53], [31, 60], [7, 60]], (x, y) => {
        const wave = Math.sin((x + f * 0.8) * 0.55);
        if (y === 53) return wave > 0 ? WATER[4] : WATER[3];
        if (y <= 55) return wave > 0.25 ? WATER[3] : WATER[2];
        if (y <= 57) return wave > 0 ? WATER[2] : WATER[1];
        return WATER[0];
      });
      // Churning white foam crest right where paddles slap the stream
      for (let i = 0; i < 6; i++) {
        const fx = 11 + i * 3 + ((f + i) % 2);
        const fy = 52 + ((f + i * 3) % 3 === 0 ? -1 : 0);
        px(fx, fy, WATER[4]);
        px(fx + 1, fy, i % 2 ? WATER[3] : WATER[4]);
      }
    }, "#12345c");

    // 7. Dynamic arcing water droplets splashing upward from the wheel!
    for (let i = 0; i < 5; i++) {
      const dt = (f + i * 9) % 18;
      const t = dt / 17;
      const sx = Math.round(9 + i * 4 - t * (i < 2 ? 4 : -5));
      const sy = Math.round(52 - Math.sin(t * Math.PI) * (5 + (i % 3) * 2.5));
      ppx(sx, sy, t < 0.5 ? WATER[4] : WATER[3]);
    }
    // Pouring spout waterfall stream dots
    for (let k = 0; k < 4; k++) {
      const wy = 32 + ((f + k * 2) % 7);
      ppx(14 - Math.floor((wy - 32) / 3), wy, wy % 2 ? WATER[4] : WATER[3]);
    }

    // 8. Soft chimney smoke drifting peacefully up-right
    for (let k = 0; k < 6; k++) {
      const dt = (f + k * 8) % F;
      if (dt < 26) {
        const t = dt / 25;
        const sx = Math.round(50 + t * 5 + Math.sin(t * 4) * 1.2);
        const sy = Math.round(11 - t * 6);
        mist.push(sx, sy);
        if (t > 0.25 && t < 0.75) mist.push(sx + 1, sy);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    mist.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return timber_watermill_hut_16bit;
},
function(){
const winged_bronze_greaves_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const BRZ = ["#3d2018", "#6b3a1f", "#a3632e", "#d49448", "#f7cc78", "#fff3bd"];
  const LTH = ["#331919", "#5c2e24", "#8a4a33"];
  const WING = ["#7e94b8", "#b2c6e3", "#dfeafa", "#ffffff"];

  function drawWing(ax, ay, flapY, isBack) {
    part(() => {
      const cDark = isBack ? WING[0] : WING[1];
      const cMid = isBack ? WING[1] : WING[2];
      const cTop = isBack ? WING[2] : WING[3];
      // Lower short feather
      poly([
        [ax, ay + 2], [ax - 11, ay + 2 + flapY * 0.4], [ax - 13, ay + flapY * 0.4], [ax - 2, ay - 2]
      ], (x, y) => y > ay + 1 ? cDark : cMid);
      // Mid long sweeping feather
      poly([
        [ax, ay], [ax - 16, ay - 4 + flapY * 0.7], [ax - 17, ay - 7 + flapY * 0.7], [ax - 1, ay - 4]
      ], (x, y) => y > ay - 3 ? cDark : (y < ay - 5 ? cTop : cMid));
      // Top heroic upturned feather tip!
      poly([
        [ax, ay - 2], [ax - 12, ay - 12 + flapY], [ax - 18, ay - 15 + flapY], [ax - 15, ay - 10 + flapY], [ax - 2, ay - 6]
      ], (x, y) => y < ay - 10 + flapY ? cTop : cMid);
      // Crisp feather shaft lines
      seg(ax - 2, ay - 4, ax - 14, ay - 11 + flapY, isBack ? "#6d82a6" : "#9db4d6");
      seg(ax - 2, ay - 1, ax - 13, ay - 4 + flapY * 0.6, isBack ? "#6d82a6" : "#9db4d6");
    }, K);
  }

  function drawBoot(ox, oy, isBack, gleamY) {
    const shadeOff = isBack ? -1 : 0;
    const tone = (i) => BRZ[Math.max(0, Math.min(5, i + shadeOff))];

    // Dark armored leather lining inside collar
    part(() => {
      poly([
        [ox + 28, oy + 12], [ox + 45, oy + 13],
        [ox + 44, oy + 20], [ox + 29, oy + 20]
      ], LTH[0]);
      seg(ox + 30, oy + 14, ox + 43, oy + 14, LTH[2]);
    }, K);

    // Main sculpted curved bronze shin plate (tapered ankle + heroic knee crest!)
    part(() => {
      poly([
        [ox + 26, oy + 17], [ox + 32, oy + 12], [ox + 38, oy + 9], [ox + 45, oy + 13], [ox + 48, oy + 17],
        [ox + 45, oy + 25], [ox + 42, oy + 36], [ox + 41, oy + 46],
        [ox + 29, oy + 46], [ox + 28, oy + 34], [ox + 26, oy + 25]
      ], (x, y) => {
        // Cylindrical metallic shin highlight centered slightly forward-right
        const cx = ox + 37;
        const d = (x - cx) / 9;
        if (y < oy + 18 && Math.abs(d) < 0.45) return tone(5);
        if (Math.abs(d - 0.12) < 0.18) return tone(4);
        if (Math.abs(d - 0.05) < 0.42) return tone(3);
        if (d < -0.42) return tone(1);
        if (d > 0.55) return tone(0);
        return tone(2);
      });
      // Sculpted knee crest ridge & keel spine
      seg(ox + 38, oy + 10, ox + 39, oy + 44, tone(4));
      seg(ox + 39, oy + 10, ox + 40, oy + 44, tone(2));
      // Decorative wave trim across sculpted knee guard
      seg(ox + 28, oy + 17, ox + 38, oy + 12, tone(5));
      seg(ox + 38, oy + 12, ox + 46, oy + 17, tone(3));
      seg(ox + 28, oy + 22, ox + 45, oy + 22, tone(0));
      // Bronze knee rivets
      px(ox + 30, oy + 19, tone(5)); px(ox + 44, oy + 19, tone(4));
      px(ox + 30, oy + 39, tone(4)); px(ox + 40, oy + 39, tone(3));
      // Leather straps wrapping rear calf
      seg(ox + 28, oy + 30, ox + 32, oy + 30, LTH[1]);
      seg(ox + 29, oy + 39, ox + 32, oy + 39, LTH[1]);
      // Gleaming downward highlight sweep!
      if (!isBack && gleamY >= 14 && gleamY <= 44) {
        seg(ox + 30, oy + gleamY, ox + 42, oy + gleamY - 2, "#fff9d4");
        seg(ox + 32, oy + gleamY + 1, ox + 40, oy + gleamY - 1, "#ffe594");
      }
    }, K);

    // Armored bronze sabaton foot & curled toe cap facing right!
    part(() => {
      poly([
        [ox + 27, oy + 44], [ox + 42, oy + 44],
        [ox + 51, oy + 48], [ox + 54, oy + 53],
        [ox + 52, oy + 56], [ox + 26, oy + 56],
        [ox + 25, oy + 51]
      ], (x, y) => {
        if (y >= oy + 54) return LTH[0]; // armored sole
        if (y <= oy + 47 && x > ox + 37) return tone(4);
        if (x > ox + 48 && y < oy + 52) return tone(5);
        if (y >= oy + 51) return tone(0);
        if (x < ox + 33) return tone(1);
        return tone(2);
      });
      // Overlapping articulated foot plates
      seg(ox + 37, oy + 45, ox + 35, oy + 53, BRZ[0]);
      seg(ox + 43, oy + 46, ox + 42, oy + 53, BRZ[0]);
      seg(ox + 48, oy + 48, ox + 47, oy + 53, BRZ[0]);
      // Bright bevel on rounded toe tip
      seg(ox + 45, oy + 46, ox + 52, oy + 50, tone(5));
      // Gold ankle medallion clasp
      ell(ox + 33, oy + 46, 2.2, 1.8, (x, y, u, v) => v < 0 ? BRZ[5] : BRZ[2]);
    }, K);
  }

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    const flap = Math.round(Math.sin(phase) * 2.2);
    const flap2 = Math.round(Math.sin(phase - 0.7) * 2.0);
    const gleamY = Math.round(((f * 1.4) % 48) + 8);
    const bob = Math.round(Math.sin(phase) * 0.6);

    // 1. Back swirling wind ribbon arc (behind greaves)
    for (let i = 0; i < 24; i++) {
      const t = (i / 24 + f / F) % 1;
      const a = t * Math.PI * 2 + 1.2;
      if (Math.sin(a) > 0) continue;
      const wx = Math.round(33 + Math.cos(a) * 21);
      const wy = Math.round(48 - t * 34);
      if (wx >= 4 && wx <= 62 && wy >= 6 && wy <= 60) {
        ppx(wx, wy, "#8de3f5");
        ppx(wx + 1, wy, "#5fb9db");
      }
    }

    // 2. Back wing + offset back greave (classic RPG pair!)
    drawWing(25, 42 + bob, flap2, true);
    drawBoot(-7, -3 + bob, true, -10);

    // 3. Prominent foreground greave + bright white ankle wing!
    drawBoot(2, 2 + bob, false, gleamY);
    drawWing(30, 46 + bob, flap, false);

    // 4. Crisp curving breezy wind streaks sweeping in front of greaves!
    const WIND_C = ["#a6eeff", "#e8fbff", "#ffffff"];
    for (let strand = 0; strand < 2; strand++) {
      for (let i = 0; i < 18; i++) {
        const dt = ((f / F) * 2 + strand * 0.5) % 1;
        const u = i / 17;
        const t = (u * 0.55 + dt) % 1;
        const a = t * Math.PI * 2.2 + strand * Math.PI;
        if (Math.sin(a) < -0.15) continue;
        const wx = Math.round(34 + Math.cos(a) * (16 + strand * 5));
        const wy = Math.round(55 - t * 44);
        if (i > 1 && i < 16 && wy > 8 && wy < 59) {
          ppx(wx, wy, i > 6 && i < 12 ? WIND_C[2] : WIND_C[1]);
          if (i > 8 && i < 12) ppx(wx - 1, wy, WIND_C[0]);
        }
      }
    }

    // 5. Crisp metallic sparkle stars on bronze shin & wing tip
    const t1 = (f - 10 + F) % F;
    if (t1 < 8) star(41, 24 + bob, [0, 1, 2, 2, 1, 1, 0, 0][t1], "#ffe291", "#ffffff");
    const t2 = (f - 32 + F) % F;
    if (t2 < 8) star(52, 51 + bob, [0, 1, 2, 1, 1, 0, 0, 0][t2], "#fff3bd", "#ffffff");
    const t3 = (f - 20 + F) % F;
    if (t3 < 8) star(14, 32 + flap + bob, [0, 1, 2, 1, 0, 0, 0, 0][t3], "#b8efff", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return winged_bronze_greaves_16bit;
},
function(){
const glowing_lotus_bud_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const PAD = ["#113d2e", "#1c6345", "#2c8f59", "#55ba6d", "#93db88"];
  const PETAL = ["#691e3e", "#a83862", "#d9628b", "#f79bb9", "#ffd1e0", "#fff5f8"];
  const GLOW = ["#ffc44d", "#ffe78f", "#fffbe0"];
  const DEW = ["#4fa6c9", "#9de2fa", "#e8faff", "#ffffff"];

  // Sculpted pointed teardrop lotus petal rotated by angle around base (bx, by)
  function petal(bx, by, len, wid, ang, shadeShift) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(len) + 2;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        // v goes 0 (base) -> len (tip), u across width
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca; // negative upward when ang=0
        const t = -v / len;
        if (t < 0 || t > 1) continue;
        // Graceful plump lotus petal silhouette widening near middle, coming to crisp soft point
        const env = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
        if (Math.abs(u) <= env) {
          const edge = Math.abs(u) / (env || 1);
          // Warm rosy blush deepens toward pointed tip, luminous cream near base!
          const l = (1 - t) * 0.48 + (1 - edge) * 0.45 + shadeShift;
          let k = Math.max(0, Math.min(5, Math.floor(l * 5.8)));
          if (t > 0.85 && k > 3) k = 4;
          if (t < 0.22 && edge < 0.5) k = Math.min(5, k + 1);
          px(Math.round(bx + dx), Math.round(by + dy), PETAL[k]);
        }
      }
    }
  }

  function dewdrop(cx, cy, glint) {
    px(cx, cy, DEW[0]);
    px(cx - 1, cy, DEW[1]);
    px(cx, cy - 1, DEW[2]);
    px(cx + 1, cy, DEW[0]);
    if (glint) ppx(cx - 1, cy - 1, DEW[3]);
    else px(cx - 1, cy - 1, DEW[3]);
  }

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    // Gentle blooming breath: 0 = snug bud, 1 = softly parting petals revealing warm glow!
    const bloom = 0.5 - 0.5 * Math.cos(phase);

    // 1. Thick curved underside lip of broad emerald lily pad
    part(() => {
      for (let y = 39; y <= 60; y++) {
        for (let x = 6; x <= 61; x++) {
          const u = (x - 34) / 26.5;
          const v = (y - 49.5) / 10.2;
          const d = u * u + v * v;
          if (d <= 1.0) {
            const ang = Math.atan2(v, u);
            // Iconic V-notch cutout facing front-right
            if (ang > 0.35 && ang < 0.92 && d > 0.04) continue;
            if (y >= 55) px(x, y, PAD[0]);
            else if (y >= 52) px(x, y, PAD[1]);
            else px(x, y, PAD[2]);
          }
        }
      }
    }, K);

    // 2. Lush sunlit top face of lily pad with radiating pale green veins!
    part(() => {
      for (let y = 37; y <= 57; y++) {
        for (let x = 6; x <= 61; x++) {
          const u = (x - 34) / 26.5;
          const v = (y - 46.8) / 9.8;
          const d = u * u + v * v;
          if (d <= 1.0) {
            const ang = Math.atan2(v, u);
            if (ang > 0.34 && ang < 0.92 && d > 0.04) continue;
            // Subtle wavy ruffled edge
            if (d > 0.88) {
              px(x, y, v < 0.2 ? PAD[4] : PAD[2]);
              continue;
            }
            // Soft cast shadow under lotus stem
            if (u * u * 3.5 + (v + 0.15) * (v + 0.15) * 6 < 0.65) {
              px(x, y, PAD[0]);
              continue;
            }
            const vein = Math.abs(Math.sin(ang * 7)) < 0.11 && d > 0.12 && d < 0.86;
            if (vein) px(x, y, v < 0 ? PAD[4] : PAD[3]);
            else if (v < -0.35 || u < -0.45) px(x, y, PAD[3]);
            else if (v > 0.45) px(x, y, PAD[1]);
            else px(x, y, PAD[2]);
          }
        }
      }
    }, K);

    // 3. Sturdy short curved lotus stem + cradling green calyx
    part(() => {
      seg(34, 46, 34, 38, PAD[1]);
      seg(33, 46, 33, 38, PAD[2]);
      seg(35, 46, 35, 38, PAD[0]);
      // Base sepal leaves cradling the bud
      for (const sAng of [-1.05, 1.05]) {
        const tipX = 34 + Math.sin(sAng) * 10;
        const tipY = 39 - Math.cos(sAng) * 4;
        seg(34, 41, tipX, tipY, PAD[2]);
        seg(34, 40, tipX, tipY - 1, PAD[4]);
      }
    }, K);

    // 4. Warm golden inner heart glow peeking out as petals softly open!
    if (bloom > 0.08) {
      part(() => {
        ell(34, 24 - bloom * 2, 4.5 + bloom * 3.5, 8 + bloom * 2.5, (x, y, u, v) => {
          const d = u * u + v * v;
          if (d < 0.35 && bloom > 0.45) return GLOW[2];
          if (d < 0.72) return GLOW[1];
          return GLOW[0];
        });
      }, "#b55264");
    }

    // 5. Layered lotus petals breathing gracefully open with crisp separation!
    const spread = 0.16 + bloom * 0.25;

    // Back center taller petals
    part(() => {
      petal(34, 40, 26, 7.6, -spread * 0.72, -0.14);
      petal(34, 40, 26, 7.6, spread * 0.72, -0.14);
    }, "#421126");

    // Outer left & right cradling petals gently peeling outward
    part(() => {
      petal(32, 40, 23, 6.8, -0.36 - spread * 1.15, -0.06);
    }, "#421126");
    part(() => {
      petal(36, 40, 23, 6.8, 0.36 + spread * 1.15, -0.1);
    }, "#421126");

    // Front inner plump sunlit center petal!
    part(() => {
      petal(34, 41, 24 - bloom * 1.5, 8.0, 0, 0.1);
      // Soft rose vein rib lines up center petal
      seg(34, 39, 34, 21, "#ffe6f0");
      seg(31, 37, 29, 27, "#eb88ad");
      seg(37, 37, 39, 27, "#d9628b");
    }, K);

    // 6. Crystal morning dewdrops resting on lily pad & lotus petal tips!
    dewdrop(18, 45, (f % 16) < 6);
    dewdrop(23, 50, ((f + 8) % 16) < 6);
    dewdrop(49, 43, ((f + 12) % 16) < 6);
    // Tiny dewdrop sliding softly down the front outer petal edge
    const slide = Math.sin(phase) * 0.5 + 0.5;
    dewdrop(Math.round(28 + slide * 1), Math.round(27 + slide * 3), true);

    // 7. Sparkling morning dew twinkles & rising luminous aura motes
    const t1 = (f - 6 + F) % F;
    if (t1 < 10) star(34, 15, [0, 1, 2, 2, 3, 2, 1, 0, 0, 0][t1], "#ffd1e0", "#ffffff");
    const t2 = (f - 22 + F) % F;
    if (t2 < 8) star(18, 44, [0, 1, 2, 2, 1, 1, 0, 0][t2], "#9de2fa", "#ffffff");
    const t3 = (f - 36 + F) % F;
    if (t3 < 8) star(49, 42, [0, 1, 2, 1, 1, 0, 0, 0][t3], "#9de2fa", "#ffffff");

    // Floating warm golden pollen motes lifting from the blooming heart
    for (let i = 0; i < 3; i++) {
      const dt = (f + i * 16) % F;
      if (dt < 24) {
        const t = dt / 23;
        const mx = Math.round(34 + Math.sin(t * 5 + i * 2) * (6 + i * 2));
        const my = Math.round(24 - t * 14);
        ppx(mx, my, t < 0.5 ? "#fffbe0" : "#ffd1e0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return glowing_lotus_bud_16bit;
},
function(){
const carpenters_chalk_line_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = ["#3b1d14", "#66331e", "#94502b", "#bf743c", "#e39f5b"];
  const CARVE = ["#b87a2d", "#e3b254", "#ffe494"];
  const INK = ["#141524", "#242842", "#40496e", "#7485b5"];
  const GOLD = ["#8a541a", "#d1932d", "#f5cd58"];

  function drawScene(f) {
    // Twang cycle repeats smoothly every 24 frames (2 crisp snaps per 48 frames!)
    const sub = f % 24;
    let pluckY = 0;
    let wheelAng = 0;
    if (sub < 7) {
      // Gently pulling string taut upward ready to snap!
      pluckY = -(sub / 6) * 4.5;
      wheelAng = -0.08 * (sub / 6);
    } else if (sub < 21) {
      // SNAP! High-frequency damped twang vibration!
      const dt = sub - 7;
      pluckY = Math.cos(dt * 1.95) * Math.exp(-dt * 0.28) * 5.2;
      wheelAng = Math.sin(dt * 1.4) * Math.exp(-dt * 0.35) * 0.35;
    }

    // 1. Rear wooden spool wheel (糸車) resting in carved fork cradle!
    part(() => {
      const cx = 17, cy = 28;
      ell(cx, cy, 8.2, 8.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) return v < -0.1 ? WOOD[3] : WOOD[1];
        if (d > 0.36) return INK[(Math.round(Math.hypot(x - cx, y - cy)) + (f % 2)) % 2]; // coiled black ink thread!
        return v < 0 ? WOOD[4] : WOOD[2];
      });
      // Turning crank knob + spokes on spool face
      for (let k = 0; k < 4; k++) {
        const a = wheelAng + k * Math.PI / 2;
        seg(cx, cy, cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, WOOD[4]);
      }
      const kx = Math.round(cx + Math.cos(wheelAng + 0.6) * 4.5);
      const ky = Math.round(cy + Math.sin(wheelAng + 0.6) * 4.5);
      ell(kx, ky, 1.8, 1.8, GOLD[1]);
      px(kx, ky - 1, GOLD[2]);
      ell(cx, cy, 2, 2, WOOD[0]);
    }, K);

    // 2. Classic carved Japanese hardwood sumitsubo body!
    part(() => {
      // Graceful curved boat silhouette with raised swooping tail handle & front ink spout
      poly([
        [6, 36], [10, 31], [23, 30], [26, 26], [30, 26], [34, 30],
        [43, 34], [43, 38], [39, 44], [30, 48], [14, 48], [7, 43]
      ], (x, y) => {
        const gr = Math.sin(y * 0.7 + x * 0.12);
        const lit = (1 - (y - 28) / 22) * 0.62 + gr * 0.18;
        if (y >= 46) return WOOD[0];
        if (y >= 43) return WOOD[1];
        if (lit > 0.68) return WOOD[4];
        if (lit > 0.44) return WOOD[3];
        if (lit > 0.22) return WOOD[2];
        return WOOD[1];
      });
      // Ornate carved scroll/wave relief along the near side of the sumitsubo!
      seg(10, 39, 16, 42, CARVE[0]);
      seg(16, 42, 24, 39, CARVE[1]);
      seg(24, 39, 31, 42, CARVE[2]);
      seg(31, 42, 36, 39, CARVE[1]);
      // Cloud curl detail dot
      px(13, 41, CARVE[2]); px(20, 43, CARVE[1]); px(28, 43, CARVE[2]);
      // Front carved spout nozzle highlight
      seg(39, 34, 42, 35, WOOD[4]);
      px(42, 36, INK[0]); // thread exit pinhole!
      // Upper cradle rim supporting the spool wheel
      seg(10, 32, 24, 32, WOOD[4]);
    }, K);

    // 3. Recessed glossy jet-black ink well basin (墨池) framed with golden rim & wet ripple!
    part(() => {
      ell(31, 33, 6.8, 3.5, (x, y, u, v) => v < 0 ? WOOD[4] : WOOD[2]);
      ell(31, 33, 5.5, 2.5, (x, y, u, v) => {
        const ripple = Math.abs(Math.hypot(u * 5, v * 2.5) - (sub < 7 ? 0 : (sub - 6) * 0.45)) < 0.7;
        if (ripple && sub >= 7 && sub < 18) return INK[3];
        return v < -0.25 ? INK[2] : (v > 0.4 ? INK[0] : INK[1]);
      });
      px(29, 32, "#cfe0ff");
      px(30, 32, INK[3]);
    }, "#2b120d");

    // 4. Right pointed stake anchor pin (カルコ) driven slightly angled
    part(() => {
      // Needle shaft
      seg(59, 44, 59, 51, "#8f9cb5");
      seg(58, 44, 58, 48, "#dfe8f7");
      // Turned wood-and-brass stake head
      poly([[56, 33], [62, 33], [61, 44], [57, 44]], (x, y) => x < 58 ? WOOD[4] : (x > 60 ? WOOD[1] : WOOD[2]));
      seg(56, 36, 62, 36, GOLD[2]);
      seg(56, 40, 62, 40, GOLD[1]);
      // Round brass top finial knob
      ell(59, 31, 2.5, 2.2, (x, y, u, v) => v < 0 ? GOLD[2] : GOLD[0]);
      px(58, 30, "#fff8cf");
    }, K);

    // 5. Taut black ink-line thread spanning from spool -> ink well -> spout -> stake pin!
    // Thread passing spool over ink well
    seg(22, 24, 30, 32, INK[0]);
    seg(30, 32, 42, 36, INK[0]);
    // Main snapping ink string (parabolic bowed wave between x=42 and x=58!)
    const midStart = 42, midEnd = 58, baseY = 36;
    for (let x = midStart; x <= midEnd; x++) {
      const t = (x - midStart) / (midEnd - midStart);
      const env = Math.sin(t * Math.PI);
      const yy = Math.round(baseY + pluckY * env);
      ppx(x, yy, INK[0]);
      // Slight motion blur echo during vigorous snap!
      if (sub >= 7 && sub < 13 && env > 0.35) {
        ppx(x, Math.round(baseY - pluckY * env * 0.45), "#546085");
      }
      // Wet sheen pixel near center
      if (t > 0.4 && t < 0.6 && sub % 3 === 0) ppx(x, yy - 1, "#7485b5");
    }

    // 6. Small crisp glossy black-indigo ink droplets flying outward on snap!
    if (sub >= 7 && sub < 20) {
      const dt = (sub - 7) / 12;
      const drops = [
        [47, -1.0, -14],
        [51, 0.2, -18],
        [54, 1.3, -11],
        [48, -0.5, 13],
        [53, 0.8, 15],
        [45, -1.4, -7]
      ];
      for (let i = 0; i < drops.length; i++) {
        const dx = drops[i][0] + Math.round(dt * drops[i][1] * 6);
        const vy = drops[i][2];
        const dy = Math.round(36 + vy * dt + (vy < 0 ? 11 : 4) * dt * dt);
        if (dx >= 4 && dx < S - 4 && dy >= 5 && dy < S - 5) {
          ppx(dx, dy, INK[0]);
          if (dt < 0.65) {
            ppx(dx, dy - 1, INK[2]);
            ppx(dx + 1, dy, INK[1]);
          }
        }
      }
    }
    // Crisp dark border ring around tension peak right before snap (little tension cue!)
    if (sub >= 4 && sub < 7) {
      ppx(50, 27, "#8292bf");
      ppx(47, 29, "#a3b3de");
      ppx(53, 29, "#a3b3de");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return carpenters_chalk_line_16bit;
},
function(){
const lantern_jelly_sprite_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const JEL = ["#2c235e", "#493e96", "#6f69cc", "#9ea8f5", "#d9e4ff"];
  const LAN = ["#8f2814", "#cc4c16", "#f28e29", "#ffc952", "#fff6bd", "#ffffff"];

  function drawTentacle(ax, ay, len, swayAmp, phase, thick, isInner) {
    for (let k = 0; k < len; k++) {
      const t = k / len;
      const sx = Math.round(ax + Math.sin(phase - t * 4.4) * (swayAmp * (0.3 + t * 0.85)));
      const sy = Math.round(ay + k);
      const w = k < len * 0.55 ? thick : 1;
      for (let dx = 0; dx < w; dx++) {
        let c;
        if (isInner) {
          c = t < 0.35 ? LAN[3] : (t < 0.7 ? "#d9789e" : JEL[2]);
        } else {
          if (t < 0.2) c = JEL[1];
          else if (t < 0.55) c = dx === 0 ? JEL[3] : JEL[2];
          else if (t < 0.82) c = JEL[2];
          else c = (k % 2 === 0) ? "#ffcf70" : JEL[3]; // glowing tip bead!
        }
        px(sx + dx, sy, c);
      }
    }
  }

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 2.8);
    // Gentle jelly swim bell contraction & expansion
    const puff = Math.sin(phase - 0.8);
    const bellRx = 18.5 + puff * 1.4;
    const bellRy = 14.5 - puff * 1.0;
    const cx = 34, cy = 28 + bob;
    const glowPulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Far trailing undulating tentacles behind bell rim
    part(() => {
      drawTentacle(cx - 12, cy + 5, 19, 3.2, phase + 0.4, 2, false);
      drawTentacle(cx + 10, cy + 5, 19, 3.2, phase + 2.2, 2, false);
      drawTentacle(cx - 5, cy + 7, 23, 3.8, phase + 1.1, 2, true);
      drawTentacle(cx + 3, cy + 7, 24, 3.8, phase + 3.0, 2, true);
    }, K);

    // 2. Underside translucent dark violet bell cavity opening
    part(() => {
      ell(cx, cy + 5, bellRx - 1.8, 6.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.48) return glowPulse > 0.5 ? LAN[3] : LAN[2]; // glowing underside reflection!
        return JEL[0];
      });
    }, K);

    // 3. Center hanging warm glowing orange lantern core!
    const coreR = 7.2 + glowPulse * 0.6;
    part(() => {
      ell(cx, cy - 1, coreR, coreR * 0.92, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.22) return LAN[5];
        if (d < 0.48) return LAN[4];
        if (d < 0.72) return LAN[3];
        if (d < 0.9) return LAN[2];
        return LAN[1];
      });
      // Subtle paper-lantern horizontal ribs inside core
      for (let ry = -4; ry <= 4; ry += 4) {
        for (let rx = -5; rx <= 5; rx++) {
          if (Math.abs(rx) <= Math.sqrt(Math.max(0, 36 - ry * ry)) && (rx + ry) % 2 === 0) {
            px(cx + rx, cy - 1 + ry, ry === 0 ? LAN[4] : LAN[2]);
          }
        }
      }
      // Small warm wood/brass lantern cap above glowing core
      ell(cx, cy - 8, 3.2, 1.5, "#6b3719");
      px(cx, cy - 9, "#f5cd58");
    }, "#732018");

    // 4. Translucent blue-violet jelly umbrella bell hugging the glowing lantern!
    part(() => {
      const yTop = Math.floor(cy - bellRy - 1);
      const yBot = Math.ceil(cy + 8);
      for (let y = yTop; y <= yBot; y++) {
        for (let x = Math.floor(cx - bellRx - 1); x <= Math.ceil(cx + bellRx + 1); x++) {
          const u = (x - cx) / bellRx;
          const v = (y - cy) / bellRy;
          // Scalloped jellyfish bell skirt wave!
          const skirt = 0.28 + Math.sin(u * Math.PI * 3.5 + phase) * 0.12;
          if (v > skirt) continue;
          // Gentle mushroom-cap round silhouette
          const rxMod = v > -0.1 ? 1 + (v + 0.1) * 0.15 : 1;
          const d = (u / rxMod) * (u / rxMod) + v * v;
          if (d > 1.0) continue;

          // Center translucent opening letting warm orange lantern shine right through!
          const distCore = Math.hypot((x - cx) / 1.15, (y - (cy - 1)));
          if (distCore < coreR + 0.5 && (x + y) % 3 !== 0) {
            // Leave tinted warm translucent glow over lantern!
            if (distCore < coreR * 0.45) px(x, y, LAN[5]);
            else if (distCore < coreR * 0.75) px(x, y, glowPulse > 0.45 ? LAN[4] : LAN[3]);
            else px(x, y, LAN[2]);
            continue;
          }
          // Warm amber scatter bleeding into blue-violet jelly halo
          if (distCore < coreR + 3.2) {
            px(x, y, ((x + y) & 1) ? "#d97a96" : (glowPulse > 0.5 ? "#c985c9" : JEL[2]));
            continue;
          }

          // Translucent glossy indigo-cyan jelly rim shading
          if (v > skirt - 0.18) {
            px(x, y, ((x + y) & 1) ? JEL[4] : JEL[3]); // lacy glowing rim ruffle
          } else if (d > 0.78 && u < 0.2 && v < 0.0) {
            px(x, y, JEL[4]); // wet glass left rim gleam
          } else if (d > 0.72) {
            px(x, y, u > 0.3 ? JEL[0] : JEL[2]);
          } else if (v < -0.55) {
            px(x, y, JEL[3]);
          } else {
            px(x, y, JEL[1]);
          }
        }
      }
      // Glossy specular glass arc highlight on upper-left dome
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * 1.08 + i * 0.12;
        px(Math.round(cx + Math.cos(a) * (bellRx - 3.6)), Math.round(cy + Math.sin(a) * (bellRy - 3.2)), i < 5 ? "#ffffff" : JEL[4]);
      }
      // Adorable tiny glowing spots on upper translucent bell
      ell(cx - 10, cy - 6, 1.8, 1.2, JEL[4]);
      ell(cx + 9, cy - 4, 1.4, 1.0, JEL[3]);
      px(cx + 12, cy - 8, JEL[4]);
    }, K);

    // 5. Super cute monster sprite face nestled on front rim!
    const blink = (f >= 36 && f <= 39);
    const fy = cy + 3;
    if (blink) {
      px(cx - 6, fy, K); px(cx - 5, fy, K);
      px(cx + 4, fy, K); px(cx + 5, fy, K);
    } else {
      px(cx - 6, fy - 1, K); px(cx - 5, fy - 1, K);
      px(cx - 6, fy, K); px(cx - 5, fy, K);
      px(cx - 6, fy - 1, "#ffffff");

      px(cx + 4, fy - 1, K); px(cx + 5, fy - 1, K);
      px(cx + 4, fy, K); px(cx + 5, fy, K);
      px(cx + 4, fy - 1, "#ffffff");
    }
    // Rosy peach blush & tiny happy smile
    px(cx - 8, fy + 1, "#ff99b8"); px(cx + 7, fy + 1, "#ff99b8");
    px(cx - 1, fy + 1, "#4a1c38"); px(cx, fy + 2, "#4a1c38"); px(cx + 1, fy + 1, "#4a1c38");

    // 6. Front slender wavy glowing-tipped tentacles!
    part(() => {
      drawTentacle(cx - 1, cy + 7, 25, 4.2, phase + 0.0, 2, false);
      drawTentacle(cx - 15, cy + 4, 16, 2.8, phase + 1.8, 1, false);
      drawTentacle(cx + 14, cy + 4, 16, 2.8, phase + 3.6, 1, false);
    }, K);

    // 7. Tiny glowing orange spirit embers floating around the lantern jelly!
    for (let i = 0; i < 4; i++) {
      const dt = (f + i * 12) % F;
      const t = dt / F;
      const ang = t * Math.PI * 2 + i * 1.5;
      const ex = Math.round(cx + Math.cos(ang) * (20 + (i % 2) * 3));
      const ey = Math.round(cy + Math.sin(ang * 2) * 7 - 2);
      if (dt % 12 < 6) star(ex, ey, dt % 6 < 3 ? 1 : 0, "#ffb845", "#fffbe0");
      else ppx(ex, ey, "#a8b0ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return lantern_jelly_sprite_16bit;
},
function(){
const beehive_beekeeper_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const puffs = [];
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    // Soft puffy white smoke rising from bee smoker!
    const pOut = col("#7e87a1"), pMid = col("#dbe2f2"), pTop = col("#ffffff");
    for (let i = 0; i < puffs.length; i += 3) {
      const cx = puffs[i], cy = puffs[i + 1], r = puffs[i + 2];
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          if (dx * dx + dy * dy <= (r + 1.0) * (r + 1.0) && !out[y * S + x]) out[y * S + x] = pOut;
        }
      }
    }
    for (let i = 0; i < puffs.length; i += 3) {
      const cx = puffs[i], cy = puffs[i + 1], r = puffs[i + 2];
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) continue;
          if (dx * dx + dy * dy <= r * r) out[y * S + x] = dy > r * 0.2 ? pMid : pTop;
        }
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const SUIT = ["#989db5", "#c8cede", "#e6eaf5", "#ffffff"];
  const HAT = ["#855924", "#ba8338", "#e3b35c", "#ffdf91"];
  const GLOVE = ["#9e6314", "#e39d24", "#ffcf42", "#fff099"];
  const SKIN = ["#c98365", "#f0b492", "#ffdac2"];
  const BOOT = ["#3d2018", "#6b3826", "#99573b"];
  const COPPER = ["#5e2a18", "#a84e2b", "#db7a44", "#ffba78"];
  const TIN = ["#4c566b", "#8694b0", "#cad6eb", "#ffffff"];

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    // Joyful cheerful bob!
    const bob = Math.round(Math.sin(phase * 2) * 0.9);
    const pump = (f % 16 < 5) ? 1 : 0; // squeeze bellows rhythm!
    const blink = (f >= 38 && f <= 41);

    // 1. Sturdy brown work boots planted solidly
    part(() => {
      ell(23, 56, 4.8, 3.2, (x, y, u, v) => v < -0.2 ? BOOT[2] : (v > 0.45 ? BOOT[0] : BOOT[1]));
      ell(35, 56, 4.8, 3.2, (x, y, u, v) => v < -0.2 ? BOOT[2] : (v > 0.45 ? BOOT[0] : BOOT[1]));
      seg(19, 58, 27, 58, "#291412");
      seg(31, 58, 39, 58, "#291412");
    }, K);

    // 2. Chubby cream canvas beekeeping jumpsuit legs & torso
    part(() => {
      // Legs
      rect(20, 48 + bob, 7, 8, SUIT[1]); rect(20, 48 + bob, 3, 8, SUIT[2]);
      rect(31, 48 + bob, 7, 8, SUIT[1]); rect(31, 48 + bob, 3, 8, SUIT[2]);
      // Torso tunic
      poly([[18, 35 + bob], [40, 35 + bob], [41, 49 + bob], [17, 49 + bob]], (x, y) => {
        if (x > 36) return SUIT[0];
        if (x < 22) return SUIT[3];
        if (y > 46 + bob) return SUIT[0];
        return SUIT[2];
      });
      // Zipper seam & cute honey pocket badge
      seg(29, 36 + bob, 29, 48 + bob, "#7d849e");
      rect(21, 40 + bob, 5, 4, SUIT[1]);
      px(23, 41 + bob, "#f5cd58"); // little bee emblem
      // Utility leather belt + brass buckle
      rect(18, 45 + bob, 22, 3, BOOT[1]);
      rect(27, 45 + bob, 4, 3, GLOVE[2]);
      px(28, 46 + bob, GLOVE[0]);
    }, K);

    // 3. Cheerful left arm resting happily with bright yellow glove!
    part(() => {
      poly([[14, 37 + bob], [20, 36 + bob], [19, 46 + bob], [13, 45 + bob]], (x, y) => x < 16 ? SUIT[3] : SUIT[1]);
      // Big bright yellow protective gauntlet glove!
      ell(15, 45 + bob, 4.0, 3.6, (x, y, u, v) => v < -0.35 ? GLOVE[3] : (v > 0.4 ? GLOVE[0] : GLOVE[2]));
      seg(12, 43 + bob, 18, 43 + bob, GLOVE[1]);
    }, K);

    // 4. Right arm holding out the copper bellows bee smoker!
    part(() => {
      poly([[38, 36 + bob], [45, 38 + bob], [46, 44 + bob], [39, 44 + bob]], SUIT[2]);
      // Yellow right glove squeezing smoker bellows
      ell(45, 42 + bob + pump, 3.8, 3.2, (x, y, u, v) => v < -0.25 ? GLOVE[3] : (v > 0.4 ? GLOVE[0] : GLOVE[2]));
    }, K);

    // Copper-and-tin bee smoker (燻煙器)!
    part(() => {
      const sx = 48, sy = 36 + bob;
      // Cylindrical tin canister body
      poly([[sx, sy + 1], [sx + 8, sy + 1], [sx + 8, sy + 11], [sx, sy + 11]], (x, y) => {
        if (x < sx + 3) return TIN[3];
        if (x > sx + 6) return TIN[0];
        return TIN[2];
      });
      // Copper heat bands
      rect(sx, sy + 3, 8, 2, COPPER[2]);
      rect(sx, sy + 8, 8, 1, COPPER[1]);
      // Conical pointed smoker nozzle spout tilted playfully up-right!
      poly([[sx, sy + 1], [sx + 6, sy - 6], [sx + 9, sy - 4], [sx + 8, sy + 1]], (x, y) => x < sx + 5 ? TIN[3] : TIN[1]);
      px(sx + 7, sy - 5, "#2c2233"); // spout opening!
      // Wooden pump bellows tucked beside canister
      poly([[sx - 4, sy + 3 + pump], [sx, sy + 3], [sx, sy + 9], [sx - 4, sy + 10 - pump]], (x, y) => y < sy + 6 ? COPPER[2] : COPPER[0]);
    }, K);

    // 5. Big charming head & cheerful smiling face peeking behind white mesh veil!
    const hy = 26 + bob;
    part(() => {
      ell(29, hy, 9.2, 8.2, (x, y, u, v) => {
        if (v > 0.45) return SKIN[0];
        if (u < -0.35 && v < 0) return SKIN[2];
        return SKIN[1];
      });
      // Cheerful twinkling eyes + rosy cheeks + big sunny smile!
      if (blink) {
        seg(24, hy, 26, hy, K);
        seg(32, hy, 34, hy, K);
      } else {
        rect(24, hy - 1, 2, 3, K); px(24, hy - 1, "#ffffff");
        rect(32, hy - 1, 2, 3, K); px(32, hy - 1, "#ffffff");
      }
      px(22, hy + 2, "#f08594"); px(23, hy + 2, "#f08594");
      px(34, hy + 2, "#f08594"); px(35, hy + 2, "#f08594");
      // Happy grin
      px(27, hy + 3, "#6b2b28"); px(28, hy + 4, "#6b2b28"); px(29, hy + 4, "#6b2b28"); px(30, hy + 4, "#6b2b28"); px(31, hy + 3, "#6b2b28");
    }, K);

    // Translucent protective white mesh veil draped cleanly from hat brim to collar!
    // Drawn with airy pixel-grid crosshatch so smiling face shines through clearly!
    for (let y = hy - 7; y <= 36 + bob; y++) {
      const halfW = 11 + Math.max(0, (y - hy) * 0.25);
      for (let x = Math.round(29 - halfW); x <= Math.round(29 + halfW); x++) {
        const edge = Math.abs(x - 29) >= halfW - 1.2 || y >= 35 + bob;
        if (edge) {
          px(x, y, y >= 35 + bob ? "#a8afc7" : "#dbe2f5");
        } else if ((x + y) % 3 === 0 || (x - y + 60) % 4 === 0) {
          // Very light airy veil mesh dots (skip directly over eyes so face stays crystal clear!)
          const nearEyes = y >= hy - 2 && y <= hy + 2 && x >= 23 && x <= 35;
          if (!nearEyes) px(x, y, ((x + y) & 1) ? "#eef2ff" : "#bfc8e3");
        }
      }
    }

    // 6. Iconic wide woven straw beekeeper hat sitting proudly on top!
    part(() => {
      // Wide brim casting soft veil rim
      ell(29, 19 + bob, 16.5, 4.4, (x, y, u, v) => {
        const weave = ((x + y) & 1) ? 0 : 1;
        if (v > 0.3) return HAT[0];
        if (v < -0.35 && u < 0.2) return HAT[3];
        return weave ? HAT[2] : HAT[1];
      });
      // Rounded dome crown
      ell(29, 14 + bob, 9.8, 6.2, (x, y, u, v) => {
        if (v > 0.4) return HAT[1];
        if (v < -0.4 && u < 0.3) return HAT[3];
        return ((x >> 1) & 1) ? HAT[2] : HAT[3];
      });
      // Cheerful dark green/brown cloth hat band
      for (let x = 20; x <= 38; x++) {
        px(x, 17 + bob, x < 26 ? "#528c4e" : "#2f5e36");
        px(x, 18 + bob, "#204028");
      }
      // Subtle rim cord tying veil
      seg(15, 20 + bob, 43, 20 + bob, "#c8cede");
    }, K);

    // 7. Gentle poofy white smoke clouds drifting diagonally up-left/right from smoker spout!
    for (let i = 0; i < 4; i++) {
      const cyc = (f + i * 12) % F;
      if (cyc < 30) {
        const t = cyc / 29;
        const sx = Math.round(56 + Math.sin(t * 4.5 + i * 1.4) * 3.2 - t * 6.5);
        const sy = Math.round(28 - t * 20);
        const r = t < 0.25 ? 1.5 + t * 5 : (t < 0.65 ? 2.8 + (i % 2) * 0.6 : Math.max(0.8, 2.8 * (1 - (t - 0.65) / 0.35)));
        puffs.push(sx, sy, r);
      }
    }

    // 8. Tiny adorable orbiting golden honeybee buzzing near the left hat brim!
    const bx = Math.round(13 + Math.cos(phase) * 5.5);
    const by = Math.round(16 + Math.sin(phase * 2) * 4.5);
    const wingUp = f % 2 === 0;
    ppx(bx, by, "#ffcf42");
    ppx(bx + 1, by, "#251728");
    ppx(bx + 2, by, "#ffcf42");
    ppx(bx + 1, by + (wingUp ? -1 : -2), "#eef4ff");
    ppx(bx + 2, by - 1, "#dce6ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    puffs.length = 0;
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return beehive_beekeeper_16bit;
},
function(){
const toggle_switch_pill_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  function rgbCol(r, g, b) {
    return ((255 << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function mix(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return rgbCol(r, g, bl);
  }
  const KC = col(K);
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) base[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Track color ramps: Cool Slate Gray (OFF) -> Vibrant Emerald Green (ON)
  const OFF_SHADE = [
    [68, 76, 94],   // inner top groove shadow
    [102, 112, 134],// deep slate
    [130, 142, 166],// mid cool gray
    [164, 175, 196],// upper lip highlight
    [194, 204, 224] // bright rim sheen
  ];
  const ON_SHADE = [
    [14, 82, 46],   // inner top groove shadow
    [22, 128, 66],  // deep emerald
    [36, 179, 86],  // vivid vibrant green
    [82, 224, 114], // bright lime-mint highlight
    [172, 255, 178] // bright rim sheen
  ];

  // Pill SDF helper centered at (34, 34), inner half-straight = 14, radius = 14 -> total width = 57px (83.8%)
  function pillDist(x, y, cx, cy, halfW, r) {
    const dx = Math.max(0, Math.abs(x - cx) - halfW);
    const dy = y - cy;
    return Math.hypot(dx, dy) - r;
  }

  function drawScene(f) {
    // Smooth eased toggle timeline:
    // 0..5 rest OFF, 6..17 slide RIGHT -> ON, 18..29 rest ON, 30..41 slide LEFT -> OFF, 42..47 rest OFF
    let t;
    if (f < 6) t = 0;
    else if (f < 18) t = easeInOut((f - 6) / 11);
    else if (f < 30) t = 1;
    else if (f < 42) t = 1 - easeInOut((f - 30) / 11);
    else t = 0;

    // Slight subtle tactile press/pop when clicking ON or OFF!
    const bounce = (f >= 16 && f <= 20) || (f >= 40 && f <= 44) ? 1 : 0;

    const c0 = mix(OFF_SHADE[0], ON_SHADE[0], t);
    const c1 = mix(OFF_SHADE[1], ON_SHADE[1], t);
    const c2 = mix(OFF_SHADE[2], ON_SHADE[2], t);
    const c3 = mix(OFF_SHADE[3], ON_SHADE[3], t);
    const c4 = mix(OFF_SHADE[4], ON_SHADE[4], t);
    const bezelTop = "#eef4ff";
    const bezelMid = "#9ea9c2";
    const bezelBot = "#4c546b";

    // Knob horizontal position sweeping smoothly inside pill capsule
    const kx = 20 + t * 28;
    const ky = 33;
    const kR = 11.2 + (bounce ? 0.35 : 0);

    // 1. Subtle bottom 3D tactile housing thickness bevel wall
    for (let y = 18; y <= 52; y++) {
      for (let x = 5; x <= 63; x++) {
        if (pillDist(x, y, 34, 36, 14, 14) <= 0) {
          px(x, y, y > 47 ? bezelBot : (y > 44 ? bezelMid : "#6c7691"));
        }
      }
    }

    // 2. Main metallic/ceramic outer chamfered bezel pill shell
    for (let y = 17; y <= 50; y++) {
      for (let x = 5; x <= 63; x++) {
        const d = pillDist(x, y, 34, 33, 14, 14);
        if (d <= 0) {
          if (d > -2.0) {
            px(x, y, y < 30 ? bezelTop : (y > 39 ? bezelBot : bezelMid));
          } else {
            // Inner recessed capsule track transitioning smoothly gray -> emerald green!
            const di = pillDist(x, y, 34, 33, 14, 12.1);
            if (di > -2.2 && y < 33) {
              px(x, y, c0); // crisp upper inner groove shadow
            } else if (di > -1.8 && y > 37) {
              px(x, y, c3); // lower inner bounce rim light
            } else if (y < 27) {
              px(x, y, c1);
            } else if (y > 38) {
              px(x, y, c3);
            } else {
              px(x, y, c2);
            }
          }
        }
      }
    }

    // Glossy diagonal sheen sweeping across the active green track!
    if (t > 0.25) {
      const sh = (f * 2.1) % 68 + 0;
      for (let y = 22; y <= 44; y++) {
        for (let x = 8; x <= 60; x++) {
          if (pillDist(x, y, 34, 33, 14, 11.4) <= 0) {
            const band = (x + (y - 33) * 0.65) - sh;
            if (band > -2 && band < 2.2) px(x, y, c4);
          }
        }
      }
    }

    // Subtle crisp `I` (ON) glyph on left side & `O` (OFF) ring on right side!
    if (t > 0.35) {
      const gCol = mix([140, 152, 174], [242, 255, 245], Math.min(1, (t - 0.35) / 0.4));
      for (let y = 28; y <= 38; y++) {
        px(19, y, gCol); px(20, y, gCol);
      }
    }
    if (t < 0.65) {
      const oCol = mix([235, 242, 255], [72, 178, 108], Math.max(0, (t - 0.15) / 0.5));
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd >= 3.0 && dd <= 4.7) px(48 + dx, 33 + dy, oCol);
        }
      }
    }

    // Soft cast shadow on track right underneath/behind the white sliding knob
    for (let y = 21; y <= 46; y++) {
      for (let x = 7; x <= 61; x++) {
        if (pillDist(x, y, 34, 33, 14, 11.8) <= 0) {
          const dSh = Math.hypot(x - (kx + 0.5), y - (ky + 2.8));
          if (dSh <= kR + 0.8) px(x, y, c0);
        }
      }
    }

    // 3. Plump tactile white circular thumb knob sliding smoothly left <-> right!
    const W_RIM = "#525c73";
    const W_SHD = "#b4c1d9";
    const W_MID = "#dde6f5";
    const W_TOP = "#f5f8ff";
    const W_HI  = "#ffffff";
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > kR + 1.0) continue;
        const x = Math.round(kx + dx), y = Math.round(ky + dy);
        if (d > kR) {
          px(x, y, W_RIM);
        } else {
          const l = (-0.42 * dx - 0.6 * dy) / kR;
          if (d > kR - 1.3 && dy > 2) px(x, y, W_SHD);
          else if (l > 0.52) px(x, y, W_HI);
          else if (l > 0.16) px(x, y, W_TOP);
          else if (l > -0.3) px(x, y, W_MID);
          else px(x, y, W_SHD);
        }
      }
    }
    // Subtle soft inner dome indentation dot (clean glossy knob, no pause-bar confusion)
    const gX = Math.round(kx);
    px(gX - 1, ky, t > 0.5 ? "#dafae3" : "#ced7e8");
    px(gX + 1, ky, t > 0.5 ? "#dafae3" : "#ced7e8");
    px(gX, ky + 1, t > 0.5 ? "#b8f2c8" : "#c0cbe0");
    // Glossy white crescent dot on knob upper-left
    px(Math.round(kx - 4), ky - 5, "#ffffff");
    px(Math.round(kx - 3), ky - 6, "#ffffff");
    px(Math.round(kx - 2), ky - 6, "#ffffff");

    // Tiny crisp confirmation star sparkle twinkling when switched ON!
    if (f >= 18 && f < 28) {
      const idx = f - 18;
      star(54, 17, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][idx], "#73ff9c", "#ffffff");
    }
    if (f >= 21 && f < 29) {
      const idx = f - 21;
      star(14, 19, [0, 1, 2, 1, 1, 0, 0, 0][idx], "#c9ffd6", "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return toggle_switch_pill_16bit;
},
function(){
const red_panda_apple_munch_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];

  function px(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function ell(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry - 1); j <= Math.ceil(cy + ry + 1); j++) {
      for (let i = Math.floor(cx - rx - 1); i <= Math.ceil(cx + rx + 1); i++) {
        const u = (i - cx) / rx, v = (j - cy) / ry;
        if (u * u + v * v <= 1) px(i, j, typeof c === "function" ? c(i, j, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const FUR = ["#5e2315", "#943a1a", "#c95b24", "#ea863e", "#ffa963"];
  const DRK = ["#211319", "#382022", "#59312a"];
  const CRM = ["#d6bfa2", "#f2e1c4", "#fff6e6"];
  const APP = ["#6e0f24", "#b51c31", "#eb3d42", "#ff7a70", "#ffd1c7"];

  function drawScene(f) {
    const phase = f / F * Math.PI * 2;
    // Cute chubby munching rhythm (cheeks puff & apple bobs gently!)
    const munch = (f % 8) < 4 ? 1 : 0;
    const headBob = munch ? 1 : 0;
    const tailWag = Math.sin(phase * 2) * 3.8;
    const earTwitch = (f >= 18 && f <= 21) ? -1 : 0;
    const happyBlink = (f >= 28 && f <= 36);

    // 1. BIG FLUFFY STRIPED TAIL sweeping gracefully behind on the right!
    part(() => {
      const segs = 14;
      for (let i = segs; i >= 0; i--) {
        const t = i / segs;
        const tx = 18 - t * 6 + Math.sin(t * 2.2) * 3 + t * tailWag * 0.7;
        const ty = 51 - t * 23 + Math.cos(t * 1.4) * 3 + (1 - t) * 1 + t * tailWag * 0.45;
        const r = 4.6 + Math.sin(t * Math.PI) * 3.4 - (t > 0.8 ? (t - 0.8) * 6 : 0);
        // Alternating cinnamon-rust and warm cream stripes!
        const stripe = Math.floor(t * 5.2);
        const isLight = (stripe % 2 === 1) && t > 0.14 && t < 0.88;
        ell(tx, ty, r, r * 0.92, (x, y, u, v) => {
          if (t > 0.86) return v < 0 ? DRK[2] : DRK[0]; // cute dark tip!
          if (isLight) return v < -0.25 ? CRM[2] : (v > 0.45 ? CRM[0] : CRM[1]);
          return v < -0.35 ? FUR[4] : (v > 0.42 ? FUR[0] : (v < 0 ? FUR[3] : FUR[2]));
        });
      }
    }, K);

    // 2. Chunky adorable seated body & dark espresso legs/paws!
    part(() => {
      // Main plump cinnamon back/torso
      ell(35, 45, 13.5, 11.2, (x, y, u, v) => {
        if (v > 0.35 || u < -0.35) return DRK[1]; // dark chocolate belly/haunch
        if (u > 0.25 && v < 0) return FUR[3];
        return FUR[2];
      });
      // Cute seated dark back paws peeking bottom
      ell(27, 55, 5.2, 3.6, (x, y, u, v) => v < -0.2 ? DRK[2] : DRK[0]);
      ell(45, 55, 5.2, 3.6, (x, y, u, v) => v < -0.2 ? DRK[2] : DRK[0]);
      // Soft dark paw pads highlight
      px(25, 54, "#8a5a52"); px(44, 54, "#8a5a52");
      // Fluffy cream chest tuft bib!
      ell(38, 41, 6.2, 4.2, (x, y, u, v) => v < 0 ? CRM[2] : CRM[1]);
    }, K);

    // 3. Cute round ears perched atop the fluffy head!
    // Left ear (far)
    part(() => {
      poly([[22, 22 + headBob], [18, 12 + headBob], [30, 14 + headBob]], (x, y) => y < 14 + headBob ? CRM[2] : FUR[2]);
      poly([[22, 20 + headBob], [20, 14 + headBob], [27, 16 + headBob]], "#592b28");
    }, K);
    // Right ear (near, with occasional adorable twitch!)
    part(() => {
      poly([[43, 14 + headBob + earTwitch], [53, 10 + headBob + earTwitch], [50, 22 + headBob]], (x, y) => y < 13 + headBob ? CRM[2] : FUR[3]);
      poly([[45, 16 + headBob + earTwitch], [50, 13 + headBob + earTwitch], [48, 20 + headBob]], "#6e3830");
    }, K);

    // 4. Big adorable chubby red panda head!
    const hx = 37, hy = 25 + headBob;
    const cheekPuff = munch ? 1.5 : 0;
    part(() => {
      ell(hx, hy, 14.5 + cheekPuff * 0.4, 11.8, (x, y, u, v) => {
        if (v < -0.58) return FUR[4];
        if (v < -0.15) return FUR[3];
        if (v > 0.55) return FUR[0];
        return FUR[2];
      });
      // Fluffy chubby cheek tufts framed warmly with cinnamon rim!
      ell(hx - 12 - cheekPuff * 0.4, hy + 4, 5.2 + cheekPuff * 0.3, 4.4, (x, y, u, v) => v < 0.2 && u > -0.65 ? CRM[2] : (u < -0.7 ? FUR[3] : CRM[1]));
      ell(hx + 12 + cheekPuff * 0.4, hy + 4, 5.2 + cheekPuff * 0.3, 4.4, (x, y, u, v) => v < 0.2 && u < 0.65 ? CRM[2] : (u > 0.7 ? FUR[3] : CRM[1]));
      // Classic cream brow spots!
      ell(hx - 5, hy - 5, 2.4, 1.5, CRM[2]);
      ell(hx + 5, hy - 5, 2.4, 1.5, CRM[2]);
      // White muzzle oval around nose
      ell(hx + 1, hy + 4, 6.2, 4.5, (x, y, u, v) => v < 0 ? CRM[2] : CRM[1]);
      // Iconic rust-brown tear-streak face markings under eyes!
      seg(hx - 8, hy + 2, hx - 6, hy + 6, FUR[0]);
      seg(hx + 8, hy + 2, hx + 6, hy + 6, FUR[0]);
      // Big sparkling dark bead eyes (or joyful smiling `^ ^` eyes!)
      if (happyBlink) {
        px(hx - 8, hy, K); px(hx - 7, hy - 1, K); px(hx - 6, hy - 1, K); px(hx - 5, hy, K);
        px(hx + 4, hy, K); px(hx + 5, hy - 1, K); px(hx + 6, hy - 1, K); px(hx + 7, hy, K);
      } else {
        ell(hx - 6, hy - 1, 2.2, 2.6, K);
        px(hx - 7, hy - 2, "#ffffff"); px(hx - 6, hy - 2, "#e8f2ff");
        ell(hx + 6, hy - 1, 2.2, 2.6, K);
        px(hx + 5, hy - 2, "#ffffff"); px(hx + 6, hy - 2, "#e8f2ff");
      }
      // Rosy peach cheeks + tiny dark nose
      px(hx - 10, hy + 3, "#ff99a8"); px(hx - 9, hy + 3, "#ff99a8");
      px(hx + 10, hy + 3, "#ff99a8"); px(hx + 9, hy + 3, "#ff99a8");
      px(hx + 1, hy + 2, K); px(hx + 2, hy + 2, K); px(hx + 1, hy + 3, "#382022");
      // Tiny happy munch mouth
      if (munch) {
        px(hx, hy + 5, "#6b262a"); px(hx + 1, hy + 5, "#f07585"); px(hx + 2, hy + 5, "#6b262a");
      } else {
        px(hx, hy + 5, "#592226"); px(hx + 2, hy + 5, "#592226");
      }
    }, K);

    // 5. Plump glossy bright-red APPLE held right in front with cute bite notch!
    const ax = 39, ay = 40 - munch;
    part(() => {
      // Apple main lobes
      ell(ax - 3.2, ay + 1, 5.2, 6.2, (x, y, u, v) => {
        if (u < -0.25 && v < -0.2) return APP[3];
        if (v > 0.5) return APP[0];
        return v < 0 ? APP[2] : APP[1];
      });
      ell(ax + 3.2, ay + 1, 5.2, 6.2, (x, y, u, v) => {
        if (u > 0.35 || v > 0.45) return APP[0];
        return v < -0.15 ? APP[2] : APP[1];
      });
      // Glossy curved apple shine!
      seg(ax - 6, ay - 2, ax - 5, ay + 1, APP[4]);
      px(ax - 6, ay - 2, "#ffffff");
      // Cute pale cream apple bite notch on top-left corner facing mouth!
      ell(ax - 1, ay - 4, 3.0, 2.5, "#fff3d6");
      px(ax - 2, ay - 2, "#e8d2ab"); px(ax, ay - 2, "#e8d2ab");
      // Short brown stem + crisp emerald leaf!
      seg(ax + 1, ay - 5, ax + 2, ay - 8, "#5c331e");
      poly([[ax + 2, ay - 7], [ax + 6, ay - 9], [ax + 8, ay - 6], [ax + 4, ay - 5]], (x, y) => y < ay - 7 ? "#7ae366" : "#2d9e48");
    }, "#420b18");

    // 6. Cute dark little front paws hugging the sides of the apple!
    part(() => {
      ell(ax - 8, ay + 2, 3.4, 2.8, (x, y, u, v) => v < 0 ? DRK[2] : DRK[0]);
      ell(ax + 8, ay + 2, 3.4, 2.8, (x, y, u, v) => v < 0 ? DRK[2] : DRK[0]);
      px(ax - 7, ay + 1, "#7d534a");
      px(ax + 7, ay + 1, "#7d534a");
    }, K);

    // 7. Cute tiny munch crumb pop & joyful sparkle!
    const cr = f % 16;
    if (cr < 8) {
      const t = cr / 7;
      ppx(Math.round(35 - t * 6), Math.round(33 + t * 5 - Math.sin(t * Math.PI) * 3), "#fff3d6");
      ppx(Math.round(44 + t * 4), Math.round(33 + t * 3 - Math.sin(t * Math.PI) * 3), "#ffe8a3");
    }
    const tw = (f - 28 + F) % F;
    if (tw < 10) {
      const cx = 53, cy = 22;
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw];
      ppx(cx, cy, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? "#ffcf6e" : "#fffce0";
        ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return red_panda_apple_munch_16bit;
},
function(){
const glazed_apple_tarte_16bit = (() => {
  const S = 68, N = S * S, F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const base = new Int32Array(N);
  const tmp = new Int32Array(N);
  const out = new Int32Array(N);
  const cache = {};
  const K = "#251728";

  function col(hex) {
    let v = cache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
    cache[hex] = v;
    return v;
  }
  const KC = col(K);

  let g = base;
  const post = [];
  const aroma = [];

  function px(x, y, c) {
    if (c == null) return;
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = typeof c === "number" ? c : col(c);
  }
  function ppx(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push(x, y, typeof c === "number" ? c : col(c));
  }
  function poly(pts, c) {
    let minX = S, minY = S, maxX = 0, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    for (let j = Math.floor(minY); j <= Math.ceil(maxY); j++) {
      for (let i = Math.floor(minX); i <= Math.ceil(maxX); i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1] - 0.01;
          const xj = pts[b][0], yj = pts[b][1] - 0.01;
          if ((yi > j) !== (yj > j) && i < (xj - xi) * (j - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function part(fn, lineHex) {
    tmp.fill(0);
    const prev = g; g = tmp; fn(); g = prev;
    const lc = lineHex ? col(lineHex) : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!tmp[i] && lc && base[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) base[i] = lc;
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) base[i] = tmp[i];
  }
  function star(cx, cy, r, cEdge, cCore) {
    ppx(cx, cy, cCore);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? cEdge : cCore;
      ppx(cx - k, cy, c); ppx(cx + k, cy, c); ppx(cx, cy - k, c); ppx(cx, cy + k, c);
    }
  }
  function aromaWisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 5 + F) % 12 >= 6) continue;
      const sx = Math.round(x + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8);
      const sy = Math.round(y - k);
      if (sy >= 5 && sy < S - 4) aroma.push(sx, sy);
    }
  }
  function flush() {
    out.set(base);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = KC;
      }
    }
    // Delicate warm creamy sweet aroma wisps
    const aOut = col("#c4a895"), aCore = col("#fff9eb");
    for (let i = 0; i < aroma.length; i += 2) {
      const ax = aroma[i], ay = aroma[i + 1];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = ax + dx, ny = ay + dy;
        const idx = ny * S + nx;
        if (nx >= 3 && nx < S - 3 && ny >= 3 && ny < S - 3 && !out[idx]) out[idx] = aOut;
      }
    }
    for (let i = 0; i < aroma.length; i += 2) {
      out[aroma[i + 1] * S + aroma[i]] = aCore;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < N; i++) buf[i] = out[i] >>> 0;
    ctx.putImageData(img, 0, 0);
  }

  const CRUST = ["#4f2412", "#87431b", "#bf6f2c", "#e8a546", "#ffd375"];
  const SKIN  = ["#6b1220", "#ad2132", "#de4044", "#ff7a6b"];
  const FLESH = ["#c96d1e", "#f0a93e", "#ffd975", "#fff4c2"];
  const MINT  = ["#19572f", "#2f9447", "#6cd96c", "#b8ff9e"];

  // Draw one distinct plump curled apple-rose petal slice!
  function applePetal(cx, cy, a, radX, radY, len, wid, sheenPos) {
    const pxC = cx + Math.cos(a) * radX;
    const pyC = cy + Math.sin(a) * radY;
    const tx = -Math.sin(a), ty = Math.cos(a) * 0.7;
    const nx = Math.cos(a), ny = Math.sin(a) * 0.7;
    part(() => {
      for (let t = -len; t <= len; t += 0.65) {
        const tn = t / len;
        const arch = (1 - tn * tn) * 2.2;
        const wHere = wid * (0.45 + 0.55 * (1 - tn * tn));
        for (let s = -wHere; s <= wHere; s += 0.65) {
          const sn = s / (wHere || 1);
          const x = Math.round(pxC + tx * t + nx * (s + arch));
          const y = Math.round(pyC + ty * t + ny * (s + arch));
          let c;
          // Outward curled lip wears vibrant rosy-red apple skin!
          if (sn > 0.52) c = SKIN[2];
          else if (sn > 0.25) c = (Math.abs(tn) < 0.5) ? SKIN[3] : SKIN[1];
          else if (sn < -0.5) c = FLESH[0];
          else if (sn < 0.0) c = FLESH[1];
          else c = Math.abs(tn) < 0.55 ? FLESH[3] : FLESH[2];

          // Sweeping glossy syrup glaze highlight across the tart surface!
          const gDist = (x - cx) * 0.72 + (y - cy) * 0.62 - sheenPos;
          if (gDist > -2.0 && gDist < 2.0 && sn > -0.2) {
            c = (gDist > -0.8 && gDist < 0.8) ? "#ffffff" : "#fff5cc";
          }
          px(x, y, c);
        }
      }
    }, "#52101d");
  }

  function drawScene(f) {
    const cx = 34, cy = 37;
    const rx = 25.5, ry = 17.5;
    const sheenPos = (f / F) * 76 - 22;

    // 1. Thick fluted golden-brown shortcrust side wall
    part(() => {
      for (let y = 34; y <= 60; y++) {
        for (let x = 7; x <= 61; x++) {
          const u = (x - cx) / rx;
          const v = (y - (cy + 9)) / ry;
          const ang = Math.atan2(v, u);
          const flute = Math.sin(ang * 14) * 0.05;
          const d = Math.hypot(u, v) - flute;
          if (d <= 1.0 && y >= cy + 3) {
            const rib = Math.sin(ang * 14);
            if (y >= 56) px(x, y, CRUST[0]);
            else if (u > 0.35 || rib < -0.35) px(x, y, CRUST[0]);
            else if (rib > 0.4 && u < 0.25) px(x, y, CRUST[3]);
            else px(x, y, CRUST[1]);
          }
        }
      }
      for (let k = -4; k <= 4; k++) {
        const x = Math.round(cx + k * 4.8);
        seg(x, cy + 12 + (k * k < 9 ? 2 : -1), x - (k > 0 ? 1 : 0), 58 - Math.abs(k) * 1.2, CRUST[0]);
      }
    }, K);

    // 2. Scalloped toasted golden pastry top rim
    part(() => {
      for (let y = 18; y <= 56; y++) {
        for (let x = 6; x <= 62; x++) {
          const u = (x - cx) / (rx + 0.8);
          const v = (y - cy) / (ry + 0.4);
          const ang = Math.atan2(v, u);
          const scallop = Math.sin(ang * 14) * 0.06;
          const d = Math.hypot(u, v) - scallop;
          if (d <= 1.0) {
            if (d > 0.79) {
              const bump = Math.sin(ang * 14);
              if (v < 0.1 && bump > 0.1) px(x, y, CRUST[4]);
              else if (bump > 0.05) px(x, y, CRUST[3]);
              else if (v > 0.45) px(x, y, CRUST[1]);
              else px(x, y, CRUST[2]);
            } else {
              px(x, y, "#6b2e16");
            }
          }
        }
      }
    }, K);

    // 3. Distinct lush overlapping ROSE petals of glazed caramelized apple slices!
    // Outer ring (8 generous scalloped rose petals)
    const outerList = [];
    for (let i = 0; i < 8; i++) {
      const a = 0.25 + i / 8 * Math.PI * 2;
      outerList.push({ a, sy: Math.sin(a) });
    }
    outerList.sort((p, q) => p.sy - q.sy);
    for (let i = 0; i < outerList.length; i++) {
      applePetal(cx, cy, outerList[i].a, 14.2, 9.2, 7.6, 5.2, sheenPos);
    }

    // Inner ring (6 cupped overlapping petals)
    const innerList = [];
    for (let i = 0; i < 6; i++) {
      const a = 0.72 + i / 6 * Math.PI * 2;
      innerList.push({ a, sy: Math.sin(a) });
    }
    innerList.sort((p, q) => p.sy - q.sy);
    for (let i = 0; i < innerList.length; i++) {
      applePetal(cx, cy, innerList[i].a, 7.8, 5.1, 5.4, 4.1, sheenPos);
    }

    // Tight lush caramelized center rosebud spiral!
    part(() => {
      for (let i = 0; i < 4; i++) {
        const a = 0.4 + i * Math.PI / 2;
        applePetal(cx, cy, a, 2.8, 1.9, 3.0, 2.6, sheenPos);
      }
      px(cx, cy, SKIN[0]); px(cx, cy - 1, FLESH[3]); px(cx - 1, cy, SKIN[2]);
    }, "#52101d");

    // 4. Tiny fresh emerald mint leaf garnish resting on front-right rim
    const sway = Math.round(Math.sin(f / F * Math.PI * 2) * 0.45);
    part(() => {
      poly([[46, 46], [52, 42 + sway], [58, 43 + sway], [54, 48]], (x, y) => y < 45 + sway ? MINT[2] : MINT[1]);
      seg(47, 46, 56, 43 + sway, MINT[3]);
      poly([[46, 47], [48, 52 + sway], [54, 52 + sway], [51, 48]], (x, y) => y < 50 + sway ? MINT[1] : MINT[0]);
      seg(47, 47, 52, 51 + sway, MINT[2]);
    }, K);

    // 5. Delicate airy warm aroma wisps floating above the tart
    aromaWisp(22, 21, 12, f, 0);
    aromaWisp(34, 19, 13, f, 2);
    aromaWisp(46, 21, 12, f, 4);

    // 6. Crisp glossy apricot syrup twinkle sparkles!
    const t1 = (f - 10 + F) % F;
    if (t1 < 10) star(26, 33, [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][t1], "#ffd26b", "#ffffff");
    const t2 = (f - 28 + F) % F;
    if (t2 < 8) star(41, 39, [0, 1, 2, 2, 1, 1, 0, 0][t2], "#ff9ea3", "#ffffff");
    const t3 = (f - 40 + F) % F;
    if (t3 < 8) star(34, 27, [0, 1, 2, 1, 1, 0, 0, 0][t3], "#ffe694", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    base.fill(0);
    post.length = 0;
    aroma.length = 0;
    g = base;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return glazed_apple_tarte_16bit;
}
]);
