window.pixelBatch("7211-mono",[
function(){
const throat_lozenge_blister_mono = (() => {
  // のどを潤すハーブトローチシート 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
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
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  // Transform helper for subtle 3/4 sheet tilt
  function xform(u, v, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Perspective tilt matches classic blister pack angle
    const px0 = u * 41 + v * 11;
    const py0 = -u * 7 + v * 46;
    return [cx + px0 * ca - py0 * sa, cy + px0 * sa + py0 * ca];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const ang = Math.sin(ph) * 0.055;
    const bob = Math.cos(ph * 2) * 1.6;
    const cx = 78, cy = 78 + bob;

    const cTL = xform(-1.05, -1.04, cx, cy, ang);
    const cTR = xform(1.05, -1.04, cx, cy, ang);
    const cBR = xform(1.05, 1.04, cx, cy, ang);
    const cBL = xform(-1.05, 1.04, cx, cy, ang);

    // 1. Thick extruded dark side edge beneath aluminum backing sheet
    const dOff = 6;
    part(() => {
      poly([
        [cTR[0], cTR[1]],
        [cTR[0] + dOff * 0.5, cTR[1] + dOff],
        [cBR[0] + dOff * 0.5, cBR[1] + dOff],
        [cBL[0] + dOff * 0.5, cBL[1] + dOff],
        [cBL[0], cBL[1]],
        [cBR[0], cBR[1]]
      ], (x, y) => ((x + y) % 3 === 0 ? K : dither(0.72, x, y)));
    }, K, 2);

    // 2. Brushed silver aluminum blister sheet with crisp embossed grid pattern
    part(() => {
      poly([cTL, cTR, cBR, cBL], (x, y) => {
        const u = (x - cx) / 60;
        const v = (y - cy) / 62;
        // Diagonal foil sheen across aluminum sheet
        const band = Math.abs(u * 0.75 + v * 0.45 - 0.15);
        const emboss = ((x + y) & 3) === 0 && ((x - y + 400) & 3) === 0;
        let d = 0.24 + u * 0.16 + v * 0.18;
        if (band < 0.22) d -= 0.16;
        if (emboss) d += 0.16;
        return dither(clamp(d, 0.03, 0.68), x, y);
      });
      // Sunlit crisp outer silver foil rims
      seg(cTL[0], cTL[1], cTR[0], cTR[1], W, 2);
      seg(cTL[0], cTL[1], cBL[0], cBL[1], W, 2);
      // Perforation tear notches down the middle seam
      const pTop = xform(0, -1.0, cx, cy, ang);
      const pBot = xform(0, 1.0, cx, cy, ang);
      for (let i = 1; i < 12; i += 2) {
        const t1 = i / 12, t2 = (i + 0.6) / 12;
        seg(
          pTop[0] + (pBot[0] - pTop[0]) * t1, pTop[1] + (pBot[1] - pTop[1]) * t1,
          pTop[0] + (pBot[0] - pTop[0]) * t2, pTop[1] + (pBot[1] - pTop[1]) * t2,
          K, 1
        );
      }
      // Subtle horizontal tear perforations between rows
      for (const rv of [-0.34, 0.34]) {
        const qL = xform(-0.98, rv, cx, cy, ang);
        const qR = xform(0.98, rv, cx, cy, ang);
        for (let i = 1; i < 10; i += 2) {
          const t1 = i / 10, t2 = (i + 0.5) / 10;
          seg(
            qL[0] + (qR[0] - qL[0]) * t1, qL[1] + (qR[1] - qL[1]) * t1,
            qL[0] + (qR[0] - qL[0]) * t2, qL[1] + (qR[1] - qL[1]) * t2,
            K, 1
          );
        }
      }
    }, K, 3);

    // 3. Six plump golden-amber lozenge drops nestled in raised blister pockets (2 cols x 3 rows)
    const activeIdx = Math.floor(f / 8) % 6;
    const activePhase = ((f % 8) / 8) * Math.PI;
    const glint = Math.sin(activePhase);

    const cols = [-0.52, 0.50];
    const rows = [-0.66, 0.0, 0.66];
    let idx = 0;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < cols.length; c++) {
        const [lx, ly] = xform(cols[c], rows[r], cx, cy, ang);
        const isHero = (r === 1 && c === 0);
        const sweep = ((f / 48 + idx * 0.16) % 1);
        const localShine = Math.abs(sweep - 0.5) < 0.14 ? 1 - Math.abs(sweep - 0.5) / 0.14 : 0;

        // Recessed shadow collar & clear plastic dome rim
        part(() => {
          oval(lx + 1.5, ly + 2.5, 15.5, 12.2, (x, y) => dither(0.68, x, y), ang - 0.18);
          oval(lx, ly, 15.0, 11.6, (x, y) => {
            const u = (x - lx) / 15, v = (y - ly) / 11.6;
            const d = Math.hypot(u, v);
            if (d > 0.8) return dither(0.14 + (u + v) * 0.25, x, y);
            const z = Math.sqrt(Math.max(0, 1 - d * d));
            const lit = clamp(-0.55 * u - 0.6 * v + 0.62 * z, 0, 1);
            // Richer amber lozenge dome contrast against bright silver foil
            let val = (isHero ? 0.54 : 0.62) - lit * 0.54 - localShine * 0.2;
            // Subtle inner curved specular crescent
            const spec = Math.hypot((u + 0.34) * 1.3, (v + 0.34) * 1.6);
            if (spec < 0.35) return W;
            // Engraved concentric amber dome sheen near lower rim
            if (v > 0.38 && d > 0.52 && d < 0.72) return W;
            return dither(clamp(val, 0.02, 0.9), x, y);
          }, ang - 0.18);
          // Crisp glossy dome highlight oval
          oval(lx - 4.5, ly - 4.0, 4.4, 2.3, W, -0.35);
          px(lx - 1, ly - 6, W);
        }, K, 2);

        if (idx === activeIdx && glint > 0.25) {
          sparkle(lx - 5, ly - 5, Math.round(2 + glint * 5));
        }
        idx++;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return throat_lozenge_blister_mono;
},
function(){
const brass_page_anchor_mono = (() => {
  // 開いた頁を押さえる錨型文鎮 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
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
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    const s = N;
    for (let y = y0; y <= y1; y++) {
      const row = y * s;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        if (temp[i - 1] || temp[i + 1] || temp[i - s] || temp[i + s] ||
            (t > 1 && (temp[i - 2] || temp[i + 2] || temp[i - 2 * s] || temp[i + 2 * s] ||
                       temp[i - s - 1] || temp[i - s + 1] || temp[i + s - 1] || temp[i + s + 1]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.065; // weighty brass pendulum sway
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pxPivot = 78, pyPivot = 34;
    const shinePos = ((f % 48) / 48) * 180 - 90;

    function rot(x, y) {
      const dx = x - pxPivot, dy = y - pyPivot;
      return [pxPivot + dx * ca - dy * sa, pyPivot + dx * sa + dy * ca];
    }
    function brassTone(x, y, nx, ny) {
      // Classic engraved cast brass: strong left highlight, crisp mid-tone, deep dark shadow edge
      let d = 0.28 + nx * 0.34 + ny * 0.22;
      const sh = Math.abs((x - pxPivot) * 0.7 + (y - 84) * 0.65 - shinePos);
      if (sh < 8) return W;
      if (sh < 13 && bayer(x, y) < 0.4) return W;
      // Subtle cast-brass grain stipple
      if (nx > 0.35 && ((x + y) % 4 === 0)) return K;
      return dither(clamp(d, 0.03, 0.88), x, y);
    }

    // Fast ring-band polygon helper (avoids dozens of overlapping oval stamps!)
    function arcBand(cx0, cy0, rIn, rOut, a0, a1, steps, ox, oy, fill) {
      const outer = [], inner = [];
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * (i / steps);
        const ca2 = Math.cos(a), sa2 = Math.sin(a);
        const pOut = rot(cx0 + ca2 * rOut, cy0 + sa2 * rOut);
        const pIn = rot(cx0 + ca2 * rIn, cy0 + sa2 * rIn);
        outer.push([pOut[0] + ox, pOut[1] + oy]);
        inner.unshift([pIn[0] + ox, pIn[1] + oy]);
      }
      poly(outer.concat(inner), fill);
    }

    // 1. Extruded cast brass shadow layer (slight 3/4 depth thickness shifted +4,+3)
    part(() => {
      arcBand(78, 30, 5.4, 13.4, 0, Math.PI * 2, 20, 4, 3, K);
      const shTop = rot(78, 40), shBot = rot(78, 125);
      seg(shTop[0] + 4, shTop[1] + 3, shBot[0] + 4, shBot[1] + 3, dither(0.76, 40, 40), 14);
      arcBand(78, 86, 35.5, 52.5, Math.PI * 0.14, Math.PI * 0.86, 20, 4, 3, (x, y) => dither(0.78, x, y));
    }, K, 2);

    // 2. Main heavy sculpted brass anchor front face
    part(() => {
      // Top shackle ring
      const rc = rot(78, 29);
      arcBand(78, 29, 5.2, 13.8, 0, Math.PI * 2, 22, 0, 0, (x, y) => {
        const nx = (x - rc[0]) / 13, ny = (y - rc[1]) / 13;
        return brassTone(x, y, nx * 0.8, ny * 0.6);
      });
      // Vertical tapered shank
      const sPts = [
        rot(71, 38), rot(85, 38),
        rot(88, 112), rot(78, 131), rot(68, 112)
      ];
      poly(sPts, (x, y) => {
        const dx = (x - rc[0]) / 10;
        return brassTone(x, y, dx, (y - 80) / 80);
      });
      // Center raised brass spine ridge along shank
      const spT = rot(75, 44), spB = rot(75, 114);
      seg(spT[0], spT[1], spB[0], spB[1], W, 3);
      // Lower crown point bevel
      const cL = rot(70, 116), cP = rot(78, 131), cR = rot(86, 116);
      seg(cL[0], cL[1], cP[0], cP[1], W, 2);
      seg(cP[0], cP[1], cR[0], cR[1], K, 2);

      // Horizontal stock crossbar + ball finials
      const bL = rot(48, 52), bR = rot(108, 52);
      seg(bL[0], bL[1], bR[0], bR[1], (x, y) => brassTone(x, y, (x - rc[0]) / 35, (y - bL[1]) / 10), 11);
      seg(bL[0] + 4, bL[1] - 3, bR[0] - 4, bR[1] - 3, W, 2);
      for (const bp of [bL, bR]) {
        oval(bp[0], bp[1], 7.8, 7.8, (x, y) => {
          const u = (x - bp[0]) / 7.8, v = (y - bp[1]) / 7.8;
          const lit = clamp(-0.5 * u - 0.55 * v + 0.65, 0, 1);
          return dither(0.72 - lit * 0.68, x, y);
        });
        oval(bp[0] - 2.5, bp[1] - 2.5, 2.2, 2.2, W);
      }

      // Sweeping symmetrical curved anchor arms (clean smooth polygon ring!)
      arcBand(78, 86, 35.0, 54.0, Math.PI * 0.14, Math.PI * 0.86, 22, 0, 0, (x, y) => {
        const dx = (x - rc[0]) / 46, dy = (y - 98) / 36;
        return brassTone(x, y, dx * 0.55, dy * 0.65);
      });
      // Crisp bright inner curve rim highlight on arms
      for (let i = 2; i <= 28; i++) {
        const t = i / 32;
        const ang = Math.PI * 0.14 + t * Math.PI * 0.72;
        const p = rot(78 + Math.cos(ang) * 38.5, 86 + Math.sin(ang) * 34.5);
        px(p[0], p[1], W);
        px(p[0], p[1] - 1, W);
      }

      // Sharp pointed triangular flukes at both arm tips!
      const lTip = rot(27, 81), lOut = rot(25, 103), lIn = rot(47, 94);
      poly([lTip, lOut, lIn], (x, y) => brassTone(x, y, (x - 36) / 14, (y - 92) / 14));
      seg(lTip[0], lTip[1], lOut[0], lOut[1], W, 2);

      const rTip = rot(129, 81), rOut = rot(131, 103), rIn = rot(109, 94);
      poly([rTip, rOut, rIn], (x, y) => brassTone(x, y, (x - 120) / 14, (y - 92) / 14));
      seg(rTip[0], rTip[1], rIn[0], rIn[1], W, 2);

      // Decorative collar band below stock bar
      const colL = rot(68, 60), colR = rot(88, 60);
      seg(colL[0], colL[1], colR[0], colR[1], K, 3);
      seg(colL[0] + 2, colL[1] - 2, colR[0] - 2, colR[1] - 2, W, 2);
    }, K, 3);

    // 3. Crisp gleam stars pulsing near left & right fluke crests
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + Math.PI));
    const lp = rot(36, 86);
    const rp = rot(120, 86);
    sparkle(lp[0], lp[1], Math.round(2 + g1 * 6));
    sparkle(rp[0], rp[1], Math.round(2 + g2 * 5));
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_page_anchor_mono;
},
function(){
const cloisonne_floral_egg_mono = (() => {
  // 七宝焼きの花模様エッグ飾り 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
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
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function eggHalfW(y) {
    // Classic smooth Fabergé ovoid curve: gently rounded top, fuller lower belly, zero sharp point!
    const t = clamp((y - 18) / 86, 0, 1);
    const u = t * 2 - 1;
    return Math.sqrt(Math.max(0, 1 - u * u)) * (30.5 + 4.8 * u);
  }

  // Static cloisonné egg & 3-legged brass tripod stand cached once!
  const baseBuf = new Uint32Array(N * N);
  {
    main.fill(0);
    const cx = 78;

    // 1. Rear cradle ring & 3 curved brass tripod legs with round ball feet
    part(() => {
      // Cradle cup holding egg bottom
      oval(cx, 102, 26, 7.5, (x, y) => dither(0.28 + (y - 95) * 0.03, x, y));
      // Center vertical leg
      seg(cx, 105, cx, 134, (x, y) => (x < cx ? W : dither(0.55, x, y)), 6);
      oval(cx, 135, 5.5, 5.5, (x, y) => dither(x < cx ? 0.14 : 0.6, x, y));
      // Left S-curved brass leg
      seg(cx - 14, 103, cx - 26, 118, (x, y) => dither(0.32, x, y), 6);
      seg(cx - 26, 118, cx - 32, 133, (x, y) => dither(0.38, x, y), 5);
      oval(cx - 33, 134, 5.5, 5.5, (x, y) => dither(y < 133 ? 0.12 : 0.64, x, y));
      // Right S-curved brass leg
      seg(cx + 14, 103, cx + 26, 118, (x, y) => dither(0.54, x, y), 6);
      seg(cx + 26, 118, cx + 32, 133, (x, y) => dither(0.58, x, y), 5);
      oval(cx + 33, 134, 5.5, 5.5, (x, y) => dither(y < 133 ? 0.2 : 0.72, x, y));
      // Bright brass highlight ticks
      seg(cx - 15, 104, cx - 25, 116, W, 1);
      seg(cx - 2, 106, cx - 2, 131, W, 1);
    }, K, 3);

    // 2. Deep lapis-indigo glazed egg body with razor-sharp white gold-wire cloisonné floral filigree!
    part(() => {
      for (let y = 18; y <= 104; y++) {
        const hw = eggHalfW(y);
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          const v = (y - 61) / 43;
          // Deep luminous lapis enamel rendered with rich woodcut cross-hatching
          let d = 0.76 + u * 0.12 + v * 0.08;
          // Glossy curved ceramic sheen on upper-left cheek
          const spec = Math.hypot((u + 0.34) * 1.1, (v + 0.38) * 1.3);
          if (spec < 0.28) px(x, y, W);
          else if (Math.abs(y - 62) < 5) {
            // Equatorial gold-wire lattice belt!
            const diam = Math.abs(((x - cx) + (y - 62) * 1.8 + 100) % 10 - 5);
            const diam2 = Math.abs(((x - cx) - (y - 62) * 1.8 + 100) % 10 - 5);
            px(x, y, (diam < 1.1 || diam2 < 1.1 || Math.abs(y - 62) >= 4) ? W : K);
          } else if (y < 29 || y > 93) {
            // Scalloped gold crown & base filigree collars
            const sc = Math.abs(((x - cx) * 0.8 + 60) % 8 - 4);
            px(x, y, (y === 28 || y === 94 || sc < 1.2) ? W : dither(0.68, x, y));
          } else {
            const cross = ((x + y) % 3 === 0) || ((x - y + 400) % 5 === 0);
            px(x, y, cross ? K : dither(clamp(d, 0.55, 0.92), x, y));
          }
        }
      }

      // Delicate white cloisonné floral medallions painted atop the deep dark glaze!
      function cloisonneFlower(fx, fy, r, petals) {
        for (let i = 0; i < petals; i++) {
          const a = (i / petals) * Math.PI * 2;
          const px0 = fx + Math.cos(a) * r * 0.65;
          const py0 = fy + Math.sin(a) * r * 0.65;
          oval(px0, py0, r * 0.36, r * 0.32, W);
          oval(px0, py0, r * 0.16, r * 0.14, dither(0.45, Math.round(px0), Math.round(py0)));
        }
        oval(fx, fy, r * 0.28, r * 0.28, K);
        oval(fx, fy, r * 0.15, r * 0.15, W);
      }
      // Fine scroll vines
      seg(cx - 18, 46, cx + 18, 46, W, 1);
      seg(cx - 20, 78, cx + 20, 78, W, 1);
      seg(cx - 12, 34, cx - 22, 50, W, 1);
      seg(cx + 12, 34, cx + 22, 50, W, 1);
      // Central radiant flower & flanking floral blossoms
      cloisonneFlower(cx, 44, 11, 5);
      cloisonneFlower(cx - 16, 79, 8.5, 5);
      cloisonneFlower(cx + 16, 79, 8.5, 5);
      // Small lower center medallion + white wire dots
      oval(cx, 81, 4.5, 4.5, W);
      oval(cx, 81, 2.0, 2.0, K);
      for (const [dx, dy] of [[-16, 39], [16, 39], [-24, 54], [24, 54], [-5, 72], [5, 72]]) {
        px(cx + dx, dy, W); px(cx + dx + 1, dy, W);
      }
      // Crisp top finial brass bead
      oval(cx, 17, 4.2, 3.8, (x, y) => (x < cx ? W : dither(0.55, x, y)));
    }, K, 3);

    baseBuf.set(main);
  }

  function render(f) {
    main.set(baseBuf);
    const ph = (f / 48) * Math.PI * 2;
    const cx = 78;
    // Smooth drifting glaze shimmer band sweeping gracefully across the ovoid surface!
    const sweepX = cx - 38 + ((f % 48) / 48) * 76;
    for (let y = 26; y <= 98; y++) {
      const hw = eggHalfW(y);
      const xStart = Math.ceil(cx - hw + 4);
      const xEnd = Math.floor(cx + hw - 4);
      for (let x = xStart; x <= xEnd; x++) {
        const band = Math.abs((x - sweepX) + (y - 60) * 0.32);
        if (band < 2.2) {
          const i = y * N + x;
          if (main[i] === K && bayer(x, y) < 0.72) main[i] = W;
        }
      }
    }
    const g1 = Math.max(0, Math.sin(ph * 2));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const g3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    // Shimmering sparkles dancing across the fine gold cloisonné wires!
    sparkle(60, 40, Math.round(2 + g1 * 6));
    sparkle(96, 62, Math.round(1 + g2 * 5));
    sparkle(78, 28, Math.round(1 + g3 * 4));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloisonne_floral_egg_mono;
},
function(){
const waxed_canvas_field_coat_mono = (() => {
  // 太畝襟の深緑フィールドコート 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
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
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function canvasFill(cx, baseLight) {
    return (x, y) => {
      const u = (x - cx) / 56;
      const v = (y - 36) / 100;
      // Waxed olive canvas texture: crisp cross-grain woodcut weave + sunlit left folds
      const weave = ((x + y) % 5 === 0) ? 0.14 : 0;
      const cross = (u > 0.2 && (x - y + 400) % 6 === 0) ? 0.12 : 0;
      let d = baseLight + u * 0.18 + v * 0.12 + weave + cross;
      return dither(clamp(d, 0.12, 0.85), x, y);
    };
  }

  function drawPocket(px0, py0, pw, ph, snapBright) {
    part(() => {
      // Gusseted pocket pouch
      rect(px0, py0 + 8, pw, ph - 8, (x, y) => {
        const v = (y - py0) / ph;
        return dither(0.42 + v * 0.18 + ((x + y) % 5 === 0 ? 0.12 : 0), x, y);
      });
      // Center box pleat crease
      seg(px0 + pw * 0.5, py0 + 10, px0 + pw * 0.5, py0 + ph - 3, K, 1);
      // Pocket top flap
      poly([
        [px0 - 1, py0],
        [px0 + pw + 1, py0],
        [px0 + pw + 1, py0 + 10],
        [px0 + pw * 0.5, py0 + 13],
        [px0 - 1, py0 + 10]
      ], (x, y) => {
        if (y < py0 + 3) return W;
        return dither(0.32 + (y - py0) * 0.02, x, y);
      });
      // Gleaming brass snap button on flap center
      const sx = px0 + pw * 0.5, sy = py0 + 8;
      oval(sx, sy, 3.0, 3.0, snapBright ? W : dither(0.28, Math.round(sx), Math.round(sy)));
      if (!snapBright) px(sx - 1, sy - 1, W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    const cx = 78;
    const activeSnap = Math.floor(f / 10) % 5;

    // 1. Left & right sleeves with subtle wind sway and waxed elbow creases
    part(() => {
      poly([
        [cx - 32, 38],
        [cx - 48 - sway * 0.3, 56],
        [cx - 56 - sway, 108],
        [cx - 36 - sway, 114],
        [cx - 30, 74]
      ], canvasFill(cx - 26, 0.48));
      // Sunlit outer shoulder crease highlight
      seg(cx - 34, 42, cx - 53 - sway, 104, W, 2);
      // Elbow wrinkle ticks
      seg(cx - 48, 76, cx - 36, 78, K, 1);
      seg(cx - 46, 80, cx - 38, 82, W, 1);
      // Dark cuff band
      seg(cx - 54 - sway, 106, cx - 37 - sway, 112, K, 3);
    }, K, 3);

    part(() => {
      poly([
        [cx + 32, 38],
        [cx + 48 - sway * 0.3, 56],
        [cx + 56 - sway, 108],
        [cx + 36 - sway, 114],
        [cx + 30, 74]
      ], canvasFill(cx - 6, 0.56));
      seg(cx + 32, 42, cx + 52 - sway, 102, dither(0.68, 110, 60), 2);
      seg(cx + 38, 76, cx + 48, 78, K, 1);
      seg(cx + 39, 80, cx + 47, 82, W, 1);
      seg(cx + 37 - sway, 112, cx + 54 - sway, 106, K, 3);
    }, K, 3);

    // 2. Main waxed canvas coat torso with swaying hem & vertical light folds
    part(() => {
      poly([
        [cx - 34, 38],
        [cx + 34, 38],
        [cx + 36 + sway * 0.4, 92],
        [cx + 40 + sway, 134],
        [cx - 40 + sway, 134],
        [cx - 36 + sway * 0.4, 92]
      ], canvasFill(cx, 0.46));
      // Vertical waxed sheen pleats framing torso
      seg(cx - 28, 42, cx - 32 + sway, 128, W, 2);
      seg(cx - 38 + sway, 131, cx + 38 + sway, 131, K, 2);
      // Waist drawstring tunnel ridge
      seg(cx - 34 + sway * 0.4, 88, cx + 34 + sway * 0.4, 88, K, 2);
      seg(cx - 34 + sway * 0.4, 90, cx + 34 + sway * 0.4, 90, W, 1);
    }, K, 3);

    // 3. Central storm-flap placket with gleaming metallic snap buttons
    part(() => {
      rect(cx - 7, 46, 14, 88, (x, y) => {
        if (x === cx - 6) return W;
        return dither(0.38 + (y - 46) * 0.002, x, y);
      });
      for (let i = 0; i < 4; i++) {
        const sy = 56 + i * 21;
        const bright = (i === activeSnap);
        oval(cx, sy, 3.6, 3.6, bright ? W : dither(0.28, cx, sy));
        if (bright) {
          seg(cx - 6, sy, cx + 6, sy, W, 1);
          seg(cx, sy - 6, cx, sy + 6, W, 1);
        } else {
          px(cx - 1, sy - 1, W);
        }
      }
    }, K, 2);

    // 4. Four signature gusseted flap pockets (2 chest, 2 large hip)!
    const flash = (activeSnap === 4);
    drawPocket(cx - 31, 56, 20, 22, flash);
    drawPocket(cx + 11, 56, 20, 22, false);
    drawPocket(cx - 33 + Math.round(sway * 0.5), 96, 22, 27, false);
    drawPocket(cx + 11 + Math.round(sway * 0.5), 96, 22, 27, flash);

    // 5. Bold thick wide-wale corduroy collar folded up at neckline!
    part(() => {
      // Back inner neck shadow
      poly([[cx - 18, 22], [cx + 18, 22], [cx + 22, 44], [cx - 22, 44]], (x, y) => dither(0.84, x, y));
      // Folded left & right corduroy lapels with thick unmistakable vertical wales
      poly([
        [cx - 22, 24],
        [cx - 4, 34],
        [cx - 8, 52],
        [cx - 28, 42]
      ], (x, y) => {
        const wale = Math.abs((x * 0.9 + y * 0.15) % 5);
        return wale < 2.2 ? K : dither(0.18, x, y);
      });
      poly([
        [cx + 22, 24],
        [cx + 4, 34],
        [cx + 8, 52],
        [cx + 28, 42]
      ], (x, y) => {
        const wale = Math.abs((x * 0.9 - y * 0.15) % 5);
        return wale < 2.4 ? K : dither(0.28, x, y);
      });
      // Sunlit upper collar lip
      seg(cx - 21, 25, cx - 5, 35, W, 2);
      seg(cx + 21, 25, cx + 5, 35, W, 2);
    }, K, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waxed_canvas_field_coat_mono;
},
function(){
const cobbler_stitching_awl_mono = (() => {
  // 太糸を巻いた靴職人の縫い千枚通し 12fps・48コマ
  const N = 156;
  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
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
  function dither(v, x, y) { return bayer(x, y) < v ? K : W; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5 + 0.1, (w - 1) * 0.5 + 0.1, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(6, bx0 - t), y0 = Math.max(6, by0 - t);
    const x1 = Math.min(N - 7, bx1 + t), y1 = Math.min(N - 7, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -t; dy <= t && !hit; dy++) {
          for (let dx = -t; dx <= t; dx++) {
            if (dx * dx + dy * dy <= t * t + 0.4) {
              const nx = x + dx, ny = y + dy;
              if (nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1 && temp[ny * N + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.28));
      oval(cx, cy, k, k, W);
    }, K, 2);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Authentic cobbler stitching thrust: continuous 48-frame sewing plunge & taut snap
    const thrust = Math.pow(0.5 - 0.5 * Math.cos(ph), 1.35) * 11.5;
    const tx = -thrust * 0.52;
    const ty = thrust * 0.85;
    const slack = (1 - thrust / 11.5) * 15.0;
    const glintPos = ((f % 48) / 48) * 34;

    // 1. Thick curved white waxed thread trailing out from bobbin -> needle eye -> loop
    part(() => {
      const startX = 110 + tx * 0.35;
      const startY = 86 + ty * 0.35;
      const eyeX = 32 + tx;
      const eyeY = 104 + ty;
      const midX = 76 + tx * 0.4;
      const midY = 128 + slack;
      // Smooth quadratic curve from spool bottom, dipping, then snapping taut!
      let qx = startX, qy = startY;
      for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        const u = 1 - t;
        const nx = u * u * startX + 2 * u * t * midX + t * t * eyeX;
        const ny = u * u * startY + 2 * u * t * midY + t * t * eyeY;
        seg(qx, qy, nx, ny, W, 5);
        qx = nx; qy = ny;
      }
      // Tail loose end looping gracefully off bottom-right
      seg(eyeX, eyeY, eyeX + 12, eyeY + 14, W, 4);
      seg(eyeX + 12, eyeY + 14, 62, 134 - slack * 0.3, W, 4);
    }, K, 2);

    // 2. Side-mounted wooden bobbin bracket + spool wrapped with bright waxed thread!
    const spX = 106 + tx * 0.3;
    const spY = 76 + ty * 0.3;
    part(() => {
      // Metal bracket arm connecting shaft collar to side spool
      seg(74 + tx * 0.65, 68 + ty * 0.65, spX, spY, (x, y) => dither(0.45, x, y), 6);
      // Bottom wooden flange disc
      oval(spX, spY + 18, 22, 8.5, (x, y) => dither(0.42 + (x - spX) * 0.015, x, y));
      // Thick white waxed thread drum with crisp winding rings
      poly([
        [spX - 16, spY - 12],
        [spX + 16, spY - 12],
        [spX + 16, spY + 16],
        [spX - 16, spY + 16]
      ], (x, y) => {
        const u = (x - spX) / 16;
        const ridge = ((y + Math.round(thrust)) % 5 === 0);
        if (ridge) return dither(0.45, x, y);
        return dither(clamp(0.06 + Math.max(0, u) * 0.25, 0.02, 0.45), x, y);
      });
      // Top wooden flange disc
      oval(spX, spY - 12, 22, 8.5, (x, y) => {
        const u = (x - spX) / 22;
        return dither(0.24 + u * 0.28, x, y);
      });
      oval(spX, spY - 12, 6, 2.5, K);
      // Crisp sunlit lip on flange
      seg(spX - 18, spY - 14, spX + 4, spY - 18, W, 2);
    }, K, 3);

    // 3. Sharp steel needle shaft + eye groove angled bottom-left
    const tipX = 22 + tx;
    const tipY = 114 + ty;
    const ferX = 64 + tx;
    const ferY = 74 + ty;
    part(() => {
      poly([
        [tipX, tipY],
        [ferX - 4, ferY - 4],
        [ferX + 4, ferY + 4]
      ], (x, y) => {
        const cross = (x - tipX) * 0.7 - (tipY - y) * 0.7;
        return cross < 0 ? W : dither(0.56, x, y);
      });
      // Bright razor bevel highlight along upper needle edge + sweeping glint
      seg(tipX + 2, tipY - 2, ferX - 2, ferY - 2, W, 2);
      const gx = tipX + glintPos * 1.1;
      const gy = tipY - glintPos * 1.05;
      seg(gx - 2, gy - 2, gx + 2, gy + 2, W, 2);
      // Needle eye near tip
      oval(tipX + 12, tipY - 10, 3.4, 2.0, K, -0.78);
    }, K, 2);

    // 4. Brass knurled locking ferrule collar
    part(() => {
      poly([
        [ferX - 10, ferY - 10],
        [ferX + 4, ferY - 22],
        [ferX + 18, ferY - 8],
        [ferX + 6, ferY + 6]
      ], (x, y) => {
        const knurl = ((x + y) % 4 === 0);
        if (knurl && x > ferX) return K;
        return dither(0.18 + (y - (ferY - 18)) * 0.02, x, y);
      });
      seg(ferX - 5, ferY - 10, ferX + 4, ferY - 19, W, 2);
    }, K, 2);

    // 5. Plump turned wooden handle (classic woodcut curved grain shading!)
    const hcx = 92 + tx;
    const hcy = 44 + ty;
    part(() => {
      oval(hcx, hcy, 34, 21, (x, y) => {
        const dx = x - hcx, dy = y - hcy;
        const ca = Math.cos(0.75), sa = Math.sin(0.75);
        const u = (dx * ca - dy * sa) / 34;
        const v = (dx * sa + dy * ca) / 21;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(-0.35 * u - 0.65 * v + 0.65 * z, 0, 1);
        // Wood lathe grain rings curving around turned pear handle!
        const grain = Math.sin(v * 14 + Math.sin(u * 4) * 1.4);
        let d = 0.62 - lit * 0.56;
        if (grain > 0.65) d += 0.22;
        if (v < -0.58 && u < 0.3) return W;
        return dither(clamp(d, 0.04, 0.88), x, y);
      }, -0.78);
      // Crisp sunlit wooden dome streak
      seg(hcx - 16, hcy - 2, hcx + 8, hcy - 18, W, 3);
      // Turned brass end-cap rivet at handle crown
      oval(hcx + 21, hcy - 17, 5.5, 5.5, (x, y) => dither(x < hcx + 21 ? 0.12 : 0.62, x, y));
    }, K, 3);

    // 6. Sharp piercing glint sparkle at needle tip on full poke!
    if (thrust > 4.5) {
      sparkle(tipX, tipY, Math.round(2 + (thrust - 4.5) * 0.9));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbler_stitching_awl_mono;
},
function(){
const chinese_yueqin_lute_mono = (() => {
  // 満月のように丸い中国の月琴 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    const m = (((x * dx + y * dy) % gap) + gap) % gap;
    return m < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Static woodcut body cached once
  const cx = 78, cy = 94;
  main.fill(0);

  // Tuning pegs (4 carved pegs flanking upper pegbox)
  const pegs = [
    { y: 31, dir: -1, len: 14 },
    { y: 40, dir: -1, len: 17 },
    { y: 31, dir: 1, len: 17 },
    { y: 40, dir: 1, len: 14 }
  ];
  for (const p of pegs) {
    part(() => {
      const x0 = cx + p.dir * 8;
      const x1 = cx + p.dir * (8 + p.len);
      const lo = Math.min(x0, x1), w = Math.abs(x1 - x0);
      rect(lo, p.y - 2, w, 5, (x, y) => y < p.y ? W : (y === p.y ? ink(0.35, x, y) : K));
      oval(x1, p.y, 4.2, 5.2, (x, y) => {
        const u = (x - x1) / 4.2, v = (y - p.y) / 5.2;
        if (u < -0.15 && v < -0.25) return W;
        return ink(0.58 + u * 0.25 + v * 0.3, x, y);
      });
      px(x1 - p.dir, p.y - 2, W);
    }, K, 2);
  }

  // Short neck & carved pegbox with dark ebony fingerboard & brass frets
  part(() => {
    poly([[cx - 9, 22], [cx + 9, 22], [cx + 8, 57], [cx - 8, 57]], (x, y) => {
      const u = (x - cx) / 9;
      if (y <= 43) {
        // Red-lacquered pegbox (medium-rich engraved woodcut value)
        if (u < -0.55) return W;
        if (u < -0.25) return ink(0.28, x, y);
        return ink(0.56 + u * 0.32, x, y);
      }
      // Ebony upper neck with tight diagonal grain
      if (u < -0.5) return ink(0.35, x, y);
      return hatch(x, y, 3, 1, 1, 2) === K || bay(x, y) < 0.72 ? K : W;
    });
    // Ornamental crown cap
    oval(cx, 22, 9.5, 4.0, (x, y) => y < 21 ? W : ink(0.45 + (x - cx) * 0.04, x, y));
    seg(cx - 5, 20, cx + 1, 20, W, 1);
    // Brass slot along pegbox
    rect(cx - 2, 27, 4, 15, K);
    rect(cx - 1, 28, 2, 13, (x, y) => (y % 4 === 0 ? W : K));
    // Frets
    for (const fy of [45, 50, 55]) {
      rect(cx - 8, fy, 16, 2, W);
      rect(cx - 8, fy + 2, 16, 1, K);
    }
  }, K, 2);

  // Thick round side wall (drop depth bevel)
  part(() => {
    oval(cx, cy + 4, 42.5, 40.5, (x, y) => {
      const u = (x - cx) / 42.5, v = (y - (cy + 4)) / 40.5;
      const d = 0.55 + u * 0.25 + v * 0.35;
      if (u > 0.3 || v > 0.5) return hatch(x, y, 3, 1, -1, 2) === K ? K : ink(d, x, y);
      return ink(d - 0.12, x, y);
    });
  }, K, 3);

  // Full-moon pale wood soundboard (luminous white-biased woodcut with fine vertical grain)
  part(() => {
    oval(cx, cy, 40.2, 38.5, (x, y) => {
      const u = (x - cx) / 40.2, v = (y - cy) / 38.5;
      const r = Math.hypot(u, v);
      // Warm pale wood lighting from top-left
      let d = 0.04 + Math.max(0, u * 0.18 + v * 0.20) + Math.max(0, r - 0.68) * 0.58;
      // Subtle vertical wood grain engraved lines
      const wave = Math.sin(y * 0.08 + Math.sin(x * 0.12) * 0.7) * 1.4;
      if (((Math.round(x + wave)) % 9 === 0) && r < 0.88 && bay(x, y) < 0.55) d += 0.38;
      if (r > 0.78 && (u + v > 0.15)) {
        // Curved engraving shade on lower-right rim
        const h = hatch(x, y, 4, 1, 1, 1) === K;
        if (h) d += 0.28;
      }
      return ink(d, x, y);
    });

    // Double concentric decorative binding rings
    for (let a = 0; a < 240; a++) {
      const t = a * Math.PI * 2 / 240;
      const rx1 = cx + Math.cos(t) * 36.8, ry1 = cy + Math.sin(t) * 35.2;
      const rx2 = cx + Math.cos(t) * 34.4, ry2 = cy + Math.sin(t) * 33.0;
      px(rx1, ry1, K);
      if (a % 2 === 0 || (t > 0.2 && t < 2.6)) px(rx2, ry2, K);
      const rx3 = cx + Math.cos(t) * 33.3, ry3 = cy + Math.sin(t) * 31.9;
      if (t > 2.8 && t < 4.7) px(rx3, ry3, W);
    }

    // Crisp sunlit white crescent highlight upper-left
    for (let i = 0; i < 42; i++) {
      const t = Math.PI * 0.94 + i * 0.025;
      seg(cx + Math.cos(t) * 30.8, cy + Math.sin(t) * 29.5,
          cx + Math.cos(t) * 32.5, cy + Math.sin(t) * 31.1, W, 1);
    }

    // Bottom endpin clasp
    rect(cx - 5, cy + 34, 10, 5, (x, y) => y < cy + 36 ? W : K);
    rect(cx - 5, cy + 34, 10, 1, K);
    seg(cx, cy + 34, cx, cy + 38, K);
  }, K, 2);

  // Ornate central rosette medallion (dark ink ring + 8 carved petals + inner scrollwork)
  const rcy = cy - 3;
  part(() => {
    oval(cx, rcy, 21.8, 20.8, (x, y) => {
      const dx = (x - cx) / 21.8, dy = (y - rcy) / 20.8;
      const r = Math.hypot(dx, dy);
      if (r > 0.88) return K;
      if (r > 0.78) return (Math.round(Math.atan2(dy, dx) * 16) & 1) ? W : K;
      return ink(0.62 + dx * 0.22 + dy * 0.22, x, y);
    });
    // Dark inner field
    oval(cx, rcy, 15.8, 15.0, (x, y) => {
      const dx = (x - cx) / 15.8, dy = (y - rcy) / 15.0;
      return ink(0.84 + dx * 0.1 + dy * 0.1, x, y);
    });
    // 8 crisp white/shaded plum blossom petals
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.12;
      const bx = cx + Math.cos(a) * 10.2, by = rcy + Math.sin(a) * 9.7;
      oval(bx, by, 4.1, 3.8, (x, y) => {
        const u = (x - bx) / 4.1, v = (y - by) / 3.8;
        if (Math.hypot(u, v) > 0.82) return K;
        if (k % 2 === 0) return ink(0.14 + (u + v) * 0.2, x, y);
        return ink(0.32 + (u + v) * 0.2, x, y);
      });
      px(bx - 1, by - 1, W);
    }
    // Delicate inner cross petals & center jewel
    oval(cx, rcy, 5.5, 5.2, K);
    oval(cx, rcy, 3.4, 3.2, (x, y) => (x < cx && y < rcy ? W : ink(0.25, x, y)));
    px(cx, rcy, K);
  }, K, 2);

  // Lower fingerboard extension bridging neck to body
  part(() => {
    rect(cx - 8, 56, 16, 14, (x, y) => {
      if (x < cx - 5) return W;
      return hatch(x, y, 3, 1, 1, 2) === K ? K : ink(0.65, x, y);
    });
    for (const fy of [61, 66]) {
      rect(cx - 8, fy, 16, 2, W);
      rect(cx - 8, fy + 2, 16, 1, K);
    }
  }, K, 2);

  // Carved bridge at lower soundboard
  part(() => {
    poly([[cx - 17, 116], [cx + 17, 116], [cx + 20, 124], [cx - 20, 124]], (x, y) => {
      if (y === 116) return K;
      if (y <= 118) return W;
      if (y >= 123) return K;
      return hatch(x, y, 4, 1, -1, 2) === K ? K : ink(0.45, x, y);
    });
    // Bridge trim notches
    rect(cx - 12, 119, 24, 2, W);
    for (let x = cx - 10; x <= cx + 10; x += 5) rect(x, 119, 2, 2, K);
  }, K, 2);

  base.set(main);

  function drawStar(sx, sy, r) {
    if (r < 2) return;
    const x0 = Math.round(sx), y0 = Math.round(sy);
    // Crisp black halo
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
      px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
    }
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) px(x0 + i, y0 + j, K);
      }
    }
    for (let i = -r; i <= r; i++) {
      px(x0 + i, y0, W); px(x0, y0 + i, W);
    }
    px(x0 - 1, y0 - 1, W); px(x0 + 1, y0 + 1, W);
  }

  function drawNote(nx, ny, sz, kind) {
    const ox = Math.round(nx), oy = Math.round(ny);
    part(() => {
      if (sz === 1) {
        oval(ox, oy, 2.8, 2.2, W);
        px(ox, oy, K);
      } else if (kind === 0) {
        oval(ox, oy, 4.8, 3.6, (x, y) => y < oy ? W : ink(0.35, x, y));
        rect(ox + 3, oy - 13, 3, 13, K);
        rect(ox + 4, oy - 12, 1, 10, W);
        poly([[ox + 4, oy - 13], [ox + 11, oy - 9], [ox + 10, oy - 5], [ox + 4, oy - 9]], K);
        seg(ox + 5, oy - 11, ox + 9, oy - 8, W);
      } else {
        oval(ox, oy, 4.2, 3.2, (x, y) => y < oy ? W : ink(0.35, x, y));
        oval(ox + 11, oy - 2, 4.2, 3.2, (x, y) => y < oy - 2 ? W : ink(0.35, x, y));
        rect(ox + 2, oy - 13, 3, 13, K);
        rect(ox + 13, oy - 15, 3, 13, K);
        poly([[ox + 2, oy - 14], [ox + 16, oy - 16], [ox + 16, oy - 11], [ox + 2, oy - 9]], K);
        seg(ox + 4, oy - 12, ox + 14, oy - 14, W);
      }
    }, K, 2);
  }

  const sx = [cx - 6, cx - 2, cx + 2, cx + 6];
  const notes = [
    { ox: 26, oy: 106, phase: 0, drift: -4, kind: 0 },
    { ox: 120, oy: 100, phase: 12, drift: 4, kind: 1 },
    { ox: 25, oy: 66, phase: 24, drift: -3, kind: 1 },
    { ox: 121, oy: 66, phase: 36, drift: 3, kind: 0 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    // 4 crisp slender strings so the ornate central rosette petals stay clearly visible
    const active = Math.floor(f / 12) % 4;
    const sub = f % 12;
    for (let i = 0; i < 4; i++) {
      const hit = i === active;
      const amp = hit ? Math.max(0, 2.8 - sub * 0.32) : 0;
      const flashY = hit && sub < 9 ? 50 + sub * 7.6 : -99;
      for (let y = 36; y <= 116; y++) {
        const u = (y - 36) / 80;
        const env = Math.sin(u * Math.PI);
        const sway = hit && sub < 9 ? Math.round(Math.sin(sub * 2.1 + u * 2.0) * amp * env) : 0;
        const x = sx[i] + sway;
        const overDark = base[y * N + x] === K;
        if (Math.abs(y - flashY) < 5) {
          px(x - 1, y, K); px(x, y, W); px(x + 1, y, K);
        } else if (hit && sub < 5) {
          px(x, y, W);
          if (y & 1) px(x + 1, y, K);
        } else {
          px(x, y, overDark ? W : K);
        }
      }
    }

    // Pluck star flash
    if (sub < 7) {
      const hy = 92 + (active % 2 === 0 ? -3 : 3);
      const r = [2, 6, 8, 6, 4, 3, 2][sub];
      drawStar(sx[active], hy, r);
    }

    // Floating engraved music notes
    for (const m of notes) {
      const t = (f + m.phase) % 48;
      if (t >= 38) continue;
      const p = t / 38;
      const nx = m.ox + Math.sin(p * Math.PI * 2 + m.phase) * 3.5 + m.drift * p * 0.4;
      const ny = m.oy - p * 28;
      const sz = t < 5 || t > 31 ? 1 : 2;
      drawNote(nx, ny, sz, m.kind);
    }

    // Resonance arcs pulsing subtly beside the moon body
    const pulse = Math.sin(f * Math.PI / 12);
    if (pulse > 0.15) {
      const off = pulse > 0.65 ? 5 : 2;
      for (let k = -8; k <= 8; k++) {
        const a = Math.PI + k * 0.055;
        px(cx + Math.cos(a) * (49 + off), cy + Math.sin(a) * (47 + off), K);
        if (Math.abs(k) < 5) {
          px(cx + Math.cos(a) * (50 + off), cy + Math.sin(a) * (48 + off), W);
          px(cx + Math.cos(a) * (51 + off), cy + Math.sin(a) * (49 + off), K);
        }
        const b = 0.08 + k * 0.055;
        px(cx + Math.cos(b) * (49 + off), cy + Math.sin(b) * (47 + off), K);
        if (Math.abs(k) < 5) {
          px(cx + Math.cos(b) * (50 + off), cy + Math.sin(b) * (48 + off), W);
          px(cx + Math.cos(b) * (51 + off), cy + Math.sin(b) * (49 + off), K);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_yueqin_lute_mono;
},
function(){
const rockhopper_penguin_mono = (() => {
  // 黄色い冠羽のイワトビペンギン 12fps 32コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawCrestSide(cx, cy, dir, lift) {
    part(() => {
      // Three sweeping spiky yellow eyebrow plumes flaring up-and-out cleanly above the eyes
      const s1 = [
        [cx, cy + 2],
        [cx + dir * 10, cy - 18 - lift],
        [cx + dir * 24, cy - 26 - lift * 0.8],
        [cx + dir * 18, cy - 10 - lift * 0.4],
        [cx + dir * 7, cy + 4]
      ];
      const s2 = [
        [cx + dir * 4, cy + 3],
        [cx + dir * 20, cy - 14 - lift * 0.6],
        [cx + dir * 32, cy - 14 - lift * 0.4],
        [cx + dir * 21, cy - 1],
        [cx + dir * 7, cy + 7]
      ];
      const s3 = [
        [cx + dir * 6, cy + 6],
        [cx + dir * 21, cy - 2 - lift * 0.3],
        [cx + dir * 27, cy + 3 + lift * 0.2],
        [cx + dir * 15, cy + 10],
        [cx + dir * 5, cy + 10]
      ];
      poly(s3, (x, y) => ink(0.18 + Math.max(0, (y - cy) * 0.025), x, y));
      poly(s2, (x, y) => ink(0.06 + Math.max(0, (y - cy) * 0.015), x, y));
      poly(s1, (x, y) => W);
      // Crisp engraved feather vane lines
      seg(cx + dir * 3, cy - 2, cx + dir * 19, cy - 20 - lift * 0.6, K, 1);
      seg(cx + dir * 5, cy + 2, cx + dir * 25, cy - 9 - lift * 0.4, K, 1);
      seg(cx + dir * 8, cy + 7, cx + dir * 22, cy + 2, K, 1);
    }, K, 2);
  }

  function drawStar(sx, sy, r) {
    if (r < 2) return;
    const x0 = Math.round(sx), y0 = Math.round(sy);
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x0 + i, y0 - 1, K); px(x0 + i, y0 + 1, K);
      px(x0 - 1, y0 + i, K); px(x0 + 1, y0 + i, K);
    }
    for (let i = -r; i <= r; i++) {
      px(x0 + i, y0, W); px(x0, y0 + i, W);
    }
    px(x0, y0, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);

    let jumpY = 0, sqX = 1, sqY = 1, flap = 0, footAng = 0, crestLift = 0;
    if (f < 6) {
      const k = Math.sin(f / 6 * Math.PI);
      sqX = 1 + 0.07 * k;
      sqY = 1 - 0.08 * k;
      jumpY = Math.round(3.5 * k);
      flap = -0.5 + k * 0.3;
      crestLift = -2.4 * k;
    } else if (f < 26) {
      const u = (f - 6) / 20;
      const arc = Math.sin(u * Math.PI);
      jumpY = -Math.round(14 * arc);
      sqX = 1 - 0.04 * Math.sin(u * Math.PI * 2) * (1 - u * 0.5);
      sqY = 1 + 0.05 * arc;
      flap = Math.sin(u * Math.PI * 4 - 0.4) * 0.95 + 0.35;
      footAng = arc * 7;
      crestLift = Math.sin(u * Math.PI * 2 + 0.5) * 4.2 + 2.0 * arc;
    } else {
      const k = Math.sin((f - 26) / 6 * Math.PI);
      sqX = 1 + 0.06 * k;
      sqY = 1 - 0.06 * k;
      jumpY = Math.round(2.6 * k);
      flap = -0.42 - 0.3 * k;
      crestLift = -2.5 * k;
    }

    const cx = 78;
    const baseY = 123 + jumpY;
    const bodyCY = baseY - Math.round(35 * sqY);
    const headCY = bodyCY - Math.round(31 * sqY);

    // Takeoff puff lines on ground
    if (f >= 7 && f <= 16) {
      const p = f - 7;
      part(() => {
        oval(41 - p * 0.8, 134 - p * 0.5, 5, 2.5, W);
        oval(115 + p * 0.8, 134 - p * 0.5, 5, 2.5, W);
      }, K, 1);
      if (p < 7) {
        seg(52, 136, 58, 136, K, 2);
        seg(98, 136, 104, 136, K, 2);
      }
    }

    // Wild spiky brow crests flaring upward from above the eyes
    drawCrestSide(cx - 14, headCY - 12, -1, crestLift);
    drawCrestSide(cx + 14, headCY - 12, 1, crestLift);

    // Webbed feet (kept cleanly symmetrical beneath the body)
    for (const side of [-1, 1]) {
      part(() => {
        const fx = cx + side * 16;
        const fy = baseY + Math.round(footAng * 0.55);
        poly([
          [fx - side * 8, fy - 4],
          [fx + side * 8, fy - 4],
          [fx + side * 14, fy + 8],
          [fx + side * 3, fy + 10],
          [fx - side * 9, fy + 7]
        ], (x, y) => {
          const v = (y - fy) / 12;
          return ink(0.28 + v * 0.42 + side * (x - fx) * 0.015, x, y);
        });
        // Crisp toe webbing creases
        seg(fx, fy - 1, fx + side * 3, fy + 8, K, 1);
        seg(fx + side * 7, fy - 1, fx + side * 10, fy + 7, K, 1);
      }, K, 2);
    }

    // Flapping flippers (dark slate outer with white inner underside trim)
    for (const side of [-1, 1]) {
      part(() => {
        const sx = cx + side * Math.round(25 * sqX);
        const sy = bodyCY - 12;
        const ex = sx + side * Math.round(29 * Math.cos(flap * 0.7 - 0.15));
        const ey = sy - Math.round(25 * Math.sin(flap * 0.85 - 0.12));
        const mx = (sx + ex) * 0.5;
        const my = (sy + ey) * 0.5;
        const nx = -(ey - sy) * 0.24 * side;
        const ny = (ex - sx) * 0.24 * side;
        poly([
          [sx, sy - 9],
          [mx + nx, my + ny - 7],
          [ex, ey],
          [mx - nx * 0.8, my - ny * 0.8 + 12],
          [sx, sy + 16]
        ], (x, y) => {
          const v = (y - (sy - 9)) / 40;
          if (side < 0 && y < sy + 4 && bay(x, y) < 0.35) return W;
          const d = 0.68 + v * 0.24 + (side > 0 ? 0.1 : -0.05);
          return hatch(x, y, 4, side, 1, 2) === K ? K : ink(d, x, y);
        });
        // White leading-edge trim highlight
        seg(sx + side * 4, sy + 6, mx + side * 6, my + 7, W, 3);
        seg(sx + side * 3, sy - 5, mx + side * 4, my - 3, W, 2);
      }, K, 2);
    }

    // Plump penguin torso (rich engraved dark plumage + snowy white belly separated sharply)
    part(() => {
      oval(cx, bodyCY, 30.5 * sqX, 34 * sqY, (x, y) => {
        const u = (x - cx) / (30.5 * sqX), v = (y - bodyCY) / (34 * sqY);
        const h = hatch(x, y, 4, 1, -1, 2) === K;
        if (u < -0.62 && v < 0.2) return ink(0.35, x, y);
        return h || bay(x, y) < 0.72 + u * 0.22 + v * 0.18 ? K : W;
      });
      // Clean crisp white rim separating belly from dark back feathers
      oval(cx + 2, bodyCY + 5, 22.8 * sqX, 27.6 * sqY, K);
      oval(cx + 2, bodyCY + 5, 21.0 * sqX, 25.8 * sqY, (x, y) => {
        const u = (x - (cx + 2)) / (21 * sqX), v = (y - (bodyCY + 5)) / (25.8 * sqY);
        // Snowy white chest with delicate stippled underside contour
        const d = Math.max(0, v - 0.36) * 0.55 + Math.max(0, u - 0.32) * 0.42;
        if (u < -0.35 && v < 0.1) return W;
        return ink(d, x, y);
      });
      // Subtle engraved downy chest feather ticks
      for (let i = -2; i <= 2; i++) {
        px(cx + i * 7, bodyCY + 14 + Math.abs(i) * 2, K);
        px(cx + i * 7 + 1, bodyCY + 15 + Math.abs(i) * 2, K);
      }
      // Side tail tuft silhouette flick
      poly([[cx - 28, bodyCY + 16], [cx - 33, bodyCY + 22], [cx - 24, bodyCY + 24]], K);
      poly([[cx + 28, bodyCY + 16], [cx + 33, bodyCY + 22], [cx + 24, bodyCY + 24]], K);
    }, K, 3);

    // Round fierce head
    part(() => {
      oval(cx, headCY, 26 * sqX, 23 * sqY, (x, y) => {
        const u = (x - cx) / 26, v = (y - headCY) / 23;
        const h = hatch(x, y, 4, 1, 1, 2) === K;
        if (v < -0.55 && u < 0.15) return ink(0.45, x, y);
        return h || bay(x, y) < 0.78 + u * 0.15 + v * 0.15 ? K : W;
      });
      // Spiky crown feathers on top of head
      poly([[cx - 9, headCY - 20], [cx - 2, headCY - 29], [cx + 3, headCY - 21]], K);
      poly([[cx + 2, headCY - 21], [cx + 9, headCY - 27], [cx + 12, headCY - 19]], K);
      seg(cx - 5, headCY - 22, cx - 2, headCY - 26, W, 1);
      // Glossy top-left plumage sheen slash
      oval(cx - 9, headCY - 12, 8.5, 3.6, W);
      seg(cx - 12, headCY - 14, cx - 4, headCY - 14, K, 1);
      // Clean white chin crescent
      oval(cx + 2, headCY + 14, 16.5, 7.6, (x, y) => (y > headCY + 16 ? ink(0.22, x, y) : W));
      // Bright crest brow roots sweeping across forehead above eyes
      for (const side of [-1, 1]) {
        seg(cx + side * 5, headCY - 10, cx + side * 19, headCY - 13, W, 5);
        seg(cx + side * 5, headCY - 12, cx + side * 19, headCY - 15, K, 1.5);
        seg(cx + side * 5, headCY - 8, cx + side * 19, headCY - 11, K, 1);
      }
      // Cute fierce rockhopper eyes (crisp dark sclera with bright catchlight & subtle rim)
      for (const side of [-1, 1]) {
        const ex = cx + side * 11;
        const ey = headCY - 2;
        oval(ex, ey, 5.2, 5.6, W);
        oval(ex, ey, 4.1, 4.5, K);
        oval(ex, ey + 0.5, 2.3, 2.6, (x, y) => ink(0.28, x, y));
        oval(ex, ey, 1.6, 1.8, K);
        oval(ex - 1.5, ey - 1.8, 1.4, 1.4, W);
      }
    }, K, 3);

    // Stout pointed penguin beak (shaded lower bill so it never reads like a wide mouth)
    part(() => {
      poly([
        [cx - 8, headCY + 5],
        [cx + 8, headCY + 5],
        [cx, headCY + 16]
      ], (x, y) => {
        if (y <= headCY + 8) return x < cx + 2 ? W : ink(0.22, x, y);
        return ink(0.54 + (y - (headCY + 8)) * 0.05, x, y);
      });
      seg(cx - 7, headCY + 8, cx + 7, headCY + 8, K, 1.5);
      seg(cx - 4, headCY + 6, cx + 2, headCY + 6, W, 1);
    }, K, 2);

    // Mid-air sparkle stars at peak hop
    if (f >= 12 && f <= 20) {
      const k = Math.abs(f - 16);
      if (k < 4) {
        drawStar(cx - 42, headCY - 16, 6 - k);
        drawStar(cx + 42, headCY - 14, 5 - k);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rockhopper_penguin_mono;
},
function(){
const coral_limestone_arch_mono = (() => {
  // 珊瑚石が固まった海辺の穴岩 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function erase(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && yi >= 0 && xi < N && yi < N) cur[yi * N + xi] = 0;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const holeX = 78, holeY = 89, holeRX = 29, holeRY = 25;
  function inHole(x, y) {
    const dx = (x - holeX) / holeRX;
    const dy = (y - holeY) / holeRY;
    const wob = Math.sin(Math.atan2(dy, dx) * 3 + 0.5) * 0.08;
    return { inside: dx * dx + dy * dy < 1 + wob, d: dx * dx + dy * dy, dx, dy, wob };
  }

  // Build static limestone rock arch
  main.fill(0);
  const archOuter = [
    [16, 128], [14, 108], [21, 88], [19, 72], [30, 54], [44, 47],
    [57, 32], [80, 29], [99, 36], [108, 47], [123, 54], [133, 76],
    [138, 100], [140, 121], [133, 133], [110, 137], [78, 138], [39, 135]
  ];
  const pores = [
    [51, 52, 4], [66, 44, 3], [88, 39, 4], [101, 52, 3],
    [36, 68, 5], [44, 90, 3], [32, 105, 5], [48, 114, 3],
    [113, 71, 4], [121, 90, 3], [110, 103, 4], [126, 109, 3],
    [60, 63, 3], [96, 64, 3], [27, 89, 3], [78, 34, 2]
  ];

  part(() => {
    poly(archOuter, (x, y) => {
      const u = (x - 78) / 64, v = (y - 80) / 58;
      // Sedimentary horizontal strata + woodcut lighting (warm bright crown, engraved shadow right/bottom)
      const strata = Math.sin(y * 0.24 + Math.sin(x * 0.08) * 1.1) * 0.14;
      const grit = (((x * 19 + y * 37) % 13) - 6) * 0.015;
      let d = 0.22 + u * 0.24 + v * 0.28 + strata + grit;
      if (y < 48 && x > 45 && x < 98) d -= 0.18;
      if (y > 118) d += 0.22;
      if (Math.abs(strata) > 0.115 && bay(x, y) < 0.72) d += 0.28;
      if (u > 0.25 && v > 0.1) {
        if (hatch(x, y, 4, 1, -1, 1) === K) d += 0.22;
      }
      return ink(d, x, y);
    });

    // Sunlit warm flat limestone top facets
    oval(64, 37, 15, 5, W);
    oval(88, 34, 10, 3.8, W);
    oval(33, 60, 8, 3.8, W);

    // Dark mossy tide band hugging the outer bases
    for (let x = 18; x <= 138; x++) {
      if (x > 48 && x < 108) continue;
      const wave = Math.sin(x * 0.14) * 3.2;
      for (let dy = 0; dy < 9; dy++) {
        const y = 120 + wave + dy;
        if (main[Math.round(y) * N + x] === 0 && dy > 2) continue;
        px(x, y, (dy < 3 && (x % 4 < 2)) ? ink(0.45, x, y) : (hatch(x, y, 3, 1, 1, 2) === K ? K : ink(0.75, x, y)));
      }
    }

    // Porous coral limestone cavities with black inner crescent + white lower rim lip
    for (const p of pores) {
      oval(p[0], p[1], p[2] * 1.15, p[2] * 0.95, (x, y) => {
        const dy = (y - p[1]) / p[2];
        if (dy < 0.15) return K;
        return ink(0.55, x, y);
      });
      seg(p[0] - p[2] * 0.6, p[1] + p[2] * 1.1, p[0] + p[2] * 0.8, p[1] + p[2] * 0.9, W, 1);
    }

    // Carve clean transparent wave hole completely open
    for (let y = holeY - 30; y <= holeY + 30; y++) {
      for (let x = holeX - 34; x <= holeX + 34; x++) {
        if (inHole(x, y).inside) erase(x, y);
      }
    }
  }, K, 3);

  // Foreground limestone ledge cradling the tidal pool (low enough so rippling emerald water shines clearly)
  part(() => {
    poly([
      [32, 121], [50, 117], [69, 120], [90, 118], [110, 120], [128, 126],
      [121, 136], [78, 138], [37, 133]
    ], (x, y) => {
      if (y < 121) return ink(0.18, x, y);
      if (y < 124) return ink(0.32, x, y);
      const u = (x - 78) / 50;
      return ink(0.45 + (y - 120) * 0.025 + u * 0.16, x, y);
    });
    seg(50, 118, 69, 121, W, 1);
    seg(89, 119, 108, 121, W, 1);
    oval(54, 127, 3, 2, K);
    oval(81, 130, 3.2, 2, K);
    oval(105, 128, 2.8, 2, K);
  }, K, 2);

  // Re-stamp crisp dark engraved outline around the upper open hole edge
  for (let y = holeY - 31; y <= holeY + 25; y++) {
    for (let x = holeX - 35; x <= holeX + 35; x++) {
      const h = inHole(x, y);
      if (h.inside && !main[y * N + x]) {
        if (h.d > 0.85 + h.wob) main[y * N + x] = K;
        else if (h.d > 0.66 + h.wob && (h.dy < -0.22 || h.dx < -0.48)) {
          main[y * N + x] = hatch(x, y, 4, 1, 1, 2) === K ? K : W;
        }
      }
    }
  }

  // Branching coral sprigs perched on both rock shoulders
  part(() => {
    seg(111, 41, 111, 30, W, 3);
    seg(111, 36, 118, 30, W, 2.5);
    seg(111, 34, 104, 29, W, 2.5);
    seg(116, 33, 120, 27, W, 2);
    seg(39, 51, 39, 41, W, 3);
    seg(39, 46, 33, 40, W, 2.5);
    seg(39, 44, 44, 39, W, 2);
  }, K, 2);

  base.set(main);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    main.set(base);
    cur = main;

    // Animated tidal water inside bottom of arch (upper half stays truly transparent!)
    for (let y = holeY - 6; y <= holeY + 31; y++) {
      for (let x = holeX - 32; x <= holeX + 32; x++) {
        const h = inHole(x, y);
        if (!h.inside) continue;
        // Skip foreground ledge pixels already solid
        const existing = base[y * N + x];
        if (existing && y >= 117) continue;
        const surf = 89.5 + Math.sin(x * 0.13 + ph) * 3.0 + Math.cos(x * 0.08 - ph * 2) * 1.4;
        if (y >= surf) {
          const dist = y - surf;
          const dep = clamp(dist / 26, 0, 1);
          if (dist < 1.8) {
            // Crisp black waterline lip crest
            main[y * N + x] = K;
          } else if (dist < 4.2) {
            // Bright undulating white foam ribbon
            main[y * N + x] = W;
          } else {
            // Rich dark engraved wave ripples deepening downward
            const waveBand = Math.sin(y * 0.72 + Math.sin(x * 0.13 - ph * 2) * 1.4);
            if (waveBand > 0.62 && dep < 0.72) main[y * N + x] = W;
            else main[y * N + x] = bay(x, y) < 0.56 + dep * 0.36 ? K : W;
          }
        }
      }
    }

    // Sparkling surface glints + rising sea spray droplet
    const gx = 68 + Math.round(Math.sin(ph) * 8);
    const gy = Math.round(92.0 + Math.sin(gx * 0.13 + ph) * 2.5);
    if (inHole(gx, gy).inside) {
      px(gx - 1, gy, W); px(gx, gy, W); px(gx + 1, gy, W);
      if ((f % 24) < 12) px(gx, gy - 1, W);
    }
    if (f % 16 < 10) {
      const bx = 91 + Math.round(Math.cos(ph) * 6);
      const by = 85 - Math.round(Math.abs(Math.sin(ph * 2)) * 5);
      if (inHole(bx, by).inside) {
        oval(bx, by, 2, 2, K);
        px(bx, by, W);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_limestone_arch_mono;
},
function(){
const electric_boot_hose_dryer_mono = (() => {
  // 二股ノズルの長靴用温風乾燥機 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function roundRect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (i - r + 0.5) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (j - r + 0.5) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (i - r + 0.5) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) px(x0 + i, y0 + j, c);
      }
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Build static dryer housing (hoses & warm wind animate smoothly)
  const bx = 40, by = 89, bw = 76, bh = 49;
  main.fill(0);

  // Top arch carry handle
  part(() => {
    oval(78, 89, 15, 9.5, (x, y) => (y < 86 ? W : ink(0.35, x, y)));
    oval(78, 91, 7.5, 5.2, 0);
  }, K, 2);

  // Rubber feet
  part(() => {
    roundRect(bx + 7, by + bh - 4, 14, 7, 2, K);
    roundRect(bx + bw - 21, by + bh - 4, 14, 7, 2, K);
    rect(bx + 9, by + bh - 2, 5, 1, W);
    rect(bx + bw - 19, by + bh - 2, 5, 1, W);
  }, K, 2);

  // Cream main appliance body (clean luminous white/light Bayer shading)
  part(() => {
    roundRect(bx, by, bw, bh, 11, (x, y) => {
      const u = (x - bx) / bw, v = (y - by) / bh;
      let d = 0.04 + u * 0.14 + v * 0.24;
      if (y <= by + 6 && x > bx + 10 && x < bx + bw - 10) d = 0.0;
      if (y >= by + bh - 8) d += 0.24;
      return ink(d, x, y);
    });
    // Hose collar bases
    oval(57, by + 2, 12, 5.5, (x) => x < 57 ? ink(0.38, x, by) : K);
    oval(99, by + 2, 12, 5.5, (x) => x < 99 ? ink(0.38, x, by) : K);
    // Recessed control panel bezel
    roundRect(bx + 7, by + 9, bw - 14, 31, 6, (x, y) => (y < by + 13 || x < bx + 10 ? ink(0.32, x, y) : ink(0.18, x, y)));
    roundRect(bx + 10, by + 12, bw - 20, 25, 4, (x, y) => ink(0.05 + (y - (by + 12)) * 0.008, x, y));
    // Intake louver vents (left side)
    for (let i = 0; i < 4; i++) {
      const ly = by + 16 + i * 5;
      rect(bx + 14, ly, 23, 3, K);
      rect(bx + 15, ly + 2, 21, 1, W);
    }
    // Timer dial rim
    oval(bx + 51, by + 25, 8.8, 8.8, K);
    oval(bx + 51, by + 25, 6.8, 6.8, (x, y) => y < by + 25 ? W : ink(0.38, x, y));
    oval(bx + 51, by + 25, 4.6, 4.6, (x, y) => ink(0.68 + (x - (bx + 51)) * 0.04, x, y));
    // LED bezel
    rect(bx + 59, by + 13, 6, 6, K);
  }, K, 3);

  base.set(main);

  function drawHose(p0, p1, p2, f, side) {
    const sway = Math.sin(f * Math.PI / 12 + side) * 2.1;
    part(() => {
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const it = 1 - t;
        const x = it * it * p0[0] + 2 * it * t * (p1[0] + sway) + t * t * p2[0];
        const y = it * it * p0[1] + 2 * it * t * p1[1] + t * t * p2[1];
        const rib = s % 2 === 0;
        const rad = rib ? 10.2 : 8.2;
        oval(x, y, rad, rad * 0.9, (pxX, pxY) => {
          const u = (pxX - x) / rad, v = (pxY - y) / rad;
          if (!rib) return hatch(pxX, pxY, 3, 1, 1, 2) === K ? K : ink(0.75, pxX, pxY);
          // Crisp bright sheen crest on each blue bellows ring
          if (u < -0.25 && v < -0.15) return W;
          return ink(0.45 + u * 0.35 + v * 0.25, pxX, pxY);
        });
      }
      // Flared nozzle mouth
      const nx = p2[0], ny = p2[1];
      oval(nx, ny, 12.8, 6.8, (x, y) => {
        if (y < ny - 1.5) return K;
        return ink(0.32 + (x - nx) * 0.035, x, y);
      });
      oval(nx, ny - 2, 8.8, 3.6, (x, y) => (Math.abs(x - nx) < 4 ? W : ink(0.3, x, y)));
    }, K, 2);
  }

  function drawWarmWind(cx, cy, f, seed) {
    // Graceful curled engraved wind ribbons rising above both nozzles
    for (let strand = -1; strand <= 1; strand++) {
      const off = (f + seed * 8 + (strand + 1) * 8) % 24;
      const p = off / 24;
      const len = strand === 0 ? 22 : 16;
      const yStart = cy - 9 - p * 14;
      for (let k = 0; k < len; k++) {
        const u = k / len;
        if (u > 0.85 && p > 0.78) continue;
        const wave = Math.sin(u * 3.4 - f * Math.PI / 12 + strand * 1.4) * (3.6 + u * 2.2);
        const wx = Math.round(cx + strand * (9 + p * 3.8) + wave);
        const wy = Math.round(yStart - k * 1.6);
        if (wy < 12 || wy > N - 10 || wx < 10 || wx > N - 11) continue;
        // Bold inked ribbon with luminous white core
        px(wx - 2, wy, K);
        px(wx - 1, wy, u < 0.72 ? W : K);
        px(wx, wy, W);
        px(wx + 1, wy, K);
        if (strand === 0 && k < len - 3) px(wx + 2, wy, K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);

    // Rising airy warm wind ribbons behind/above nozzles
    drawWarmWind(41, 52, f, 0);
    drawWarmWind(115, 52, f, 1);

    // Two ribbed blue bellows hoses
    drawHose([57, 91], [35, 76], [41, 53], f, 0);
    drawHose([99, 91], [121, 76], [115, 53], f, 2.2);

    // Restore body front bezel cleanly over hose bases
    for (let y = by + 2; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (base[y * N + x]) main[y * N + x] = base[y * N + x];
      }
    }

    // Animated dial needle & pulsing warm power LED
    cur = main;
    const ang = -1.2 + Math.sin(f * Math.PI / 24) * 0.4;
    for (let k = 0; k <= 5; k++) {
      px(bx + 51 + Math.round(Math.cos(ang) * k), by + 25 + Math.round(Math.sin(ang) * k), W);
    }
    const ledOn = Math.sin(f * Math.PI / 12) > -0.25;
    rect(bx + 60, by + 14, 4, 4, ledOn ? W : K);
    if (ledOn) px(bx + 61, by + 15, W);

    // Subtle rising warmth sparkles
    const s1 = f % 24;
    if (s1 < 14) {
      const sy = 34 - Math.round(s1 * 1.1);
      px(31 + (s1 % 3), sy, K); px(32 + (s1 % 3), sy, W); px(33 + (s1 % 3), sy, K);
      px(124 - (s1 % 3), sy - 2, K); px(123 - (s1 % 3), sy - 2, W); px(122 - (s1 % 3), sy - 2, K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_boot_hose_dryer_mono;
},
function(){
const tin_windup_penguin_ski_mono = (() => {
  // スキーを滑るブリキのペンギン 12fps 48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ink(d, x, y) { return bay(x, y) < clamp(d, 0, 1) ? K : W; }
  function hatch(x, y, gap, dx, dy, thick) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < thick ? K : W;
  }

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 8 || yi < 8 || xi > N - 9 || yi > N - 9) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = K, thick = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0;
    const yLo = Math.max(6, by0 - e), yHi = Math.min(N - 7, by1 + e);
    const xLo = Math.max(6, bx0 - e), xHi = Math.min(N - 7, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 1 && temp[(y + dy) * N + (x + dx)]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawSki(dx, dy, back) {
    part(() => {
      const x0 = 28 + dx, y0 = 115 + dy;
      const pts = [
        [x0, y0 + 5],
        [x0 + 73, y0 + 5],
        [x0 + 89, y0 - 9],
        [x0 + 93, y0 - 4],
        [x0 + 76, y0 + 12],
        [x0, y0 + 12]
      ];
      poly(pts, (x, y) => {
        if (y >= y0 + 10) return K;
        if (back) return hatch(x, y, 4, 1, 1, 2) === K ? K : ink(0.45, x, y);
        if (y <= y0 + 7) return W;
        return ink(0.24, x, y);
      });
      seg(x0 + 75, y0 + 5, x0 + 89, y0 - 7, W, 1);
      // Tin binding clip
      rect(x0 + 37, y0, 18, 6, (x, y) => (y < y0 + 2 ? W : K));
      px(x0 + 40, y0 + 2, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 12;
    const stride = Math.sin(ph);
    const bob = Math.abs(Math.cos(ph)) * 3.0;
    const keyRot = Math.cos(f * Math.PI / 8);

    main.fill(0);

    const skiBackX = Math.round(-stride * 8);
    const skiFrontX = Math.round(stride * 8);

    // Back ski & foot
    drawSki(skiBackX + 5, -5, true);
    part(() => {
      rect(77 + skiBackX, Math.round(106 - bob), 9, 11, (x, y) => ink(0.65, x, y));
    }, K, 2);

    // Brass figure-8 windup key turning on back
    part(() => {
      const kx = 51, ky = Math.round(83 - bob);
      seg(kx, ky, kx - 12, ky, (x, y) => (y < ky ? W : K), 4);
      const ry = Math.max(3.2, Math.abs(keyRot) * 12);
      oval(kx - 19, ky - ry * 0.72, 6.4, Math.max(3.0, ry * 0.72), (x, y) => (y < ky - 4 ? W : ink(0.32, x, y)));
      oval(kx - 19, ky + ry * 0.72, 6.4, Math.max(3.0, ry * 0.72), (x, y) => (y < ky + 2 ? ink(0.28, x, y) : ink(0.55, x, y)));
      if (ry > 6.5) {
        oval(kx - 19, ky - ry * 0.72, 2.5, Math.max(1.8, ry * 0.3), 0);
        oval(kx - 19, ky + ry * 0.72, 2.5, Math.max(1.8, ry * 0.3), 0);
      }
    }, K, 2);

    // Trailing striped scarf fluttering high so the spinning windup key stays clearly visible!
    part(() => {
      const w1 = Math.sin(ph * 1.5) * 4.5;
      const w2 = Math.cos(ph * 1.5) * 4.0;
      const my = Math.round(52 - bob);
      poly([
        [69, my + 4], [46, my - 1 + w1 * 0.35], [22, my - 4 + w1],
        [24, my + 6 + w1], [48, my + 8 + w2 * 0.25], [69, my + 12]
      ], (x, y) => {
        const stripe = ((Math.round(x - my * 0.5)) % 12 + 12) % 12 < 4;
        if (stripe) return ink(0.18, x, y);
        return y < my + 4 + w1 * 0.35 ? ink(0.52, x, y) : ink(0.75, x, y);
      });
      // Tassel fringe tips
      for (const fy of [-3, 1, 5]) seg(22, my + fy + w1, 16, my + fy + 1 + w1, K, 2);
    }, K, 2);

    // Glossy dark tin penguin torso with seam line, rivets & specular curve
    const cx = 80, cy = Math.round(83 - bob);
    part(() => {
      oval(cx, cy, 26, 26.5, (x, y) => {
        const u = (x - cx) / 26, v = (y - cy) / 26.5;
        const h = hatch(x, y, 4, 1, -1, 2) === K;
        return h || bay(x, y) < 0.72 + u * 0.18 + v * 0.15 ? K : W;
      });
      // Crisp white tin belly plate
      oval(cx + 9, cy + 2, 14.5, 20.5, K);
      oval(cx + 9, cy + 2, 13, 19, (x, y) => {
        const u = (x - (cx + 9)) / 13, v = (y - (cy + 2)) / 19;
        return ink(Math.max(0, v * 0.3 + u * 0.25), x, y);
      });
      // Tin stamping seam & shiny rivets
      seg(cx - 5, cy - 23, cx - 5, cy + 23, W, 1);
      seg(cx - 4, cy - 23, cx - 4, cy + 23, K, 1);
      for (const ry of [-13, 10]) {
        oval(cx - 10, cy + ry, 2.2, 2.2, W);
        px(cx - 10, cy + ry, K);
      }
      // Bold enamel specular arc
      seg(cx - 17, cy - 12, cx - 11, cy - 19, W, 3);
      oval(cx - 19, cy - 7, 2.2, 2.5, W);
    }, K, 3);

    // Rounded tin head & orange beak
    const hx = 85, hy = Math.round(46 - bob);
    part(() => {
      oval(hx, hy, 21, 19.2, (x, y) => {
        const u = (x - hx) / 21, v = (y - hy) / 19.2;
        return hatch(x, y, 4, 1, 1, 2) === K || bay(x, y) < 0.75 + u * 0.16 + v * 0.18 ? K : W;
      });
      oval(hx - 7, hy - 9, 6.8, 3.2, W);
      // White enamel cheek plate
      oval(hx + 7, hy + 5, 10.5, 9.2, K);
      oval(hx + 7, hy + 5, 9.2, 8.0, (x, y) => (y > hy + 7 ? ink(0.24, x, y) : W));
      // Glossy dark button eye
      oval(hx + 9, hy, 4.6, 5.0, W);
      oval(hx + 9, hy, 3.6, 4.0, K);
      px(hx + 7, hy - 2, W); px(hx + 8, hy - 2, W);
    }, K, 2);

    // Beak
    part(() => {
      poly([[hx + 16, hy + 2], [hx + 37, hy + 9], [hx + 16, hy + 14]], (x, y) => {
        if (y <= hy + 6) return W;
        return ink(0.45 + (y - hy) * 0.03, x, y);
      });
      seg(hx + 18, hy + 9, hx + 33, hy + 9, K, 2);
    }, K, 2);

    // Neck scarf collar
    part(() => {
      oval(80, cy - 21, 24.5, 7.6, (x, y) => {
        const stripe = ((x - 54) % 12 + 12) % 12 < 4;
        if (stripe) return ink(0.16, x, y);
        return y < cy - 21 ? ink(0.46, x, y) : ink(0.75, x, y);
      });
    }, K, 2);

    // Foreground ski pole & riveted tin wing
    part(() => {
      const fx = 76, fy = Math.round(71 - bob);
      const swing = Math.round(stride * 7);
      // Pole shaft
      seg(fx - 4 - swing, fy + 10, 34 - swing, 114, W, 3);
      oval(35 - swing, 112, 6, 2.5, (x, y) => ink(0.45, x, y));
      // Riveted wing
      poly([
        [fx, fy - 2], [fx - 16 + swing * 0.4, fy + 18], [fx - 2, fy + 23], [fx + 9, fy + 9]
      ], (x, y) => (y < fy + 7 ? W : (hatch(x, y, 4, 1, -1, 2) === K ? K : ink(0.58, x, y))));
      oval(fx, fy + 2, 2.8, 2.8, W);
      px(fx, fy + 2, K);
    }, K, 2);

    // Foreground foot & ski
    part(() => {
      rect(73 + skiFrontX, Math.round(108 - bob), 9, 13, (x, y) => (x < 77 + skiFrontX ? W : ink(0.48, x, y)));
    }, K, 2);
    drawSki(skiFrontX - 2, 5, false);

    // Crisp trailing snow spray droplets
    const s = f % 12;
    if (s < 8) {
      const sx1 = 23 - Math.floor(s * 0.8), sy1 = 119 - Math.floor(s * 1.4);
      oval(sx1, sy1, 2.5, 2.5, K); px(sx1, sy1, W);
      oval(sx1 + 7, sy1 - 4, 2, 2, K); px(sx1 + 7, sy1 - 4, W);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_penguin_ski_mono;
}
]);
