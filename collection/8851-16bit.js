window.pixelBatch("8851-16bit",[
function(){
const char_astronaut_suit_16bit = (() => {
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
    ink: c("#1b1a2e"),
    suD: c("#667696"), suM: c("#a8b6ce"), suL: c("#dbe4f0"), suH: c("#ffffff"),
    grD: c("#3d455c"), grM: c("#68728c"), grL: c("#9ca6be"),
    vsD: c("#6c3a0e"), vsM: c("#bc6e18"), vsL: c("#f2ac24"), vsH: c("#ffe466"), vsW: c("#fffbe0"),
    rdM: c("#dc3c3e"), rdL: c("#ff7c6e"),
    blM: c("#2c62b8"), blL: c("#66a6f0"),
    gnL: c("#48e484"), starW: c("#ffffff"), starB: c("#a6dcff"), starY: c("#fff09c")
  };
  const R = {
    su: [P.suD, P.suM, P.suL, P.suH],
    gr: [P.grD, P.grM, P.grL],
    vs: [P.vsD, P.vsM, P.vsL, P.vsH]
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
    const fx0 = Math.round(Math.sin(ph) * 1.2);
    const fy = Math.round(Math.sin(ph) * 3.0);
    const legDrift = Math.sin(ph - 0.8) * 1.8;
    const wave = Math.sin(ph * 2) * 0.45;
    const ledOn = (f % 16) < 8;

    // 1. Bulky white PLSS life-support backpack + antenna peeking behind!
    part(() => {
      const bx = 17 + fx0, by = 22 + fy;
      poly([[bx, by], [bx + 15, by], [bx + 14, by + 23], [bx - 2, by + 22]], R.su, 0.2);
      // Red trim stripe & vent grill
      rect(bx + 1, by + 4, 6, 2, P.rdM);
      rect(bx + 1, by + 9, 5, 2, P.grM);
      // Tall radio antenna
      seg(bx + 2, by, bx + 1, by - 12, P.grL);
      ell(bx + 1, by - 13, 1.5, 1.5, ledOn ? P.rdL : P.rdM);
    });

    // 2. Weightlessly drifting legs & chunky grey moon boots!
    part(() => {
      const lx = 26 + fx0, ly = 45 + fy;
      // Back floating bent leg
      cap(lx + 1, ly, lx - 5, ly + 8 + legDrift, 4.0, 3.6, R.su);
      ell(lx - 6, ly + 11 + legDrift, 4.8, 3.2, R.gr);
      rect(lx - 10, ly + 12 + Math.round(legDrift), 8, 2, P.grD);
      // Front leg bent higher
      cap(lx + 11, ly - 1, lx + 14, ly + 7 - legDrift * 0.7, 4.2, 3.7, R.su);
      ell(lx + 15, ly + 10 - legDrift * 0.7, 4.9, 3.2, R.gr);
      rect(lx + 11, ly + 11 - Math.round(legDrift * 0.7), 8, 2, P.grD);
      // Red knee bands
      rect(lx - 6, ly + 5 + Math.round(legDrift * 0.5), 5, 2, P.rdM);
      rect(lx + 10, ly + 4 - Math.round(legDrift * 0.4), 5, 2, P.rdM);
    });

    // 3. Left drifting arm
    part(() => {
      cap(24 + fx0, 34 + fy, 17 + fx0, 42 + fy + Math.round(legDrift * 0.4), 3.6, 3.0, R.su);
      ell(16 + fx0, 43 + fy + Math.round(legDrift * 0.4), 3.2, 2.8, R.gr);
    });

    // 4. Chunky EVA torso + mission control chest box + blinking LEDs!
    part(() => {
      ell(33 + fx0, 39 + fy, 11.2, 9.6, R.su, 0.22);
      // Neck ring collar
      ell(33 + fx0, 31 + fy, 8.6, 2.6, R.gr);
      // Blue & red suit stripes
      rect(23 + fx0, 36 + fy, 5, 2, P.blM);
      rect(39 + fx0, 36 + fy, 4, 2, P.rdM);
      // Chest control module
      rect(28 + fx0, 35 + fy, 10, 8, P.suM);
      rect(29 + fx0, 36 + fy, 8, 6, P.grD);
      // Glowing indicators
      rect(30 + fx0, 37 + fy, 2, 2, ledOn ? P.gnL : P.blL);
      rect(33 + fx0, 37 + fy, 2, 2, ledOn ? P.rdL : P.vsH);
      rect(30 + fx0, 40 + fy, 5, 1, P.blL);
      // Waist belt ring
      rect(24 + fx0, 44 + fy, 18, 2, P.grM);
    });

    // 5. Raised cheering/waving gloved arm!
    part(() => {
      const hx = Math.round(52 + fx0 + Math.sin(wave) * 3.5);
      const hy = Math.round(25 + fy - Math.cos(wave) * 1.5);
      cap(41 + fx0, 34 + fy, 48 + fx0, 31 + fy, 3.6, 3.1, R.su);
      cap(48 + fx0, 31 + fy, hx, hy, 3.2, 2.9, R.su);
      // Red arm stripe cuff
      rect(46 + fx0, 29 + fy, 4, 2, P.rdM);
      // Chunky space glove waving
      ell(hx, hy - 1, 3.6, 3.4, R.gr);
      px(hx - 2, hy - 3, P.grL);
      px(hx + 2, hy - 3, P.grL);
    });

    // 6. Big adorable EVA helmet with glossy reflective GOLD dome visor!
    part(() => {
      const hx = 34 + fx0, hy = 21 + fy;
      ell(hx, hy, 13.0, 12.2, R.su, 0.18);
      // Helmet top highlight
      ell(hx - 3, hy - 9, 5.2, 2.0, P.suH);
      // Recessed visor frame
      ell(hx + 2, hy + 1, 9.8, 8.2, R.gr);
      // Rich curved golden reflective dome visor!
      ell(hx + 2, hy + 1, 8.5, 7.0, R.vs, 0.08);
      // Crisp diagonal bright sunlight reflection sweep!
      const gl = (f % 48) / 48;
      const sx = hx - 2 + Math.sin(gl * Math.PI * 2) * 1.5;
      seg(sx - 2, hy - 3, sx + 1, hy - 4, P.vsW);
      seg(sx - 3, hy - 1, sx + 2, hy - 3, P.vsW);
      seg(sx - 2, hy + 1, sx + 1, hy, P.vsH);
      // Tiny cyan star reflection dot inside visor
      px(hx + 6, hy + 3, P.vsW);
      // Side helmet earphone pods
      ell(hx - 11, hy + 1, 2.2, 3.5, R.gr);
    });

    // 7. Tiny crisp drifting space star glints!
    const stars = [
      { x: 11, y: 12, off: 0, col: P.starY },
      { x: 58, y: 46, off: 16, col: P.starB },
      { x: 12, y: 55, off: 32, col: P.starW }
    ];
    for (const s of stars) {
      const t = (f + s.off) % 36;
      if (t < 10) {
        const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][t];
        if (r > 0) {
          fx[s.y * N + s.x] = P.starW;
          for (let k = 1; k <= r; k++) {
            const cc = k === r ? s.col : P.starW;
            fx[s.y * N + s.x - k] = cc; fx[s.y * N + s.x + k] = cc;
            fx[(s.y - k) * N + s.x] = cc; fx[(s.y + k) * N + s.x] = cc;
          }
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
return char_astronaut_suit_16bit;
},
function(){
const char_soccer_player_16bit = (() => {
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
    ink: c("#1e1526"),
    blD: c("#18306e"), blM: c("#2456ba"), blL: c("#3f88ee"), blH: c("#7ebaff"),
    whD: c("#9caac4"), whM: c("#d4deec"), whH: c("#ffffff"),
    clD: c("#262438"), clM: c("#e85822"), clL: c("#ff9248"),
    skS: c("#cf8a72"), skM: c("#f4c0a2"), skH: c("#ffe2cc"), blush: c("#f28884"),
    hrD: c("#2a1b24"), hrM: c("#523438"), hrL: c("#845856"),
    ballD: c("#222434"), ballM: c("#4c546e"),
    eyeD: c("#241624"), eyeW: c("#ffffff"), mouth: c("#b43c4c"),
    puff: c("#eef4ff"), puffO: c("#9aa8c4")
  };
  const R = {
    bl: [P.blD, P.blM, P.blL, P.blH],
    wh: [P.whD, P.whM, P.whH],
    sk: [P.skS, P.skM, P.skH],
    hr: [P.hrD, P.hrM, P.hrL],
    cl: [P.clD, P.clM, P.clL]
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
    const u = (f % 24) / 24;
    const ballArc = 4 * u * (1 - u);
    const kick = u < 0.22 ? Math.sin(u / 0.22 * Math.PI) : 0;
    const bob = Math.round(-Math.sin(u * Math.PI) * 2.0);
    const spin = f * Math.PI * 2 / 24;

    // 1. Dynamic balance arms spread out!
    part(() => {
      cap(22, 34 + bob, 14, 30 + bob - kick * 2, 2.8, 2.4, R.sk);
      cap(22, 34 + bob, 19, 32 + bob, 3.3, 3.0, R.bl);
      ell(13, 29 + bob - kick * 2, 2.5, 2.4, R.sk);

      cap(39, 34 + bob, 48, 32 + bob + kick * 2, 2.8, 2.4, R.sk);
      cap(39, 34 + bob, 42, 33 + bob, 3.3, 3.0, R.bl);
      ell(49, 31 + bob + kick * 2, 2.5, 2.4, R.sk);
    });

    // 2. Legs: left planted firmly, right knee-lifting to juggle ball!
    part(() => {
      // Planted left leg + striped blue/white sock + orange cleat
      cap(26, 46 + bob, 23, 55, 3.0, 2.5, R.sk);
      cap(24, 51, 23, 56, 2.8, 2.5, R.bl);
      rect(21, 52, 5, 1, P.whH);
      ell(22, 58, 5.2, 2.8, R.cl);
      for (const sx of [19, 22, 25]) px(sx, 60, P.whH);
      // Kicking right leg arcing up to meet ball!
      const kx = 41 + kick * 3, ky = 50 + bob - kick * 7;
      cap(35, 45 + bob, 38, 49 + bob - kick * 3, 3.1, 2.7, R.sk);
      cap(38, 49 + bob - kick * 3, kx, ky, 2.8, 2.5, R.bl);
      rect(Math.round(kx - 2), Math.round(ky - 3), 5, 1, P.whH);
      ell(kx + 2, ky + 1, 5.2, 2.8, R.cl);
      for (const sx of [-1, 2, 4]) px(Math.round(kx + sx), Math.round(ky + 3), P.whH);
    });

    // 3. Striped blue-and-white soccer jersey & white shorts!
    part(() => {
      // White soccer shorts with blue side stripes
      poly([[22, 43 + bob], [39, 43 + bob], [42, 49 + bob], [31, 48 + bob], [20, 49 + bob]], R.wh, 0.15);
      seg(22, 43 + bob, 21, 48 + bob, P.blM);
      seg(39, 43 + bob, 41, 48 + bob, P.blM);
      // Blue-and-white jersey torso
      poly([[21, 32 + bob], [40, 32 + bob], [39, 44 + bob], [22, 44 + bob]], R.bl, 0.18);
      // Crisp vertical white stripes!
      for (const sx of [25, 31, 36]) {
        rect(sx, 32 + bob, 2, 12, P.whH);
      }
      // Neck collar & sporty white crest dot
      rect(27, 32 + bob, 7, 2, P.whH);
      rect(28, 33 + bob, 5, 1, P.blM);
      // Bold number badge hint on front
      rect(31, 36 + bob, 2, 5, P.blD);
    });

    // 4. Head, energetic grin & spiky dark hair with blue sweatband!
    part(() => {
      ell(31, 22 + bob, 10.2, 9.4, R.sk, 0.08);
      rect(23, 24 + bob, 3, 2, P.blush);
      rect(36, 24 + bob, 3, 2, P.blush);
      // Bright sparkling energetic eyes (happy wink on kick beat!)
      rect(26, 20 + bob, 3, 4, P.eyeD);
      px(26, 20 + bob, P.eyeW);
      if (kick > 0.45) {
        seg(34, 21 + bob, 36, 22 + bob, P.eyeD);
        seg(34, 23 + bob, 36, 22 + bob, P.eyeD);
      } else {
        rect(34, 20 + bob, 3, 4, P.eyeD);
        px(34, 20 + bob, P.eyeW);
      }
      // Big joyful open grin
      rect(29, 26 + bob, 5, 3, P.mouth);
      rect(30, 26 + bob, 3, 1, P.whH);
      // Spiky dark athlete hair
      poly([
        [19, 20 + bob], [17, 14 + bob], [22, 13 + bob], [21, 7 + bob],
        [27, 10 + bob], [31, 6 + bob], [35, 10 + bob], [40, 8 + bob],
        [41, 13 + bob], [45, 15 + bob], [42, 20 + bob], [41, 16 + bob],
        [22, 16 + bob]
      ], R.hr, 0.25);
      seg(25, 10 + bob, 34, 9 + bob, P.hrL);
      // Blue-and-white sporty sweatband!
      rect(21, 14 + bob, 20, 3, P.blL);
      rect(21, 15 + bob, 20, 1, P.whH);
    });

    // 5. Classic black-and-white soccer ball juggling in smooth parabola!
    part(() => {
      const bx = 53, by = Math.round(44 - ballArc * 20);
      ell(bx, by, 6.8, 6.8, R.wh, 0.08);
      // Crisp center pentagon + rotating side panels
      const ox0 = Math.round(Math.cos(spin) * 1.1);
      const oy0 = Math.round(Math.sin(spin) * 1.1);
      ell(bx + ox0, by + oy0, 2.2, 2.0, P.ballD);
      for (let k = 0; k < 4; k++) {
        const ang = spin + k * Math.PI / 2 + 0.3;
        const px0 = bx + Math.cos(ang) * 5.2;
        const py0 = by + Math.sin(ang) * 5.2;
        seg(bx + ox0, by + oy0, px0, py0, P.ballM);
        ell(px0, py0, 1.4, 1.4, P.ballD);
      }
      // Keep crisp white top-left ball sheen
      px(bx - 3, by - 3, P.whH);
      px(bx - 2, by - 4, P.whH);
    });

    // 6. Crisp contact bounce puff when cleat taps the soccer ball!
    if (u < 0.28) {
      const px0 = 51, py0 = 49;
      const spread = Math.round(u * 16);
      fx[(py0 + 2) * N + (px0 - spread)] = P.puff;
      fx[(py0 + 2) * N + (px0 + 4 + spread)] = P.puff;
      fx[(py0 + 3) * N + (px0 - spread)] = P.puffO;
      fx[(py0 + 3) * N + (px0 + 4 + spread)] = P.puffO;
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
return char_soccer_player_16bit;
},
function(){
const mon_green_slime_king_16bit = (() => {
  const N = 68;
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
    ink: c("#162822"),
    slD: c("#0e4a36"), slM: c("#1a8052"), slL: c("#32ba6c"), slB: c("#6ee692"), slH: c("#c4ffd0"), slW: c("#f2fff4"),
    lfD: c("#246824"), lfM: c("#58b636"), lfL: c("#9ce852"), lfH: c("#e6ff9a"),
    stD: c("#3a5a26"), stM: c("#6c9c3a"),
    eyeD: c("#182420"), eyeW: c("#ffffff"), blush: c("#ff929a"),
    shd: c("#163e30"), bub: c("#8cffb4")
  };

  function px(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !col) return;
    buf[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, col);
      }
    }
  }
  function poly(pts, col) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of pts) {
      if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.02, xj = pts[j][0], yj = pts[j][1] - 0.02;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, col);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) px(x, y, col);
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
    // 36-frame bouncy squash & stretch forest slime loop!
    const t = f / 36;
    let sx = 1, sy = 1, lift = 0, leafTilt = 0;
    if (t < 0.18) {
      // Anticipation squish!
      const k = Math.sin(t / 0.18 * Math.PI * 0.5);
      sx = 1 + k * 0.22; sy = 1 - k * 0.24; leafTilt = -k * 2.5;
    } else if (t < 0.42) {
      // Spring stretch launch upward!
      const u = (t - 0.18) / 0.24;
      sx = 1.22 - u * 0.40; sy = 0.76 + u * 0.46;
      lift = Math.sin(u * Math.PI * 0.5) * 14;
      leafTilt = u * 2.0;
    } else if (t < 0.68) {
      // Plump apex & fall start
      const u = (t - 0.42) / 0.26;
      sx = 0.82 + Math.sin(u * Math.PI) * 0.22;
      sy = 1.22 - Math.sin(u * Math.PI) * 0.22;
      lift = 14 - Math.pow(u, 1.8) * 14;
      leafTilt = Math.cos(u * Math.PI) * 2.2;
    } else {
      // Juicy landing wobble settle!
      const u = (t - 0.68) / 0.32;
      const damp = Math.exp(-u * 3.8) * Math.sin(u * Math.PI * 3.0);
      sx = 1 + damp * 0.24; sy = 1 - damp * 0.24;
      leafTilt = damp * 3.0;
    }

    const cx = 34;
    const base = Math.round(58 - lift);
    const rx = 20.5 * sx;
    const ry = 17.0 * sy;
    const cy = base - ry * 0.72;
    const blink = f >= 16 && f <= 18;

    // 1. Juicy emerald teardrop dome slime body (classic plump RPG slime silhouette!)
    part(() => {
      for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(base + 1); y++) {
        const ny = (y - (cy - ry)) / (base - (cy - ry) || 1);
        if (ny < 0 || ny > 1) continue;
        // Classic soft rounded teardrop slime dome: gentle peak, plush wide base!
        const widthCurve = Math.sin(Math.pow(ny, 0.62) * Math.PI * 0.80) * (0.46 + 0.62 * ny);
        const halfW = rx * Math.max(0.08, widthCurve);
        for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
          const u = (x - cx) / (halfW || 1);
          // Internal juicy translucent shading: bright rim bottom bounce + specular upper-left!
          const l = 0.22 + (-0.38 * u - 0.50 * (ny - 0.45) + 0.58 * Math.sqrt(Math.max(0, 1 - u * u))) * 0.76;
          let col;
          if (ny > 0.86) col = Math.abs(u) < 0.72 ? P.slB : P.slD;
          else if (l > 0.84) col = P.slH;
          else if (l > 0.62) col = P.slB;
          else if (l > 0.36) col = P.slL;
          else if (l > 0.16) col = P.slM;
          else col = P.slD;
          px(x, y, col);
        }
      }
      // Crisp cute ground-flatten rim shadow
      for (let x = Math.floor(cx - rx * 0.7); x <= Math.ceil(cx + rx * 0.7); x++) {
        px(x, base, P.slD);
      }

      // Glossy wet jelly specular crescent highlight on upper-left!
      ell(cx - rx * 0.34, cy - ry * 0.16, 4.2 * sx, 2.1 * sy, P.slW);
      ell(cx - rx * 0.50, cy + ry * 0.12, 1.8 * sx, 1.8 * sy, P.slH);

      // Cute translucent floating internal gel bubbles drifting upward!
      for (const [bx, boff, br] of [[-7, 0, 1.6], [8, 12, 2.0], [2, 24, 1.3]]) {
        const bt = ((f + boff) % 36) / 36;
        const bx0 = cx + bx * sx;
        const by0 = base - 5 - bt * ry * 1.1;
        ell(bx0, by0, br, br, P.bub);
        px(bx0 - 1, by0 - 1, P.slW);
      }

      // Adorable sparkling slime eyes & rosy cheeks!
      const ey = Math.round(cy + ry * 0.24);
      const exOff = Math.round(7.2 * sx);
      if (!blink) {
        for (const side of [-1, 1]) {
          const ex = cx + side * exOff;
          ell(ex, ey, 2.8, 3.6, P.eyeD);
          rect(ex - 1, ey - 2, 2, 2, P.eyeW);
          px(ex + 1, ey + 1, P.slH);
        }
      } else {
        for (const side of [-1, 1]) {
          const ex = cx + side * exOff;
          seg(ex - 2, ey, ex + 2, ey, P.eyeD);
        }
      }
      // Rosy jelly cheeks & cute little smile
      ell(cx - exOff - 4, ey + 3, 2.2, 1.3, P.blush);
      ell(cx + exOff + 4, ey + 3, 2.2, 1.3, P.blush);
      seg(cx - 3, ey + 4, cx + 3, ey + 4, P.ink);
      px(cx - 4, ey + 3, P.ink);
      px(cx + 4, ey + 3, P.ink);
    });

    // 2. Bouncing twin-leaf forest sprout growing on top of slime's crown!
    part(() => {
      const tx = cx, ty = Math.round(cy - ry + 2);
      // Curved tender stem
      cap(tx, ty + 2, tx + leafTilt * 0.5, ty - 7, 1.5, 1.3, P.stM);
      seg(tx - 0.5, ty, tx + leafTilt * 0.5 - 0.5, ty - 6, P.stD);
      // Left vibrant sprouting leaf
      poly([
        [tx + leafTilt * 0.4, ty - 6],
        [tx - 8 + leafTilt * 0.8, ty - 11],
        [tx - 12 + leafTilt, ty - 8],
        [tx - 7 + leafTilt * 0.7, ty - 4]
      ], P.lfM);
      seg(tx + leafTilt * 0.4, ty - 6, tx - 9 + leafTilt, ty - 9, P.lfH);
      seg(tx - 6 + leafTilt * 0.7, ty - 5, tx - 10 + leafTilt, ty - 8, P.lfD);
      // Right cute smaller sprouting leaf
      poly([
        [tx + leafTilt * 0.4, ty - 6],
        [tx + 7 + leafTilt * 0.7, ty - 12],
        [tx + 12 + leafTilt, ty - 10],
        [tx + 7 + leafTilt * 0.6, ty - 4]
      ], P.lfL);
      seg(tx + leafTilt * 0.4, ty - 6, tx + 9 + leafTilt, ty - 10, P.lfH);
    });

    // 3. Cute shiny jump sparkle pops at apex!
    if (lift > 10) {
      for (const [sx0, sy0] of [[12, 26], [55, 22]]) {
        fx[sy0 * N + sx0] = P.slW;
        fx[sy0 * N + sx0 - 1] = P.lfH; fx[sy0 * N + sx0 + 1] = P.lfH;
        fx[(sy0 - 1) * N + sx0] = P.lfH; fx[(sy0 + 1) * N + sx0] = P.lfH;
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
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_green_slime_king_16bit;
},
function(){
const mon_fire_imp_16bit = (() => {
  const N = 68;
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
    ink: c("#23121e"),
    rdD: c("#5e1622"), rdM: c("#9e242c"), rdL: c("#da4238"), rdH: c("#f87654"), rdS: c("#ffb088"),
    wgD: c("#2c152b"), wgM: c("#582848"), wgL: c("#8c3e68"), wgH: c("#be5e86"),
    hnD: c("#785228"), hnM: c("#cca056"), hnH: c("#ffe896"),
    eyeA: c("#ffc42c"), eyeW: c("#fff6b0"), fng: c("#fff8ee"),
    flR: c("#c82c18"), flO: c("#f66618"), flY: c("#ffc62e"), flW: c("#fff8a8")
  };
  const R = {
    rd: [P.rdD, P.rdM, P.rdL, P.rdH, P.rdS],
    wg: [P.wgD, P.wgM, P.wgL, P.wgH],
    hn: [P.hnD, P.hnM, P.hnH]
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
    const ph = f * Math.PI * 2 / 36;
    const hover = Math.round(Math.sin(ph) * 2.8);
    const flap = Math.sin(ph * 3) * 6.5;
    const tw = Math.sin(ph * 2) * 2.8;
    const cx = 31, cy = 32 + hover;

    // 1. Spiky bat wings flapping briskly behind shoulders!
    part(() => {
      // Left wing
      const lx = 23, ly = cy + 3;
      poly([
        [lx, ly], [10, ly - 9 + flap], [6, ly - 2 + flap * 0.7],
        [11, ly + 1 + flap * 0.4], [14, ly + 7 + flap * 0.2], [22, ly + 7]
      ], R.wg, 0.2);
      seg(lx, ly, 10, ly - 9 + flap, P.wgH);
      seg(lx, ly, 11, ly + 1 + flap * 0.4, P.wgD);
      // Right wing
      const rx = 39, ry = cy + 3;
      poly([
        [rx, ry], [51, ry - 9 + flap], [55, ry - 2 + flap * 0.7],
        [50, ry + 1 + flap * 0.4], [47, ry + 7 + flap * 0.2], [39, ry + 7]
      ], R.wg, 0.2);
      seg(rx, ry, 51, ry - 9 + flap, P.wgH);
      seg(rx, ry, 50, ry + 1 + flap * 0.4, P.wgD);
    });

    // 2. S-curving devil tail tipped with dancing bright flame!
    let tipX = 54, tipY = 34 + hover;
    part(() => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        pts.push([36 + t * 18, 45 + hover - Math.sin(t * Math.PI * 1.4) * 9 + tw * t * 0.6]);
      }
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2.2 - i * 0.11, 2.1 - i * 0.11, R.rd);
      }
      tipX = Math.round(pts[10][0]);
      tipY = Math.round(pts[10][1]);
      // Little pointed spear arrow tail tip
      poly([[tipX - 2, tipY + 1], [tipX + 2, tipY + 1], [tipX, tipY - 4]], P.rdD);
    });

    // 3. Cute tucked dangling devil legs & tiny clawed feet
    part(() => {
      cap(27, cy + 12, 24, cy + 19, 2.8, 2.2, R.rd);
      cap(35, cy + 12, 38, cy + 19, 2.8, 2.2, R.rd);
      ell(23, cy + 20, 3.0, 2.0, R.rd);
      ell(39, cy + 20, 3.0, 2.0, R.rd);
    });

    // 4. Compact mischievous imp torso & lighter red belly patch
    part(() => {
      ell(cx, cy + 9, 8.2, 7.6, R.rd, 0.18);
      ell(cx, cy + 10, 4.8, 4.8, [P.rdL, P.rdH, P.rdS]);
      // Cheeky clawed arms rubbing / waving playfully!
      cap(24, cy + 6, 18, cy + 11, 2.4, 2.0, R.rd);
      ell(17, cy + 11, 2.5, 2.3, R.rd);
      cap(38, cy + 6, 44, cy + 10, 2.4, 2.0, R.rd);
      ell(45, cy + 10, 2.5, 2.3, R.rd);
      px(15, cy + 10, P.fng); px(47, cy + 9, P.fng);
    });

    // 5. Big expressive imp head, pointed ears, twin curved ivory horns & sly fang grin!
    part(() => {
      // Pointed imp ears
      poly([[21, cy - 3], [13, cy - 7], [19, cy + 2]], R.rd);
      poly([[41, cy - 3], [49, cy - 7], [43, cy + 2]], R.rd);
      // Curved ivory-gold horns
      cap(24, cy - 10, 20, cy - 18, 2.6, 0.9, R.hn);
      cap(38, cy - 10, 42, cy - 18, 2.6, 0.9, R.hn);
      // Main head sphere
      ell(cx, cy - 3, 11.4, 9.6, R.rd, 0.15);
      ell(cx - 4, cy - 8, 3.8, 2.0, P.rdS);
      // Glowing mischievous amber eyes + angled fierce brows
      rect(24, cy - 4, 5, 3, P.ink);
      rect(25, cy - 3, 3, 2, P.eyeA);
      px(26, cy - 3, P.eyeW);
      rect(33, cy - 4, 5, 3, P.ink);
      rect(34, cy - 3, 3, 2, P.eyeA);
      px(35, cy - 3, P.eyeW);
      seg(24, cy - 6, 29, cy - 4, P.rdD);
      seg(33, cy - 4, 38, cy - 6, P.rdD);
      // Wide toothy cheeky grin with 2 tiny white fangs!
      seg(27, cy + 1, 35, cy + 1, P.ink);
      seg(28, cy + 2, 34, cy + 2, P.ink);
      px(28, cy + 1, P.fng);
      px(34, cy + 1, P.fng);
    });

    // 6. Dancing multi-layer flame burning on tail tip (with crisp dark-crimson contour)!
    const fsw = Math.round(Math.sin(ph * 4) * 1.8);
    const fht = 10 + Math.round(Math.sin(ph * 6) * 2.2);
    const fmask = [];
    for (let j = 0; j < fht; j++) {
      const k = j / fht;
      const rw = Math.max(0.6, (1 - k * k) * 4.8);
      const sx = tipX + Math.round(fsw * k * 1.4);
      const sy = tipY - 2 - j;
      for (let i = -Math.ceil(rw); i <= Math.ceil(rw); i++) {
        const d = Math.abs(i) / (rw || 1);
        const col = (d < 0.35 && k < 0.45) ? P.flW : (d < 0.62 && k < 0.68) ? P.flY : (d < 0.85) ? P.flO : P.flR;
        if (sy > 4 && sx + i > 4 && sx + i < N - 5) {
          fx[sy * N + sx + i] = col;
          fmask.push([sx + i, sy]);
        }
      }
    }
    for (const [fx0, fy0] of fmask) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = fx0 + dx, ny = fy0 + dy;
        if (nx > 3 && ny > 3 && nx < N - 4 && ny < N - 4 && !fx[ny * N + nx]) fx[ny * N + nx] = P.ink;
      }
    }
    // Tiny rising ember sparks above tail flame!
    const em = (f % 18) / 18;
    const ex = Math.round(tipX + Math.sin(em * Math.PI * 2) * 3);
    const ey = Math.round(tipY - 12 - em * 9);
    if (ey > 4 && ex > 4 && ex < N - 5) {
      fx[ey * N + ex] = em < 0.5 ? P.flW : P.flY;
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
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_fire_imp_16bit;
},
function(){
const mon_ice_golem_16bit = (() => {
  const N = 72;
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
    ink: c("#162238"),
    icD: c("#1f4472"), icM: c("#3476b4"), icL: c("#62b6ea"), icB: c("#a8e6ff"), icH: c("#e8faff"), icW: c("#ffffff"),
    crD: c("#142a72"), crM: c("#2464e6"), crL: c("#5cb8ff"), crH: c("#d4faff"),
    eye: c("#c8faff"), frW: c("#ffffff"), frC: c("#9ce8ff")
  };
  const R = {
    ic: [P.icD, P.icM, P.icL, P.icB, P.icH],
    cr: [P.crD, P.crM, P.crL, P.crH]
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
        if (hit) px(x, y, a ? sh(col, Math.max(0, Math.min(1, 1.05 - ((x - x0) / w * 0.45 + (y - y0) / h * 0.55))), x, y, d) : col);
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
  function crystal(x, y, r, bright) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    fx[y * N + x] = P.frW;
    for (let k = 1; k <= r; k++) {
      const col = bright && k < r ? P.frW : P.frC;
      fx[y * N + x - k] = col; fx[y * N + x + k] = col;
      fx[(y - k) * N + x] = col; fx[(y + k) * N + x] = col;
    }
    if (r >= 2) {
      fx[(y - 1) * N + (x - 1)] = P.frC; fx[(y - 1) * N + (x + 1)] = P.frC;
      fx[(y + 1) * N + (x - 1)] = P.frC; fx[(y + 1) * N + (x + 1)] = P.frC;
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const heave = Math.round(Math.sin(ph) * 2.1);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Heavy faceted ice legs & chunky frost feet
    part(() => {
      poly([[24, 48 + heave * 0.4], [33, 48 + heave * 0.4], [32, 60], [21, 60]], R.ic, 0.2);
      seg(25, 49, 23, 58, P.icH);
      seg(31, 49, 31, 58, P.icD);
      poly([[39, 48 + heave * 0.4], [48, 48 + heave * 0.4], [51, 60], [40, 60]], R.ic, 0.2);
      seg(41, 49, 41, 58, P.icH);
      seg(47, 49, 49, 58, P.icD);
      // Angular blocky toes
      rect(20, 58, 12, 3, P.icM); rect(20, 58, 7, 1, P.icH);
      rect(40, 58, 12, 3, P.icM); rect(40, 58, 7, 1, P.icH);
    });

    // 2. Massive faceted crystal torso & pelvis block!
    part(() => {
      // Narrow waist core
      poly([[27, 42 + heave], [45, 42 + heave], [48, 50 + heave * 0.5], [24, 50 + heave * 0.5]], R.ic, 0.18);
      // Broad heroic angular chest block
      poly([
        [18, 26 + heave], [26, 20 + heave], [46, 20 + heave], [54, 26 + heave],
        [49, 44 + heave], [23, 44 + heave]
      ], R.ic, 0.22);
      // Crisp bright crystalline facet planes!
      poly([[20, 26 + heave], [27, 21 + heave], [35, 25 + heave], [26, 36 + heave]], [P.icL, P.icB, P.icH]);
      seg(21, 27 + heave, 27, 22 + heave, P.icW);
      seg(26, 36 + heave, 24, 43 + heave, P.icD);
      seg(47, 27 + heave, 48, 42 + heave, P.icD);
      // Sharp glowing sapphire chest mana-core gem!
      const cx = 36, cy = 32 + heave;
      poly([[cx, cy - 8], [cx + 7, cy], [cx, cy + 8], [cx - 7, cy]], P.ink);
      poly(
        [[cx, cy - 6], [cx + 5, cy], [cx, cy + 6], [cx - 5, cy]],
        pulse > 0.6 ? [P.crM, P.crL, P.crH, P.icW] : R.cr
      );
      seg(cx, cy - 5, cx, cy + 4, P.icW);
      rect(cx - 2, cy - 2, 2, 2, P.icW);
    });

    // 3. Towering crystal-spike shoulder boulders & giant chunky ice fists!
    part(() => {
      // Left massive shoulder spike cluster + heavy forearm fist
      poly([
        [8, 26 + heave], [11, 14 + heave], [18, 18 + heave], [21, 10 + heave],
        [24, 24 + heave], [16, 33 + heave]
      ], R.ic, 0.15);
      seg(12, 16 + heave, 12, 26 + heave, P.icW);
      seg(21, 12 + heave, 19, 23 + heave, P.icH);
      // Left heavy angular gauntlet fist
      poly([[8, 32 + heave], [19, 32 + heave], [20, 48 + heave], [10, 50 + heave], [7, 41 + heave]], R.ic, 0.2);
      seg(9, 34 + heave, 17, 34 + heave, P.icW);
      seg(9, 44 + heave, 17, 44 + heave, P.icD);
      seg(12, 47 + heave, 12, 49 + heave, P.ink);
      seg(15, 47 + heave, 15, 49 + heave, P.ink);

      // Right massive shoulder spike cluster + heavy forearm fist
      poly([
        [51, 10 + heave], [54, 18 + heave], [61, 14 + heave], [64, 26 + heave],
        [56, 33 + heave], [48, 24 + heave]
      ], R.ic, 0.15);
      seg(60, 16 + heave, 61, 26 + heave, P.icW);
      seg(51, 12 + heave, 52, 23 + heave, P.icH);
      // Right heavy angular gauntlet fist
      poly([[53, 32 + heave], [64, 32 + heave], [65, 41 + heave], [62, 50 + heave], [52, 48 + heave]], R.ic, 0.2);
      seg(54, 34 + heave, 62, 34 + heave, P.icW);
      seg(54, 44 + heave, 62, 44 + heave, P.icD);
      seg(57, 47 + heave, 57, 49 + heave, P.ink);
      seg(60, 47 + heave, 60, 49 + heave, P.ink);
    });

    // 4. Chiseled crystalline golem head with crown shards & glowing frost eyes!
    part(() => {
      const hy = Math.round(heave * 0.7);
      poly([
        [27, 13 + hy], [30, 8 + hy], [36, 10 + hy], [42, 8 + hy],
        [45, 13 + hy], [44, 23 + hy], [36, 25 + hy], [28, 23 + hy]
      ], R.ic, 0.18);
      // Sharp top ice facet sheen
      seg(30, 9 + hy, 35, 11 + hy, P.icW);
      seg(28, 13 + hy, 29, 21 + hy, P.icH);
      // Deep visor brow shadow + piercing cold glowing eyes!
      rect(29, 16 + hy, 14, 4, P.ink);
      rect(30, 17 + hy, 4, 2, pulse > 0.5 ? P.icW : P.eye);
      rect(38, 17 + hy, 4, 2, pulse > 0.5 ? P.icW : P.eye);
      // Frozen chin ridge
      seg(32, 23 + hy, 40, 23 + hy, P.icD);
    });

    // 5. Swirling sparkling frost crystal flakes around golem!
    const flakes = [
      { cx: 11, cy: 12, off: 0, r: 2 },
      { cx: 61, cy: 10, off: 16, r: 2 },
      { cx: 8, cy: 52, off: 32, r: 1 },
      { cx: 62, cy: 54, off: 24, r: 2 }
    ];
    for (const fl of flakes) {
      const t = (f + fl.off) % 48;
      const sx = fl.cx + Math.round(Math.sin(t * Math.PI * 2 / 48) * 2.0);
      const sy = fl.cy + Math.round(Math.cos(t * Math.PI * 2 / 48) * 2.0);
      if (t % 24 < 16) crystal(sx, sy, t % 24 < 8 ? fl.r : 1, pulse > 0.55);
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
return mon_ice_golem_16bit;
},
function(){
const mon_shadow_bat_16bit = (() => {
  const N = 72;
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
    ink: c("#150b20"),
    furD: c("#231538"), furM: c("#3d255e"), furL: c("#62408c"), furH: c("#926cc0"),
    wgD: c("#1b0f2c"), wgM: c("#321d4e"), wgL: c("#543280"), wgH: c("#8458b8"),
    earI: c("#74305a"), earL: c("#a8487c"),
    eyeD: c("#720e22"), eyeM: c("#dc243c"), eyeL: c("#ff5e6c"), eyeH: c("#ffd8dc"),
    fng: c("#fff8f4"), mth: c("#2a0e22"), clw: c("#c4bad4")
  };
  const R = {
    fur: [P.furD, P.furM, P.furL, P.furH],
    wg: [P.wgD, P.wgM, P.wgL, P.wgH]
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
    const ph = f * Math.PI * 2 / 24;
    const flap = Math.sin(ph);
    const bodyY = Math.round(37 - flap * 4.5);
    const cx = 36;

    // 1. Wide sweeping jagged bat wings flapping boldly up & down!
    part(() => {
      for (const s of [-1, 1]) {
        const sx = cx + s * 9, sy = bodyY - 2;
        const elbowX = cx + s * 18, elbowY = bodyY - 9 - flap * 8.5;
        const tipX = cx + s * 30, tipY = bodyY - 12 - flap * 12.5;
        const m1x = cx + s * 28, m1y = bodyY + 1 - flap * 9.0;
        const m2x = cx + s * 22, m2y = bodyY + 7 - flap * 6.0;
        const m3x = cx + s * 14, m3y = bodyY + 9 - flap * 3.0;
        // Scalloped bat membrane polygon!
        poly([
          [sx, sy],
          [elbowX, elbowY],
          [tipX, tipY],
          [m1x - s * 2, m1y - 1],
          [m1x, m1y + 5],
          [m2x, m2y + 1],
          [m2x - s * 1, m2y + 6],
          [m3x, m3y + 1],
          [cx + s * 8, bodyY + 8]
        ], R.wg, 0.2);
        // Strong curved bat-wing leading bone & finger ribs!
        cap(sx, sy, elbowX, elbowY, 2.0, 1.8, R.fur);
        cap(elbowX, elbowY, tipX, tipY, 1.7, 0.9, R.fur);
        seg(elbowX, elbowY, m1x, m1y + 4, P.wgH);
        seg(elbowX, elbowY, m2x - s * 1, m2y + 5, P.wgH);
        seg(elbowX, elbowY, m3x, m3y, P.wgD);
        // Cute tiny wing thumb claw at wrist!
        px(elbowX, elbowY - 2, P.clw);
      }
    });

    // 2. Dangling tiny bat claws below body
    part(() => {
      cap(cx - 4, bodyY + 10, cx - 5, bodyY + 15, 1.5, 1.1, R.fur);
      cap(cx + 4, bodyY + 10, cx + 5, bodyY + 15, 1.5, 1.1, R.fur);
      px(cx - 6, bodyY + 16, P.clw); px(cx - 4, bodyY + 16, P.clw);
      px(cx + 4, bodyY + 16, P.clw); px(cx + 6, bodyY + 16, P.clw);
    });

    // 3. Fluffy round shadow-bat body, tall pointed ears, glowing crimson eyes & fangs!
    part(() => {
      const earTw = Math.round(flap * 1.4);
      // Tall pointed ears with magenta-plum inner cavity
      poly([[cx - 10, bodyY - 6], [cx - 13, bodyY - 21 + earTw], [cx - 3, bodyY - 11]], R.fur);
      poly([[cx - 9, bodyY - 8], [cx - 11, bodyY - 17 + earTw], [cx - 5, bodyY - 11]], P.earI);
      seg(cx - 9, bodyY - 11, cx - 10, bodyY - 15 + earTw, P.earL);

      poly([[cx + 10, bodyY - 6], [cx + 13, bodyY - 21 + earTw], [cx + 3, bodyY - 11]], R.fur);
      poly([[cx + 9, bodyY - 8], [cx + 11, bodyY - 17 + earTw], [cx + 5, bodyY - 11]], P.earI);
      seg(cx + 9, bodyY - 11, cx + 10, bodyY - 15 + earTw, P.earL);

      // Fluffy oval torso/head with fur tufts
      ell(cx, bodyY, 12.2, 11.4, R.fur, 0.2);
      ell(cx - 10, bodyY + 3, 3.0, 2.5, R.fur);
      ell(cx + 10, bodyY + 3, 3.0, 2.5, R.fur);
      // Soft top-left fur rim sheen
      ell(cx - 3, bodyY - 7, 4.5, 2.2, P.furH);
      // Chest fur ruff tuft
      poly([[cx - 5, bodyY + 5], [cx, bodyY + 12], [cx + 5, bodyY + 5]], P.furL);

      // Glowing ruby-red fierce eyes!
      const glow = flap > 0.55;
      for (const s of [-1, 1]) {
        const ex = cx + s * 5, ey = bodyY - 2;
        poly([
          [ex - 3, ey - (s < 0 ? 2 : 0)], [ex + 3, ey - (s > 0 ? 2 : 0)],
          [ex + 2, ey + 2], [ex - 2, ey + 2]
        ], P.eyeM);
        rect(ex - 1, ey, 2, 2, glow ? P.eyeH : P.eyeL);
        px(ex - (s < 0 ? 0 : 1), ey - 1, P.eyeH);
      }

      // Open fierce shriek mouth with 2 tiny sharp ivory fangs!
      rect(cx - 4, bodyY + 3, 8, 4, P.mth);
      rect(cx - 3, bodyY + 3, 2, 2, P.fng);
      rect(cx + 1, bodyY + 3, 2, 2, P.fng);
      // Tiny cute snout dot
      rect(cx - 1, bodyY + 1, 2, 1, P.earL);
    });

    // Eye flare sparkle at peak wingbeat!
    if (flap > 0.72) {
      for (const s of [-1, 1]) {
        const sx = cx + s * 5, sy = bodyY - 2;
        if (sx > 3 && sx < N - 4 && sy > 3 && sy < N - 4) {
          fx[sy * N + sx - 2] = P.eyeL;
          fx[sy * N + sx + 2] = P.eyeL;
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
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0); tmp.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_shadow_bat_16bit;
},
function(){
const mon_mushroom_walker_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let buf = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function c(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const P = {
    ink: c("#281420"),
    cpD: c("#681428"), cpM: c("#b22232"), cpL: c("#e63e42"), cpH: c("#ff7c6c"),
    dotD: c("#cbc2d4"), dotM: c("#f2edf7"), dotH: c("#ffffff"),
    glD: c("#886264"), glM: c("#be948e"), glL: c("#e6c4b8"),
    stD: c("#9e8e82"), stM: c("#cfc2b2"), stL: c("#ede2d4"), stH: c("#fffaf2"),
    ftD: c("#4b281c"), ftM: c("#82482c"), ftL: c("#b87046"),
    eyeD: c("#261620"), eyeW: c("#ffffff"), blush: c("#f49298")
  };
  const R = {
    cp: [P.cpD, P.cpM, P.cpL, P.cpH],
    dot: [P.dotD, P.dotM, P.dotH],
    st: [P.stD, P.stM, P.stL, P.stH],
    ft: [P.ftD, P.ftM, P.ftL]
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
  function seg(x0, y0, x1, y1, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col);
  }
  function rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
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
    const ph = f * Math.PI * 2 / 32;
    const stepL = Math.max(0, Math.sin(ph)) * 3.8;
    const stepR = Math.max(0, -Math.sin(ph)) * 3.8;
    const bob = Math.round(Math.abs(Math.sin(ph)) * -2.6);
    const wobble = Math.sin(ph) * 2.2;
    const armSw = Math.sin(ph) * 3.2;
    const blink = f >= 20 && f <= 22;

    // 1. Cute stubby brown walking mushroom feet (toko-toko toddle!)
    part(() => {
      cap(27, 49 + bob, 24, 55 - stepL, 3.0, 2.7, R.st);
      ell(23, 57 - stepL, 5.2, 3.2, R.ft);
      cap(41, 49 + bob, 44, 55 - stepR, 3.0, 2.7, R.st);
      ell(45, 57 - stepR, 5.2, 3.2, R.ft);
    });

    // 2. Plump creamy stem body + swinging stubby arms + adorable face!
    part(() => {
      // Swinging stubby stem arms
      cap(21, 41 + bob, 14, 44 + bob + armSw, 3.0, 2.6, R.st);
      cap(47, 41 + bob, 54, 44 + bob - armSw, 3.0, 2.6, R.st);
      // Plump pear-shaped stem body
      ell(34, 44 + bob, 13.5, 10.6, R.st, 0.18);
      // Soft neck shadow beneath overhanging cap
      ell(34, 35 + bob, 11.8, 3.2, P.stD);
      // Rosy cheeks & sparkling dot eyes!
      const fx0 = Math.round(wobble * 0.45);
      ell(24 + fx0, 44 + bob, 2.6, 1.5, P.blush);
      ell(44 + fx0, 44 + bob, 2.6, 1.5, P.blush);
      if (!blink) {
        for (const ex of [28 + fx0, 39 + fx0]) {
          ell(ex, 41 + bob, 2.4, 3.2, P.eyeD);
          px(ex - 1, 39 + bob, P.eyeW);
          px(ex + 1, 42 + bob, P.stH);
        }
      } else {
        seg(26 + fx0, 41 + bob, 30 + fx0, 41 + bob, P.eyeD);
        seg(37 + fx0, 41 + bob, 41 + fx0, 41 + bob, P.eyeD);
      }
      // Happy tiny smile
      seg(32 + fx0, 46 + bob, 36 + fx0, 46 + bob, P.ink);
      px(31 + fx0, 45 + bob, P.ink);
      px(37 + fx0, 45 + bob, P.ink);
    });

    // 3. Giant glossy red polka-dot mushroom cap with shaded gill pleats!
    part(() => {
      const cx = Math.round(34 + wobble * 0.65);
      const cy = Math.round(30 + bob);
      const rx = 24.5, ry = 17.5;
      // Under-cap pleated cream gills visible along bottom oval!
      ell(cx, cy + 2, rx - 1.2, 7.2, P.glL);
      ell(cx, cy + 2, rx - 4.0, 5.2, P.glM);
      for (let i = -9; i <= 9; i++) {
        seg(cx + i * 1.4, cy + 1, cx + i * 2.3, cy + 6.5, P.glD);
      }
      // Plump dome red toadstool cap!
      for (let y = cy - ry; y <= cy + 4; y++) {
        const ny = (y - (cy - ry)) / (ry + 4);
        const w = rx * Math.sin(Math.pow(Math.min(1, ny * 0.92), 0.70) * Math.PI * 0.82);
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const u = (x - cx) / (rx || 1);
          const v = (y - cy) / (ry || 1);
          // Smooth curved dome lip drooping slightly over gills
          if (y > cy + 2 - (1 - u * u) * 0.4 - Math.abs(u) * 1.4) continue;
          const l = 0.20 + (-0.42 * u - 0.56 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v * 0.7))) * 0.76;
          px(x, y, sh(R.cp, Math.max(0, Math.min(1, l)), x, y, 0.16));
        }
      }
      // Crisp bright glossy highlight along upper-left curve
      ell(cx - 10, cy - 11, 4.0, 2.0, P.cpH);
      // Varied creamy-white polka dots curving naturally over dome!
      ell(cx - 1, cy - 10, 5.2, 3.6, R.dot, 0.08);
      ell(cx - 14, cy - 5, 4.2, 3.4, R.dot, 0.08);
      ell(cx + 13, cy - 6, 4.6, 3.5, R.dot, 0.08);
      ell(cx - 7, cy - 2, 2.6, 2.0, R.dot);
      ell(cx + 7, cy - 1, 2.8, 2.0, R.dot);
    });
  }

  function flush() {
    for (let i = 0; i < N * N; i++) {
      if (main[i]) { screen[i] = main[i]; continue; }
      if ((i % N > 0 && main[i - 1]) || (i % N < N - 1 && main[i + 1]) || (i >= N && main[i - N]) || (i < N * (N - 1) && main[i + N])) {
        screen[i] = P.ink;
      } else screen[i] = 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0); tmp.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return mon_mushroom_walker_16bit;
},
function(){
const mon_stone_gargoyle_mini_16bit = (() => {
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
    ink: c("#1b1928"),
    stD: c("#2e3040"), stM: c("#4e5266"), stL: c("#747a92"), stB: c("#a0a6bc"), stH: c("#d0d6e6"), stW: c("#eef2fa"),
    msD: c("#2c5838"), msM: c("#528e4a"), msL: c("#84be6a"),
    eyeD: c("#680c1c"), eyeM: c("#dc2034"), eyeL: c("#ff6068"), eyeH: c("#fff0f0")
  };
  const R = {
    st: [P.stD, P.stM, P.stL, P.stB, P.stH],
    ms: [P.msD, P.msM, P.msL]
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
    // 48f eerie awakening: wings slowly flare wider & red eyes blaze with glint!
    const wake = f >= 12 && f <= 36 ? Math.sin((f - 12) / 24 * Math.PI) : 0;
    const spread = Math.round(wake * 4.5);
    const flare = f >= 18 && f <= 30 ? Math.sin((f - 18) / 12 * Math.PI) : 0;
    const cx = 35;

    // 1. Carved beveled stone plinth pedestal with moss patches & cracks!
    part(() => {
      // Top cap molding
      poly([[15, 47], [55, 47], [53, 51], [17, 51]], R.st, 0.22);
      seg(16, 48, 52, 48, P.stH);
      // Main pedestal shaft
      rect(19, 51, 32, 7, P.stM);
      rect(19, 51, 18, 7, P.stL);
      seg(19, 51, 19, 57, P.stB);
      seg(50, 51, 50, 57, P.stD);
      // Carved stone cracks & moss!
      seg(27, 52, 29, 56, P.stD);
      seg(29, 55, 32, 57, P.stD);
      poly([[19, 48], [24, 48], [23, 52], [19, 51]], R.ms);
      poly([[46, 56], [51, 56], [51, 59], [45, 59]], R.ms);
      // Base stepped slab
      poly([[15, 57], [55, 57], [57, 61], [13, 61]], R.st, 0.22);
      seg(16, 58, 53, 58, P.stB);
    });

    // 2. Jagged stone bat wings slowly flaring outward!
    part(() => {
      for (const s of [-1, 1]) {
        const sx = cx + s * 7, sy = 31;
        const tipX = cx + s * (20 + spread), tipY = 14 - Math.round(wake * 2);
        poly([
          [sx, sy],
          [cx + s * (16 + spread * 0.7), 19],
          [tipX, tipY],
          [cx + s * (22 + spread), 27],
          [cx + s * (18 + spread * 0.6), 31],
          [cx + s * (16 + spread * 0.5), 37],
          [cx + s * 9, 39]
        ], R.st, 0.25);
        // Stone wing bone ridge & crisp highlight!
        seg(sx, sy, tipX, tipY, s < 0 ? P.stH : P.stB);
        seg(cx + s * (16 + spread * 0.7), 19, cx + s * (18 + spread * 0.6), 31, P.stD);
        // Subtle moss patch on left wing
        if (s < 0) rect(cx - 14 - Math.round(spread * 0.4), 22, 2, 2, P.msM);
      }
    });

    // 3. Curled tufted stone tail resting on pedestal
    part(() => {
      cap(cx + 8, 43, cx + 16, 46, 2.2, 1.5, R.st);
      poly([[cx + 15, 44], [cx + 20, 44], [cx + 18, 48]], R.st);
    });

    // 4. Perched clawed stone feet gripping plinth lip!
    part(() => {
      ell(cx - 6, 46, 4.2, 3.0, R.st);
      ell(cx + 6, 46, 4.2, 3.0, R.st);
      for (const gx of [-9, -6, -3, 3, 6, 9]) {
        px(cx + gx, 48, P.stD);
      }
    });

    // 5. Stocky hunched gargoyle torso & stern crossed folded arms!
    part(() => {
      ell(cx, 37, 9.8, 8.8, R.st, 0.25);
      // Granite texture speckle
      px(cx - 4, 34, P.stD); px(cx + 3, 41, P.stD); px(cx - 2, 33, P.stH);
      // Folded crossed muscular stone arms across chest!
      cap(cx - 10, 32, cx + 4, 38, 3.3, 2.9, R.st, 0.2);
      cap(cx + 10, 32, cx - 4, 37, 3.3, 2.9, R.st, 0.2);
      // Tucked fingers & weathered chisel crease
      seg(cx - 5, 36, cx + 5, 36, P.stD);
      px(cx - 6, 35, P.stH); px(cx + 5, 33, P.stB);
    });

    // 6. Stern cute horned gargoyle head with blazing ember-red eyes!
    part(() => {
      // Pointed stone ears
      poly([[cx - 9, 20], [cx - 15, 16], [cx - 10, 25]], R.st);
      poly([[cx + 9, 20], [cx + 15, 16], [cx + 10, 25]], R.st);
      // Stubby curved horns
      cap(cx - 6, 15, cx - 9, 8, 2.6, 1.0, R.st);
      cap(cx + 6, 15, cx + 9, 8, 2.6, 1.0, R.st);
      // Blocky cute stern skull
      ell(cx, 22, 10.6, 8.8, R.st, 0.22);
      ell(cx - 3, 16, 4.0, 1.8, P.stH);
      // Carved stern mouth & tiny fangs
      seg(cx - 4, 27, cx + 4, 27, P.stD);
      px(cx - 3, 28, P.stH); px(cx + 3, 28, P.stH);
      // Heavy brow ridge over deep-set glowing ruby eyes!
      rect(cx - 7, 19, 14, 5, P.ink);
      seg(cx - 8, 18, cx - 2, 20, P.stD);
      seg(cx + 2, 20, cx + 8, 18, P.stD);
      // Eyes awaken with bright red flash!
      const colMain = flare > 0.3 ? P.eyeL : P.eyeM;
      const colDot = flare > 0.2 ? P.eyeH : P.eyeL;
      rect(cx - 6, 21, 4, 2, colMain);
      rect(cx + 2, 21, 4, 2, colMain);
      px(cx - 4, 21, colDot);
      px(cx + 3, 21, colDot);
    });

    // 7. Crisp blazing star glint shooting off awakened eyes!
    if (flare > 0.45) {
      const r = flare > 0.8 ? 3 : 2;
      for (const s of [-1, 1]) {
        const sx = cx + s * 4, sy = 21;
        fx[sy * N + sx] = P.eyeH;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? P.eyeL : P.eyeH;
          fx[sy * N + sx - k] = cc; fx[sy * N + sx + k] = cc;
          fx[(sy - k) * N + sx] = cc; fx[(sy + k) * N + sx] = cc;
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
return mon_stone_gargoyle_mini_16bit;
},
function(){
const mon_baby_dragon_red_16bit = (() => {
  const N = 72;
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
    ink: c("#28121e"),
    rdD: c("#5e1222"), rdM: c("#9e1e2e"), rdL: c("#da383c"), rdB: c("#f4664e"), rdH: c("#ff9c78"),
    blD: c("#9c6224"), blM: c("#d89c42"), blL: c("#ffd672"), blH: c("#fff4b6"),
    wgD: c("#9a4c18"), wgM: c("#e2902e"), wgL: c("#ffd458"),
    hnD: c("#886e54"), hnM: c("#d4bc98"), hnH: c("#fff4de"),
    eyeD: c("#1b1a24"), eyeG: c("#2d8c68"), eyeW: c("#ffffff"),
    flR: c("#d82c18"), flO: c("#ff801c"), flY: c("#ffe456"), flW: c("#fffee0")
  };
  const R = {
    rd: [P.rdD, P.rdM, P.rdL, P.rdB, P.rdH],
    bl: [P.blD, P.blM, P.blL, P.blH],
    wg: [P.wgD, P.wgM, P.wgL],
    hn: [P.hnD, P.hnM, P.hnH]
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
    const flap = Math.sin(ph * 4) * 5.2;
    const breath = Math.round(Math.sin(ph * 2) * 0.9);
    const tailSw = Math.sin(ph * 2) * 2.8;
    const puff = f >= 14 && f <= 34;
    const puffU = puff ? (f - 14) / 20 : 0;
    const blink = f >= 40 && f <= 42;

    // 1. Flapping cute golden-membrane baby dragon wing!
    part(() => {
      const wx = 29, wy = 34 + breath;
      poly([
        [wx, wy], [13, 21 + flap], [9, 30 + flap * 0.6],
        [14, 32 + flap * 0.5], [16, 40 + flap * 0.25], [27, 42]
      ], R.wg, 0.15);
      // Red dragon wing bone frame & ribs!
      cap(wx, wy, 13, 21 + flap, 2.2, 1.5, R.rd);
      seg(13, 21 + flap, 9, 30 + flap * 0.6, P.rdM);
      seg(wx - 4, wy - 4 + flap * 0.5, 16, 39 + flap * 0.25, P.rdD);
      seg(wx - 1, wy + 2, 18, 35 + flap * 0.3, P.wgD);
    });

    // 2. Plump curling red dragon tail with golden spine ridges!
    part(() => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        pts.push([31 - t * 20, 52 - Math.sin(t * 1.9) * 8 + tailSw * t]);
      }
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 5.0 - i * 0.32, 4.7 - i * 0.32, R.rd);
      }
      // Cute yellow-ivory spine fin spikes on back of tail
      for (const idx of [3, 6]) {
        const sx = pts[idx][0], sy = pts[idx][1] - 4;
        poly([[sx - 2, sy + 2], [sx + 2, sy + 2], [sx, sy - 3]], R.hn);
      }
    });

    // 3. Cute seated chunky haunch leg & clawed front paws!
    part(() => {
      ell(29, 52, 7.6, 6.2, R.rd, 0.18);
      ell(30, 58, 5.2, 2.8, R.rd);
      for (const cx of [28, 31, 34]) px(cx, 60, P.hnH);
    });

    // 4. Rounded baby dragon torso with ribbed golden belly plates!
    part(() => {
      ell(36, 46 + breath, 9.6, 10.6, R.rd, 0.2);
      // Warm ribbed cream-gold belly scales
      ell(41, 47 + breath, 5.4, 8.2, R.bl, 0.12);
      for (const ry of [43, 47, 51]) {
        seg(37, ry + breath, 45, ry + breath, P.blD);
      }
      // Little arms tucked proudly in front
      cap(41, 40 + breath, 48, 44 + breath, 2.8, 2.2, R.rd);
      px(50, 44 + breath, P.hnH); px(49, 46 + breath, P.hnH);
      // Cute seated right foot
      ell(43, 58, 5.0, 2.8, R.rd);
      for (const cx of [43, 46, 48]) px(cx, 59, P.hnH);
    });

    // 5. Big adorable horned baby dragon head & snout (inspired by approved.png charm!)
    part(() => {
      const hy = Math.round(breath * 0.8);
      // Back spine horns
      poly([[29, 25 + hy], [25, 22 + hy], [29, 29 + hy]], R.hn);
      poly([[28, 31 + hy], [24, 30 + hy], [29, 34 + hy]], R.hn);
      // Twin cute ivory forehead horns!
      cap(33, 18 + hy, 28, 9 + hy, 2.8, 1.0, R.hn);
      cap(40, 17 + hy, 42, 8 + hy, 2.5, 0.9, R.hn);
      // Plump rounded snout & cheeks
      ell(38, 26 + hy, 11.4, 9.6, R.rd, 0.16);
      ell(48, 29 + hy, 7.6, 5.8, R.rd, 0.14);
      // Soft top sheen highlight
      ell(34, 19 + hy, 4.2, 2.0, P.rdH);
      // Cute red nostril & glowing warm chin belly curve
      rect(51, 27 + hy, 2, 2, P.rdD);
      seg(43, 34 + hy, 53, 32 + hy, P.blM);
      // Open-mouth ember puff grin!
      if (puff && puffU < 0.55) {
        ell(51, 31 + hy, 3.2, 2.2, P.flO);
        px(51, 31 + hy, P.flY);
      } else {
        seg(46, 31 + hy, 53, 30 + hy, P.ink);
        px(49, 31 + hy, P.hnH);
      }
      // Large adorable sparkling dragon eye!
      if (!blink) {
        ell(42, 24 + hy, 3.4, 3.8, P.eyeD);
        rect(42, 23 + hy, 2, 3, P.eyeG);
        rect(41, 22 + hy, 2, 2, P.eyeW);
      } else {
        seg(39, 25 + hy, 45, 25 + hy, P.eyeD);
      }
      // Cheek scale highlight
      px(36, 28 + hy, P.rdB);
    });

    // 6. Adorable tiny fire puffs & floating embers popped from snout!
    if (puff) {
      for (const [off, yo, sz] of [[0, -1, 3], [0.22, -5, 2], [0.42, 2, 2]]) {
        const u = puffU - off;
        if (u <= 0 || u >= 0.72) continue;
        const k = u / 0.72;
        const ex = Math.round(55 + k * 11);
        const ey = Math.round(29 + breath + yo - k * 7 + Math.sin(k * 6) * 1.2);
        const r = Math.max(1, Math.round(sz * (1 - k * 0.5)));
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= r * r && ex + dx < N - 4 && ey + dy > 4) {
            fx[(ey + dy) * N + (ex + dx)] = d === 0 ? P.flW : d <= 1 ? P.flY : k < 0.5 ? P.flO : P.flR;
          }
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
return mon_baby_dragon_red_16bit;
},
function(){
const mon_bone_warrior_16bit = (() => {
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
    bnD: c("#746862"), bnM: c("#a89c90"), bnL: c("#dbd2c4"), bnH: c("#fffaf2"),
    shD: c("#422820"), shM: c("#74442e"), shL: c("#ac5e36"), shH: c("#d8864a"),
    stD: c("#465268"), stM: c("#7d8fa8"), stL: c("#c4d2e6"), stH: c("#ffffff"),
    clD: c("#681826"), clM: c("#a82c3a"), clL: c("#d64852"),
    eyeC: c("#74f0ff"), eyeW: c("#e8ffff"), gl: c("#fff4b0")
  };
  const R = {
    bn: [P.bnD, P.bnM, P.bnL, P.bnH],
    sh: [P.shD, P.shM, P.shL, P.shH],
    st: [P.stD, P.stM, P.stL, P.stH],
    cl: [P.clD, P.clM, P.clL]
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
    // Clattering "kata-kata" jaw bursts + subtle rattle & sword re-grip!
    const clatter = (f >= 6 && f <= 16) ? ((f % 4 < 2) ? 2 : 0) : (f >= 30 && f <= 36 ? ((f % 2 === 0) ? 2 : 0) : 0);
    const rattle = clatter ? (f % 2 === 0 ? -1 : 1) : 0;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const swordLift = Math.sin(ph) * 0.25;
    const cx = 35;

    // 1. Jointed skinny femur/tibia skeleton legs & bony feet!
    part(() => {
      // Left leg
      cap(cx - 5, 45 + bob, cx - 7, 52, 2.0, 1.8, R.bn);
      ell(cx - 7, 52, 2.4, 2.0, R.bn);
      cap(cx - 7, 52, cx - 8, 58, 1.8, 1.6, R.bn);
      ell(cx - 9, 59, 4.2, 2.0, R.bn);
      // Right leg
      cap(cx + 5, 45 + bob, cx + 8, 52, 2.0, 1.8, R.bn);
      ell(cx + 8, 52, 2.4, 2.0, R.bn);
      cap(cx + 8, 52, cx + 9, 58, 1.8, 1.6, R.bn);
      ell(cx + 10, 59, 4.2, 2.0, R.bn);
    });

    // 2. Pelvis bone, tattered crimson cloth scrap & articulated spine/ribcage!
    part(() => {
      // Spine column
      rect(cx - 2, 31 + bob, 4, 15, P.bnM);
      for (const ry of [33, 37, 41]) rect(cx - 2, ry + bob, 4, 1, P.bnD);
      // Tattered crimson warrior loincloth sash!
      poly([[cx - 7, 43 + bob], [cx + 7, 43 + bob], [cx + 8, 50 + bob], [cx + 3, 47 + bob], [cx - 1, 51 + bob], [cx - 8, 48 + bob]], R.cl);
      // Bone pelvis hip crest
      ell(cx, 44 + bob, 7.6, 3.0, R.bn);
      px(cx - 3, 44 + bob, P.ink); px(cx + 2, 44 + bob, P.ink);
      // Ribcage arcs curving around dark empty core!
      ell(cx, 36 + bob, 8.2, 6.2, P.ink);
      rect(cx - 1, 31 + bob, 3, 10, P.bnL);
      for (const ry of [32, 35, 38]) {
        cap(cx - 8, ry + bob, cx + 8, ry + bob, 1.5, 1.5, R.bn);
        seg(cx - 6, ry + 1 + bob, cx - 2, ry + 1 + bob, P.ink);
        seg(cx + 2, ry + 1 + bob, cx + 6, ry + 1 + bob, P.ink);
      }
      // Clavicle bone collar
      cap(cx - 10, 30 + bob, cx + 10, 30 + bob, 1.8, 1.8, R.bn);
    });

    // 3. Right bony arm raising chipped steel shortsword!
    part(() => {
      const shX = cx + 10, shY = 31 + bob;
      const hx = 50, hy = Math.round(35 + bob - swordLift * 5);
      ell(shX, shY, 2.5, 2.4, R.bn);
      cap(shX, shY, hx, hy, 1.8, 1.6, R.bn);
      ell(hx, hy, 2.5, 2.3, R.bn);
      // Shortsword angle
      const ang = -0.35 + swordLift * 0.6;
      const dx = Math.sin(ang + 0.3), dy = -Math.cos(ang + 0.3);
      const pxv = -dy, pyv = dx;
      // Hilt & pommel
      cap(hx - dx * 4, hy - dy * 4, hx + dx * 3, hy + dy * 3, 1.4, 1.3, R.sh);
      ell(hx - dx * 5, hy - dy * 5, 1.9, 1.9, R.st);
      // Crossguard
      cap(hx + dx * 3 - pxv * 4.5, hy + dy * 3 - pyv * 4.5, hx + dx * 3 + pxv * 4.5, hy + dy * 3 + pyv * 4.5, 1.5, 1.5, R.st);
      // Notched steel blade!
      const b0x = hx + dx * 4.5, b0y = hy + dy * 4.5;
      const tipX = hx + dx * 20, tipY = hy + dy * 20;
      poly([
        [b0x - pxv * 2.5, b0y - pyv * 2.5],
        [b0x + pxv * 2.5, b0y + pyv * 2.5],
        [tipX - dx * 3 + pxv * 2.0, tipY - dy * 3 + pyv * 2.0],
        [tipX, tipY],
        [tipX - dx * 3 - pxv * 2.0, tipY - dy * 3 - pyv * 2.0]
      ], R.st, 0.15);
      // Metallic sheen ridge & battle nick
      seg(b0x - pxv * 0.5, b0y - pyv * 0.5, tipX - dx * 2, tipY - dy * 2, P.stH);
      px(Math.round(b0x + dx * 8 + pxv * 2), Math.round(b0y + dy * 8 + pyv * 2), P.ink);
    });

    // 4. Expressive rattling skull with hinged lower jawbone!
    part(() => {
      const sx = cx + rattle;
      const sy = 19 + bob;
      // Hinged lower jaw dropping open/closed during clatter!
      const jy = sy + 8 + clatter;
      poly([[sx - 6, jy - 2], [sx + 6, jy - 2], [sx + 5, jy + 3], [sx - 5, jy + 3]], R.bn);
      for (const tx of [-4, -1, 2]) {
        rect(sx + tx, jy - 2, 2, 2, P.bnH);
        px(sx + tx + 2, jy - 1, P.ink);
      }
      // Upper skull cranium & cheekbones
      ell(sx, sy, 10.6, 8.8, R.bn, 0.14);
      poly([[sx - 8, sy + 2], [sx + 8, sy + 2], [sx + 6, sy + 8], [sx - 6, sy + 8]], R.bn);
      // Upper teeth row
      for (const tx of [-4, -1, 2]) {
        rect(sx + tx, sy + 6, 2, 2, P.bnH);
        px(sx + tx + 2, sy + 6, P.ink);
      }
      // Top skull crack & warm highlight
      ell(sx - 3, sy - 5, 4.0, 2.0, P.bnH);
      seg(sx + 3, sy - 7, sx + 5, sy - 3, P.bnD);
      seg(sx + 5, sy - 3, sx + 3, sy - 1, P.bnD);
      // Deep dark eye sockets with eerie faint cyan pinpoints!
      ell(sx - 4, sy + 1, 2.9, 3.1, P.ink);
      ell(sx + 4, sy + 1, 2.9, 3.1, P.ink);
      px(sx - 4, sy + 1, clatter ? P.eyeW : P.eyeC);
      px(sx + 4, sy + 1, clatter ? P.eyeW : P.eyeC);
      // Triangular hollow nose cavity
      poly([[sx, sy + 3], [sx + 2, sy + 5], [sx - 2, sy + 5]], P.ink);
    });

    // 5. Left bony arm + rusty wooden-iron round buckler shield (foreground left)!
    part(() => {
      cap(cx - 10, 31 + bob, 22, 41 + bob, 1.8, 1.6, R.bn);
      const sx = 20, sy = 43 + bob;
      ell(sx, sy, 8.6, 9.2, R.st, 0.2);
      ell(sx, sy, 6.4, 6.9, R.sh, 0.22);
      // Rusty worn iron scratches & wood plank seams
      seg(sx - 3, sy - 5, sx - 3, sy + 5, P.shD);
      seg(sx + 3, sy - 5, sx + 3, sy + 5, P.shD);
      // Rust patches!
      rect(sx - 5, sy - 2, 3, 2, P.shH);
      rect(sx + 2, sy + 2, 3, 2, P.shH);
      // Chipped notch & steel boss!
      ell(sx, sy, 2.6, 2.6, R.st);
      px(sx - 1, sy - 1, P.stH);
      px(sx - 6, sy - 2, P.stH);
    });

    // Subtle metallic blade glint
    const gt = (f + 4) % 48;
    if (gt < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][gt];
      const gx = 56, gy = 14;
      if (r > 0) {
        fx[gy * N + gx] = P.stH;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? P.gl : P.stH;
          fx[gy * N + gx - k] = cc; fx[gy * N + gx + k] = cc;
          fx[(gy - k) * N + gx] = cc; fx[(gy + k) * N + gx] = cc;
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
return mon_bone_warrior_16bit;
}
]);
