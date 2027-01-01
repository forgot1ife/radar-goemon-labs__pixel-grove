window.pixelBatch("9341-16bit",[
function(){
const deco_ribbon_bow_pink_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2c1226"),
    d0: pack("#5a1236"),
    d1: pack("#861a4f"),
    d2: pack("#b82868"),
    m0: pack("#dc3b7c"),
    m1: pack("#f45b98"),
    h0: pack("#ff86b8"),
    h1: pack("#ffb6d5"),
    w0: pack("#ffe6f1"),
    w1: pack("#fff9fc"),
    g0: pack("#ffcf56"),
    g1: pack("#fff6c4"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        const x0 = Math.ceil(xs[i]), x1 = Math.floor(xs[i + 1]);
        for (let x = x0; x <= x1; x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, c, thick) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (thick) {
        px(x, y + 1, c);
      }
    }
  }

  function addStar(cx, cy, r, cOuter, cCore) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cCore]);
    for (let i = 1; i <= r; i++) {
      const c = i === r ? cOuter : cCore;
      post.push([cx - i, cy, c], [cx + i, cy, c], [cx, cy - i, c], [cx, cy + i, c]);
    }
  }

  function tailRibbon(side, ph) {
    const steps = 25;
    const leftPts = [];
    const rightPts = [];
    const rows = [];
    const baseSign = side;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sway = Math.sin(ph - t * 2.15 + (side > 0 ? 1.1 : 0)) * (1.0 + 2.8 * t * t);
      const curl = baseSign * (4.5 + 12.0 * t + 2.4 * Math.sin(t * 2.3));
      const cx = 34 + curl + sway;
      const cy = 32 + t * 23.5;
      const halfW = 3.5 + 3.5 * t;
      rows.push({ cx, cy, halfW, t, sway });
      leftPts.push([cx - halfW, cy]);
      rightPts.push([cx + halfW, cy]);
    }

    part(() => {
      const last = rows[steps];
      const notchDepth = 5.5;
      const notch = [last.cx + side * 0.4, last.cy - notchDepth];
      const poly = leftPts.concat([notch], rightPts.slice().reverse());

      fillPoly(poly, (x, y) => {
        const idx = Math.max(0, Math.min(steps, Math.round((y - 32) / 23.5 * steps)));
        const r = rows[idx];
        const u = (x - r.cx) / (r.halfW || 1);
        const fold = Math.sin(r.t * 4.5 + u * 2.0 + side * 0.8);
        const sheenPos = 0.25 + 0.45 * Math.sin(ph * 0.5 + side * 0.6);
        const distSheen = Math.abs((r.t * 0.7 + u * 0.35) - sheenPos);

        if (r.t < 0.19) return C.d0;
        if (r.t < 0.27 && Math.abs(u) < 0.7) return C.d1;
        if (y > 53 && Math.abs(x - last.cx) < 2) return C.d1;
        if (side < 0 ? u < -0.68 : u > 0.68) return C.d1;
        if (distSheen < 0.12 && r.t > 0.24 && r.t < 0.86) return C.h1;
        if (fold > 0.55) return C.h0;
        if (fold > 0.05) return C.m1;
        if (fold > -0.45) return C.m0;
        return C.d2;
      });

      for (let i = 3; i < steps - 2; i++) {
        const r = rows[i];
        if (side < 0) {
          px(r.cx - r.halfW + 1, r.cy, C.h1);
          if (i % 2 === 0) px(r.cx + r.halfW - 1, r.cy, C.d0);
        } else {
          px(r.cx + r.halfW - 1, r.cy, C.m1);
          px(r.cx - r.halfW + 1, r.cy, C.h1);
        }
        const crease = r.cx + side * r.halfW * 0.18 * Math.sin(r.t * 4);
        if (i < steps - 4 && i > 4) px(crease, r.cy, i < 10 ? C.d1 : C.d2);
      }
      // Subtle gold-piped sheen highlight near outer notched tips
      px(last.cx - last.halfW + 1.5, last.cy - 2, C.w0);
      px(last.cx + last.halfW - 1.5, last.cy - 2, C.h1);
    }, C.K);
  }

  function loopWing(side, ph) {
    const bob = Math.sin(ph + (side > 0 ? 0.5 : 0)) * 0.8;
    const tipX = 34 + side * 22.5;
    const topY = 14 + bob * 0.7;
    const midY = 26 + bob * 0.45;
    const botY = 39 + bob * 0.2;

    // Back inner cavity (deep fold visible behind front satin arch)
    part(() => {
      const back = [
        [34 + side * 5, 26],
        [34 + side * 13.5, topY + 6.5 + bob * 0.4],
        [34 + side * 19.5, midY + 3.5],
        [34 + side * 17.5, botY - 1],
        [34 + side * 8, 34],
      ];
      fillPoly(back, (x, y) => {
        const d = Math.hypot((x - (34 + side * 12)) / 10.5, (y - 30) / 9.5);
        return d < 0.55 ? C.d0 : d < 0.85 ? C.d1 : C.d2;
      });
    }, C.K);

    // Front lush satin bow loop
    part(() => {
      const outer = [
        [34 + side * 3, 22],
        [34 + side * 10, topY + 0.5],
        [34 + side * 17.5, topY + 0.2],
        [tipX, topY + 6.0],
        [tipX + side * 0.4, midY],
        [tipX - side * 1.0, botY - 4.2],
        [34 + side * 16.5, botY + 0.4],
        [34 + side * 9.5, botY - 1.6],
        [34 + side * 3, 31],
      ];
      const cx = 34 + side * 14.5;
      const cy = 25.5 + bob * 0.4;
      const sweep = Math.sin(ph) * 2.5;

      fillPoly(outer, (x, y) => {
        const u = (x - cx) * side / 10.5;
        const v = (y - cy) / 13.0;
        const rim = u * u + v * v;
        const pinch = Math.exp(-Math.pow((x - (34 + side * 5)) / 5.5, 2)) * (Math.abs(y - 26) < 4 ? 1 : 0);

        if (pinch > 0.65 && Math.abs(y - 26) < 1.8) return C.d0;
        if (v > 0.58) return rim > 0.9 ? C.d0 : C.d1;
        if (u > 0.65 && v > 0.1) return C.d2;
        if (v < -0.58) {
          return u > -0.35 && u < 0.65 ? C.w0 : C.h1;
        }
        // Satin curved specular band
        const band = Math.abs(v + 0.28 + 0.22 * u - sweep * 0.03);
        if (band < 0.14 && u > -0.65 && u < 0.55) {
          return side < 0 ? C.w1 : C.w0;
        }
        if (band < 0.30 && u > -0.78 && u < 0.72) {
          return C.h1;
        }
        if (v < -0.1) return C.h0;
        if (v < 0.25) return C.m1;
        return C.m0;
      });

      // Satin fold creases radiating from knot into puffy loop
      const ky = 25.5;
      drawLine(34 + side * 6, ky - 2.2, 34 + side * 14, topY + 6.5, C.d1, false);
      drawLine(34 + side * 6, ky - 1.2, 34 + side * 13, topY + 7.5, C.d2, false);
      drawLine(34 + side * 6, ky + 1.8, 34 + side * 16, botY - 8.5, C.d0, true);
      drawLine(34 + side * 7, ky + 2.8, 34 + side * 15, botY - 7.5, C.d2, false);

      // Inner dark shadow hollow fold at far loop edge
      for (let i = -3; i <= 3; i++) {
        const yy = midY + 1 + i;
        const xx = 34 + side * (17.5 - Math.abs(i) * 0.55);
        px(xx, yy, C.d1);
        px(xx - side, yy, C.d2);
      }

      // Crisp top highlight arc
      for (let i = 0; i <= 9; i++) {
        const u = i / 9;
        const hx = 34 + side * (8.5 + u * 10.5);
        const hy = topY + 2.2 + Math.pow(u - 0.45, 2) * 5.2;
        if (i >= 2 && i <= 6) px(hx, hy, C.w1);
        else px(hx, hy, C.h1);
      }
      // Subtle lower bounce highlight on plump underside
      for (let i = 2; i <= 8; i++) {
        const u = i / 9;
        px(34 + side * (8.5 + u * 9.5), botY - 2.2 - Math.abs(u - 0.5) * 2.2, C.m1);
      }
    }, C.K);
  }

  function centerKnot(ph) {
    const breathe = Math.sin(ph) * 0.3;
    part(() => {
      const knot = [
        [27.5, 22 - breathe],
        [30.5, 19 - breathe],
        [37.5, 19 - breathe],
        [40.5, 22 - breathe],
        [41, 29.5],
        [37.8, 33.8],
        [30.2, 33.8],
        [27, 29.5],
      ];
      fillPoly(knot, (x, y) => {
        const u = (x - 34) / 7;
        const v = (y - 26.5) / 7.5;
        if (v > 0.62) return C.d0;
        if (v > 0.38) return u > 0.35 ? C.d0 : C.d1;
        if (u > 0.65) return C.d2;
        if (u < -0.58) return v < 0 ? C.h0 : C.d2;
        const glint = u + v * 0.8 + Math.sin(ph) * 0.12;
        if (glint < -0.55) return C.w1;
        if (glint < -0.25) return C.w0;
        if (glint < 0.1) return C.h1;
        if (glint < 0.42) return C.h0;
        if (glint < 0.72) return C.m1;
        return C.m0;
      });
      // Wrapped fabric pleat ridges across knot
      drawLine(28.5, 23, 39.5, 22.5, C.d2, false);
      drawLine(28.5, 24, 39.5, 23.5, C.h1, false);
      drawLine(28.5, 29.5, 39.5, 29.8, C.d1, false);
      drawLine(29.5, 30.8, 38.5, 31, C.d0, false);
      // Bright knot crown gleam
      px(31, 21, C.w1);
      px(32, 21, C.w1);
      px(31, 22, C.w0);
      px(33, 21, C.w0);
    }, C.K);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / P;
    tailRibbon(-1, ph);
    tailRibbon(1, ph);
    loopWing(-1, ph);
    loopWing(1, ph);
    centerKnot(ph);

    const t1 = (f + 4) % P;
    if (t1 < 10) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][t1];
      addStar(18, 17, r, C.g0, C.w1);
    }
    const t2 = (f + 26) % P;
    if (t2 < 10) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0, 0][t2];
      addStar(52, 18, r, C.h1, C.w1);
    }
    const t3 = (f + 38) % P;
    if (t3 < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t3];
      addStar(32, 14, r, C.g0, C.g1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1], c = post[i + 2];
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) main[y * S + x] = c;
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ribbon_bow_pink_16bit;
},
function(){
const deco_ceramic_cat_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#281d33"),
    c0: pack("#7a88a8"),
    c1: pack("#a4b3cf"),
    c2: pack("#cbd6ea"),
    c3: pack("#e8eff9"),
    c4: pack("#f9fbff"),
    W: pack("#ffffff"),
    p0: pack("#d97e9a"),
    p1: pack("#ffb8cc"),
    r0: pack("#6f1122"),
    r1: pack("#b31c30"),
    r2: pack("#e83344"),
    r3: pack("#ff7278"),
    g0: pack("#ffd766"),
    g1: pack("#fff8d4"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const sx = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sx); x <= Math.floor(cx + sx); x++) {
        px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function ceramicShade(x, y, cx, cy, rx, ry, sweep) {
    const u = (x - cx) / rx;
    const v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.58 * v + 0.68 * z;
    const band = Math.abs((x * 0.72 + y * 0.45) - sweep);
    if (band < 2.2 && l > 0.25) return C.W;
    if (band < 4.5 && l > 0.15) return C.c4;
    if (l > 0.78) return C.c4;
    if (l > 0.46) return C.c3;
    if (l > 0.14) return C.c2;
    if (l > -0.15) return C.c1;
    return C.c0;
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function scene(f) {
    const sweep = 10 + (f % P) * 1.45;
    const breathe = Math.sin(f * Math.PI * 2 / P) * 0.45;

    // Back cozy curled body mass
    part(() => {
      oval(38, 41 - breathe * 0.5, 20.5, 16.5, (x, y) => ceramicShade(x, y, 38, 41, 20.5, 16.5, sweep));
      // Flat resting porcelain base shading
      for (let x = 20; x <= 56; x++) {
        if (Math.abs(x - 38) < 16) px(x, 56, C.c0);
        if (Math.abs(x - 38) < 13) px(x, 55, C.c1);
      }
      // Curved shoulder crease separating back & haunch
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const xx = 34 + t * 14;
        const yy = 45 - Math.sin(t * Math.PI) * 5.5;
        px(xx, yy, C.c1);
        px(xx, yy + 1, C.c2);
      }
      // Glossy top back glaze reflection arc
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const xx = 38 + t * 12;
        const yy = 28 + t * t * 6.5;
        px(xx, yy, C.W);
        px(xx, yy + 1, C.c4);
      }
    }, C.K);

    // Wrapped ceramic tail hugging lower right-front side
    part(() => {
      const outer = [
        [52, 43], [57, 45.5], [59.5, 50], [57.5, 55], [52, 57.5],
        [43, 57.5], [37, 56], [36, 53], [40, 51.5], [47, 52],
        [52.5, 50.5], [52, 47],
      ];
      fillPoly(outer, (x, y) => {
        if (y > 55) return C.c0;
        if (y > 53) return C.c1;
        if (y < 51 && x > 49) return C.c4;
        if (Math.abs(x * 0.7 + y * 0.5 - sweep) < 3) return C.W;
        return y < 53.5 ? C.c3 : C.c2;
      });
      px(55, 48, C.W);
      px(56, 49, C.W);
      px(41, 53, C.c4);
      px(42, 53, C.W);
    }, C.K);

    // Front sleeping ears (left & right peeking above head)
    part(() => {
      fillPoly([[16, 26], [14.5, 13.5], [24, 19]], (x, y) => (x < 17 ? C.c2 : C.c3));
      fillPoly([[17.2, 23.5], [16.3, 16.5], [22, 20]], C.p1);
      px(17.5, 19, C.p0);
      px(18.5, 20, C.p0);
    }, C.K);

    part(() => {
      fillPoly([[29, 19], [37.5, 13.5], [36, 26]], (x, y) => (x > 34 ? C.c1 : C.c3));
      fillPoly([[30.5, 20], [35.5, 16.5], [34.5, 23.5]], C.p1);
      px(33.5, 19, C.p0);
      px(32.5, 20, C.p0);
    }, C.K);

    // Plump sleeping porcelain cat head
    part(() => {
      oval(26, 33 - breathe * 0.3, 14.5, 12.2, (x, y) => ceramicShade(x, y, 25, 32, 15, 12.5, sweep));
      // Soft porcelain glaze crescent on forehead
      px(20, 24, C.W); px(21, 24, C.W); px(22, 24, C.W);
      px(18, 25, C.W); px(19, 25, C.W);
      px(17, 26, C.c4);
      // Cute rosy blush ovals
      oval(16.5, 35.5, 2.2, 1.3, C.p1);
      oval(33.5, 35.5, 2.2, 1.3, C.p1);
      // Peaceful closed sleeping eyes (curving downward)
      seg(17, 32, 19, 33.5, C.K);
      seg(19, 33.5, 21.5, 32, C.K);
      px(16.5, 31.5, C.K);
      seg(28, 32, 30.5, 33.5, C.K);
      seg(30.5, 33.5, 33, 32, C.K);
      px(33.5, 31.5, C.K);
      // Tiny pink nose and peaceful smile w
      px(24, 34, C.p0); px(25, 34, C.p0); px(24.5, 35, C.p0);
      px(23, 36.5, C.K); px(24, 36, C.K); px(25.5, 36, C.K); px(26.5, 36.5, C.K);
    }, C.K);

    // Tucked cute front paws peeking neatly beneath chin
    part(() => {
      oval(18, 52, 6, 4.2, (x, y) => (y > 54 ? C.c0 : y > 52 ? C.c2 : C.c4));
      px(16, 53, C.c1); px(16, 54, C.c1);
      px(19, 53, C.c1); px(19, 54, C.c1);
      px(15, 50, C.W); px(16, 50, C.W);
    }, C.K);

    part(() => {
      oval(31, 53, 6.2, 4.2, (x, y) => (y > 55 ? C.c0 : y > 53 ? C.c2 : C.c4));
      px(29, 54, C.c1); px(29, 55, C.c1);
      px(32, 54, C.c1); px(32, 55, C.c1);
      px(29, 51, C.W); px(30, 51, C.W);
    }, C.K);

    // Woven red ceramic collar band under head
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = 15 + t * 21.5;
        const y = 41.5 + Math.sin(t * Math.PI) * 4.2;
        px(x, y, C.r2);
        px(x, y + 1, C.r2);
        px(x, y + 2, C.r1);
        px(x, y + 3, C.r0);
        if (i > 3 && i < 12) px(x, y, C.r3);
      }
    }, C.K);

    // Small gleaming red bell on front of collar
    const bellPulse = Math.max(0, Math.sin((f - 6) * Math.PI * 2 / 24));
    part(() => {
      oval(25, 47.5, 4.1, 4.1, (x, y) => {
        const dx = (x - 25) / 4.1, dy = (y - 47.5) / 4.1;
        const l = -0.5 * dx - 0.6 * dy + 0.62 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        if (bellPulse > 0.72 && l > 0.35) return C.g1;
        if (l > 0.62) return C.W;
        if (l > 0.32) return C.r3;
        if (l > -0.05) return C.r2;
        if (l > -0.4) return C.r1;
        return C.r0;
      });
      // Bell slit groove & tiny pinhole
      seg(22, 48.5, 28, 48.5, C.r0);
      px(25, 49.5, C.K);
      px(25, 48.5, C.K);
      px(23.5, 45.5, C.W);
      px(24, 46, C.W);
    }, C.K);

    // Sharp sparkling glints on red bell & ceramic back
    const tBell = (f + 4) % 24;
    if (tBell < 9) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][tBell];
      star(24, 45, r, C.g0, C.g1);
    }
    const tEar = (f + 16) % P;
    if (tEar < 9) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][tEar];
      star(48, 25, r, C.c3, C.W);
    }
    const tTop = (f + 34) % P;
    if (tTop < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tTop];
      star(18, 12, r, C.c3, C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_cat_16bit;
},
function(){
const deco_framed_art_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2a1918"),
    g0: pack("#693f14"),
    g1: pack("#a66b1b"),
    g2: pack("#d99c28"),
    g3: pack("#ffcf4f"),
    g4: pack("#ffea88"),
    W: pack("#fffbe0"),
    w0: pack("#ffffff"),
    s0: pack("#1d1f4a"),
    s1: pack("#372f6e"),
    s2: pack("#644282"),
    s3: pack("#a85b86"),
    s4: pack("#e07c74"),
    s5: pack("#ffb470"),
    m0: pack("#231c3d"),
    m1: pack("#382b5a"),
    m2: pack("#583e72"),
    m3: pack("#7a5487"),
    lk0: pack("#21295c"),
    lk1: pack("#344482"),
    cr0: pack("#ffe688"),
    cr1: pack("#fff9d6"),
    cord: pack("#8c5e35"),
    cordL: pack("#c89358"),
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function cornerRosette(cx, cy) {
    oval(cx, cy, 3.3, 3.3, C.g0);
    oval(cx, cy, 2.5, 2.5, C.g2);
    oval(cx - 0.5, cy - 0.5, 1.5, 1.5, C.g3);
    px(cx - 1, cy - 1, C.W);
    px(cx + 1, cy + 1, C.g1);
  }

  function scene(f) {
    // Hanging brass nail & triangle cord
    part(() => {
      seg(34, 7, 17, 17, C.cord);
      seg(34, 8, 18, 17, C.cordL);
      seg(34, 7, 51, 17, C.cord);
      seg(34, 8, 50, 17, C.cordL);
      oval(34, 7, 2.2, 2.2, C.g1);
      px(33, 6, C.g4);
      px(34, 6, C.g3);
    }, C.K);

    // Ornate carved gold outer frame molding
    const fx0 = 9, fy0 = 15, fx1 = 58, fy1 = 59;
    part(() => {
      for (let y = fy0; y <= fy1; y++) {
        for (let x = fx0; x <= fx1; x++) {
          const dl = x - fx0, dr = fx1 - x, dt = y - fy0, db = fy1 - y;
          const d = Math.min(dl, dr, dt, db);
          if (d >= 7) continue;

          // Beveled carved ridges
          const isTopLeft = (dt === d && dl >= dt && dr > dt) || (dl === d && dt > dl && db >= dl);
          const isBotRight = !isTopLeft;

          // Decorative beaded edge dots along outer molding
          let col = C.g2;
          if (d === 0) col = isTopLeft ? C.g3 : C.g0;
          else if (d === 1) col = isTopLeft ? C.g4 : C.g1;
          else if (d === 2) {
            const notch = (dt === 2 || db === 2) ? (x % 4 === 0) : (y % 4 === 0);
            col = notch ? C.g0 : (isTopLeft ? C.g3 : C.g2);
          } else if (d === 3) col = isTopLeft ? C.g2 : C.g1;
          else if (d === 4) col = isTopLeft ? C.g3 : C.g2;
          else if (d === 5) col = isTopLeft ? C.g1 : C.g0;
          else col = C.g0;

          // Subtle antique sheen slide along top bar
          if (d === 1 && dt < 2 && Math.abs(x - (fx0 + (f * 2.2) % 48)) < 4) col = C.W;
          if (d === 4 && dl < 5 && Math.abs(y - (fy0 + (f * 1.8) % 44)) < 3) col = C.g4;
          px(x, y, col);
        }
      }
      // Subtle sculpted raised scallops along outer mid-bars
      for (const sx of [25, 34, 43]) {
        px(sx, fy0 - 1, C.g2); px(sx - 1, fy0 - 1, C.g3); px(sx + 1, fy0 - 1, C.g1);
        px(sx, fy1 + 1, C.g1); px(sx - 1, fy1 + 1, C.g2); px(sx + 1, fy1 + 1, C.g0);
      }
      for (const sy of [29, 37, 45]) {
        px(fx0 - 1, sy, C.g2); px(fx0 - 1, sy - 1, C.g3); px(fx0 - 1, sy + 1, C.g1);
        px(fx1 + 1, sy, C.g1); px(fx1 + 1, sy - 1, C.g2); px(fx1 + 1, sy + 1, C.g0);
      }
      cornerRosette(fx0 + 2, fy0 + 2);
      cornerRosette(fx1 - 2, fy0 + 2);
      cornerRosette(fx0 + 2, fy1 - 2);
      cornerRosette(fx1 - 2, fy1 - 2);
    }, C.K);

    // Inner recessed sunset mountain landscape painting
    const px0 = fx0 + 7, py0 = fy0 + 7, px1 = fx1 - 7, py1 = fy1 - 7;
    const skyRamp = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        const u = (x - px0) / (px1 - px0);
        const v = (y - py0) / (py1 - py0);

        if (y <= py0 + 18) {
          // Dusk gradient sky with soft Bayer transition
          const gt = ((y - py0) / 18) * (skyRamp.length - 1);
          const idx = Math.max(0, Math.min(skyRamp.length - 1, Math.floor(gt + bayer(x, y) - 0.15)));
          main[y * S + x] = skyRamp[idx];
        } else if (y <= py0 + 24) {
          main[y * S + x] = C.s5;
        } else {
          // Twilight lake reflection below horizon
          const wt = (y - (py0 + 24)) / 6;
          const wave = Math.sin(y * 1.4 + f * Math.PI * 2 / 24);
          if (Math.abs(x - 42) < 5 - wt * 1.5 && ((y + Math.floor(f / 4)) % 2 === 0)) {
            main[y * S + x] = wt < 0.5 ? C.cr0 : C.s5;
          } else if (wave > 0.35 && wt < 0.65) {
            main[y * S + x] = C.s3;
          } else {
            main[y * S + x] = wt < 0.5 ? C.lk1 : C.lk0;
          }
        }

        // Far twilight mountain range (soft violet)
        const farH = py0 + 20 - Math.max(0, 7 - Math.abs(x - 24) * 0.55) - Math.max(0, 5.5 - Math.abs(x - 41) * 0.55);
        if (y >= farH && y <= py0 + 24) {
          main[y * S + x] = y - farH < 2 ? C.m3 : C.m2;
        }

        // Closer dramatic dusk peak & sunlit ridge highlight
        const nearH = py0 + 22 - Math.max(0, 11 - Math.abs(x - 32) * 0.78) - Math.max(0, 6 - Math.abs(x - 19) * 0.9);
        if (y >= nearH && y <= py0 + 25) {
          if (x >= 32 && y - nearH < 2.2) main[y * S + x] = C.m3;
          else if (x < 32 && y - nearH < 1.5) main[y * S + x] = C.m1;
          else main[y * S + x] = y > py0 + 21 ? C.m0 : C.m1;
        }

        // Right foreground pine silhouette bank
        const bankH = py0 + 26 - Math.max(0, (x - 42) * 0.5);
        if (y >= bankH && y <= py1) {
          main[y * S + x] = C.m0;
        }
        // Subtle tiny shadow along top/left inner frame lip
        if (y === py0 || x === px0) main[y * S + x] = C.s0;
      }
    }

    // Tiny twinkling stars inside night sky
    const sA = Math.sin(f * Math.PI * 2 / 24);
    const sB = Math.sin((f + 8) * Math.PI * 2 / 24);
    const sC = Math.sin((f + 16) * Math.PI * 2 / 24);
    main[(py0 + 4) * S + (px0 + 6)] = sA > 0.2 ? C.w0 : C.s3;
    main[(py0 + 8) * S + (px0 + 11)] = sB > 0.2 ? C.W : C.s2;
    main[(py0 + 3) * S + (px0 + 17)] = sC > 0.2 ? C.w0 : C.s3;
    main[(py0 + 6) * S + (px0 + 24)] = sA < -0.2 ? C.w0 : C.s2;

    // Glowing golden crescent moon in upper-right sky
    const mcx = px1 - 9, mcy = py0 + 7;
    const moonGlow = Math.sin(f * Math.PI * 2 / 24) > 0.35;
    for (let y = mcy - 5; y <= mcy + 5; y++) {
      for (let x = mcx - 5; x <= mcx + 5; x++) {
        const d1 = Math.hypot(x - mcx, y - mcy);
        const d2 = Math.hypot(x - (mcx - 2.3), y - (mcy - 0.8));
        if (d1 <= 4.1 && d2 >= 3.2) {
          main[y * S + x] = (moonGlow && d1 < 3.6) ? C.cr1 : C.cr0;
        }
      }
    }

    // Sparkles on crescent moon & ornate frame corners
    const tMoon = (f + 12) % 24;
    if (tMoon < 8) {
      star(mcx + 3, mcy - 3, [0, 1, 2, 2, 1, 1, 0, 0][tMoon], C.g3, C.w0);
    }
    const tTopL = (f + 10) % P;
    if (tTopL < 10) {
      star(fx0 + 2, fy0 + 2, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][tTopL], C.g3, C.w0);
    }
    const tBotR = (f + 34) % P;
    if (tBotR < 10) {
      star(fx1 - 2, fy1 - 2, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][tBotR], C.g3, C.w0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_framed_art_16bit;
},
function(){
const deco_potpourri_bowl_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2a1d35"),
    gl0: pack("#697d9f"),
    gl1: pack("#94a9c9"),
    gl2: pack("#c2d3ea"),
    gl3: pack("#e4eefb"),
    gl4: pack("#f6faff"),
    W: pack("#ffffff"),
    pk0: pack("#8c2954"),
    pk1: pack("#c9477c"),
    pk2: pack("#f57eb0"),
    pk3: pack("#ffc6df"),
    pu0: pack("#4e2c73"),
    pu1: pack("#8352b3"),
    pu2: pack("#b88ae6"),
    pu3: pack("#e2c7ff"),
    be0: pack("#6c162b"),
    be1: pack("#b82c42"),
    be2: pack("#f2667a"),
    lf0: pack("#426133"),
    lf1: pack("#759c4d"),
    lf2: pack("#b0cf70"),
    cr0: pack("#e8c39b"),
    cr1: pack("#fff0d8"),
    scP: pack("#ffcce6"),
    scV: pack("#e6ccff"),
    scW: pack("#fffdf5"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) {
          px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
        }
      }
    }
  }

  function petal(cx, cy, rx, ry, ang, ramp) {
    oval(cx, cy, rx, ry, (u, v) => {
      if (v > 0.45) return ramp[0];
      if (v > 0.05 && Math.abs(u) < 0.7) return ramp[1];
      if (v < -0.55) return ramp[3];
      return ramp[2];
    }, ang);
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / P;

    // Back white glass bowl rim & interior recess
    part(() => {
      oval(34, 34.5, 26.5, 8.5, (u, v) => {
        if (v < -0.55) return C.gl4;
        if (v < -0.15) return C.gl2;
        return C.gl1;
      });
      oval(34, 35.5, 23.2, 6.2, (u, v) => (v < 0 ? C.gl0 : C.gl1));
    }, C.K);

    // Mound of dried botanical petals, berries & curled leaves
    part(() => {
      // Base tucked foliage cushion
      oval(34, 34, 21, 9, C.pk0);
      // Dried sage leaves peeking outward left & right
      petal(16, 33, 5.2, 2.7, -0.45, [C.lf0, C.lf0, C.lf1, C.lf2]);
      petal(52, 33, 5.2, 2.7, 0.42, [C.lf0, C.lf0, C.lf1, C.lf2]);
      petal(43, 25, 4.4, 2.4, -0.6, [C.lf0, C.lf1, C.lf1, C.lf2]);

      // Layered pink, magenta, violet & cream petals
      const pink = [C.pk0, C.pk1, C.pk2, C.pk3];
      const purp = [C.pu0, C.pu1, C.pu2, C.pu3];
      const cream = [C.cr0, C.cr0, C.cr1, C.W];

      petal(22, 30, 6.2, 3.8, -0.35, pink);
      petal(34, 24.5, 6.5, 4.2, 0.1, purp);
      petal(46, 30, 6.0, 3.8, 0.35, pink);
      petal(27, 26.5, 5.4, 3.4, -0.25, cream);
      petal(39, 28.5, 5.8, 3.8, 0.5, pink);
      petal(20, 34, 5.8, 3.6, 0.2, purp);
      petal(49, 34, 5.5, 3.4, -0.25, purp);
      petal(30, 32, 6.0, 3.9, 0.15, pink);
      petal(41, 33.5, 5.6, 3.5, -0.22, cream);
      petal(26, 35.5, 5.2, 3.2, -0.3, pink);
      petal(35, 35, 5.8, 3.6, 0.25, purp);
      petal(44, 36.5, 5.0, 3.0, 0.1, pink);

      // Cute glossy round dried berries tucked in the mound
      const berries = [
        [24, 29, 2.7], [38, 25.5, 2.5], [32, 33.5, 2.9], [46, 32.5, 2.6],
      ];
      for (const [bx, by, br] of berries) {
        oval(bx, by, br, br, (u, v) => {
          if (u < -0.15 && v < -0.15) return C.W;
          if (v > 0.35) return C.be0;
          if (v < -0.25) return C.be2;
          return C.be1;
        });
      }
      // Subtle top rose petal highlight curl
      px(33, 22, C.pu3); px(34, 22, C.W);
      px(26, 25, C.W); px(39, 27, C.pk3);
    }, C.K);

    // Front shallow white/ice-blue fluted glass bowl body
    part(() => {
      const shimmer = 14 + (f % P) * 0.9;
      for (let y = 34; y <= 57; y++) {
        const t = (y - 34) / 23;
        const hw = Math.sqrt(Math.max(0, 1 - t * t * 0.85)) * 26.5;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / (hw || 1);
          // Upper rounded glass lip curve
          const lipY = 34 + Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))) * 6.5;
          if (y < lipY) continue;

          // Subtle fluted vertical glass ribs
          const flute = Math.sin(u * 13);
          const showTint = y < 44 && Math.abs(u) < 0.72;
          const sheen = Math.abs((x + (y - 34) * 0.45) - shimmer) < 2.2;

          let col;
          if (y >= 54) {
            col = Math.abs(u) < 0.55 ? C.gl1 : C.gl0;
          } else if (sheen && y < 52) {
            col = C.W;
          } else if (y - lipY < 2.2) {
            col = Math.abs(u) < 0.8 ? C.W : C.gl3;
          } else if (u < -0.78 || u > 0.78) {
            col = u > 0.78 ? C.gl1 : C.gl3;
          } else if (showTint && flute > 0.35 && (Math.abs(u + 0.25) < 0.25)) {
            col = C.pk3;
          } else if (showTint && flute < -0.35 && (Math.abs(u - 0.25) < 0.25)) {
            col = C.pu3;
          } else if (y > 49) {
            col = u < -0.1 ? C.gl2 : C.gl1;
          } else if (flute > 0.55) {
            col = C.gl4;
          } else if (flute > -0.25) {
            col = C.gl3;
          } else {
            col = C.gl2;
          }
          px(x, y, col);
        }
      }
      // Curved heavy base foot ring underneath shallow bowl
      for (let x = 22; x <= 46; x++) {
        const u = (x - 34) / 12;
        if (Math.abs(u) <= 1) {
          px(x, 57 + Math.round((1 - u * u) * 1.4), C.gl1);
          px(x, 58 + Math.round((1 - u * u) * 1.4), C.gl0);
        }
      }
      // Crisp bright glass specular arc left-front
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        px(13 + t * 5, 42 + t * 9, i < 5 ? C.W : C.gl4);
        px(14 + t * 5, 42 + t * 9, C.gl4);
      }
    }, C.K);

    // Rising pale fragrant aroma light motes drifting lazily from petals
    const motes = [
      { bx: 21, phase: 0, col: C.scP, rise: 18, big: true },
      { bx: 31, phase: 10, col: C.scW, rise: 21, big: true },
      { bx: 42, phase: 22, col: C.scV, rise: 19, big: true },
      { bx: 36, phase: 34, col: C.scP, rise: 16, big: false },
      { bx: 26, phase: 40, col: C.scV, rise: 15, big: false },
    ];
    for (const m of motes) {
      const life = ((f + m.phase) % P) / P;
      if (life > 0.78) continue;
      const t = life / 0.78;
      const x = Math.round(m.bx + Math.sin(t * Math.PI * 2.5 + ph * 0 + m.phase) * 2.8);
      const y = Math.round(24 - t * m.rise);
      if (y < 5) continue;
      if (m.big && t > 0.16 && t < 0.62) {
        star(x, y, 2, m.col, C.W);
      } else if (t > 0.08 && t < 0.72) {
        star(x, y, 1, m.col, C.W);
      } else {
        post.push([x, y, m.col]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_potpourri_bowl_16bit;
},
function(){
const mat_wood_plank_stack_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2c170f"),
    d0: pack("#522815"),
    d1: pack("#7a3f1f"),
    m0: pack("#a65e2d"),
    m1: pack("#c97e42"),
    l0: pack("#e39f59"),
    l1: pack("#f4bd78"),
    h0: pack("#ffda9c"),
    h1: pack("#fff3cd"),
    W: pack("#fffdf0"),
    e0: pack("#69351a"),
    e1: pack("#8f4f28"),
    e2: pack("#ba743f"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function plank(ox, oy, seed, sheenX) {
    // 3/4 oblique timber plank: long receding top, front edge, right end-grain
    const lx = ox, ly = oy + 11;
    const rx = ox + 35, ry = oy + 20;
    const bx = ox + 47, by = oy + 10;
    const tx = ox + 12, ty = oy + 1;
    const th = 9;

    part(() => {
      // Top wide face
      fillPoly([[tx, ty], [bx, by], [rx, ry], [lx, ly]], (x, y) => {
        const u = (x - lx) / 47;
        const v = (y - ty) / 19;
        const diag = (x - ox) + (y - oy) * 1.45;
        const ds = Math.abs(diag - sheenX);

        // Soft wood grain bands flowing along length
        const grainCoord = (y - oy) - (x - ox) * 0.25 + Math.sin((x - ox) * 0.16 + seed) * 1.4;
        const grain = Math.sin(grainCoord * 1.55);

        // Tiny knot oval on top plank
        const knotD = Math.hypot((x - (ox + 26 + seed * 3)) / 3.4, (y - (oy + 10 + (seed === 1 ? 1 : -1))) / 1.8);
        if (knotD < 0.7 && seed === 2) return C.d0;
        if (knotD < 1.25 && seed === 2) return C.m0;

        if (ds < 2.2) return C.W;
        if (ds < 4.8) return C.h1;
        if (ds < 7.2) return C.h0;
        if (grain > 0.65) return C.m1;
        if (grain < -0.7) return C.l0;
        return u < 0.45 && v < 0.65 ? C.l1 : C.l0;
      });

      // Front long milled face
      fillPoly([[lx, ly], [rx, ry], [rx, ry + th], [lx, ly + th]], (x, y) => {
        const relY = y - (ly + (x - lx) * (ry - ly) / (rx - lx));
        const diag = (x - ox) + (y - oy) * 1.45;
        const ds = Math.abs(diag - sheenX);
        if (relY < 1.4) return ds < 6 ? C.W : C.h0;
        if (ds < 3.0) return C.h0;
        const grain = Math.sin((relY * 2.1) + Math.sin(x * 0.25 + seed) * 0.8);
        if (relY > th - 1.6) return C.d0;
        if (grain > 0.55) return C.d1;
        return C.m0;
      });

      // Right end-grain cross-section face with annual rings
      fillPoly([[rx, ry], [bx, by], [bx, by + th], [rx, ry + th]], (x, y) => {
        const ecx = rx + 6;
        const ecy = ry - 0.5;
        const rd = Math.hypot((x - ecx) * 0.85, (y - ecy) * 1.15);
        if (rd < 1.1) return C.d0;
        const ring = Math.sin(rd * 1.85);
        if (ring > 0.5) return C.d0;
        if (ring > -0.1) return C.e0;
        return (x - rx) > 8 ? C.e1 : C.e2;
      });

      // Crisp chamfer bevel highlight between top & front face
      const n = 35;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const cx = lx + (rx - lx) * t;
        const cy = ly + (ry - ly) * t;
        px(cx, cy, Math.abs((cx - ox) + (cy - oy) * 1.45 - sheenX) < 6 ? C.W : C.h0);
      }
      // Corner front vertical bevel
      for (let j = 0; j < th; j++) {
        px(rx, ry + j, j < 2 ? C.h0 : C.m1);
      }
    }, C.K);
  }

  function scene(f) {
    const sheenX = -14 + (f / P) * 112;
    // Stack 3 nicely milled planks slightly staggered for rich depth
    plank(6, 30, 0, sheenX - 10);
    plank(12, 20, 1, sheenX - 4);
    plank(8, 10, 2, sheenX + 2);

    // Subtle gleaming sparkle riding the top bevel sheen peak
    const tSp = (f + 42) % P;
    if (tSp < 10) {
      star(30, 20, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][tSp], C.h0, C.W);
    }
    const tSp2 = (f + 16) % P;
    if (tSp2 < 8) {
      star(44, 34, [0, 1, 2, 2, 1, 0, 0, 0][tSp2], C.h0, C.W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_wood_plank_stack_16bit;
},
function(){
const mat_gold_nugget_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2c180e"),
    b0: pack("#5e2e0b"),
    b1: pack("#8f4b10"),
    g0: pack("#bf7416"),
    g1: pack("#e39f1c"),
    g2: pack("#ffca2c"),
    g3: pack("#ffea6e"),
    W: pack("#fffde0"),
    w0: pack("#ffffff"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  const facets = [
    { pts: [[26, 12], [38, 10], [45, 17], [36, 24], [24, 21]], c: C.g3, hi: C.W, id: 0 },
    { pts: [[16, 18], [26, 12], [24, 21], [19, 29], [10, 29]], c: C.g2, hi: C.g3, id: 1 },
    { pts: [[24, 21], [36, 24], [39, 34], [27, 36], [19, 29]], c: C.g2, hi: C.g3, id: 2 },
    { pts: [[36, 24], [45, 17], [53, 21], [50, 31], [39, 34]], c: C.g1, hi: C.g2, id: 3 },
    { pts: [[45, 17], [54, 15], [59, 25], [53, 30], [50, 31], [53, 21]], c: C.g2, hi: C.g3, id: 4 },
    { pts: [[10, 29], [19, 29], [23, 39], [14, 43], [8, 37]], c: C.g0, hi: C.g1, id: 5 },
    { pts: [[19, 29], [27, 36], [30, 48], [22, 50], [14, 43], [23, 39]], c: C.b1, hi: C.g0, id: 6 },
    { pts: [[27, 36], [39, 34], [45, 42], [39, 53], [30, 48]], c: C.g1, hi: C.g2, id: 7 },
    { pts: [[39, 34], [50, 31], [57, 36], [54, 46], [45, 42]], c: C.g0, hi: C.g1, id: 8 },
    { pts: [[50, 31], [59, 25], [60, 34], [57, 36]], c: C.b1, hi: C.g0, id: 9 },
    { pts: [[14, 43], [22, 50], [26, 56], [16, 54], [11, 48]], c: C.b0, hi: C.b1, id: 10 },
    { pts: [[22, 50], [30, 48], [39, 53], [44, 57], [26, 56]], c: C.b0, hi: C.b1, id: 11 },
    { pts: [[39, 53], [45, 42], [54, 46], [53, 53], [44, 57]], c: C.b1, hi: C.g0, id: 12 },
  ];

  function scene(f) {
    const sheenPos = -4 + (f / P) * 80;

    part(() => {
      for (const fa of facets) {
        const pulse = Math.sin((f * 2 + fa.id * 9) * Math.PI * 2 / P);
        fillPoly(fa.pts, (x, y) => {
          const d = Math.abs((x * 0.72 + y * 0.58) - sheenPos);
          if (d < 2.2 && fa.c !== C.b0) return C.W;
          if (d < 4.5 && (fa.c === C.g3 || fa.c === C.g2)) return C.g3;
          if (pulse > 0.85 && fa.id <= 4 && (x + y) % 3 !== 0) return fa.hi;
          // Crisp rocky micro-pitting shadow dots on darker facets
          if (fa.c === C.b1 && ((x * 7 + y * 13) % 19 === 0)) return C.b0;
          if (fa.c === C.g0 && ((x * 11 + y * 5) % 23 === 0)) return C.b1;
          return fa.c;
        });
      }

      // Crisp specular facet ridge lines catching blazing highlights
      seg(26, 12, 38, 10, C.W);
      seg(27, 13, 37, 11, C.g3);
      seg(16, 18, 26, 12, C.g3);
      seg(24, 21, 36, 24, C.W);
      seg(19, 29, 24, 21, C.g3);
      seg(36, 24, 45, 17, C.g3);
      seg(45, 17, 54, 15, C.W);
      seg(27, 36, 39, 34, C.g3);
      seg(39, 34, 50, 31, C.g2);

      // Deep forged crease dark shadow accents in crevices
      seg(19, 29, 27, 36, C.b0);
      seg(24, 21, 27, 36, C.b1);
      seg(27, 36, 30, 48, C.b0);
      seg(36, 24, 39, 34, C.b0);
      seg(39, 34, 45, 42, C.b0);
      seg(14, 43, 22, 50, C.b0);
      seg(30, 48, 39, 53, C.b0);
      seg(45, 42, 54, 46, C.b0);
      seg(10, 29, 19, 29, C.b1);
      // Little specular dots sitting on sharp corners
      px(31, 14, C.w0); px(32, 14, C.w0); px(31, 15, C.W);
      px(21, 20, C.W); px(52, 18, C.W); px(35, 36, C.g3);
    }, C.K);

    // Craggy angular satellite gold lump fused cleanly to lower-left ridge
    part(() => {
      fillPoly([[8, 41], [13, 36], [19, 43], [16, 51], [10, 49], [7, 45]], (x, y) => {
        if (y < 41 && x < 14) return C.g3;
        if (y < 45) return C.g2;
        if (x > 14) return C.b0;
        return C.g0;
      });
      seg(13, 36, 15, 44, C.b0);
      seg(8, 41, 13, 36, C.W);
    }, C.K);

    // Sequential twinkling star bursts around nugget corners
    const bursts = [
      { x: 37, y: 11, at: 0, rMax: 4 },
      { x: 54, y: 16, at: 10, rMax: 3 },
      { x: 15, y: 20, at: 20, rMax: 3 },
      { x: 55, y: 37, at: 30, rMax: 4 },
      { x: 24, y: 36, at: 40, rMax: 3 },
    ];
    for (const b of bursts) {
      const t = (f - b.at + P) % P;
      if (t < 10) {
        const seq = b.rMax === 4
          ? [0, 1, 2, 3, 4, 3, 2, 1, 0, 0]
          : [0, 1, 2, 3, 3, 2, 1, 0, 0, 0];
        star(b.x, b.y, seq[t], C.g2, C.w0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_gold_nugget_16bit;
},
function(){
const mat_silver_ore_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#1b1929"),
    r0: pack("#2a2c40"),
    r1: pack("#3f435c"),
    r2: pack("#585d78"),
    r3: pack("#757b98"),
    r4: pack("#949ab6"),
    v0: pack("#5c7094"),
    v1: pack("#8ea4c7"),
    v2: pack("#bfd2ec"),
    v3: pack("#e2eefc"),
    W: pack("#f9fcff"),
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      px(x, y, typeof fn === "function" ? fn(i, n, x, y) : fn);
    }
  }

  function veinStroke(pts, f, offset) {
    const wave = ((f + offset) % P) / P;
    const totalSegs = pts.length - 1;
    for (let s = 0; s < totalSegs; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      seg(x0, y0, x1, y1, (i, n, x, y) => {
        const u = (s + i / n) / totalSegs;
        const d = Math.abs(u - wave * 1.35 + 0.12);
        const col = d < 0.08 ? C.W : d < 0.18 ? C.v3 : C.v2;
        px(x, y + 1, C.v0);
        px(x + 1, y + 1, C.v0);
        px(x - 1, y, d < 0.14 ? C.v3 : C.v1);
        px(x, y - 1, C.v1);
        return col;
      });
    }
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function scene(f) {
    part(() => {
      // Host angular slate rock faces
      const topLeft = [[17, 22], [30, 12], [44, 15], [35, 29], [20, 32]];
      const topRight = [[44, 15], [55, 22], [58, 34], [46, 37], [35, 29]];
      const leftFace = [[9, 34], [17, 22], [20, 32], [23, 47], [13, 52], [8, 44]];
      const midFace = [[20, 32], [35, 29], [46, 37], [43, 53], [29, 57], [23, 47]];
      const rightFace = [[46, 37], [58, 34], [60, 46], [51, 55], [43, 53]];

      fillPoly(topLeft, (x, y) => (y < 19 && bayer(x, y) > 0.35 ? C.r4 : C.r3));
      fillPoly(topRight, (x, y) => (x > 50 ? C.r2 : bayer(x, y) > 0.55 ? C.r3 : C.r2));
      fillPoly(leftFace, (x, y) => (y > 42 ? C.r0 : C.r1));
      fillPoly(midFace, (x, y) => (y > 46 ? C.r0 : bayer(x, y) > 0.65 ? C.r2 : C.r1));
      fillPoly(rightFace, (x, y) => (x > 53 || y > 47 ? C.r0 : C.r1));

      // Crisp dark fracture creases between rock planes
      seg(17, 22, 20, 32, C.r0);
      seg(20, 32, 35, 29, C.r4);
      seg(35, 29, 44, 15, C.r1);
      seg(35, 29, 46, 37, C.r3);
      seg(20, 32, 23, 47, C.r0);
      seg(46, 37, 43, 53, C.r0);
      seg(46, 37, 58, 34, C.r2);

      // Bold branching gleaming silver ore veins slicing through host rock
      veinStroke([[18, 26], [28, 22], [34, 29], [31, 41], [37, 52]], f, 0);
      veinStroke([[34, 29], [46, 28], [54, 34]], f, 12);
      veinStroke([[12, 41], [21, 38], [31, 41]], f, 24);
      veinStroke([[39, 43], [49, 45], [56, 42]], f, 32);

      // Crisp edge rim specular on sunlit upper rock edge
      seg(18, 21, 30, 12, C.r4);
      seg(30, 12, 43, 15, C.r4);
    }, C.K);

    // Embedded jagged silver ore crystal seams emerging organically along rock fractures
    const seam1 = [[22, 23], [29, 17], [34, 21], [32, 27], [24, 28]];
    const seam2 = [[42, 22], [49, 21], [54, 26], [49, 31], [43, 29]];
    const seam3 = [[25, 37], [32, 34], [38, 40], [34, 46], [26, 44]];
    const seam4 = [[11, 38], [17, 36], [20, 41], [15, 45], [10, 43]];
    const drawSeam = (pts, phase) => {
      const flash = Math.sin((f + phase) * Math.PI * 2 / 24);
      part(() => {
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        fillPoly(pts, (x, y) => {
          const ridge = (x - cx) * 0.5 + (y - cy) * 0.8;
          if (ridge < -1.5) return flash > 0.25 ? C.W : C.v3;
          if (ridge < 0.8) return C.v2;
          if (ridge < 2.4) return C.v1;
          return C.v0;
        });
        seg(pts[0][0], pts[0][1], pts[1][0], pts[1][1], C.W);
        seg(pts[1][0], pts[1][1], pts[2][0], pts[2][1], C.v3);
      }, C.r0);
    };
    drawSeam(seam1, 0);
    drawSeam(seam2, 16);
    drawSeam(seam3, 28);
    drawSeam(seam4, 38);

    // Crisp sequential silver vein sparkles
    const glints = [
      { x: 30, y: 12, at: 4, r: 3 },
      { x: 51, y: 16, at: 16, r: 3 },
      { x: 20, y: 38, at: 28, r: 2 },
      { x: 32, y: 42, at: 36, r: 4 },
      { x: 52, y: 33, at: 44, r: 2 },
    ];
    for (const g of glints) {
      const t = (f - g.at + P) % P;
      if (t < 9) {
        const rr = g.r === 4
          ? [0, 1, 2, 3, 4, 3, 2, 1, 0][t]
          : g.r === 3
            ? [0, 1, 2, 3, 2, 1, 0, 0, 0][t]
            : [0, 1, 2, 2, 1, 0, 0, 0, 0][t];
        star(g.x, g.y, rr, C.v2, C.W);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_silver_ore_16bit;
},
function(){
const mat_red_brick_stack_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const post = [];
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#2c1415"),
    d0: pack("#5a1d1c"),
    d1: pack("#7f2822"),
    m0: pack("#a63829"),
    m1: pack("#c84c35"),
    l0: pack("#e06848"),
    l1: pack("#f29166"),
    h0: pack("#ffbc8c"),
    W: pack("#ffeed4"),
    hole: pack("#421414"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function star(cx, cy, r, cOut, cIn) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r <= 0) return;
    post.push([cx, cy, cIn]);
    for (let i = 1; i <= r; i++) {
      const col = i === r ? cOut : cIn;
      post.push([cx - i, cy, col], [cx + i, cy, col], [cx, cy - i, col], [cx, cy + i, col]);
    }
  }

  function brick(ox, oy, seed, sheenX, shadowTop) {
    // Chunky kiln-fired 3/4 oblique brick: top, front, right side
    const lx = ox, ly = oy + 10;
    const fx = ox + 20, fy = oy + 18;
    const rx = ox + 32, ry = oy + 8;
    const tx = ox + 12, ty = oy;
    const h = 13;

    part(() => {
      // Top wide face
      fillPoly([[tx, ty], [rx, ry], [fx, fy], [lx, ly]], (x, y) => {
        const dSheen = Math.abs((x * 0.8 + y * 0.9) - sheenX);
        if (shadowTop && y < oy + 11 && x > ox + 8 && x < ox + 26) return C.d1;
        if (dSheen < 2.2) return C.W;
        if (dSheen < 4.5) return C.h0;
        const grain = (x * 7 + y * 13 + seed * 19) % 23;
        if (grain === 0) return C.m1;
        if (grain === 1) return C.l1;
        return (x - ox) < 16 ? C.l1 : C.l0;
      });

      // Subtle authentic recessed clay brick frog channel (3 holes / groove)
      if (!shadowTop) {
        const holes = [[ox + 12, oy + 6.5], [ox + 17, oy + 9], [ox + 22, oy + 11.5]];
        for (const [hx, hy] of holes) {
          px(hx, hy, C.hole); px(hx + 1, hy, C.hole);
          px(hx, hy + 1, C.d0); px(hx + 1, hy + 1, C.d1);
          px(hx - 1, hy, C.d1); px(hx, hy - 1, C.m0);
          px(hx + 2, hy + 1, C.l1);
        }
      }

      // Front long vertical face
      fillPoly([[lx, ly], [fx, fy], [fx, fy + h], [lx, ly + h]], (x, y) => {
        const relY = y - (ly + (x - lx) * (fy - ly) / (fx - lx));
        const dSheen = Math.abs((x * 0.8 + y * 0.9) - sheenX);
        if (relY < 1.5) return dSheen < 5 ? C.W : C.h0;
        if (relY > h - 1.8) return C.d0;
        if (dSheen < 2.5) return C.l1;
        const speck = (x * 11 + y * 7 + seed * 13) % 17;
        if (speck === 0) return C.d1;
        if (speck === 1) return C.l0;
        return C.m1;
      });

      // Right shaded vertical face
      fillPoly([[fx, fy], [rx, ry], [rx, ry + h], [fx, fy + h]], (x, y) => {
        const relY = y - (fy + (x - fx) * (ry - fy) / (rx - fx));
        if (relY < 1.5) return C.l0;
        if (relY > h - 1.8) return C.d0;
        const speck = (x * 5 + y * 13 + seed * 7) % 15;
        if (speck === 0) return C.d0;
        return C.m0;
      });

      // Sunlit front-top chamfer edge & vertical corner highlight
      seg(lx, ly, fx, fy, C.h0);
      seg(tx, ty, lx, ly, C.l1);
      seg(fx, fy, fx, fy + h - 1, C.l0);
      px(fx, fy, C.W);
      px(lx, ly, C.W);
    }, C.K);
  }

  function scene(f) {
    const sheenX = 12 + (f / P) * 86;
    // Two base bricks arranged side by side with charming overlap, one brick crowning top
    brick(6, 28, 1, sheenX - 8, true);
    brick(29, 25, 2, sheenX - 2, true);
    brick(17, 13, 3, sheenX + 4, false);

    // Subtle soft sparkle glints on sunlit terracotta corners
    const t1 = (f + 2) % P;
    if (t1 < 10) star(29, 13, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t1], C.h0, C.W);
    const t2 = (f + 20) % P;
    if (t2 < 9) star(17, 30, [0, 1, 2, 2, 1, 1, 0, 0, 0][t2], C.h0, C.W);
    const t3 = (f + 36) % P;
    if (t3 < 10) star(49, 43, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t3], C.h0, C.W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    post.length = 0;
    scene(f);
    for (let i = 0; i < post.length; i++) {
      const p = post[i];
      if (p[0] >= 3 && p[1] >= 3 && p[0] <= S - 4 && p[1] <= S - 4) {
        main[p[1] * S + p[0]] = p[2];
      }
    }
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_red_brick_stack_16bit;
},
function(){
const mat_white_cloth_roll_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#282136"),
    c0: pack("#7f8dac"),
    c1: pack("#a7b4ce"),
    c2: pack("#cdd7e8"),
    c3: pack("#eaf0f8"),
    c4: pack("#f8fbff"),
    W: pack("#ffffff"),
    hem: pack("#8da5cb"),
    w0: pack("#5a3118"),
    w1: pack("#8a5027"),
    w2: pack("#be7a42"),
    w3: pack("#e5ae70"),
    w4: pack("#f8d7a6"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = S, hi = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / P;
    const sheenX = 12 + (f % P) * 1.1;

    // Right wooden dowel core peg sticking out behind cloth roll
    part(() => {
      oval(56.5, 23, 4.2, 5.2, (u, v) => (v > 0.35 ? C.w0 : v < -0.35 ? C.w3 : C.w1));
      for (let x = 48; x <= 57; x++) {
        for (let y = 18; y <= 28; y++) {
          const dy = y - 23;
          if (Math.abs(dy) <= 4.3 && x <= 56) {
            px(x, y, dy < -2 ? C.w3 : dy < 0.5 ? C.w2 : dy < 2.8 ? C.w1 : C.w0);
          }
        }
      }
      oval(56.5, 23, 2.2, 3.0, C.w0);
      px(56, 22, C.w2);
    }, C.K);

    // Draped billowing white cotton tail unfurling gracefully downward
    part(() => {
      const steps = 26;
      const topY = 30;
      const leftPts = [];
      const rightPts = [];
      const rows = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sway = Math.sin(ph - t * 2.5) * (0.8 + 4.4 * t * t);
        const cx = 31 + t * 5.5 + sway;
        const halfW = 16.5 - t * 1.0 + Math.sin(t * 3.1) * 0.6;
        const y = topY + t * 29;
        rows.push({ cx, y, halfW, t, sway });
        leftPts.push([cx - halfW, y]);
        rightPts.push([cx + halfW, y]);
      }
      const tailPoly = leftPts.concat(rightPts.slice().reverse());
      fillPoly(tailPoly, (x, y) => {
        const idx = Math.max(0, Math.min(steps, Math.round((y - topY) / 29 * steps)));
        const r = rows[idx];
        const u = (x - r.cx) / r.halfW;
        // Soft billowing pleated drapery ripples
        const fold = Math.sin(u * 4.2 + Math.sin(r.t * 3.8 - ph) * 1.15);
        // Deep cast shadow directly underneath rolled bolt
        if (r.t < 0.14) return C.c0;
        if (r.t < 0.25) return u < -0.5 ? C.c2 : C.c1;
        // Delicate stitched selvedge blue-grey dashed hem near bottom & sides
        if (r.t > 0.89 && (Math.round(x) % 3 !== 0)) return C.hem;
        if (Math.abs(u) > 0.84 && (Math.round(y) % 3 === 0)) return C.hem;
        if (r.t > 0.94) return C.c1;
        if (fold > 0.58) return C.W;
        if (fold > 0.12) return C.c4;
        if (fold > -0.35) return C.c3;
        if (fold > -0.72) return C.c2;
        return C.c1;
      });
    }, C.K);

    // Main plump white cotton cloth roll cylinder
    part(() => {
      for (let x = 14; x <= 51; x++) {
        const u = (x - 14) / 37;
        const cy = 24 - u * 1.5;
        const ry = 11.2 - u * 0.5;
        for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
          const v = (y - cy) / ry;
          if (Math.abs(v) > 1) continue;
          const sheen = Math.abs((x + (y - cy) * 0.6) - sheenX) < 3.0;
          // Subtle fine cotton weave texture lines
          const weave = (x + y) % 5 === 0;
          let col;
          if (sheen && v < 0.25) col = C.W;
          else if (v < -0.58) col = C.W;
          else if (v < -0.15) col = weave ? C.c3 : C.c4;
          else if (v < 0.35) col = C.c3;
          else if (v < 0.72) col = C.c2;
          else col = C.c1;
          px(x, y, col);
        }
      }
      // Subtle curved fold wraps near right spiral cap
      for (let t = -0.8; t <= 0.8; t += 0.1) {
        const y = 24 + t * 9.5;
        px(48, y, C.c2);
        px(49, y, C.c1);
      }
      // Left spiral end cap showing layers of wrapped white cotton
      oval(14, 24.5, 6.8, 11.2, (u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.42) return C.w0;
        const ring = Math.sin(d * 18 + Math.atan2(v, u) * 0.6);
        if (ring > 0.35) return C.c1;
        return v < -0.2 ? C.c4 : C.c3;
      });
    }, C.K);

    // Front left wooden dowel core sticking out cleanly of spiral
    part(() => {
      for (let x = 8; x <= 15; x++) {
        for (let y = 19; y <= 30; y++) {
          const dy = y - 24.5;
          if (Math.abs(dy) <= 4.3) {
            px(x, y, dy < -2 ? C.w4 : dy < 0.2 ? C.w3 : dy < 2.6 ? C.w2 : C.w0);
          }
        }
      }
      oval(8.2, 24.5, 3.0, 4.4, (u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.3) return C.w0;
        if (d < 0.62) return C.w2;
        return v < -0.2 ? C.w4 : C.w1;
      });
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_white_cloth_roll_16bit;
},
function(){
const mat_rope_yarn_blue_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: pack("#17223d"),
    d0: pack("#17376b"),
    d1: pack("#1e5094"),
    m0: pack("#2874bd"),
    m1: pack("#3e9de0"),
    l0: pack("#6cc2f8"),
    l1: pack("#a7defe"),
    W: pack("#e5f6ff"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = C.K) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(S - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(S - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          main[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          main[i] = edge;
        }
      }
    }
    for (let ry = by0; ry <= by1; ry++) {
      tmp.fill(0, ry * S + bx0, ry * S + bx1 + 1);
    }
  }

  function strandBand(cx, cy, R, ang, shift, halfW) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > R) continue;
        const u = dx * ca + dy * sa;
        const v = dy * ca - dx * sa;
        const rel = v - shift;
        if (Math.abs(rel) > halfW) continue;
        // Edge groove crease of yarn strand + fluffy wool twist notches
        const l = -0.45 * (dx / R) - 0.55 * (dy / R) + 0.7 * Math.sqrt(Math.max(0, 1 - (dist / R) ** 2));
        const edgeDist = Math.abs(rel) / halfW;
        const twist = Math.sin((u * 0.75) + rel * 0.4);
        if (edgeDist > 0.78) {
          px(x, y, l > 0.2 ? C.d1 : C.d0);
        } else {
          let level = l + twist * 0.16 - edgeDist * 0.18;
          if (level > 0.85) px(x, y, C.W);
          else if (level > 0.55) px(x, y, C.l1);
          else if (level > 0.28) px(x, y, C.l0);
          else if (level > 0.02) px(x, y, C.m1);
          else if (level > -0.25) px(x, y, C.m0);
          else px(x, y, C.d1);
        }
      }
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / P;
    const roll = Math.sin(ph) * 1.8;
    const bob = -Math.abs(Math.sin(ph)) * 1.0;
    const cx = 31 + roll;
    const cy = 34 + bob;
    const R = 19.5;
    const rot = roll * 0.07;

    // Dancing curly trailing yarn strand curling smoothly lower-right
    part(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = cx + 13.5 + t * 12.0 - Math.sin(t * Math.PI * 1.7) * 3.0 + Math.sin(ph - t * 2.8) * (0.9 + 2.0 * t);
        const y = cy + 11.5 + Math.sin(t * Math.PI * 1.6 + 0.3) * 6.5 + t * 2.2 + Math.cos(ph * 2 - t * 2.2) * (0.8 + 1.4 * t);
        const rad = t > 0.9 ? 1.3 : 1.9;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              const twist = (i + dx) % 4;
              let col = dy < 0 ? C.l1 : dy > 0 ? C.d1 : C.m1;
              if (twist === 0 && dy <= 0) col = C.W;
              else if (twist === 2 && dy >= 0) col = C.m0;
              px(x + dx, y + dy, col);
            }
          }
        }
      }
    }, C.K);

    // Main plump fluffy sky-blue yarn ball built from overlapping wrapped skeins
    part(() => {
      // Base sphere silhouette shaded cool-blue bottom right to bright sky top left
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d > R) continue;
          const l = -0.45 * (dx / R) - 0.55 * (dy / R) + 0.7 * Math.sqrt(Math.max(0, 1 - (d / R) ** 2));
          px(x, y, l > 0.6 ? C.l0 : l > 0.2 ? C.m1 : l > -0.15 ? C.m0 : C.d1);
        }
      }

      // Layered crisscross yarn skein bundles for authentic cozy texture
      strandBand(cx, cy, R, 0.55 + rot, -11, 3.2);
      strandBand(cx, cy, R, 0.55 + rot, -4, 3.5);
      strandBand(cx, cy, R, 0.55 + rot, 3, 3.4);
      strandBand(cx, cy, R, 0.55 + rot, 10, 3.3);

      strandBand(cx, cy, R, -0.78 + rot, -9, 3.5);
      strandBand(cx, cy, R, -0.78 + rot, -1, 3.6);
      strandBand(cx, cy, R, -0.78 + rot, 7, 3.4);

      strandBand(cx, cy, R, 1.38 + rot, -4, 3.2);
      strandBand(cx, cy, R, 1.38 + rot, 4, 3.4);

      strandBand(cx, cy, R, 0.12 + rot, -2, 3.2);

      // Cute fuzzy wool tufts peeking gently around edge
      for (let k = 0; k < 14; k++) {
        const a = k * Math.PI * 2 / 14 + rot * 0.6;
        const tx = cx + Math.cos(a) * (R + 0.6);
        const ty = cy + Math.sin(a) * (R + 0.6);
        px(tx, ty, Math.sin(a) < 0 ? C.l0 : C.m0);
      }
      // Crisp bright fluffy crown highlight
      px(cx - 8, cy - 11, C.W); px(cx - 7, cy - 12, C.W); px(cx - 6, cy - 11, C.l1);
      px(cx - 10, cy - 8, C.W); px(cx - 9, cy - 9, C.l1);
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    scene(f);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_rope_yarn_blue_16bit;
}
]);
