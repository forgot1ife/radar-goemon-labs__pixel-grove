window.pixelBatch("7481-mono",[
function(){
const ui_web_before_after_slider_mono = (() => {
  // 中央の仕切り線が左右へ動く前後比較UI（左・淡い控えめ／右・鮮明な陰影）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static rounded frame (x=14..141 -> 127px = 81.4%, y=27..131) and BEFORE/AFTER pixel buffers
  const X0 = 14, Y0 = 27, X1 = 141, Y1 = 127, R0 = 16;
  const VX0 = 21, VY0 = 34, VX1 = 134, VY1 = 120, RV = 9;
  const beforeBuf = new Uint32Array(N * N);
  const afterBuf = new Uint32Array(N * N);

  function sampleScene(x, y, isAfter) {
    const c1 = Math.hypot((x - 46) / 16, (y - 55) / 7.8) <= 1 || Math.hypot((x - 60) / 10.5, (y - 53) / 6.5) <= 1;
    const c2 = Math.hypot((x - 95) / 13, (y - 47) / 5.8) <= 1 || Math.hypot((x - 104) / 8.5, (y - 49) / 4.8) <= 1;
    const sunD = Math.hypot(x - 120, y - 61);
    const mtn = 96 - Math.max(0, 32 - Math.abs(x - 80) * 0.85);
    const hillBack = 99 + Math.sin(x * 0.062 + 0.5) * 8;
    const hillFront = 110 + Math.sin(x * 0.048 + 2.4) * 5.8;

    if (y >= hillFront) {
      if (!isAfter) return bayer(x, y) < (y < 116 ? 0.24 : 0.30) ? K : W;
      return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < (y < 116 ? 0.58 : 0.78)) ? K : W;
    }
    if (y >= hillBack) {
      if (!isAfter) return bayer(x, y) < 0.16 ? K : W;
      return (hatch(x, y, 5, 1, -1, 1) || bayer(x, y) < (y < 105 ? 0.38 : 0.52)) ? K : W;
    }
    if (y >= mtn) {
      if (!isAfter) return bayer(x, y) < (x < 80 ? 0.12 : 0.22) ? K : W;
      return (x < 80) ? (bayer(x, y) < 0.14 ? K : W) : ((hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.68) ? K : W);
    }
    if (sunD <= 8.2) {
      if (!isAfter) return bayer(x, y) < 0.06 ? K : W;
      return sunD < 6.8 ? W : K;
    }
    if (isAfter && sunD > 9.5 && sunD < 14.2) {
      const sang = Math.atan2(y - 61, x - 120);
      if (Math.abs(Math.sin(sang * 4)) < 0.16) return W;
    }
    if (c1 || c2) {
      if (!isAfter) return bayer(x, y) < 0.05 ? K : W;
      return (y < 51) ? W : (bayer(x, y) < 0.12 ? K : W);
    }
    const t = (y - 34) / 76;
    if (!isAfter) {
      // Muted pale gray flat sky (low contrast "before")
      return bayer(x, y) < (0.16 - t * 0.08) ? K : W;
    }
    // Vivid high-contrast engraved sky ("after" blue sky!)
    const d = 0.72 - t * 0.54;
    if (d > 0.35 && hatch(x, y, 5, 0, 1, 1)) return K;
    return bayer(x, y) < d ? K : W;
  }

  // Drop shadow & rounded outer frame
  part(base, () => {
    for (let y = Y0 + 5; y <= Y1 + 5; y++) {
      for (let x = X0; x <= X1; x++) {
        if (inRR(x, y, X0, Y0 + 5, X1, Y1 + 5, R0)) {
          px(x, y, hatch(x, y, 3, 1, 1, 2) ? K : W);
        }
      }
    }
  }, K, 2);

  part(base, () => {
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!inRR(x, y, X0, Y0, X1, Y1, R0)) continue;
        if (inRR(x, y, VX0, VY0, VX1, VY1, RV)) {
          beforeBuf[y * N + x] = sampleScene(x, y, false);
          afterBuf[y * N + x] = sampleScene(x, y, true);
          px(x, y, W);
        } else {
          const isBot = y >= Y1 - 3;
          px(x, y, isBot ? (bayer(x, y) < 0.35 ? K : W) : W);
        }
      }
    }
  }, K, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    const splitX = Math.round(78 + Math.sin((f / 48) * Math.PI * 2) * 32);

    // Fill viewport cleanly from precomputed before/after buffers
    for (let y = VY0; y <= VY1; y++) {
      const row = y * N;
      for (let x = VX0; x <= VX1; x++) {
        const b = beforeBuf[row + x];
        if (!b) continue;
        main[row + x] = (x <= splitX) ? b : afterBuf[row + x];
      }
    }
    // Thin crisp top inner border inside viewport
    for (let x = VX0 + 4; x <= VX1 - 4; x++) {
      if (beforeBuf[VY0 * N + x]) main[VY0 * N + x] = K;
    }

    // Crisp vertical sliding divider line
    part(main, () => {
      for (let y = Y0 + 2; y <= Y1 - 2; y++) {
        px(splitX - 1, y, W);
        px(splitX, y, W);
        px(splitX + 1, y, W);
      }
    }, K, 2);

    // Tactile round draggable knob centered on divider with opposing left/right arrows
    const ky = 77;
    part(main, () => {
      for (let y = ky - 16; y <= ky + 16; y++) {
        for (let x = splitX - 16; x <= splitX + 16; x++) {
          const d = Math.hypot(x - splitX, y - ky);
          if (d > 15.2) continue;
          if (d > 13.0) px(x, y, y < ky ? W : (bayer(x, y) < 0.35 ? K : W));
          else if (y > ky + 7) px(x, y, bayer(x, y) < 0.14 ? K : W);
          else px(x, y, W);
        }
      }
      // Bold crisp opposing arrow chevrons (left & right)
      for (let k = 0; k < 5; k++) {
        rect(splitX - 9 + k, ky - k, 2, k * 2 + 1, K);
        rect(splitX + 8 - k, ky - k, 2, k * 2 + 1, K);
      }
    }, K, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_web_before_after_slider_mono;
},
function(){
const elephant_trunk_curl_mono = (() => {
  // くるんと巻くゾウの長い鼻（深い皺・牙の付け根・開く二つの指状突起）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    const ph = (f / 48) * Math.PI * 2;
    const curl = 0.5 + 0.5 * Math.cos(ph);
    const openAmt = 1.0 - curl;

    // Trunk spine spanning generously inside 156px (~76%–83% union span)
    const segs = 26;
    const pts = [];
    let cx = 52, cy = 48;
    let ang = 1.02 - curl * 0.14;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const r = 20.5 * (1 - t * 0.56);
      pts.push({ x: cx, y: cy, ang, r });
      const step = 3.92 - curl * 0.34;
      const bend = -(0.025 + curl * 0.155) * Math.pow(t, 0.95) - curl * 0.13 * Math.pow(t, 2.2);
      ang += bend;
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
    }

    // Sculpted elephant brow & cheek junction with calm kindly eye
    part(() => {
      oval(41, 50, 22, 24, (x, y, u, v) => {
        const d = 0.22 + (u + v + 1) * 0.28;
        return (hatch(x, y, 6, 1, 1, 1) && u + v > 0.2) || bayer(x, y) < d ? K : W;
      });
      seg(27, 36, 40, 39, K, 2);
      oval(37, 45, 4.2, 4.2, K);
      px(35, 43, W); px(36, 43, W);
    }, K, 2);

    // Muscular grey trunk body with sculptural curved skin-crease folds & engraved shading
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
        const nx = -sa, ny = ca;
        const R = Math.ceil(p.r) + 1;
        const isCrease = (i >= 2 && i <= segs - 2 && i % 3 === 0);
        const isRidge = (i >= 2 && i <= segs - 2 && (i + 1) % 3 === 0);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            if (dx * dx + dy * dy > p.r * p.r) continue;
            const cross = (dx * nx + dy * ny) / (p.r || 1);
            let isK;
            if (isCrease && cross > -0.82 && cross < 0.56) {
              isK = cross < -0.2 ? (bayer(p.x + dx, p.y + dy) < 0.72) : true;
            } else if (isRidge && cross > -0.84 && cross < -0.15) {
              isK = false;
            } else {
              const d = 0.14 + (cross + 0.8) * 0.44;
              isK = (cross > 0.35 && hatch(Math.round(p.x + dx), Math.round(p.y + dy), 5, 1, -1, 1)) || bayer(Math.round(p.x + dx), Math.round(p.y + dy)) < d;
            }
            px(p.x + dx, p.y + dy, isK ? K : W);
          }
        }
      }

      // Two dexterous opposing finger-like prehensile lobes at trunk tip
      const tip = pts[pts.length - 1];
      const spread = 0.34 + openAmt * 0.52;
      const f1 = tip.ang - spread;
      const f2 = tip.ang + spread;
      const tx = tip.x, ty = tip.y;

      oval(tx + Math.cos(tip.ang) * 3.2, ty + Math.sin(tip.ang) * 3.2, 4.2, 3.6, (x, y, u, v) => (Math.hypot(u, v) < 0.55 ? K : (bayer(x, y) < 0.42 ? K : W)));

      // Upper dorsal longer finger lobe
      const f1x = tx + Math.cos(f1) * 12.8, f1y = ty + Math.sin(f1) * 12.8;
      poly([
        [tx + Math.cos(f1 - 1.4) * 4.8, ty + Math.sin(f1 - 1.4) * 4.8],
        [f1x, f1y],
        [tx + Math.cos(f1 + 1.4) * 3.4, ty + Math.sin(f1 + 1.4) * 3.4]
      ], (x, y) => (y < f1y + 3 ? W : (bayer(x, y) < 0.32 ? K : W)));

      // Lower opposing thumb lobe
      const f2x = tx + Math.cos(f2) * 9.5, f2y = ty + Math.sin(f2) * 9.5;
      poly([
        [tx + Math.cos(f2 - 1.4) * 3.4, ty + Math.sin(f2 - 1.4) * 3.4],
        [f2x, f2y],
        [tx + Math.cos(f2 + 1.4) * 4.2, ty + Math.sin(f2 + 1.4) * 4.2]
      ], (x, y) => (y < f2y + 2 ? (bayer(x, y) < 0.25 ? K : W) : (bayer(x, y) < 0.58 ? K : W)));
    }, K, 2);

    // Prominent gleaming white curved ivory tusk tapering smoothly forward-down
    part(() => {
      poly([
        [24, 62], [38, 66], [56, 78], [62, 86], [50, 84], [32, 76], [23, 69]
      ], (x, y) => (y <= 75 ? W : (bayer(x, y) < 0.22 ? K : W)));
      seg(29, 66, 56, 82, W, 2);
    }, K, 2);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elephant_trunk_curl_mono;
},
function(){
const apothecaries_pill_roller_mono = (() => {
  // 丸薬を転がし成形する木製丸薬板（深い真鍮溝・往復する白い丸薬）12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w >= 2) { px(x, y + 1, c); }
    }
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Span x=14..141 (127px = 81.4%), y=35..124
  // Cast ground shadow beneath pill machine
  part(base, () => {
    poly([[16, 102], [134, 102], [140, 121], [22, 121]], (x, y) => (hatch(x, y, 3, 1, 1, 2) || bayer(x, y) < 0.78) ? K : W);
  }, K, 2);

  // Warm mahogany wood slab + thick front skirt + brass corner brackets
  part(base, () => {
    poly([[18, 49], [136, 49], [141, 101], [14, 101]], (x, y) => {
      const grain = Math.sin(x * 0.11 + y * 0.42);
      if (y <= 53) return W;
      const d = grain > 0.25 ? 0.34 : 0.56;
      return (hatch(x, y, 5, 0, 1, 1) && grain > 0.5) || bayer(x, y) < d ? K : W;
    });
    // Front wooden cabinet skirt facing viewer
    poly([[14, 101], [141, 101], [139, 117], [16, 117]], (x, y) => {
      if (y === 101 || y === 102) return W;
      const d = (y <= 107 ? 0.48 : (y <= 113 ? 0.68 : 0.85));
      return (hatch(x, y, 4, 1, 0, 1) && y > 107) || bayer(x, y) < d ? K : W;
    });
    // Brass corner brackets & decorative inlay strip
    rect(19, 101, 9, 14, W); rect(21, 103, 5, 10, (x, y) => bayer(x, y) < 0.3 ? K : W);
    px(22, 104, K); px(22, 111, K);
    rect(128, 101, 9, 14, W); rect(130, 103, 5, 10, (x, y) => bayer(x, y) < 0.45 ? K : W);
    px(131, 104, K); px(131, 111, K);
    seg(34, 108, 121, 108, W, 2);
    seg(34, 110, 121, 110, K, 1);
  }, K, 2);

  // Evenly spaced deeply fluted 6-groove antique brass plate
  const gx0 = 29, gx1 = 126, gy0 = 58, gy1 = 95;
  const grooveCount = 6;
  part(base, () => {
    poly([[gx0 - 2, gy0 - 2], [gx1 + 2, gy0 - 2], [gx1 + 5, gy1 + 2], [gx0 - 5, gy1 + 2]], K);
    for (let y = gy0; y <= gy1; y++) {
      const v = (y - gy0) / (gy1 - gy0);
      const xL = gx0 - v * 3.2;
      const xR = gx1 + v * 3.2;
      const span = xR - xL;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const u = (x - xL) / span;
        const slot = (u * grooveCount) % 1;
        let isK;
        if (slot < 0.11 || slot > 0.89) isK = false; // razor-bright brass dividing ridges
        else if (y === gy0) isK = true;
        else if (slot < 0.24) isK = bayer(x, y) < 0.28;
        else if (slot < 0.46) isK = bayer(x, y) < 0.80; // deep shadowed concave trough wall
        else if (slot < 0.68) isK = bayer(x, y) < 0.56;
        else isK = bayer(x, y) < 0.22;
        px(x, y, isK ? K : W);
      }
    }
  }, K, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.set(base);

    const roll = Math.sin((f / 36) * Math.PI * 2);
    const py = 76 + roll * 9.5;
    const v = (py - gy0) / (gy1 - gy0);
    const xL = gx0 - v * 3.2;
    const span = (gx1 + v * 3.2) - xL;

    // 6 plump crisp white pills rolling synchronously back-and-forth along brass grooves!
    cur = main;
    for (let g = 0; g < grooveCount; g++) {
      const pcx = xL + (g + 0.5) * (span / grooveCount);
      const stretchY = 1.0 - Math.abs(Math.cos((f / 36) * Math.PI * 2)) * 0.10;
      const rx = 6.6, ry = 7.0 * stretchY;
      // Soft shadow beneath pill inside groove
      oval(pcx, py + 4.8, 6.2, 2.8, K);
      part(main, () => {
        oval(pcx, py, rx, ry, (x, y, u, vv) => {
          const rotShift = roll * 0.25;
          const lit = -0.35 * u - 0.55 * (vv + rotShift) + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
          return bayer(x, y) < (0.48 - lit * 0.65) ? K : W;
        });
        rect(Math.round(pcx - 2), Math.round(py - 3), 2, 2, W);
      }, K, 2);
    }

    // Companion handheld wooden roller paddle echoing the motion above the grooves!
    const barY = 40 + Math.round(roll * 3.6);
    part(main, () => {
      poly([[25, barY], [131, barY], [133, barY + 11], [23, barY + 11]], (x, y) => {
        if (y <= barY + 1) return W;
        return (hatch(x, y, 5, 0, 1, 1) && y > barY + 5) || bayer(x, y) < (y <= barY + 5 ? 0.36 : 0.62) ? K : W;
      });
      oval(20, barY + 5.5, 6.8, 5.2, (x, y, u, v) => (v < 0 ? (bayer(x, y) < 0.22 ? K : W) : (bayer(x, y) < 0.68 ? K : W)));
      oval(136, barY + 5.5, 6.8, 5.2, (x, y, u, v) => (v < 0 ? (bayer(x, y) < 0.22 ? K : W) : (bayer(x, y) < 0.68 ? K : W)));
      seg(28, barY + 11, 128, barY + 11, W, 1);
    }, K, 2);

    // Subtle crisp polish glint on finished white pills
    const sp = f % 18;
    if (sp < 6) {
      const idx = f < 18 ? 1 : 4;
      const sx = Math.round(xL + (idx + 0.5) * (span / grooveCount) - 2);
      const sy = Math.round(py - 4);
      const r = [0, 3, 5, 5, 3, 0][sp];
      if (r > 0) {
        part(main, () => {
          for (let k = -r; k <= r; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
        }, K, 2);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apothecaries_pill_roller_mono;
},
function(){
const tarot_spread_cloth_mono = (() => {
  // 紫の布に並ぶ三枚のタロット占い札（中央が返って黄金の太陽紋様が輝く）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    lo = Math.max(4, Math.floor(lo)); hi = Math.min(N - 5, Math.ceil(hi));
    for (let y = lo; y <= hi; y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(4, Math.round(xs[i]));
        const xb = Math.min(N - 5, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCardBack(target, cx, cy, ang, sxScale) {
    const hw = 18.0 * Math.max(0.08, sxScale);
    const hh = 29.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(target, () => {
      for (let ly = -hh; ly <= hh; ly += 0.7) {
        for (let lx = -hw; lx <= hw; lx += 0.7) {
          const x = cx + lx * ca - ly * sa;
          const y = cy + lx * sa + ly * ca;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          if (ax > 0.87 || ay > 0.90) {
            px(x, y, W);
          } else if (ax > 0.74 || ay > 0.81) {
            px(x, y, bayer(x, y) < 0.72 ? K : W);
          } else {
            let isW = false;
            if (sxScale > 0.35) {
              const ux = Math.abs(lx) / sxScale, uy = Math.abs(ly);
              if ((ux < 1.8 && uy < 8.4) || (uy < 1.8 && ux < 8.4) || (ux < 3.8 && uy < 3.8)) isW = true;
              if (ax > 0.45 && ax < 0.62 && ay > 0.56 && ay < 0.70) isW = true;
            }
            px(x, y, isW ? W : K);
          }
        }
      }
    }, K, 2);
  }

  // Static velvet spread cloth trapezoid (x=15..140 -> 125px = 80.1%) + side fanned cards
  part(base, () => {
    poly([[32, 41], [124, 41], [141, 113], [15, 113]], (x, y) => {
      const leftEdge = 32 - (y - 41) * (17 / 72);
      const rightEdge = 124 + (y - 41) * (17 / 72);
      const dMin = Math.min(y - 41, 113 - y, x - leftEdge, rightEdge - x);
      if (dMin < 3.0) return W;
      if (dMin < 5.2) return K;
      if (dMin >= 7.2 && dMin < 9.2) return W;
      // Richly draped velvet folds with soft halftone & cross-hatching
      const fold = Math.sin(x * 0.075 + y * 0.055) * 0.35 + Math.cos(x * 0.038 - y * 0.085) * 0.25;
      const d = 0.72 - fold * 0.26;
      return (d > 0.68 && hatch(x, y, 5, 1, 1, 1)) || bayer(x, y) < d ? K : W;
    });
    // Hanging front velvet skirt + corner tassels
    poly([[15, 113], [141, 113], [141, 121], [15, 121]], (x, y) => {
      if (y === 113 || y === 114) return W;
      return (x % 8 < 2) ? K : (bayer(x, y) < 0.72 ? K : W);
    });
    for (const tx of [17, 139]) {
      rect(tx - 3, 116, 7, 4, W);
      rect(tx - 3, 120, 7, 8, (x, y) => hatch(x, y, 2, 1, 0, 1) ? K : W);
    }
    // Cast cloth shadow under card fan
    oval(78, 98, 45, 13, K);
  }, K, 2);

  // Fanned left & right starry tarot card backs baked into base
  drawCardBack(base, 44, 78, -0.34, 1.0);
  drawCardBack(base, 112, 78, 0.34, 1.0);

  function drawSunCardFront(cx, cy, sxScale, f) {
    const hw = 20.5 * Math.max(0.08, sxScale);
    const hh = 32.5;
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 4);
    part(main, () => {
      for (let ly = -hh; ly <= hh; ly += 0.7) {
        for (let lx = -hw; lx <= hw; lx += 0.7) {
          const x = cx + lx, y = cy + ly;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          if (ax > 0.88 || ay > 0.91) {
            px(x, y, W);
          } else if (ax > 0.79 || ay > 0.83) {
            px(x, y, K);
          } else {
            const ux = lx / Math.max(0.15, sxScale);
            const r = Math.hypot(ux, ly + 3.2);
            let isK = bayer(x, y) < (r < 21 ? 0.04 : 0.14);
            if (sxScale > 0.25) {
              const ang = Math.atan2(ly + 3.2, ux);
              const rayWave = Math.cos(ang * 8 + (f / 48) * Math.PI * 2);
              const inRay = r >= 9.0 && r <= 17.5 + rayWave * 3.0 && rayWave > 0.25;
              const inDisc = r <= 9.6;
              if (inDisc) {
                if (r > 7.8) isK = true;
                else if (r < 4.6) isK = false;
                else isK = pulse < 0.35 && bayer(x, y) < 0.24;
              } else if (inRay) {
                isK = r > 14.5 || bayer(x, y) < 0.48;
              }
              // Minimal dot ornament row at bottom (no text!)
              if (ly >= 19 && ly <= 23 && (Math.abs(ux) < 2.6 || Math.abs(Math.abs(ux) - 9.0) < 2.0)) {
                isK = true;
              }
            }
            px(x, y, isK ? K : W);
          }
        }
      }
      if (sxScale <= 0.25) {
        rect(Math.round(cx - 2), Math.round(cy - hh), 4, Math.round(hh * 2), W);
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);

    const cFlip = Math.cos((f / 48) * Math.PI * 2);
    const lift = Math.round(Math.max(0, cFlip) * 5.5);
    const cy = 73 - lift;
    if (cFlip >= 0) {
      drawSunCardFront(78, cy, cFlip, f);
    } else {
      drawCardBack(main, 78, cy, 0, -cFlip);
    }

    // Dainty twinkling sparkles when the sun card faces open
    if (cFlip > 0.35) {
      const sp = f % 12;
      if (sp < 6) {
        const r = [0, 3, 5, 5, 3, 0][sp];
        if (r > 0) {
          const sx = (f < 24) ? 55 : 101;
          const sy = 38;
          part(main, () => {
            for (let k = -r; k <= r; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
          }, K, 2);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarot_spread_cloth_mono;
},
function(){
const smart_thermostat_dial_mono = (() => {
  // 温度環が色づく丸いスマート温調器（銀枠・黒円画面・青〜橙へ脈打つ光環）12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(target, fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yA = Math.max(3, by0 - e), yB = Math.min(N - 4, by1 + e);
    const xA = Math.max(3, bx0 - e), xB = Math.min(N - 4, bx1 + e);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { target[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 78, CY = 75;

  // Static wall-mounted brushed silver metallic housing with knurled bottom thickness (radius ~60 -> 120px = 76.9%)
  part(base, () => {
    for (let y = CY - 55; y <= CY + 65; y++) {
      for (let x = CX - 61; x <= CX + 61; x++) {
        const d = Math.hypot(x - CX, y - (CY + 6));
        if (d <= 59.5) {
          const ang = Math.atan2(y - (CY + 6), x - CX);
          const notch = (Math.floor((ang + 4) * 18) & 1) === 0;
          px(x, y, notch ? (bayer(x, y) < 0.72 ? K : W) : K);
        }
      }
    }
  }, K, 2);

  part(base, () => {
    for (let y = CY - 61; y <= CY + 61; y++) {
      for (let x = CX - 61; x <= CX + 61; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 59.5) continue;
        const ang = Math.atan2(dy, dx);
        if (r >= 46.5) {
          // Brushed stainless-silver anodized bezel with crisp radial anisotropic sheen
          const sheen = Math.cos((ang + 2.2) * 2) * 0.45 + (-0.35 * dx - 0.55 * dy) / 59;
          const ringStep = r > 56.5 ? -0.35 : (r < 49.0 ? 0.35 : 0);
          const d = 0.40 - (sheen + ringStep) * 0.42;
          px(x, y, (d > 0.56 && hatch(x, y, 5, 1, 1, 1)) || bayer(x, y) < d ? K : W);
        } else {
          // Jet black glossy OLED screen with subtle curved glass reflection glint
          let isK = true;
          const sheenLine = dx + dy * 1.1;
          if (r < 43.0 && sheenLine < -14 && sheenLine > -34 && dy < 9) {
            isK = bayer(x, y) < (sheenLine > -22 ? 0.80 : 0.88);
          } else if (r > 43.0 && (y & 3) === 0 && (x & 5) === 0) {
            isK = false;
          }
          px(x, y, isK ? K : W);
        }
      }
    }
  }, K, 2);

  // Save clean dark screen interior mask for fast per-frame updates
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    const warmth = 0.5 - 0.5 * Math.cos((f / 48) * Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 6);
    const startAng = 2.35;
    const sweepMax = 3.6 + warmth * 1.15;
    const tipAng = startAng + sweepMax;

    // Sweeping segmented LED temperature ring (cool sparse stipple -> warm glowing solid white!)
    for (let y = CY - 43; y <= CY + 43; y++) {
      for (let x = CX - 43; x <= CX + 43; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r < 31.8 || r > 41.6) continue;
        const ang = Math.atan2(dy, dx);
        let rel = ang - startAng;
        while (rel < 0) rel += Math.PI * 2;
        while (rel >= Math.PI * 2) rel -= Math.PI * 2;
        if (rel > 4.72) continue;
        const segGap = Math.floor(rel * 11) !== Math.floor((rel + 0.03) * 11);
        if (segGap) continue;
        if (rel <= sweepMax) {
          const tPos = rel / Math.max(0.1, sweepMax);
          const nearEdge = r < 33.4 || r > 40.0;
          if (warmth > 0.52) {
            // Warm glowing ring: solid brilliant white core, pulsing bright rim
            const isW = !nearEdge || (pulse > 0.35 && bayer(x, y) < 0.80) || tPos > 0.72;
            px(x, y, isW ? W : K);
          } else {
            // Cool ring: crisp bold bright-stippled segments ramping up to solid white tip
            const den = nearEdge ? 0.28 : (0.10 + (1 - tPos) * 0.22);
            px(x, y, bayer(x, y) < den ? K : W);
          }
        } else {
          // Unlit faint tick segments around rest of dial
          if (r > 35.0 && r < 38.4 && bayer(x, y) < 0.28) px(x, y, W);
        }
      }
    }

    // Crisp bright pointer orb riding along the sweeping tip of the active LED ring
    const tx = Math.round(CX + Math.cos(tipAng) * 36.8);
    const ty = Math.round(CY + Math.sin(tipAng) * 36.8);
    part(main, () => {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (dx * dx + dy * dy <= 34) px(tx + dx, ty + dy, W);
        }
      }
    }, K, 2);

    // Subtle pulsing inner ring halo + iconic minimalist center symbol (ZERO text/numbers!)
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 14.4 && d >= 12.0 && (pulse > 0.4 || bayer(CX + dx, CY + dy) < 0.45)) {
          px(CX + dx, CY + dy, W);
        }
      }
    }

    if (warmth < 0.48) {
      // Cool mode: crisp minimalist snowflake star icon
      for (let k = -9; k <= 9; k++) {
        px(CX + k, CY, W); px(CX + k, CY + 1, W);
        px(CX, CY + k, W); px(CX + 1, CY + k, W);
      }
      for (let k = -6; k <= 6; k++) {
        px(CX + k, CY + k, W);
        px(CX + k, CY - k, W);
      }
    } else {
      // Warm mode: clean sculpted teardrop flame icon with dark inner wick cutout
      for (let dy = -10; dy <= 9; dy++) {
        const u = (dy + 10) / 19; // 0 top tip .. 1 bottom base
        const hw = u < 0.65 ? Math.sin((u / 0.65) * Math.PI * 0.5) * 7.8 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.65) / 0.35, 2))) * 7.8;
        for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
          const inCore = dy >= 0 && dy <= 7 && Math.hypot(dx / 3.4, (dy - 4.0) / 4.2) < 1.0;
          px(CX + dx, CY + dy, inCore ? K : W);
        }
      }
      px(CX, CY + 5, W); px(CX, CY + 4, W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_thermostat_dial_mono;
},
function(){
const charcoal_stick_box_mono = (() => {
  // デッサン用の黒い木炭棒が入った紙箱　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo));
    const y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const xi = Math.round(x), yi = Math.round(y);
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.35) px(xi + dx, yi + dy, c);
          }
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    if (edge && thick === 2) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
              temp[i - 2] || temp[i + 2] || temp[i - N * 2] || temp[i + N * 2] ||
              temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) {
            main[i] = edge;
          }
        }
      }
    } else if (edge && thick === 1) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          if (temp[row + x]) main[row + x] = temp[row + x];
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Laid kraft paper shading (delicate engraved lines + sparse speckle)
  function paperTone(base, hatchGap) {
    return (x, y) => {
      const h = hash(x, y);
      let d = base + (h - 0.5) * 0.08;
      if (hatchGap && (((x + y * 2) % hatchGap + hatchGap) % hatchGap === 0)) d += 0.14;
      if (((y % 7) === 0) && h > 0.72) d += 0.12;
      return bayer(x, y) < d ? K : W;
    };
  }

  // Draw one organic knotted charcoal stick angled upper-right -> lower-left
  function drawStick(idx, slide, seed) {
    const offX = (idx - 2) * 13.5;
    const offY = (idx - 2) * 3.3;
    const tx = 72 + offX - slide * 0.56;
    const ty = 48 + offY + slide * 0.83;
    const bx = 45 + offX - slide * 0.56;
    const by = 104 + offY + slide * 0.83;
    const nx = 0.90, ny = 0.435;
    const isHero = idx === 2;

    part(() => {
      const steps = 64;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = tx + (bx - tx) * u;
        const cy = ty + (by - ty) * u;
        const sway = Math.sin(u * 9.0 + seed * 1.4) * 0.85;
        const k1 = Math.exp(-Math.pow((u - (0.31 + (seed % 3) * 0.06)) * 11, 2));
        const k2 = Math.exp(-Math.pow((u - (0.71 - (seed % 2) * 0.05)) * 12, 2));
        const rad = (isHero ? 4.9 : 4.5) + Math.max(k1, k2) * 1.55;
        const wMax = Math.ceil(rad);
        for (let w = -wMax; w <= wMax; w++) {
          if (Math.abs(w) > rad) continue;
          const ox = Math.round(cx + nx * (w + sway));
          const oy = Math.round(cy + ny * (w + sway));
          const v = w / rad;
          let dark = 0.62 + v * 0.48;
          if (v < -0.58) dark = isHero ? 0.08 : 0.16;
          else if (v < -0.22) dark = 0.36;
          if (k1 > 0.6 || k2 > 0.6) {
            if (Math.abs(v) < 0.25) dark = 0.96;
            else if (v < -0.3) dark = 0.05;
          }
          const fiber = Math.sin(v * 7.5 + u * 5.0 + seed) * 0.12;
          const grain = (hash(ox, oy) - 0.5) * 0.14;
          const c = bayer(ox, oy) < (dark + fiber + grain) ? K : W;
          px(ox, oy, c);
        }
      }
      // Crisp specular woody highlight dashes along upper-left edge
      for (let s = 5; s < steps - 5; s += 2) {
        if ((s + seed * 5) % 9 < 2) continue;
        const u = s / steps;
        const cx = tx + (bx - tx) * u;
        const cy = ty + (by - ty) * u;
        const sway = Math.sin(u * 9.0 + seed * 1.4) * 0.85;
        px(cx + nx * (-3.1 + sway), cy + ny * (-3.1 + sway), W);
        if (isHero) px(cx + nx * (-2.3 + sway), cy + ny * (-2.3 + sway), W);
      }
      // Matte snapped top tip face (flat oval)
      oval(tx, ty, 4.4, 2.5, (x, y) => {
        const d = Math.hypot((x - tx) / 4.4, (y - ty) / 2.5);
        return (d < 0.45 || bayer(x, y) < 0.52) ? K : W;
      });
      // Lower snapped protruding end face showing rough pith core
      oval(bx, by, 4.8, 2.8, (x, y) => {
        const dx = (x - bx) / 4.8, dy = (y - by) / 2.8;
        if (dx * dx + dy * dy < 0.25) return K;
        if (dy < -0.25) return W;
        return bayer(x, y) < 0.65 ? K : W;
      });
    }, K, 2);
  }

  function render(f) {
    main.fill(0);
    // Smooth cycle: 0..8 rest, 8..22 center stick glides forward, 22..30 hold, 30..44 glides back
    let sNorm = 0;
    if (f >= 8 && f < 22) sNorm = ease((f - 8) / 14);
    else if (f >= 22 && f < 30) sNorm = 1;
    else if (f >= 30 && f < 44) sNorm = 1 - ease((f - 30) / 14);
    const slide = sNorm * 23;
    const lidLift = Math.round(sNorm * 3.5);

    // 1. Hinged cream kraft back lid slightly raised open
    part(() => {
      poly([[33, 49 - lidLift], [59, 23 - lidLift], [131, 37 - lidLift], [110, 62 - lidLift]], paperTone(0.08, 0));
      // Decorative bordered paper label band (pure geometric lines, no text)
      poly([[66, 31 - lidLift], [108, 40 - lidLift], [99, 50 - lidLift], [57, 41 - lidLift]], W);
      line(66, 31 - lidLift, 108, 40 - lidLift, K, 1);
      line(57, 41 - lidLift, 99, 50 - lidLift, K, 1);
      line(66, 31 - lidLift, 57, 41 - lidLift, K, 1);
      line(108, 40 - lidLift, 99, 50 - lidLift, K, 1);
      line(68, 36 - lidLift, 98, 42 - lidLift, K, 1);
      line(66, 39 - lidLift, 86, 43 - lidLift, K, 1);
      // Crease shadow & crisp inner lid bevel
      line(34, 49 - lidLift, 109, 62 - lidLift, K, 2);
      line(59, 25 - lidLift, 129, 39 - lidLift, W, 1);
      // Shaded right tucked side flap
      poly([[131, 37 - lidLift], [133, 56 - lidLift], [110, 62 - lidLift]], (x, y) => {
        return (((x - y) % 4 + 4) % 4 === 0 || bayer(x, y) < 0.36) ? K : W;
      });
      line(131, 37 - lidLift, 110, 62 - lidLift, K, 1);
    }, K, 2);

    // 2. Inner box cavity with dark hatched cardboard lining & dividers
    part(() => {
      poly([[29, 51], [110, 62], [89, 114], [19, 100]], (x, y) => {
        // Deeper shadow near back wall
        const depth = y < 65 ? 0.72 : 0.44;
        const hatch = (x % 4 === 0) ? 0.18 : 0;
        const cross = (y < 70 && ((x + y) % 5 === 0)) ? 0.15 : 0;
        return bayer(x, y) < (depth + hatch + cross) ? K : W;
      });
      // Left inner cardboard thickness
      poly([[29, 51], [36, 53], [27, 98], [19, 100]], paperTone(0.26, 6));
      // Right inner wall
      poly([[110, 62], [115, 65], [94, 114], [89, 114]], paperTone(0.42, 5));
      // Corrugated divider ridges inside tray
      for (let i = 0; i < 4; i++) {
        line(48 + i * 13.5, 56 + i * 3.3, 32 + i * 13.5, 98 + i * 3.3, K, 2);
      }
      line(36, 54, 108, 64, W, 1);
    }, K, 2);

    // Tiny settled charcoal powder specks inside tray
    for (let i = 0; i < 18; i++) {
      const dx = 37 + ((i * 23) % 52);
      const dy = 86 + ((i * 17) % 18);
      px(dx, dy, K);
      if (i % 3 === 0) px(dx + 1, dy, K);
    }

    // 3. Outer 4 charcoal sticks resting neatly inside the box
    drawStick(0, 0, 1);
    drawStick(1, 0, 2);
    drawStick(3, 0, 4);
    drawStick(4, 0, 5);

    // 4. Lower front cardboard tray outer side & front lip with curved thumb notch
    part(() => {
      // Right outer wall (shaded woodcut cross-hatch)
      poly([[110, 62], [117, 72], [99, 125], [89, 114]], (x, y) => {
        const h1 = ((x + y) % 5 === 0) ? 0.25 : 0;
        const h2 = ((x - y) % 9 + 9) % 9 === 0 ? 0.2 : 0;
        return bayer(x, y) < (0.28 + h1 + h2) ? K : W;
      });
      line(113, 68, 95, 117, K, 1);
      line(116, 73, 100, 122, W, 1);
      // Left outer bevel
      poly([[19, 100], [22, 112], [29, 63], [29, 51]], paperTone(0.18, 8));
      // Front vertical cardboard face
      poly([[19, 100], [89, 114], [99, 125], [22, 112]], paperTone(0.14, 0));
      // Decorative engraved double band across front corners
      line(28, 107, 43, 110, K, 2);
      line(70, 115, 88, 119, K, 2);
      line(28, 110, 42, 113, K, 1);
      line(70, 118, 87, 122, K, 1);
      // Crisp bright upper front lip edges flanking thumb notch
      line(19, 100, 44, 105, W, 2);
      line(67, 110, 89, 114, W, 2);
      // Thumb cutout notch recess
      poly([[45, 105], [66, 109], [63, 116], [47, 113]], (x, y) => {
        return (((x + y) % 3 === 0) || bayer(x, y) < 0.72) ? K : W;
      });
    }, K, 2);

    // 5. Center hero stick sliding smoothly out over the thumb notch!
    drawStick(2, slide, 3);

    // 6. Floating charcoal dust motes drifting from the sliding tip (white halo + black speck)
    if (sNorm > 0.08) {
      const dustPhase = (f % 24) / 24;
      const tipX = 45 - slide * 0.56;
      const tipY = 104 + slide * 0.83;
      const motes = [
        [-11, -5, 0.0], [-16, 4, 0.22], [5, 7, 0.42],
        [-5, 11, 0.62], [-14, -10, 0.78], [9, 1, 0.14],
        [-19, 8, 0.5]
      ];
      for (const [mx, my, ph] of motes) {
        const u = (dustPhase + ph) % 1;
        if (u > 0.74) continue;
        const dx = Math.round(tipX + mx * (0.45 + u * 0.85) - u * 4);
        const dy = Math.round(tipY + my * (0.4 + u * 0.65) + u * 6);
        if (dx < 5 || dx > N - 6 || dy < 5 || dy > N - 6) continue;
        const r = u < 0.34 ? 1.3 : 0.8;
        part(() => {
          oval(dx, dy, r, r, K);
        }, W, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return charcoal_stick_box_mono;
},
function(){
const library_step_chair_mono = (() => {
  // 折りたたむと脚立に変身する図書椅子　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rotPt(x, y, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = (w - 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const xi = Math.round(x), yi = Math.round(y);
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.3) px(xi + dx, yi + dy, c);
          }
        }
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    if (edge && thick === 2) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
              temp[i - 2] || temp[i + 2] || temp[i - N * 2] || temp[i + N * 2] ||
              temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) {
            main[i] = edge;
          }
        }
      }
    } else if (edge && thick === 1) {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
        }
      }
    } else {
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          if (temp[row + x]) main[row + x] = temp[row + x];
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Woodcut oak grain texture generator (density 0..1)
  function oak(base, vert, cross) {
    return (x, y) => {
      const wave = vert ? Math.sin(y * 0.14 + x * 0.08) * 1.1 : Math.sin(x * 0.12 + y * 0.07) * 1.1;
      const g = vert ? Math.abs((x + wave) % 5.0) : Math.abs((y + wave) % 5.0);
      let d = base + (g < 1.1 ? 0.24 : 0);
      if (cross && (((x + y) % 6 + 6) % 6 === 0)) d += 0.2;
      return bayer(x, y) < d ? K : W;
    };
  }

  function beam(x0, y0, x1, y1, w, base, vert, cross) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * w * 0.5, ny = dx / len * w * 0.5;
    poly([[x0 - nx, y0 - ny], [x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny]], oak(base, vert, cross));
    // crisp edge separation highlight on sunlit face
    line(x0 - nx * 0.72, y0 - ny * 0.72, x1 - nx * 0.72, y1 - ny * 0.72, W, 1);
  }

  function stepBoard(cx, cy, w, dx3, dy3, base) {
    // Top step surface (bright sunlit oak)
    poly([
      [cx, cy], [cx + w, cy - 3.5], [cx + w + dx3, cy - 3.5 + dy3], [cx + dx3, cy + dy3]
    ], oak(Math.max(0.08, base - 0.18), false, false));
    // Front edge lip (richer woodcut tone)
    poly([
      [cx, cy], [cx + w, cy - 3.5], [cx + w, cy + 5.0], [cx, cy + 8.5]
    ], oak(base + 0.12, false, false));
    // Anti-slip woodcut groove line on tread
    line(cx + 3, cy - 1, cx + w - 3, cy - 4, W, 1);
    line(cx + 3, cy + 1, cx + w - 2, cy - 2.2, K, 1);
    line(cx + 2, cy + 4, cx + w - 2, cy + 0.5, K, 1);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    // Smooth folding cycle: backrest pivots forward to reveal 3 hidden oak steps
    let open = 0;
    if (f >= 4 && f < 20) open = ease((f - 4) / 16);
    else if (f >= 20 && f < 30) open = 1;
    else if (f >= 30 && f < 46) open = 1 - ease((f - 30) / 16);
    const tilt = open * 0.39;
    const pivX = 76, pivY = 82;

    // 1. Rear support leg & lower brace (heavily cross-hatched for depth)
    part(() => {
      beam(102, 78, 112, 132, 9.2, 0.56, true, true);
      beam(64, 111, 106, 111, 6.8, 0.54, false, true);
    }, K, 2);

    // 2. Three folding step treads emerging clearly inside the chair frame
    part(() => {
      const stTop = rotPt(87, 45, pivX, pivY, tilt);
      const stBot = rotPt(104, 121, pivX, pivY, tilt);
      beam(stTop[0], stTop[1], stBot[0], stBot[1], 7.0, 0.50, true, false);

      const peek = 0.28 + open * 0.72;
      stepBoard(67 + peek * 7.0, 56 + open * 2.5, 29, 17, -6, 0.32);
      stepBoard(62 + peek * 6.0, 77 + open * 2.5, 31, 18, -6, 0.34);
      stepBoard(57 + peek * 5.0, 100 + open * 1.5, 33, 19, -6, 0.36);

      // Mortise dowel dots on each visible tread apron
      for (const [dx, dy] of [
        [72 + peek * 7, 61 + open * 2.5],
        [67 + peek * 6, 82 + open * 2.5],
        [62 + peek * 5, 105 + open * 1.5]
      ]) {
        px(dx, dy, K); px(dx + 1, dy, K);
        px(dx, dy + 1, K); px(dx + 1, dy + 1, K);
      }
    }, K, 2);

    // 3. Fixed front-left chair base & seat half (solidly grounded)
    part(() => {
      // Far front leg
      beam(47, 81, 42, 132, 9.2, 0.52, true, true);
      // Lower side stretcher
      beam(43, 116, 74, 118, 6.4, 0.40, false, false);
      // Main seat plank top (bright sunlit oak)
      poly([[33, 79], [76, 86], [107, 76], [66, 69]], oak(0.14, false, false));
      // Front bevel apron (mid tone)
      poly([[33, 79], [76, 86], [76, 95], [33, 88]], oak(0.38, false, false));
      // Right bevel apron (shaded)
      poly([[76, 86], [107, 76], [107, 85], [76, 95]], oak(0.58, false, true));
      line(34, 79, 76, 86, W, 2);
      line(76, 86, 106, 76, W, 1);
      // Crisp front-left corner leg
      beam(38, 83, 33, 138, 9.8, 0.28, true, false);
      // Front-right corner leg under hinge
      beam(76, 90, 74, 140, 9.8, 0.38, true, false);
      // Front horizontal stretcher bar
      beam(36, 118, 74, 121, 6.8, 0.34, false, false);
      // Joinery pegs
      for (const [qx, qy] of [[39, 119], [71, 121]]) {
        px(qx, qy, K); px(qx + 1, qy, K);
        px(qx, qy + 1, K); px(qx + 1, qy + 1, K);
      }
    }, K, 2);

    // 4. Hinged tall oak backrest tilting forward smoothly around brass hinge
    part(() => {
      const rp = (x, y) => rotPt(x, y, pivX, pivY, tilt);
      const b0 = rp(100, 26), b1 = rp(105, 79);
      beam(b0[0], b0[1], b1[0], b1[1], 8.6, 0.44, true, false);

      // Three crisp vertical backrest slats
      for (const sx of [67, 79, 91]) {
        const sTop = rp(sx, 32), sBot = rp(sx + 1, 70);
        beam(sTop[0], sTop[1], sBot[0], sBot[1], 6.0, 0.26, true, false);
      }
      // Graceful arched top crest rail
      poly([rp(48, 20), rp(105, 24), rp(105, 36), rp(46, 32)], oak(0.20, false, false));
      const cA = rp(49, 21), cB = rp(103, 25);
      line(cA[0], cA[1], cB[0], cB[1], W, 2);
      const dA = rp(49, 31), dB = rp(103, 35);
      line(dA[0], dA[1], dB[0], dB[1], K, 1);

      // Lower backrest rail cleanly above hinge
      poly([rp(50, 65), rp(105, 70), rp(105, 77), rp(50, 72)], oak(0.32, false, false));
      // Near front tall stile
      const f0 = rp(50, 23), f1 = rp(60, 81);
      beam(f0[0], f0[1], f1[0], f1[1], 9.8, 0.30, true, false);
      // Decorative dowel pegs along crest rail
      for (const [px0, py0] of [[53, 27], [100, 31]]) {
        const q = rp(px0, py0);
        px(q[0], q[1], K); px(q[0] + 1, q[1], K);
        px(q[0], q[1] + 1, K); px(q[0] + 1, q[1] + 1, K);
      }
    }, K, 2);

    // 5. Gleaming central brass folding hinge plate & rivets
    part(() => {
      poly([[pivX - 6, pivY - 7], [pivX + 7, pivY - 5], [pivX + 5, pivY + 8], [pivX - 7, pivY + 6]], (x, y) => {
        const u = (x - pivX) / 7, v = (y - pivY) / 7;
        return (u + v < -0.25) ? W : (bayer(x, y) < 0.25 + (u + v) * 0.3 ? K : W);
      });
      line(pivX - 5, pivY - 4, pivX + 5, pivY - 2, W, 1);
      // Pivot screw & corners
      px(pivX, pivY, K); px(pivX + 1, pivY + 1, K);
      px(pivX - 4, pivY + 3, K); px(pivX + 3, pivY + 5, K);
      // Catch pin at rear seat corner
      px(105, 79, W); px(106, 79, K); px(105, 80, W);
    }, K, 2);

    // 6. Twinkle star glint on the revealed steps at peak tilt
    if (f >= 18 && f <= 26) {
      const r = [0, 3, 6, 8, 8, 6, 4, 2, 0][f - 18];
      star(86, 58, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return library_step_chair_mono;
},
function(){
const film_splicer_cutter_mono = (() => {
  // 映画フィルムを繋ぐ金属製のスプライサー　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y, u, v) : c);
      }
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawFilmStrip(xStart, xEnd) {
    if (xEnd <= xStart) return;
    const yTop = 82, yBot = 104;
    rect(xStart, yTop, xEnd - xStart, yBot - yTop, (x, y) => {
      if (y === yTop || y === yBot - 1) return K;
      // Top & bottom sprocket perforation bands
      if ((y >= yTop + 2 && y <= yTop + 4) || (y >= yBot - 5 && y <= yBot - 3)) {
        const modX = ((x - xStart) % 9 + 9) % 9;
        if (modX >= 2 && modX <= 5) return W;
        return K;
      }
      if (y === yTop + 1 || y === yBot - 2 || y === yTop + 5 || y === yBot - 6) return K;
      // Film frames separated by dark bars
      const frameX = ((x - xStart) % 16 + 16) % 16;
      if (frameX === 0 || frameX === 1) return K;
      // Subtle pictorial mountain/horizon silhouette inside each cel frame
      const fy = y - (yTop + 6);
      if (frameX >= 3 && frameX <= 13) {
        if (fy <= 3) return bayer(x, y) < 0.25 ? K : W;
        if (fy <= 6 && Math.abs(frameX - 8) < 4) return bayer(x, y) < 0.45 ? K : W;
        return bayer(x, y) < 0.68 ? K : W;
      }
      return bayer(x, y) < 0.55 ? K : W;
    });
  }

  function drawClampArm(hingeX, dir, openRatio) {
    // dir=-1 (left extends right), dir=+1 (right extends left)
    const rad = openRatio * 0.72 * dir;
    const c = Math.cos(rad), s = Math.sin(rad);
    const pt = (lx, ly) => [hingeX + lx * c - ly * s, 72 + lx * s + ly * c];
    const len = 39 * (-dir);

    part(() => {
      // Hinge bracket post
      poly([pt(0, -5), pt(-7 * dir, -5), pt(-7 * dir, 12), pt(0, 12)], (x, y) => {
        return (((x + y) % 4 === 0) || bayer(x, y) < 0.45) ? K : W;
      });
      // Tapered brushed silver metal clamping arm plate
      poly([pt(-4 * dir, -7), pt(len, -2), pt(len, 9), pt(-4 * dir, 7)], (x, y) => {
        const horiz = (y % 4 === 0) ? 0.14 : 0;
        return bayer(x, y) < (0.18 + horiz) ? K : W;
      });
      const h0 = pt(-2 * dir, -5), h1 = pt(len - 2 * (-dir), 0);
      line(h0[0], h0[1], h1[0], h1[1], W, 2);
      const b0 = pt(-2 * dir, 5), b1 = pt(len - 2 * (-dir), 7);
      line(b0[0], b0[1], b1[0], b1[1], K, 1);

      // Glossy dark bakelite round thumb knob (crisp white crescent highlight!)
      const kn = pt(len * 0.64, -9);
      oval(kn[0], kn[1], 7.5, 7.5, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.5 * u - 0.55 * v + 0.65 * z;
        if (lit > 0.78) return W;
        if (lit > 0.56) return bayer(x, y) < 0.25 ? K : W;
        return bayer(x, y) < (0.78 - lit * 0.35) ? K : W;
      });
      // Bright pivot rivet dot
      oval(hingeX - dir * 2, 74, 2.8, 2.8, (x, y, u, v) => (u + v < 0 ? W : K));
    }, K, 2);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    let armOpen = 1, gap = 7, bladeY = 0;
    if (f < 8) { armOpen = 1; gap = 7; }
    else if (f < 17) {
      const t = ease((f - 8) / 9);
      gap = Math.round(7 * (1 - t));
      armOpen = 1;
    } else if (f < 25) {
      gap = 0;
      armOpen = 1 - ease((f - 17) / 8);
    } else if (f < 32) {
      gap = 0;
      armOpen = 0;
      bladeY = Math.sin((f - 25) / 7 * Math.PI) * 11;
    } else if (f < 39) {
      gap = 0;
      armOpen = 0;
    } else {
      const t = ease((f - 39) / 9);
      armOpen = t;
      gap = Math.round(7 * t);
    }

    // 1. Sturdy heavy cast-metal baseplate (3/4 beveled perspective)
    part(() => {
      // Dark rubber feet
      rect(24, 121, 14, 7, (x, y) => (((x + y) % 3 === 0) || bayer(x, y) < 0.72) ? K : W);
      rect(118, 121, 14, 7, (x, y) => (((x + y) % 3 === 0) || bayer(x, y) < 0.72) ? K : W);

      // Top beveled machined steel deck
      poly([[20, 72], [136, 72], [141, 108], [15, 108]], (x, y) => {
        if (y <= 75) return W;
        const streak = (y % 5 === 0) ? 0.12 : 0;
        return bayer(x, y) < (0.14 + streak) ? K : W;
      });
      // Vertical steel front apron wall (rich engraved cross-hatch)
      poly([[15, 108], [141, 108], [138, 123], [18, 123]], (x, y) => {
        if (y <= 110) return W;
        if (y >= 120) return bayer(x, y) < 0.8 ? K : W;
        const h1 = ((x + y) % 5 === 0) ? 0.25 : 0;
        const h2 = ((x - y) % 7 + 7) % 7 === 0 ? 0.16 : 0;
        return bayer(x, y) < (0.38 + h1 + h2) ? K : W;
      });
      // Engraved ruler ticks across front apron
      for (let tx = 30; tx <= 126; tx += 11) {
        line(tx, 112, tx, 117, W, 1);
        line(tx + 1, 112, tx + 1, 117, K, 1);
      }
      // Corner hex screws
      for (const sx of [25, 130]) {
        oval(sx, 77, 2.5, 1.8, K);
        px(sx - 1, 76, W);
      }
      // Recessed film guide channel trough
      rect(18, 80, 120, 26, (x, y) => {
        if (y === 80 || y === 81) return K;
        if (y >= 104) return W;
        return (x % 6 === 0 || bayer(x, y) < 0.34) ? K : W;
      });
    }, K, 2);

    // 2. Central cutter guide tower, spring coil & sliding guillotine blade
    part(() => {
      // Guide block housing
      rect(68, 39, 20, 39, (x, y) => {
        if (x <= 70) return W;
        if (x >= 84) return bayer(x, y) < 0.72 ? K : W;
        return bayer(x, y) < (y < 52 ? 0.20 : 0.38) ? K : W;
      });
      line(69, 40, 86, 40, W, 2);
      // Center vertical guide slot
      rect(76, 47, 4, 28, K);
      // Spring coil rings crowning tower
      for (let sy = 31; sy <= 39; sy += 3) {
        line(72, sy, 84, sy, W, 2);
        line(72, sy + 2, 84, sy + 2, K, 1);
      }
      // Descending gleaming metal guillotine blade
      const by = Math.round(57 + bladeY);
      rect(71, by, 14, 18, (x, y) => {
        if (y >= by + 16) return W;
        return (x < 78) ? W : (bayer(x, y) < 0.26 ? K : W);
      });
      line(71, by + 17, 84, by + 17, K, 1);
    }, K, 2);

    // 3. Movie film strips gliding together across deck
    part(() => {
      drawFilmStrip(18, 78 - gap);
      drawFilmStrip(78 + gap, 138);
    }, K, 1);

    // 4. Registration alignment pins rising through sprocket holes
    for (const ax of [34, 52, 104, 122]) {
      rect(ax - 1, 84, 3, 4, W);
      px(ax + 1, 87, K);
      rect(ax - 1, 98, 3, 4, W);
      px(ax + 1, 101, K);
    }

    // 5. Left and right hinged clamp arms snapping down
    drawClampArm(35, -1, armOpen);
    drawClampArm(121, 1, armOpen);

    // 6. Clean splice join seam flash & star twinkle
    if (gap === 0 && f >= 25 && f <= 37) {
      line(78, 82, 78, 103, W, 2);
      if (f >= 31 && f <= 36) {
        const r = [3, 6, 8, 6, 3, 0][f - 31];
        star(78, 93, r);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return film_splicer_cutter_mono;
},
function(){
const venturi_tube_flow_mono = (() => {
  // 細いくびれで水位が下がるベンチュリ管　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function";
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth horizontal Venturi tube half-height profile at x (20..136)
  function tubeHalf(x) {
    const d = Math.abs(x - 78);
    if (d >= 36) return 18.0;
    const t = d / 36;
    const s = t * t * (3 - 2 * t);
    return 9.2 + 8.8 * s;
  }

  function render(f) {
    main.fill(0);
    const cy = 102;
    const ph = f / 48 * Math.PI * 2;
    const flowPulse = 0.62 + 0.38 * Math.sin(ph);

    // 1. Sturdy dark lab clamp stands anchoring both ends of the tube
    part(() => {
      for (const sx of [27, 129]) {
        rect(sx - 5, 114, 10, 16, (x, y) => {
          return (x < sx - 1 ? W : (bayer(x, y) < 0.62 ? K : W));
        });
        rect(sx - 12, 129, 24, 6, (x, y) => {
          if (y === 129) return W;
          return (((x + y) % 3 === 0) || bayer(x, y) < 0.68) ? K : W;
        });
        // Brass-style collar ring clamping glass tube
        rect(sx - 5, 81, 10, 42, (x, y) => {
          if (x === sx - 3 || x === sx - 2) return W;
          if (x >= sx + 2) return K;
          return (y % 4 === 0) ? K : W;
        });
      }
    }, K, 2);

    // 2. Three tall slender vertical glass manometer standpipes
    const pipes = [
      { x: 40, lvl: 42 - Math.round(flowPulse * 4.5), top: 20 },
      { x: 78, lvl: 68 + Math.round(flowPulse * 9.0), top: 20 },
      { x: 116, lvl: 48 - Math.round(flowPulse * 3.5), top: 20 }
    ];

    part(() => {
      for (const p of pipes) {
        const yBot = Math.round(cy - tubeHalf(p.x)) + 2;
        // Flared glass rim lip
        rect(p.x - 9, p.top, 18, 5, (x, y) => (y <= p.top + 1 ? W : (x > p.x + 4 ? K : (bayer(x, y) < 0.2 ? K : W))));
        // Transparent glass interior (pure bright white with subtle edge shading)
        rect(p.x - 7, p.top + 5, 14, yBot - p.top - 4, (x, y) => {
          if (x === p.x - 6 || x === p.x - 5) return W;
          if (x === p.x + 6) return K;
          if (x === p.x + 5 && (y % 2 === 0)) return K;
          return W;
        });
        // Bobbing dark-toned liquid column inside manometer
        const bob = Math.round(Math.sin(ph * 2 + p.x * 0.12) * 1.8);
        const ly = p.lvl + bob;
        rect(p.x - 5, ly, 10, yBot - ly + 1, (x, y) => {
          // Bright crisp meniscus cap on liquid surface
          if (y === ly || y === ly + 1) return W;
          if (y === ly + 2) return K;
          // Cylindrical liquid shading (darker right, airy specular strip left)
          const u = (x - p.x) / 5;
          if (u < -0.35 && (y % 5 !== 0)) return W;
          const wave = ((y + Math.floor(f * 0.4)) % 6 === 0) ? 0.14 : 0;
          return bayer(x, y) < (0.48 + u * 0.22 + wave) ? K : W;
        });
        // Etched glass graduation ticks down right outer edge
        for (let y = p.top + 11; y < yBot - 4; y += 8) {
          const tickW = ((y - p.top) % 16 === 11) ? 4 : 2;
          rect(p.x + 7 - tickW, y, tickW, 1, K);
        }
        // Subtle specular reflection line along left inner wall
        for (let y = p.top + 8; y < yBot - 2; y++) {
          if (y % 7 < 5) px(p.x - 4, y, W);
        }
      }
    }, K, 2);

    // 3. Horizontal transparent glass Venturi tube & flowing shaded water
    part(() => {
      // Flanged glass end caps
      rect(14, cy - 22, 6, 44, (x, y) => (x < 17 && y < cy + 8 ? W : (bayer(x, y) < 0.28 ? K : W)));
      rect(136, cy - 22, 6, 44, (x, y) => (x < 139 && y < cy + 8 ? W : (bayer(x, y) < 0.28 ? K : W)));

      for (let x = 20; x <= 135; x++) {
        const hh = tubeHalf(x);
        const y0 = Math.round(cy - hh);
        const y1 = Math.round(cy + hh);
        // Upper & lower glass wall rims
        px(x, y0, W); px(x, y0 + 1, W); px(x, y0 + 2, x % 9 === 0 ? K : W);
        px(x, y0 + 3, K);
        px(x, y1 - 2, K); px(x, y1 - 1, bayer(x, y1 - 1) < 0.35 ? K : W);
        px(x, y1, K);

        // Flowing water body with dynamic current streaks accelerating in narrow throat
        for (let y = y0 + 4; y <= y1 - 3; y++) {
          const u = (y - (y0 + 4)) / Math.max(1, y1 - y0 - 7);
          const stretch = Math.abs(x - 78) < 26 ? 0.42 : 0.9;
          const stream = Math.sin((x * stretch - f * 4.5) * 0.26 + u * 2.2);
          let dens = 0.28 + u * 0.48;
          if (stream > 0.72 && u > 0.16 && u < 0.76) dens -= 0.32;
          else if (stream < -0.78) dens += 0.16;
          px(x, y, bayer(x, y) < dens ? K : W);
        }
        // Bright curved top glass specular ribbon
        if (x % 11 !== 0) px(x, y0 + 1, W);
      }

      // Open fluid junctions smoothly connecting standpipes to horizontal stream
      for (const p of pipes) {
        const yJ = Math.round(cy - tubeHalf(p.x));
        rect(p.x - 5, yJ - 2, 10, 7, (x, y) => {
          return bayer(x, y) < (x < p.x - 1 ? 0.2 : 0.44) ? K : W;
        });
      }
    }, K, 2);

    // 4. Rushing white bubbles (black-ink ringed!) accelerating through narrow throat
    const bubbles = [
      { off: 0, row: -0.35, r: 2.8 },
      { off: 12, row: 0.28, r: 2.1 },
      { off: 24, row: -0.08, r: 3.0 },
      { off: 36, row: 0.32, r: 2.0 },
      { off: 44, row: -0.25, r: 2.6 },
      { off: 8, row: 0.06, r: 2.0 },
      { off: 30, row: -0.32, r: 2.2 }
    ];
    for (const b of bubbles) {
      const raw = ((f * 1.4 + b.off) % 48) / 48;
      const x = 22 + raw * 112;
      const hh = Math.max(4, tubeHalf(x) - 6.5);
      const y = cy + b.row * hh;
      const fast = Math.abs(x - 78) < 24;
      part(() => {
        oval(x, y, fast ? b.r * 1.65 : b.r, fast ? b.r * 0.72 : b.r, W);
      }, K, 1);
    }

    // 5. Tiny rising bubble inside the central standpipe
    const mb = (f * 1.35) % 30;
    if (mb < 22) {
      part(() => {
        oval(78 + (mb > 11 ? 2 : -1), Math.round(92 - mb), 2.0, 2.0, W);
      }, K, 1);
    }

    // 6. Inlet chevron ripple emphasizing flow direction
    if ((f % 12) < 6) {
      px(19, cy - 3, W); px(20, cy - 2, W); px(21, cy, W);
      px(20, cy + 2, W); px(19, cy + 3, W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return venturi_tube_flow_mono;
},
function(){
const public_book_drop_chute_mono = (() => {
  // 図書館前の青い本の返却ポスト（文字なし）　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y0 = Math.max(3, Math.floor(lo)), y1 = Math.min(N - 4, Math.ceil(hi));
    const fn = typeof c === "function";
    for (let y = y0; y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i])), xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) px(x, y, fn ? c(x, y) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }

  function part(fn, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - thick), x1 = Math.min(N - 4, bx1 + thick);
    const y0 = Math.max(3, by0 - thick), y1 = Math.min(N - 4, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -thick; dy <= thick && !hit; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            if (dx * dx + dy * dy > thick * thick + 0.5) continue;
            const tx = x + dx, ty = y + dy;
            if (tx >= 0 && ty >= 0 && tx < N && ty < N && temp[ty * N + tx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pictorial open-book badge (no letters or text anywhere!)
  function drawBookEmblem(cx, cy) {
    rect(cx - 13, cy - 8, 27, 17, K);
    poly([[cx - 10, cy - 6], [cx, cy - 3], [cx, cy + 7], [cx - 10, cy + 4]], W);
    poly([[cx + 10, cy - 6], [cx, cy - 3], [cx, cy + 7], [cx + 10, cy + 4]], (x, y) => bayer(x, y) < 0.22 ? K : W);
    line(cx, cy - 3, cx, cy + 7, K, 1);
    line(cx - 7, cy - 2, cx - 3, cy - 1, K, 1);
    line(cx + 3, cy - 1, cx + 7, cy - 2, K, 1);
    line(cx - 7, cy + 1, cx - 3, cy + 2, K, 1);
  }

  function star(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(f) {
    main.fill(0);
    let flap = 0, bookU = -1;
    if (f < 22) {
      bookU = f / 22;
      if (f >= 4 && f < 11) flap = ease((f - 4) / 7);
      else if (f >= 11 && f < 19) flap = 1;
      else if (f >= 19) flap = 1 - ease((f - 19) / 3);
    } else if (f < 27) {
      flap = Math.sin((f - 22) / 5 * Math.PI) * 0.14;
    } else if (f >= 40) {
      bookU = -0.35 + (f - 40) / 8 * 0.35;
    }

    // 1. Sturdy deep-blue rounded steel return box body (3/4 view)
    part(() => {
      // Heavy steel plinth base
      poly([[34, 130], [105, 135], [128, 123], [57, 118]], (x, y) => bayer(x, y) < 0.32 ? K : W);
      poly([[34, 130], [105, 135], [105, 139], [34, 134]], (x, y) => bayer(x, y) < 0.65 ? K : W);
      poly([[105, 135], [128, 123], [128, 127], [105, 139]], K);
      rect(42, 131, 6, 2, W);
      rect(93, 135, 6, 2, W);

      // Right shaded cabinet side (deep cross-hatched steel)
      poly([[103, 50], [124, 41], [124, 123], [103, 132]], (x, y) => {
        if (x === 103 || x === 104) return K;
        const h = ((x + y) % 4 === 0) ? 0.24 : 0;
        const v = (y > 110) ? 0.2 : 0;
        return bayer(x, y) < (0.58 + h + v) ? K : W;
      });
      // Main front deep-blue cabinet face (smooth woodcut gradient)
      poly([[39, 45], [103, 50], [103, 132], [39, 127]], (x, y) => {
        if (x <= 43) return bayer(x, y) < 0.14 ? K : W;
        if (x <= 50 && y < 100) return bayer(x, y) < 0.30 ? K : W;
        const base = 0.44 + (x - 45) / 80 * 0.22 + (y > 118 ? 0.16 : 0);
        return bayer(x, y) < base ? K : W;
      });
      // Rounded dome metal top
      poly([[39, 45], [46, 27], [64, 20], [103, 25], [124, 41], [103, 50]], (x, y) => {
        if (y <= 26) return bayer(x, y) < 0.08 ? K : W;
        if (y <= 34) return bayer(x, y) < 0.22 ? K : W;
        return bayer(x, y) < (x > 96 ? 0.62 : 0.36) ? K : W;
      });
      line(44, 31, 67, 22, W, 2);
      line(46, 43, 100, 48, W, 2);

      // Recessed lower maintenance door seam
      rect(48, 84, 46, 37, K);
      rect(50, 86, 42, 33, (x, y) => bayer(x, y) < 0.48 ? K : W);
      line(50, 86, 91, 86, W, 1);
      line(50, 86, 50, 118, W, 1);
      // Cabinet handle latch & lock keyhole
      rect(83, 99, 5, 10, (x, y) => (x < 85 ? W : K));
      px(86, 105, K);
      // Rivet studs along base seam
      for (const rx of [44, 57, 71, 85, 99]) {
        px(rx, 123, W); px(rx + 1, 123, W);
        px(rx, 125, K); px(rx + 1, 125, K);
      }
      // Purely pictorial open-book emblem
      drawBookEmblem(70, 103);
    }, K, 2);

    // 2. Angled projecting red book-drop chute hood (bold diagonal engraving!)
    part(() => {
      // Shaded right flange
      poly([[85, 55], [99, 48], [99, 80], [85, 82]], (x, y) => {
        return (((x - y) % 3 + 3) % 3 === 0 || bayer(x, y) < 0.72) ? K : W;
      });
      // Slanted hood roof (bright crisp horizontal bevel)
      poly([[27, 50], [50, 29], [99, 48], [85, 55]], (x, y) => {
        if (y <= 35) return bayer(x, y) < 0.14 ? K : W;
        return (((x + y * 2) % 4 === 0) ? K : W);
      });
      // Front surround frame (distinctive dense angled hatch)
      poly([[27, 50], [85, 55], [85, 82], [27, 77]], (x, y) => {
        if (y <= 52) return W;
        if (y >= 77) return K;
        const hatch = (((x + y) % 4) === 0) ? 0.35 : 0;
        return bayer(x, y) < (0.34 + hatch) ? K : W;
      });
      // Dark interior chute cavity
      poly([[34, 55], [78, 59], [78, 75], [34, 71]], K);
      line(34, 71, 78, 75, W, 1);
      line(34, 73, 78, 77, K, 2);
    }, K, 2);

    // 3. Hinged silver deposit flap swinging upward/inward
    const fyBot = Math.round(71 - flap * 12);
    const fxOff = Math.round(flap * 6);
    part(() => {
      poly([
        [36, 57], [75, 59], [75 + fxOff, fyBot + 2], [36 + fxOff, fyBot]
      ], (x, y) => {
        if (y <= 59) return W;
        if (y >= fyBot) return K;
        return (x > 46 && x < 60) ? W : (bayer(x, y) < 0.18 ? K : W);
      });
      line(44 + Math.round(fxOff * 0.6), Math.max(59, fyBot - 2), 69 + Math.round(fxOff * 0.6), Math.max(61, fyBot), K, 1);
      // Small hinge pin studs
      rect(39, 57, 2, 2, W); px(40, 58, K);
      rect(71, 59, 2, 2, W); px(72, 60, K);
    }, K, 2);

    // 4. Hardcover book sliding smoothly inside chute mouth (clipped cleanly inside cavity!)
    if (bookU >= -0.35 && bookU <= 0.92) {
      const clipX = 67 - Math.round(Math.max(0, bookU - 0.35) * 14);
      const cx = 27 + bookU * 36;
      const cy = 75 - bookU * 13;
      if (clipX - (cx - 10) > 2) {
        part(() => {
          const bk = [
            [cx - 10, cy + 5], [cx + 14, cy - 7], [cx + 27, cy + 4], [cx + 4, cy + 16]
          ];
          poly(bk, (x, y) => {
            if (x > clipX) return 0;
            // Crisp bright cream page block on bottom/right edge
            if (y >= cy + 10 || (x > cx + 16 && y > cy)) return (y % 2 === 0 ? W : (bayer(x, y) < 0.25 ? K : W));
            // Dark textured cloth hardcover
            return y < cy ? (bayer(x, y) < 0.38 ? K : W) : (bayer(x, y) < 0.66 ? K : W);
          });
          // Spine ribbon accent inside cover
          const sx = Math.round(cx + 2), sy = Math.round(cy + 2);
          if (sx < clipX - 4) {
            line(sx, sy, sx + 4, sy - 2, W, 2);
          }
        }, K, 2);
      }
    }

    // 5. Crisp metal sheen twinkle on rounded top dome after flap snaps shut
    if (f >= 28 && f <= 35) {
      const r = [0, 3, 6, 8, 6, 3, 1, 0][f - 28];
      star(54, 31, r);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return public_book_drop_chute_mono;
}
]);
