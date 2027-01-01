window.pixelBatch("9351-16bit",[
function(){
const mat_coal_chunks_16bit = (() => {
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
    K: pack("#0d0c17"),
    c0: pack("#141524"),
    c1: pack("#212438"),
    c2: pack("#343a54"),
    c3: pack("#4f5878"),
    c4: pack("#7f8eb3"),
    g0: pack("#c8d6f0"),
    W: pack("#f4f8ff"),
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

  function chunk(facets, edges, f, offset) {
    const sweep = -10 + ((f + offset) % P) / P * 94;
    part(() => {
      for (const fa of facets) {
        fillPoly(fa.pts, (x, y) => {
          const d = Math.abs((x * 0.78 - y * 0.52) - (sweep - 26));
          if (fa.gloss && d < 1.8) return C.w0;
          if (fa.gloss && d < 3.6) return C.W;
          if (fa.gloss && d < 5.5) return C.g0;
          if (!fa.gloss && d < 1.4 && fa.c !== C.c0) return C.c4;
          // Angular coal grain fracture speckles
          if (fa.c === C.c1 && (x * 7 + y * 11) % 21 === 0) return C.c0;
          if (fa.c === C.c2 && (x * 13 + y * 5) % 19 === 0) return C.c1;
          return fa.c;
        });
      }
      for (const [x0, y0, x1, y1, col] of edges) {
        seg(x0, y0, x1, y1, col);
      }
    }, C.K);
  }

  function scene(f) {
    // Large hero rear coal chunk
    chunk([
      { pts: [[21, 18], [33, 10], [45, 16], [37, 29], [23, 28]], c: C.c3, gloss: true },
      { pts: [[16, 30], [21, 18], [23, 28], [25, 42], [14, 41]], c: C.c1, gloss: false },
      { pts: [[23, 28], [37, 29], [39, 44], [25, 42]], c: C.c2, gloss: true },
      { pts: [[37, 29], [45, 16], [52, 26], [47, 42], [39, 44]], c: C.c1, gloss: false },
    ], [
      [21, 18, 33, 10, C.g0],
      [33, 10, 45, 16, C.c4],
      [23, 28, 37, 29, C.W],
      [37, 29, 45, 16, C.c4],
      [37, 29, 39, 44, C.c0],
      [23, 28, 25, 42, C.c0],
    ], f, 0);

    // Medium angular right-front coal chunk
    chunk([
      { pts: [[37, 36], [48, 29], [57, 36], [49, 46], [38, 46]], c: C.c3, gloss: true },
      { pts: [[33, 47], [37, 36], [38, 46], [40, 56], [30, 54]], c: C.c0, gloss: false },
      { pts: [[38, 46], [49, 46], [51, 57], [40, 56]], c: C.c1, gloss: false },
      { pts: [[49, 46], [57, 36], [60, 47], [51, 57]], c: C.c2, gloss: true },
    ], [
      [37, 36, 48, 29, C.W],
      [48, 29, 57, 36, C.c4],
      [38, 46, 49, 46, C.g0],
      [49, 46, 57, 36, C.c4],
      [49, 46, 51, 57, C.c0],
    ], f, 16);

    // Small angular left-front coal chunk
    chunk([
      { pts: [[10, 38], [22, 33], [31, 41], [23, 48], [11, 47]], c: C.c3, gloss: true },
      { pts: [[8, 48], [10, 38], [11, 47], [14, 56], [9, 54]], c: C.c0, gloss: false },
      { pts: [[11, 47], [23, 48], [27, 57], [14, 56]], c: C.c1, gloss: false },
      { pts: [[23, 48], [31, 41], [34, 51], [27, 57]], c: C.c2, gloss: true },
    ], [
      [10, 38, 22, 33, C.W],
      [22, 33, 31, 41, C.c4],
      [11, 47, 23, 48, C.g0],
      [23, 48, 31, 41, C.c4],
      [23, 48, 27, 57, C.c0],
    ], f, 32);

    // Crisp icy-white specular diamond glints flashing on sharp fracture corners
    const t1 = (f + 4) % P;
    if (t1 < 9) star(33, 11, [0, 1, 2, 3, 2, 1, 0, 0, 0][t1], C.g0, C.w0);
    const t2 = (f + 22) % P;
    if (t2 < 9) star(48, 30, [0, 1, 2, 3, 3, 2, 1, 0, 0][t2], C.g0, C.w0);
    const t3 = (f + 36) % P;
    if (t3 < 8) star(22, 34, [0, 1, 2, 2, 1, 0, 0, 0][t3], C.g0, C.w0);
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
return mat_coal_chunks_16bit;
},
function(){
const mat_honeycomb_piece_16bit = (() => {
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
    K: pack("#361c0c"),
    d0: pack("#692a0a"),
    d1: pack("#9c450d"),
    m0: pack("#cf6c12"),
    m1: pack("#f09b1a"),
    l0: pack("#ffc733"),
    l1: pack("#ffe36e"),
    w0: pack("#fff3a8"),
    W: pack("#fffee3"),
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

  function drawHex(cx, cy, r, full, sheenX) {
    const ry = r * 0.88;
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]);
    }
    // Fill outer beeswax rim
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - cy) / 0.88;
        const hexD = Math.max(dx, dx * 0.5 + dy * 0.866);
        if (hexD > r + 0.15) continue;

        if (hexD > r - 1.65) {
          // Crisp golden-cream wax ridge bevel
          const topLight = (y < cy - 0.5) || (x < cx - 0.5 && y < cy + 2);
          px(x, y, topLight ? C.l1 : C.m0);
          if (y < cy - r * 0.55 && x < cx + 1) px(x, y, C.w0);
        } else {
          const innerU = (x - cx) / (r - 1.6);
          const innerV = (y - cy) / (ry - 1.4);
          const sh = Math.abs((x + y * 0.45) - sheenX) < 3.0;
          if (full) {
            // Brimming glossy golden honey cell
            if (innerV < -0.45) px(x, y, C.d1);
            else if (innerV < -0.1) px(x, y, sh ? C.W : C.m1);
            else if (innerV < 0.35) px(x, y, sh ? C.w0 : C.l0);
            else px(x, y, C.m0);
            if (Math.abs(innerU + 0.35) < 0.25 && Math.abs(innerV - 0.1) < 0.25) px(x, y, C.W);
          } else {
            // Deeper half-empty wax recess
            if (innerV < -0.25) px(x, y, C.d0);
            else if (innerV < 0.25) px(x, y, C.d1);
            else px(x, y, C.m0);
          }
        }
      }
    }
    return pts;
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

  const cells = [
    // Irregular broken honeycomb cluster (row, x, y, brimming?)
    [25, 16, true], [36, 16, true], [47, 16, false],
    [19.5, 24.5, true], [30.5, 24.5, true], [41.5, 24.5, true], [52.5, 24.5, false],
    [14, 33, false], [25, 33, true], [36, 33, true], [47, 33, true],
    [19.5, 41.5, true], [30.5, 41.5, true], [41.5, 41.5, true], [52.5, 41.5, true],
  ];

  function scene(f) {
    const sheenX = 12 + (f / P) * 78;

    // Thick stepped beeswax slab underside depth behind cells
    part(() => {
      for (const [cx, cy] of cells) {
        for (let dy = 3; dy <= 7; dy++) {
          for (let x = Math.floor(cx - 5.8); x <= Math.ceil(cx + 5.8); x++) {
            const dx = Math.abs(x - cx);
            if (dx <= 5.5) {
              px(x, cy + dy, dy > 5 ? C.d0 : dx > 2 ? C.d1 : C.m0);
            }
          }
        }
      }
      // Draw front hexagonal comb cluster
      for (const [cx, cy, full] of cells) {
        drawHex(cx, cy, 6.2, full, sheenX);
      }
    }, C.K);

    // Glossy swelling golden honey drip hanging from lower edge of honeycomb
    const tDrip = (f % P) / P;
    part(() => {
      // Pooled golden glaze lip clinging under front cell
      for (let x = 35; x <= 48; x++) {
        const edge = 48 + Math.round(Math.sin((x - 35) / 13 * Math.PI) * 3.5);
        for (let y = 46; y <= edge; y++) {
          px(x, y, y === 46 ? C.l1 : y < edge ? C.l0 : C.m0);
        }
      }
      // Hanging stretching golden honey teardrop
      let dropY = 51 + Math.sin(tDrip * Math.PI * 2) * 0.6;
      let stretch = 3.2;
      if (tDrip < 0.6) {
        const u = tDrip / 0.6;
        dropY = 49.5 + u * 5.5;
        stretch = 2.6 + u * 2.2;
        // Viscous connecting honey neck
        for (let y = 48; y <= Math.round(dropY); y++) {
          const nw = y < 50 ? 2.6 : 1.5;
          for (let dx = -nw; dx <= nw; dx++) {
            px(41.5 + dx, y, dx < 0 ? C.l1 : C.m1);
          }
        }
      } else {
        const u = (tDrip - 0.6) / 0.4;
        dropY = 54 + u * 5.8;
        stretch = 3.8 - u * 0.9;
        // Tiny recoiling lip nub left above falling bead
        px(41, 49, C.l1); px(42, 49, C.m1); px(41.5, 50, C.l0);
      }

      const rx = 3.1;
      for (let y = Math.floor(dropY - stretch); y <= Math.ceil(dropY + stretch); y++) {
        const v = (y - dropY) / stretch;
        if (Math.abs(v) > 1) continue;
        const hw = rx * Math.sqrt(Math.max(0, 1 - v * v)) * (v < 0 ? (0.68 + 0.32 * (1 + v)) : 1);
        for (let x = Math.floor(41.5 - hw); x <= Math.ceil(41.5 + hw); x++) {
          const u = (x - 41.5) / (hw || 1);
          if (u < -0.15 && v < 0.1 && v > -0.5) px(x, y, C.W);
          else if (v > 0.55) px(x, y, C.m0);
          else if (v > 0.1) px(x, y, C.l0);
          else px(x, y, C.l1);
        }
      }
    }, C.K);

    // Secondary tiny static amber bead clinging on left edge
    part(() => {
      for (let y = 46; y <= 52; y++) {
        const v = (y - 49.5) / 2.6;
        if (Math.abs(v) > 1) continue;
        const hw = 2.0 * Math.sqrt(1 - v * v);
        for (let x = Math.floor(20 - hw); x <= Math.ceil(20 + hw); x++) {
          px(x, y, x < 20 && y < 50 ? C.W : y > 50.5 ? C.m0 : C.l0);
        }
      }
    }, C.K);

    // Twinkling golden honey glints on drop & top wax edge
    const tDropSp = (f + 40) % P;
    if (tDropSp < 10) {
      star(40, 52, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][tDropSp], C.l0, C.W);
    }
    const tCellSp = (f + 14) % P;
    if (tCellSp < 9) {
      star(30, 17, [0, 1, 2, 3, 2, 1, 0, 0, 0][tCellSp], C.w0, C.W);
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
return mat_honeycomb_piece_16bit;
},
function(){
const inst_acoustic_violin_16bit = (() => {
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
    K: pack("#281113"),
    r0: pack("#4a1312"),
    r1: pack("#7a2217"),
    r2: pack("#b33d1d"),
    r3: pack("#de6228"),
    r4: pack("#f79b44"),
    r5: pack("#ffd88a"),
    eb0: pack("#1d1a26"),
    eb1: pack("#38344a"),
    eb2: pack("#5a5570"),
    br0: pack("#d99a54"),
    br1: pack("#f7ce88"),
    st0: pack("#cbd5e6"),
    W: pack("#fffef5"),
    bw0: pack("#592b15"),
    bw1: pack("#9c4f24"),
    bw2: pack("#d9843e"),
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

  function seg(x0, y0, x1, y1, c, thick) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (thick) { px(x, y + 1, c); }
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

  // Transform violin local coords (u along axis from lower bout to scroll, v across)
  const ox = 31, oy = 37;
  const ang = -0.82; // tilted ~47 deg upward-right
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toW(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function bodyHalfWidth(u) {
    // Classic figure-8 hourglass violin body from u = -20 to u = 13
    if (u < -20 || u > 13) return -1;
    const t = (u + 20) / 33;
    const lower = Math.exp(-Math.pow((t - 0.24) / 0.23, 2)) * 13.8;
    const upper = Math.exp(-Math.pow((t - 0.78) / 0.20, 2)) * 11.4;
    const waist = 1.0 - 0.36 * Math.exp(-Math.pow((t - 0.54) / 0.11, 2));
    return (lower + upper) * waist * Math.min(1, Math.min(t * 7, (1 - t) * 7));
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / P;
    const slide = Math.sin(ph) * 7.2;

    // 1. Violin chunky mahogany side rib + glossy figure-8 top plate
    part(() => {
      // Side rib extrusion slightly down-right for strong 3D depth
      for (let u = -20; u <= 13; u += 0.45) {
        const hw = bodyHalfWidth(u);
        if (hw <= 0) continue;
        for (let v = -hw; v <= hw; v += 0.45) {
          const [wx, wy] = toW(u, v);
          px(wx + 2.2, wy + 2.6, v > 0 ? C.r0 : C.r1);
        }
      }
      // Curved carved wooden top belly plate
      for (let u = -20; u <= 13; u += 0.38) {
        const hw = bodyHalfWidth(u);
        if (hw <= 0) continue;
        for (let v = -hw; v <= hw; v += 0.38) {
          const [wx, wy] = toW(u, v);
          const edge = Math.abs(v) / hw;
          const dome = Math.sqrt(Math.max(0, 1 - edge * edge));
          let col;
          if (edge > 0.87) col = v < 0 ? C.r1 : C.r0;
          else if (edge > 0.76) col = v < 0 ? C.r3 : C.r1;
          else {
            const light = dome * 0.65 - (v / hw) * 0.45 + (u / 25) * 0.2;
            const sheen = Math.abs(u + 4 - Math.sin(ph) * 3) < 2.2 && v < -1.5;
            if (sheen && light > 0.35) col = C.r5;
            else if (light > 0.72) col = C.r4;
            else if (light > 0.42) col = C.r3;
            else if (light > 0.1) col = C.r2;
            else col = C.r1;
          }
          px(wx, wy, col);
        }
      }
      // Crisp specular highlight arc on upper-left rounded spruce bout
      for (let i = -3; i <= 5; i++) {
        const [hx, hy] = toW(i - 9, -6.8 + Math.abs(i - 1) * 0.35);
        px(hx, hy, C.r5);
      }
      for (let i = -2; i <= 3; i++) {
        const [hx, hy] = toW(i + 5, -5.8 + Math.abs(i) * 0.35);
        px(hx, hy, C.r5);
      }
    }, C.K);

    // 2. Neck, pegbox, curled spiral scroll & 4 tiny ebony tuning pegs
    part(() => {
      for (let u = 11; u <= 27; u += 0.5) {
        const hw = u < 22 ? 2.4 : 2.9;
        for (let v = -hw; v <= hw; v += 0.5) {
          const [wx, wy] = toW(u, v);
          px(wx, wy, u > 23 ? C.r1 : v < 0 ? C.r3 : C.r2);
        }
      }
      // Tiny horizontal ebony tuning pegs protruding from pegbox
      for (const pu of [24, 27.2]) {
        const [l0x, l0y] = toW(pu, -5.8);
        const [l1x, l1y] = toW(pu, 5.8);
        seg(l0x, l0y, l1x, l1y, C.eb0, false);
        px(l0x, l0y, C.eb2); px(l1x, l1y, C.eb1);
      }
      // Classic rounded scroll curl at very top
      const [sx, sy] = toW(30.5, 0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) px(sx + dx, sy + dy, d < 1.2 ? C.r0 : dx < 0 && dy < 0 ? C.r4 : C.r2);
        }
      }
    }, C.K);

    // 3. Dark ebony f-holes, chinrest, tailpiece, bridge & sleek fingerboard
    for (const side of [-1, 1]) {
      const fpts = [[-6.5, side * 4.5], [-4, side * 5.6], [-1, side * 4.2], [2, side * 5.2]];
      for (let i = 1; i < fpts.length; i++) {
        const [ax, ay] = toW(fpts[i - 1][0], fpts[i - 1][1]);
        const [bx, by] = toW(fpts[i][0], fpts[i][1]);
        seg(ax, ay, bx, by, C.r0, false);
      }
    }

    // Ebony chinrest curved left lower bout
    part(() => {
      for (let u = -19; u <= -11; u += 0.5) {
        for (let v = -9.5; v <= -1.2; v += 0.5) {
          if (((u + 15) / 4.2) ** 2 + ((v + 5.2) / 4.2) ** 2 <= 1) {
            const [wx, wy] = toW(u, v);
            px(wx, wy, v < -6 ? C.eb2 : C.eb0);
          }
        }
      }
    }, C.K);

    // Ebony tailpiece & fingerboard
    for (let u = -17; u <= -9; u += 0.5) {
      const hw = 1.2 + (u + 17) * 0.16;
      for (let v = -hw; v <= hw; v += 0.5) {
        const [wx, wy] = toW(u, v);
        px(wx, wy, v < -0.5 ? C.eb2 : C.eb0);
      }
    }
    for (let u = 1; u <= 22; u += 0.45) {
      const hw = 2.6 - (u - 1) * 0.04;
      for (let v = -hw; v <= hw; v += 0.45) {
        const [wx, wy] = toW(u, v);
        px(wx, wy, v < -0.6 ? C.eb1 : C.eb0);
      }
    }

    // Warm maple bridge standing upright across waist
    const [blx, bly] = toW(-4, -3.6);
    const [brx, bry] = toW(-4, 3.6);
    seg(blx, bly, brx, bry, C.br1, false);
    const [blx2, bly2] = toW(-4.8, -3.6);
    const [brx2, bry2] = toW(-4.8, 3.6);
    seg(blx2, bly2, brx2, bry2, C.br0, false);

    // 4 taut gleaming violin strings
    for (const sv of [-1.4, -0.45, 0.45, 1.4]) {
      const [sx0, sy0] = toW(-10, sv);
      const [sx1, sy1] = toW(23, sv * 0.85);
      const vibr = Math.abs(Math.sin(ph * 3)) > 0.65 && sv === 0.45 ? C.W : C.st0;
      seg(sx0, sy0, sx1, sy1, vibr, false);
    }

    // 4. Gliding wooden violin bow angled cleanly across the waist strings
    const slideX = Math.sin(ph) * 5.2;
    const bx0p = 9 + slideX * 0.85;
    const by0p = 35 + slideX * 0.15;
    const bx1p = 56 + slideX * 0.85;
    const by1p = 42 + slideX * 0.15;
    part(() => {
      // Crisp white horsehair ribbon hovering neatly over bridge strings
      seg(bx0p + 2, by0p + 2.4, bx1p - 1, by1p + 2.2, C.W, false);
      // Sleek varnished Pernambuco bow stick
      seg(bx0p, by0p, bx1p, by1p, C.bw1, false);
      seg(bx0p, by0p - 1, bx1p, by1p - 1, C.bw2, false);
      // Ebony frog block & tiny pearl tip cap
      seg(bx0p + 1, by0p, bx0p + 4, by0p + 1, C.eb0, true);
      px(bx1p, by1p, C.W);
      px(bx1p - 1, by1p + 1, C.br1);
    }, C.K);

    // Musical shimmer glints rising gently from bow-string contact point
    const tSp = (f + 4) % 24;
    if (tSp < 10) {
      star(30, 35 - Math.floor(tSp * 0.6), [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][tSp], C.r5, C.W);
    }
    const tSp2 = (f + 16) % P;
    if (tSp2 < 9) {
      star(49, 13, [0, 1, 2, 2, 1, 0, 0, 0, 0][tSp2], C.r5, C.W);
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
return inst_acoustic_violin_16bit;
},
function(){
const inst_silver_trumpet_16bit = (() => {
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
    K: pack("#1a1d2e"),
    s0: pack("#3d4866"),
    s1: pack("#697a9c"),
    s2: pack("#9fb3cf"),
    s3: pack("#d0e0f5"),
    s4: pack("#eef5ff"),
    W: pack("#ffffff"),
    in0: pack("#1e233b"),
    in1: pack("#333c5c"),
    g0: pack("#ffd048"),
    g1: pack("#fff6be"),
    c0: pack("#8ee6ff"),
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

  function tube(x0, y0, x1, y1, r, sheen) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const n = Math.ceil(len * 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let w = -r; w <= r; w += 0.45) {
        const u = w / r;
        const onSheen = Math.abs(t - sheen) < 0.08 && u < 0.2;
        let col;
        if (onSheen) col = C.W;
        else if (u < -0.55) col = C.s4;
        else if (u < -0.15) col = C.s3;
        else if (u < 0.28) col = C.s2;
        else if (u < 0.65) col = C.s1;
        else col = C.s0;
        px(cx + nx * w, cy + ny * w, col);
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

  // Tilted axis pointing heroically upward-right (-28 deg)
  const ox = 29, oy = 37;
  const ang = -0.50;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toW(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function scene(f) {
    const sheen = (f % P) / P;
    const beat = (f % 16) < 3 ? 0.6 : 0;

    // 3 piston valves depressed rhythmically in a melody sequence
    const vPress = [
      (f % 16 >= 0 && f % 16 < 5) ? 2 : 0,
      (f % 16 >= 5 && f % 16 < 10) ? 2 : 0,
      (f % 16 >= 10 && f % 16 < 14) ? 2 : 0,
    ];

    part(() => {
      // Lower curved tuning slide loop & finger hook
      for (let i = 0; i <= 26; i++) {
        const a = Math.PI * 0.5 + i / 26 * Math.PI;
        const [wx, wy] = toW(-12 + Math.cos(a) * 5.2, 5.2 + Math.sin(a) * 4.5);
        for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
          for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
            if (dx * dx + dy * dy <= 2.6) px(wx + dx, wy + dy, dy < -0.2 ? C.s3 : C.s1);
          }
        }
      }
      const [s0x, s0y] = toW(-12, 9.6);
      const [s1x, s1y] = toW(6, 9.6);
      tube(s0x, s0y, s1x, s1y, 2.1, sheen);

      // Right loop bend connecting back into lower slide
      for (let i = 0; i <= 20; i++) {
        const a = -Math.PI * 0.5 + i / 20 * Math.PI;
        const [wx, wy] = toW(6 + Math.cos(a) * 4.8, 5.5 + Math.sin(a) * 4.1);
        for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
          for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
            if (dx * dx + dy * dy <= 2.6) px(wx + dx, wy + dy, dx < 0 ? C.s3 : C.s0);
          }
        }
      }

      // Main silver lead pipe running from mouthpiece to valves
      const [m0x, m0y] = toW(-21, 1.5);
      const [m1x, m1y] = toW(8, 1.5);
      tube(m0x, m0y, m1x, m1y, 2.2, sheen);

      // Flared silver mouthpiece cup at bottom-left
      const [cp0x, cp0y] = toW(-23.5, 1.5);
      const [cp1x, cp1y] = toW(-19, 1.5);
      tube(cp0x, cp0y, cp1x, cp1y, 3.3, sheen);

      // Main upper tube extending into flared trumpet bell
      for (let u = -8; u <= 19 + beat; u += 0.4) {
        const t = Math.max(0, (u - 4) / 15);
        const r = 2.6 + Math.pow(t, 2.4) * 11.4;
        for (let v = -r; v <= r; v += 0.45) {
          const [wx, wy] = toW(u, -2.5 + v);
          const nu = v / r;
          const shineBand = Math.abs(t - sheen * 1.15) < 0.12 && nu < 0.25;
          let col;
          if (shineBand) col = C.W;
          else if (nu < -0.58) col = C.s4;
          else if (nu < -0.18) col = C.s3;
          else if (nu < 0.28) col = C.s2;
          else if (nu < 0.65) col = C.s1;
          else col = C.s0;
          px(wx, wy, col);
        }
      }

      // Open elliptical dark bell mouth interior angled toward top-right viewer
      const [bcx, bcy] = toW(19.5 + beat, -2.5);
      for (let v = -13.5; v <= 13.5; v += 0.45) {
        for (let du = -4.2; du <= 4.2; du += 0.45) {
          const e = (du / 4.0) ** 2 + (v / 13.6) ** 2;
          if (e <= 1) {
            const [wx, wy] = toW(19.5 + beat + du, -2.5 + v);
            if (e > 0.72) px(wx, wy, v < 0 ? C.W : C.s2);
            else px(wx, wy, du < -0.5 ? C.in0 : C.in1);
          }
        }
      }
      // Subtle inner brass reflection arc along rim
      for (let i = -8; i <= 0; i++) {
        const [rx, ry] = toW(17.5 + beat, -2.5 + i);
        px(rx, ry, C.s4);
      }

      // 3 crisp vertical silver piston valve casings + animated pearl buttons
      for (let k = 0; k < 3; k++) {
        const vu = -5.5 + k * 5.0;
        const [b0x, b0y] = toW(vu, -8.5);
        const [b1x, b1y] = toW(vu, 10.5);
        tube(b0x, b0y, b1x, b1y, 2.1, -1);
        // Bottom valve cap
        const [cpx, cpy] = toW(vu, 11.4);
        px(cpx, cpy, C.s0); px(cpx + 1, cpy, C.s1);
        // Depressing piston stem & pearl finger button
        const [p0x, p0y] = toW(vu, -13.0 + vPress[k]);
        const [p1x, p1y] = toW(vu, -8.5);
        tube(p0x, p0y, p1x, p1y, 1.0, -1);
        for (let dv = -1.6; dv <= 1.6; dv += 0.5) {
          for (let du = -2.2; du <= 2.2; du += 0.5) {
            if ((du / 2.2) ** 2 + (dv / 1.4) ** 2 <= 1) {
              const [bx, by] = toW(vu + du * 0.85, -13.3 + vPress[k] + dv * 0.7);
              px(bx, by, dv < 0 ? C.W : C.s3);
            }
          }
        }
      }
      px(bcx, bcy, C.in0);
    }, C.K);

    // Joyful sparkling sound stars bursting outward from flared bell mouth
    const bursts = [
      { ang: -0.95, ph: 0, col: C.g0, big: true },
      { ang: -0.35, ph: 8, col: C.c0, big: true },
      { ang: 0.12, ph: 16, col: C.g0, big: false },
      { ang: -0.68, ph: 24, col: C.g1, big: true },
      { ang: -0.1, ph: 34, col: C.c0, big: false },
    ];
    for (const b of bursts) {
      const life = ((f + b.ph) % 24) / 24;
      if (life > 0.75) continue;
      const t = life / 0.75;
      const dist = 4 + t * 14;
      const sx = Math.round(49 + Math.cos(b.ang) * dist);
      const sy = Math.round(23 + Math.sin(b.ang) * dist);
      if (sx < 4 || sx > S - 5 || sy < 4 || sy > S - 5) continue;
      if (b.big && t > 0.12 && t < 0.55) {
        star(sx, sy, 2, b.col, C.W);
      } else if (t < 0.72) {
        star(sx, sy, 1, b.col, C.W);
      } else {
        post.push([sx, sy, b.col]);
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
return inst_silver_trumpet_16bit;
},
function(){
const inst_blue_harmonica_16bit = (() => {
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
    K: pack("#141a2e"),
    b0: pack("#15346e"),
    b1: pack("#1e54a3"),
    b2: pack("#2e7fd6"),
    b3: pack("#58abf5"),
    b4: pack("#9cd4ff"),
    s0: pack("#4f5d78"),
    s1: pack("#7f8fa8"),
    s2: pack("#b3c3d8"),
    s3: pack("#dce8f6"),
    W: pack("#ffffff"),
    hole: pack("#1a1826"),
    reed: pack("#b57f2c"),
    gl: pack("#ffe885"),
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

  // Dynamic diagonal tilt (-26 deg) so harmonica fills canvas cleanly
  const ox = 34, oy = 35;
  const ang = -0.46;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toW(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function scene(f) {
    const wave = (f % P) / P;
    const sweepU = -27 + (wave < 0.5 ? wave * 2 : 2 - wave * 2) * 54;

    part(() => {
      // Lower curved enameled blue rear plate peeking under mouthpiece
      for (let u = -24; u <= 24; u += 0.4) {
        const arch = Math.cos((u / 25) * 1.1) * 1.5;
        for (let v = 3.5; v <= 10.5 + arch; v += 0.4) {
          const [wx, wy] = toW(u, v);
          const col = v > 9 ? C.b0 : Math.abs(u) > 21.5 ? C.s1 : v < 5.5 ? C.b2 : C.b1;
          px(wx, wy, col);
        }
      }

      // Main silver stainless-steel mouthpiece comb facing front-bottom
      for (let u = -25.5; u <= 25.5; u += 0.4) {
        const endCap = Math.abs(u) > 22.8;
        for (let v = -2.8; v <= 6.2; v += 0.4) {
          const [wx, wy] = toW(u, v);
          const shine = Math.abs(u - sweepU) < 3.4;
          let col;
          if (endCap) {
            col = v < 0 ? C.s3 : v > 3 ? C.s0 : C.s2;
          } else if (v < -1.3) {
            col = shine ? C.W : C.s3;
          } else if (v > 4.6) {
            col = shine ? C.s3 : C.s1;
          } else {
            col = shine ? C.W : C.s2;
          }
          px(wx, wy, col);
        }
      }

      // Exactly 10 clearly countable dark square blow holes + gleaming silver dividers
      for (let h = 0; h < 10; h++) {
        const hu = -19.8 + h * 4.4;
        const lit = Math.abs(hu - sweepU) < 3.5;
        for (let du = -1.25; du <= 1.25; du += 0.4) {
          for (let v = -0.35; v <= 3.35; v += 0.4) {
            const [wx, wy] = toW(hu + du, v);
            // Tiny golden brass reed hint peeking near bottom back of hole
            const col = v > 2.3 && Math.abs(du) < 0.7 ? C.reed : C.hole;
            px(wx, wy, col);
          }
        }
        // Bright vertical silver partition highlight next to active hole
        if (lit) {
          for (let v = -1.2; v <= 4.4; v += 0.4) {
            const [wx, wy] = toW(hu + 2.2, v);
            px(wx, wy, C.W);
          }
        }
      }

      // Crisp upper cobalt-blue enameled arched metal cover plate
      for (let u = -25; u <= 25; u += 0.35) {
        const arch = Math.cos((u / 26) * 1.25) * 4.5;
        for (let v = -12.0 - arch; v <= -2.4; v += 0.35) {
          const [wx, wy] = toW(u, v);
          const dTop = v - (-12.0 - arch);
          const dSheen = Math.abs(u - (sweepU * 0.85)) < 4.5;
          let col;
          if (Math.abs(u) > 22.8) {
            col = dTop < 3 ? C.s3 : C.s1;
          } else if (dTop < 1.8) {
            col = dSheen ? C.W : C.b4;
          } else if (dTop < 4.8) {
            col = dSheen ? C.b4 : C.b3;
          } else if (v > -4.2) {
            col = C.b0;
          } else {
            // Subtle stamped blues-harp horizontal cover ridges
            const ridge = Math.abs(v + 7.2) < 0.65 && Math.abs(u) < 16;
            const ridge2 = Math.abs(v + 9.4) < 0.55 && Math.abs(u) < 12;
            col = (ridge || ridge2) ? C.b1 : dSheen ? C.b3 : C.b2;
          }
          px(wx, wy, col);
        }
      }

      // Tiny gleaming silver rivet screws at left & right cover ears
      for (const ru of [-22.6, 22.6]) {
        const [rx, ry] = toW(ru, -6.5);
        px(rx, ry, C.W);
        px(rx + 1, ry, C.s2);
        px(rx, ry + 1, C.s0);
        px(rx - 1, ry, C.s3);
      }
    }, C.K);

    // Sparkling glints dancing on both ends of the riff sweep
    const tL = (f + 4) % 24;
    if (tL < 9) star(12, 40, [0, 1, 2, 3, 2, 1, 0, 0, 0][tL], C.b4, C.W);
    const tR = (f + 16) % 24;
    if (tR < 9) star(55, 19, [0, 1, 2, 3, 2, 1, 0, 0, 0][tR], C.gl, C.W);
    const tM = (f + 32) % P;
    if (tM < 8) star(34, 15, [0, 1, 2, 2, 1, 0, 0, 0][tM], C.b4, C.W);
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
return inst_blue_harmonica_16bit;
},
function(){
const inst_red_maracas_16bit = (() => {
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
    K: pack("#2b1218"),
    r0: pack("#691122"),
    r1: pack("#a61d2e"),
    r2: pack("#de3238"),
    r3: pack("#ff685c"),
    r4: pack("#ffc2b6"),
    y0: pack("#cf8810"),
    y1: pack("#ffca28"),
    y2: pack("#fff08a"),
    g0: pack("#165c34"),
    g1: pack("#2ea652"),
    g2: pack("#70e088"),
    w0: pack("#5a3019"),
    w1: pack("#94552c"),
    w2: pack("#cc864b"),
    w3: pack("#f0bc7c"),
    W: pack("#fffcf0"),
    sp: pack("#ffe675"),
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

  function drawMaraca(cx, cy, ang, bounce) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = cx + Math.sin(ang) * bounce;
    const oy = cy - Math.cos(ang) * bounce;
    function toW(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

    part(() => {
      // Turned wooden handle with contoured collar ring & flared pommel knob
      for (let v = 8; v <= 25.5; v += 0.4) {
        let hw = 2.5;
        if (v < 10.5) hw = 3.5 - (v - 8) * 0.4;
        else if (v > 21.5) hw = 2.5 + Math.sin((v - 21.5) / 4.0 * Math.PI) * 1.5;
        for (let u = -hw; u <= hw; u += 0.4) {
          const nu = u / hw;
          const [wx, wy] = toW(u, v);
          if (v < 10.5) {
            px(wx, wy, nu < -0.25 ? C.y2 : nu < 0.25 ? C.y1 : C.y0);
          } else if (nu < -0.45) {
            px(wx, wy, C.w3);
          } else if (nu < 0.08) {
            px(wx, wy, C.w2);
          } else if (nu < 0.55) {
            px(wx, wy, C.w1);
          } else {
            px(wx, wy, C.w0);
          }
        }
      }

      // Plump glossy egg-shaped red maraca head with yellow & emerald zigzag stripes
      for (let v = -14.5; v <= 10.5; v += 0.36) {
        const tv = (v + 14.5) / 25.0; // 0 top .. 1 neck
        const taper = tv > 0.65 ? (1.0 - (tv - 0.65) * 1.15) : 1.0;
        const baseW = Math.sqrt(Math.max(0, 1 - Math.pow((tv - 0.42) / 0.58, 2))) * 11.6 * Math.max(0.32, taper);
        for (let u = -baseW; u <= baseW; u += 0.36) {
          const nu = u / (baseW || 1);
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const l = -0.45 * nu - 0.52 * ((tv - 0.45) * 1.6) + 0.72 * nz;
          const [wx, wy] = toW(u, v);

          // Decorative festive yellow & green scalloped horizontal bands + dots
          const zig = Math.sin(u * 0.85) * 1.2;
          const bandY = Math.abs(v + 3.0 - zig) < 1.9;
          const bandG = Math.abs(v - 1.5 + zig * 0.8) < 2.0;
          const dotTop = Math.abs(v + 7.2) < 1.3 && (Math.abs(u + 4.5) < 1.3 || Math.abs(u) < 1.3 || Math.abs(u - 4.5) < 1.3);

          let col;
          if (bandY) {
            col = l > 0.55 ? C.y2 : l > 0.05 ? C.y1 : C.y0;
          } else if (bandG) {
            col = l > 0.52 ? C.g2 : l > 0.05 ? C.g1 : C.g0;
          } else if (dotTop) {
            col = l > 0.2 ? C.y2 : C.y1;
          } else if (nu < -0.28 && nu > -0.52 && tv > 0.16 && tv < 0.28) {
            col = C.W;
          } else if (l > 0.85) {
            col = C.r4;
          } else if (l > 0.42) {
            col = C.r3;
          } else if (l > 0.08) {
            col = C.r2;
          } else if (l > -0.25) {
            col = C.r1;
          } else {
            col = C.r0;
          }
          px(wx, wy, col);
        }
      }
    }, C.K);
  }

  function shakeArc(cx, cy, r, a0, a1, bright) {
    const n = 10;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r);
      if (i > 0 && i < n) post.push([x, y, bright ? C.W : C.sp]);
      else post.push([x, y, C.sp]);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 12; // brisk rhythmic shaka-shaka (4 cycles per 48)
    const phSlow = f * Math.PI * 2 / 24;
    const tiltL = -0.48 + Math.sin(ph) * 0.14;
    const tiltR = 0.46 + Math.sin(ph + Math.PI) * 0.14;
    const bounceL = Math.max(0, Math.sin(ph)) * 1.8;
    const bounceR = Math.max(0, Math.sin(ph + Math.PI)) * 1.8;

    // Crossed festive maracas pair
    drawMaraca(38, 34, tiltR, bounceR);
    drawMaraca(29, 33, tiltL, bounceL);

    // Energetic alternating rattle arc streaks beside shaking maraca heads
    if (Math.sin(ph) > 0.45) {
      shakeArc(21, 22, 12.2, Math.PI * 0.88, Math.PI * 1.28, true);
      shakeArc(21, 22, 14.8, Math.PI * 0.94, Math.PI * 1.22, false);
    }
    if (Math.sin(ph + Math.PI) > 0.45) {
      shakeArc(47, 22, 12.2, -Math.PI * 0.25, Math.PI * 0.18, true);
      shakeArc(47, 22, 14.8, -Math.PI * 0.18, Math.PI * 0.12, false);
    }
    // Tiny rhythmic sparkle pop above crossing midpoint
    const sp = (f + 2) % 12;
    if (sp < 4) {
      const cx = Math.sin(phSlow) > 0 ? 15 : 53;
      const cy = 13;
      post.push([cx, cy, C.W], [cx - 1, cy, C.sp], [cx + 1, cy, C.sp], [cx, cy - 1, C.sp], [cx, cy + 1, C.sp]);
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
return inst_red_maracas_16bit;
},
function(){
const inst_silver_triangle_16bit = (() => {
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
    K: pack("#181c2e"),
    s0: pack("#3f4a66"),
    s1: pack("#7081a0"),
    s2: pack("#a7bad4"),
    s3: pack("#d5e4f7"),
    W: pack("#ffffff"),
    b0: pack("#173a78"),
    b1: pack("#2867bd"),
    b2: pack("#5ea2f2"),
    b3: pack("#b3dcff"),
    rp0: pack("#7cc6ff"),
    rp1: pack("#d8f2ff"),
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

  function rod(x0, y0, x1, y1, r, ringPos) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const n = Math.ceil(len * 2.2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let w = -r; w <= r; w += 0.45) {
        const u = w / r;
        const flash = ringPos >= 0 && Math.abs(t - ringPos) < 0.14;
        let col;
        if (flash && u < 0.25) col = C.W;
        else if (u < -0.45) col = C.W;
        else if (u < -0.05) col = C.s3;
        else if (u < 0.35) col = C.s2;
        else if (u < 0.72) col = C.s1;
        else col = C.s0;
        px(cx + nx * w, cy + ny * w, col);
      }
    }
  }

  function roundCap(cx, cy, r) {
    for (let dy = -r; dy <= r; dy += 0.5) {
      for (let dx = -r; dx <= r; dx += 0.5) {
        if (dx * dx + dy * dy <= r * r) {
          px(cx + dx, cy + dy, dx + dy < -0.5 ? C.W : dx + dy > 0.8 ? C.s0 : C.s2);
        }
      }
    }
  }

  function rippleArc(cx, cy, rad, a0, a1, bright) {
    const n = Math.max(8, Math.ceil(rad * Math.abs(a1 - a0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rad);
      const y = Math.round(cy + Math.sin(a) * rad);
      post.push([x, y, bright ? C.W : C.rp0]);
      if (bright && i % 2 === 0) post.push([x + 1, y, C.rp1]);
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
    // Strike cycle every 24 frames (ting! at t=6, ring expands t=6..21)
    const t = f % 24;
    const isRinging = t >= 6 && t <= 20;
    const tremor = isRinging ? Math.sin(t * 2.5) * Math.max(0, 1 - (t - 6) / 14) * 1.3 : 0;
    const tx = tremor;

    // 1. Blue braided hanging loop cord with knotted top tab
    part(() => {
      // Loop arch rising from top apex of triangle
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const a = u * Math.PI * 2;
        const lx = 31 + Math.sin(a) * 3.2 + tx * 0.25;
        const ly = 13.5 - Math.cos(a) * 6.5;
        px(lx, ly, u < 0.5 ? C.b2 : C.b1);
        px(lx + 1, ly, C.b0);
        if (i % 5 === 0) px(lx, ly, C.b3);
      }
      // Tied blue cord wrap knot right on top apex
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          px(31 + dx + tx * 0.4, 20 + dy, dy < 0 ? C.b3 : dy > 0 ? C.b0 : C.b2);
        }
      }
      px(30 + tx * 0.4, 18.5, C.b3);
    }, C.K);

    // 2. Crisp equilateral silver steel triangle bar (open gap bottom-right)
    const topX = 31 + tx, topY = 20;
    const botLX = 12 + tx, botLY = 53;
    const botRX = 50 + tx, botRY = 53;
    const ringFlash = isRinging ? (t - 6) / 14 : -1;

    part(() => {
      // Left leg
      rod(topX, topY, botLX, botLY, 2.35, ringFlash);
      // Bottom leg (stops slightly short of right corner leaving authentic open acoustic gap!)
      rod(botLX, botLY, botRX - 7.5, botRY, 2.35, ringFlash);
      // Right leg (stops slightly short above bottom-right gap)
      rod(topX, topY, botRX - 2.0, botRY - 5.5, 2.35, ringFlash);

      // Rounded silver steel corners & open gap end caps
      roundCap(topX, topY, 2.6);
      roundCap(botLX, botLY, 2.6);
      roundCap(botRX - 7.5, botRY, 2.3);
      roundCap(botRX - 2.0, botRY - 5.5, 2.3);
    }, C.K);

    // 3. Slender metal striker wand with blue grip handle swinging to strike edge
    let swing;
    if (t < 4) swing = (t / 4) * 0.35; // gentle windup back
    else if (t < 6) swing = 0.35 - ((t - 4) / 2) * 0.42; // crisp strike inward
    else if (t < 11) swing = -0.07 + ((t - 6) / 5) * 0.32; // clean rebound
    else swing = 0.25 * (1 - (t - 11) / 13);

    const sx0 = 42.5 + swing * 16; // striker tip near lower right edge
    const sy0 = 39.5 - swing * 6;
    const sx1 = 59.5 + swing * 6;  // striker handle tail
    const sy1 = 22.5 - swing * 4;

    part(() => {
      rod(sx0, sy0, sx1 - 4.5, sy1 + 4.5, 1.35, t === 6 ? 0.1 : -1);
      roundCap(sx0, sy0, 1.6);
      // Dipped blue rubberized grip handle on striker end
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const gx = (sx1 - 5.0) + u * 5.2;
        const gy = (sy1 + 5.0) - u * 5.2;
        for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
          for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
            if (dx * dx + dy * dy <= 2.6) {
              px(gx + dx, gy + dy, dx + dy < -0.5 ? C.b3 : dy > 0.5 ? C.b0 : C.b1);
            }
          }
        }
      }
    }, C.K);

    // 4. Concentric silver-blue chime ripple arcs & sharp hit star expanding on strike
    if (isRinging) {
      const u = (t - 6) / 14;
      const r1 = 3.5 + u * 13.5;
      rippleArc(42, 40, r1, -Math.PI * 0.85, -Math.PI * 0.15, u < 0.45);
      rippleArc(42, 40, r1, Math.PI * 0.1, Math.PI * 0.72, u < 0.45);
      if (u > 0.25) {
        const r2 = (u - 0.25) * 14.5;
        rippleArc(42, 40, r2, -Math.PI * 0.75, Math.PI * 0.55, false);
      }
      if (t <= 10) {
        star(42, 40, [0, 4, 3, 2, 1][t - 6], C.rp0, C.W);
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
return inst_silver_triangle_16bit;
},
function(){
const inst_wooden_recorder_16bit = (() => {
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
    K: pack("#2b1912"),
    c0: pack("#8c7a66"),
    c1: pack("#bcae96"),
    c2: pack("#e0d3bc"),
    c3: pack("#f4ecdc"),
    W: pack("#fffdf5"),
    w0: pack("#4a2414"),
    w1: pack("#753b1c"),
    w2: pack("#a65a2b"),
    w3: pack("#cf8447"),
    w4: pack("#f2b677"),
    hole: pack("#22120c"),
    gl0: pack("#b8e6ff"),
    gl1: pack("#fff4ba"),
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

  // Diagonal soprano recorder (-42 deg from lower-left bell to upper-right beak mouthpiece)
  const ox = 33, oy = 35;
  const ang = -0.78;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toW(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function scene(f) {
    const sheenU = -28 + (f / P) * 58;

    part(() => {
      for (let u = -29; u <= 29; u += 0.35) {
        let hw = 4.6;
        let isCream = false;

        // Profile shaping for unmistakable school soprano recorder silhouette
        if (u > 19.5) {
          // Curved beak mouthpiece tapering to tip
          isCream = true;
          const t = (u - 19.5) / 9.5;
          hw = 4.9 * (1 - t * 0.45);
        } else if (u > 12.5) {
          // Cream upper headjoint + raised collar ring
          isCream = true;
          hw = u < 15.2 ? 6.0 : 5.1;
        } else if (u > -19.5) {
          // Rich warm brown wooden main body + cream middle ring hint
          isCream = (u < -15.5 && u > -18.5);
          hw = isCream ? 5.6 : 4.7 + (12.5 - u) * 0.015;
        } else {
          // Sculpted flared cream footjoint bell ring
          isCream = true;
          const t = (-19.5 - u) / 9.5;
          hw = 5.4 + Math.sin(t * Math.PI * 0.72) * 2.2;
        }

        for (let v = -hw; v <= hw; v += 0.35) {
          const nu = v / hw;
          const [wx, wy] = toW(u, v);
          const onSheen = Math.abs(u - sheenU) < 2.2 && nu < 0.05;

          let col;
          if (isCream) {
            if (onSheen) col = C.W;
            else if (nu < -0.52) col = C.W;
            else if (nu < -0.1) col = C.c3;
            else if (nu < 0.35) col = C.c2;
            else if (nu < 0.72) col = C.c1;
            else col = C.c0;
          } else {
            if (onSheen) col = C.w4;
            else if (nu < -0.52) col = C.w4;
            else if (nu < -0.12) col = C.w3;
            else if (nu < 0.32) col = C.w2;
            else if (nu < 0.72) col = C.w1;
            else col = C.w0;
          }
          px(wx, wy, col);
        }
      }

      // Dark bottom flared bell opening bore ellipse
      for (let v = -4.2; v <= 4.2; v += 0.4) {
        for (let du = -1.6; du <= 1.6; du += 0.4) {
          if ((du / 1.5) ** 2 + (v / 4.0) ** 2 <= 1) {
            const [wx, wy] = toW(-28.4 + du, v);
            px(wx, wy, C.hole);
          }
        }
      }

      // Dark mouthpiece windway slot & square labium opening cutout
      for (let u = 16.5; u <= 20.8; u += 0.4) {
        for (let v = -1.7; v <= 1.7; v += 0.4) {
          const [wx, wy] = toW(u, v);
          px(wx, wy, u < 17.5 ? C.c0 : C.hole);
        }
      }
      // Mouthpiece dark tip slit
      for (let v = -1.9; v <= 1.9; v += 0.4) {
        const [wx, wy] = toW(28.5, v);
        px(wx, wy, C.hole);
      }

      // 7 neat crisp dark tone/finger holes down front face of brown wooden body
      const holes = [8.2, 4.0, -0.2, -4.4, -8.5, -12.4, -22.2];
      holes.forEach((hu, idx) => {
        const r = idx >= 5 ? 1.5 : 1.35;
        for (let du = -r; du <= r; du += 0.4) {
          for (let dv = -r; dv <= r; dv += 0.4) {
            if (du * du + dv * dv <= r * r) {
              const [wx, wy] = toW(hu + du, dv);
              px(wx, wy, dv < -0.5 ? C.w0 : C.hole);
            }
          }
        }
        // Subtle bevel highlight rim dot beside each tone hole
        const [rx, ry] = toW(hu - 0.5, -r - 0.6);
        px(rx, ry, idx >= 6 ? C.W : C.w4);
      });
    }, C.K);

    // Soft tiny white glowing sound lights drifting lazily from labium opening
    const motes = [
      { ph: 0, dx: -14, dy: -16, col: C.gl1, big: true },
      { ph: 12, dx: -6, dy: -22, col: C.gl0, big: false },
      { ph: 24, dx: -19, dy: -10, col: C.gl0, big: true },
      { ph: 36, dx: -10, dy: -18, col: C.gl1, big: false },
    ];
    for (const m of motes) {
      const life = ((f + m.ph) % P) / P;
      if (life > 0.72) continue;
      const t = life / 0.72;
      const sx = Math.round(45 + m.dx * t + Math.sin(t * Math.PI * 2.2) * 2.6);
      const sy = Math.round(21 + m.dy * t);
      if (sx < 5 || sx > S - 6 || sy < 5 || sy > S - 6) continue;
      if (m.big && t > 0.14 && t < 0.56) {
        star(sx, sy, 2, m.col, C.W);
      } else if (t > 0.08 && t < 0.66) {
        star(sx, sy, 1, m.col, C.W);
      } else {
        post.push([sx, sy, C.W]);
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
return inst_wooden_recorder_16bit;
},
function(){
const inst_red_accordion_16bit = (() => {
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
    K: pack("#291119"),
    r0: pack("#5a1120"),
    r1: pack("#94192b"),
    r2: pack("#cf2b35"),
    r3: pack("#f45b52"),
    r4: pack("#ffa89e"),
    b0: pack("#697691"),
    b1: pack("#99a7bf"),
    b2: pack("#ccd6e6"),
    b3: pack("#edf2fa"),
    W: pack("#ffffff"),
    s0: pack("#505c78"),
    s1: pack("#90a2bd"),
    s2: pack("#d2e0f2"),
    st0: pack("#36201c"),
    st1: pack("#633e32"),
    gl: pack("#ffe675"),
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

  function roundBox(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        // Gentle rounded corner cuts
        const cx = (x === Math.floor(x0) || x === Math.ceil(x1));
        const cy = (y === Math.floor(y0) || y === Math.ceil(y1));
        if (cx && cy) continue;
        px(x, y, fn(x, y));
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

  function scene(f) {
    // Smooth expressive accordion bellows breathing cycle (2 swells per 48 frames)
    const ph = f * Math.PI * 2 / 24;
    const expand = (Math.sin(ph) + 1) * 0.5; // 0 compressed .. 1 expanded
    const halfBel = 7.2 + expand * 3.8;
    const topY = 16;
    const botY = 53;

    const lOut = Math.round(34 - halfBel - 14.5);
    const lIn = Math.round(34 - halfBel);
    const rIn = Math.round(34 + halfBel);
    const rOut = Math.round(34 + halfBel + 11.0);

    // Subtle bass leather hand strap arching behind right casing
    part(() => {
      for (let y = topY + 6; y <= botY - 6; y++) {
        const u = (y - (topY + 6)) / (botY - topY - 12);
        const bulge = Math.sin(u * Math.PI) * 3.0;
        px(rOut + bulge, y, C.st1);
        px(rOut + bulge + 1, y, C.st0);
      }
    }, C.K);

    // 1. Center white pleated folding bellows (distinct zigzag accordion folds!)
    part(() => {
      const pleats = 7;
      const bw = rIn - lIn;
      const fanTilt = expand * 2.2; // slight cheerful V-fan swell at top when expanded
      for (let y = topY + 2; y <= botY - 2; y++) {
        const v = (y - (topY + 2)) / (botY - topY - 4);
        const extra = (1 - v) * fanTilt;
        for (let x = lIn - Math.round(extra); x <= rIn + Math.round(extra); x++) {
          const u = (x - (lIn - extra)) / (bw + extra * 2);
          if (u < 0 || u > 1) continue;
          const pPos = (u * pleats) % 1;
          // Crisp pleated shading: bright sunlit white ridge & cool blue-grey valley
          let col;
          if (v < 0.08 || v > 0.92) {
            col = pPos < 0.5 ? C.b1 : C.s0; // darker leather bellows trim corners
          } else if (pPos < 0.16) {
            col = C.b0;
          } else if (pPos < 0.42) {
            col = v < 0.35 ? C.W : C.b3;
          } else if (pPos < 0.65) {
            col = C.b2;
          } else if (pPos < 0.88) {
            col = C.b1;
          } else {
            col = C.s0;
          }
          px(x, y, col);
        }
      }
    }, C.K);

    // 2. Left glossy crimson-red treble box with curved chrome grille & piano keyboard
    part(() => {
      roundBox(lOut, topY, lIn, botY, (x, y) => {
        const v = (y - topY) / (botY - topY);
        if (y <= topY + 2) return C.r4;
        if (y >= botY - 3) return C.r0;
        if (x <= lOut + 2) return C.r3;
        if (x >= lIn - 2) return C.r0;
        // Shiny vertical specular highlight streak on red lacquer body
        if (x === lOut + 4 && v > 0.1 && v < 0.85) return C.r4;
        return v > 0.72 ? C.r1 : C.r2;
      });

      // Decorative vertical chrome grille slots on left treble box
      const gx0 = lOut + 3, gx1 = lOut + 7;
      for (let y = topY + 6; y <= botY - 6; y += 5) {
        for (let x = gx0; x <= gx1; x++) {
          px(x, y, C.r0);
          px(x, y + 1, C.s2);
          px(x, y + 2, C.s0);
        }
      }

      // Gleaming vertical piano keyboard strip (white keys + black sharps)
      const kx0 = lOut + 9;
      const kx1 = lIn - 1;
      const keyH = 3.6;
      const blackIdx = [0, 1, 3, 4, 5, 7, 8];
      for (let y = topY + 4; y <= botY - 4; y++) {
        const local = y - (topY + 4);
        const kNum = Math.floor(local / keyH);
        const kRem = local % keyH;
        const isBlack = blackIdx.includes(kNum) && kRem >= 2.0;
        for (let x = kx0; x <= kx1; x++) {
          if (kRem < 0.85) px(x, y, C.s0);
          else if (isBlack && x >= kx0 + 2) px(x, y, x === kx0 + 2 ? C.s0 : C.K);
          else px(x, y, x <= kx0 + 1 ? C.W : C.b3);
        }
      }

      // Silver corner clasps on treble frame
      px(lOut + 1, topY + 1, C.W); px(lIn - 1, topY + 1, C.s2);
      px(lOut + 1, botY - 1, C.s2); px(lIn - 1, botY - 1, C.s1);
    }, C.K);

    // 3. Right crimson-red bass box with neatly arrayed shiny round silver bass buttons
    part(() => {
      roundBox(rIn, topY + 2, rOut, botY - 2, (x, y) => {
        const v = (y - (topY + 2)) / (botY - topY - 4);
        if (y <= topY + 4) return C.r4;
        if (y >= botY - 4) return C.r0;
        if (x <= rIn + 1) return C.r1;
        if (x >= rOut - 2) return C.r0;
        return v > 0.7 ? C.r1 : C.r2;
      });
      // Two neat rows of gleaming silver bass chord buttons
      for (let row = 0; row < 5; row++) {
        const by = topY + 8 + row * 5.2;
        for (let col = 0; col < 2; col++) {
          const bx = rIn + 4 + col * 3.5;
          px(bx, by, C.W);
          px(bx + 1, by, C.s2);
          px(bx, by + 1, C.s1);
          px(bx + 1, by + 1, C.s0);
        }
      }
      // Chrome corner clasps
      px(rIn + 1, topY + 3, C.s2); px(rOut - 1, topY + 3, C.s1);
      px(rIn + 1, botY - 3, C.s1); px(rOut - 1, botY - 3, C.s0);
    }, C.K);

    // Small dark leather closure straps top & bottom holding bellows frame
    for (const sy of [topY + 1, botY - 2]) {
      for (let x = lIn - 2; x <= lIn + 3; x++) px(x, sy, C.st0);
      px(lIn, sy, C.s2);
      for (let x = rIn - 3; x <= rIn + 2; x++) px(x, sy, C.st0);
      px(rIn, sy, C.s2);
    }

    // Playful golden sparkle notes on peak bellows expansion
    if (expand > 0.75) {
      star(lOut + 3, topY - 4, expand > 0.9 ? 2 : 1, C.gl, C.W);
      star(rOut - 3, topY - 2, expand > 0.9 ? 2 : 1, C.b3, C.W);
    }
    const tPop = (f + 12) % 24;
    if (tPop < 6) {
      star(34, topY - 5 - Math.floor(tPop * 0.5), [1, 2, 2, 1, 1, 0][tPop], C.gl, C.W);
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
return inst_red_accordion_16bit;
},
function(){
const inst_brass_cymbals_16bit = (() => {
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
    K: pack("#2e1b10"),
    g0: pack("#693d12"),
    g1: pack("#a66718"),
    g2: pack("#d99c20"),
    g3: pack("#ffca36"),
    g4: pack("#ffea80"),
    W: pack("#fffee6"),
    w0: pack("#ffffff"),
    l0: pack("#4a2212"),
    l1: pack("#7f4320"),
    l2: pack("#b86e38"),
    fl: pack("#fff2a8"),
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

  function drawCymbal(cx, cy, side, ang, flashAmt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = 9.5;
    const ry = 21.0;

    // Curved warm brown leather strap loop arching behind cymbal bell dome
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const a = -Math.PI * 0.6 + (i / 26) * Math.PI * 1.2;
        const lu = side * (5.2 + Math.cos(a) * 4.5);
        const lv = Math.sin(a) * 4.8;
        const wx = cx + lu * ca - lv * sa;
        const wy = cy + lu * sa + lv * ca;
        for (let dy = -1.6; dy <= 1.6; dy += 0.6) {
          for (let dx = -1.6; dx <= 1.6; dx += 0.6) {
            if (dx * dx + dy * dy <= 2.6) {
              px(wx + dx, wy + dy, dy < -0.2 ? C.l2 : dy > 0.5 ? C.l0 : C.l1);
            }
          }
        }
      }
    }, C.K);

    // Main gleaming lathed brass cymbal disc + raised dome bell cup
    part(() => {
      // Back rim thickness offset slightly away from impact center
      for (let v = -ry; v <= ry; v += 0.45) {
        for (let u = -rx; u <= rx; u += 0.45) {
          if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) {
            const wx = cx + (u + side * 2.1) * ca - v * sa;
            const wy = cy + (u + side * 2.1) * sa + v * ca;
            px(wx, wy, v < 0 ? C.g2 : C.g0);
          }
        }
      }

      // Main front lathed metallic cymbal face with radiating wedge reflections
      for (let v = -ry; v <= ry; v += 0.4) {
        for (let u = -rx; u <= rx; u += 0.4) {
          const nu = u / rx, nv = v / ry;
          const d = Math.hypot(nu, nv);
          if (d > 1) continue;
          const wx = cx + u * ca - v * sa;
          const wy = cy + u * sa + v * ca;
          const theta = Math.atan2(nv, nu);
          // Classic spinning brass cymbal wedge reflection bands
          const wedge = Math.sin(theta * 2.0 + side * 0.9);
          const groove = Math.sin(d * 20) > 0.65;

          let col;
          if (flashAmt > 0.65 && d < 0.92) col = C.W;
          else if (d > 0.91) col = nv < 0 ? C.g4 : C.g1;
          else if (wedge > 0.48) col = groove ? C.g3 : (flashAmt > 0.2 ? C.W : C.g4);
          else if (wedge > 0.05) col = groove ? C.g2 : C.g3;
          else if (wedge > -0.45) col = groove ? C.g1 : C.g2;
          else col = C.g1;
          px(wx, wy, col);
        }
      }

      // Raised golden domed bell cup in center of cymbal facing inward slightly
      const bx = cx + side * 1.4;
      for (let v = -6.8; v <= 6.8; v += 0.4) {
        for (let u = -4.8; u <= 4.8; u += 0.4) {
          const nu = u / 4.8, nv = v / 6.8;
          const d = nu * nu + nv * nv;
          if (d > 1) continue;
          const z = Math.sqrt(1 - d);
          const l = -0.4 * nu * side - 0.5 * nv + 0.72 * z;
          const wx = bx + u * ca - v * sa;
          const wy = cy + u * sa + v * ca;
          let col;
          if (l > 0.72) col = C.W;
          else if (l > 0.42) col = C.g4;
          else if (l > 0.12) col = C.g3;
          else if (l > -0.18) col = C.g2;
          else col = C.g0;
          px(wx, wy, col);
        }
      }
      // Rivet pin holding leather strap inside bell center
      px(bx, cy, C.l0);
      px(bx + side, cy, C.g0);
    }, C.K);
  }

  function rayBurst(cx, cy, r0, r1, a, col) {
    const n = Math.ceil(Math.abs(r1 - r0));
    for (let i = 0; i <= n; i++) {
      const r = r0 + (r1 - r0) * i / n;
      post.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), col]);
    }
  }

  function scene(f) {
    // Theatrical crash cymbal cycle every 24 frames (anticipation -> CLASH at t=10 -> shimmer ring!)
    const t = f % 24;
    let sep, tilt, shake = 0, flash = 0;
    if (t < 6) {
      // Pull apart anticipation
      const u = t / 6;
      sep = 9.8 + Math.sin(u * Math.PI * 0.5) * 3.0;
      tilt = 0.08 + u * 0.16;
    } else if (t < 10) {
      // Rapid snap together!
      const u = (t - 6) / 4;
      sep = 12.8 - u * u * 8.6;
      tilt = 0.24 * (1 - u);
    } else if (t < 16) {
      // Crash impact rebound + shimmering metallic tremor!
      const u = (t - 10) / 6;
      sep = 4.2 + u * 4.2;
      shake = Math.sin(u * Math.PI * 6) * (1 - u) * 1.3;
      tilt = 0.04;
      flash = Math.max(0, 1 - u * 1.15);
    } else {
      // Smooth glide back to open resting stance
      const u = (t - 16) / 8;
      sep = 8.4 + u * 1.4;
      tilt = 0.04 + u * 0.04;
    }

    drawCymbal(34 - sep + shake, 35, -1, -tilt, flash);
    drawCymbal(34 + sep - shake, 35, 1, tilt, flash);

    // Dramatic crisp golden-white impact flash star & shockwave arc on clash!
    if (t >= 10 && t <= 16) {
      const k = t - 10;
      const rIn = 4 + k * 2.8;
      const rOut = 9 + k * 3.5;
      const angles = [-Math.PI * 0.5, -Math.PI * 0.3, -Math.PI * 0.7, Math.PI * 0.5, Math.PI * 0.3, Math.PI * 0.7, 0, Math.PI];
      angles.forEach((a, idx) => {
        if (idx >= 6 && k > 3) return;
        rayBurst(34, 34, rIn, Math.min(28, rOut), a, k <= 2 ? C.w0 : C.g4);
      });
      if (k <= 4) {
        const ringR = 11 + k * 4.2;
        for (let i = 0; i < 20; i++) {
          const a = -Math.PI * 0.8 + i / 19 * Math.PI * 0.6;
          post.push([Math.round(34 + Math.cos(a) * ringR), Math.round(34 + Math.sin(a) * ringR), k <= 2 ? C.w0 : C.fl]);
        }
        for (let i = 0; i < 20; i++) {
          const a = Math.PI * 0.2 + i / 19 * Math.PI * 0.6;
          post.push([Math.round(34 + Math.cos(a) * ringR), Math.round(34 + Math.sin(a) * ringR), k <= 2 ? C.w0 : C.fl]);
        }
      }
    }

    // Subtle gleaming sparkle dancing on top cymbal rims while open
    if (t < 8 || t > 18) {
      const sp = (t + 4) % 8;
      if (sp < 4) {
        const sx = 20, sy = 15;
        post.push([sx, sy, C.w0], [sx - 1, sy, C.g4], [sx + 1, sy, C.g4], [sx, sy - 1, C.g4], [sx, sy + 1, C.g4]);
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
return inst_brass_cymbals_16bit;
}
]);
