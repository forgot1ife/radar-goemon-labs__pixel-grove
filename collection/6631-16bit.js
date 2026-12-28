window.pixelBatch("6631-16bit",[
function(){
const blushing_dimple_cheek_16bit = (() => {
  // 照れて赤らむえくぼほっぺ 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    H: "#fff0e2",
    S: "#ffd4bc",
    M: "#f6b29b",
    s: "#e08d80",
    d: "#b55a66",
    P: "#ff88a4",
    p: "#ffbfd0",
    R: "#ff5a82",
    Y: "#ffe862",
    y: "#ffb838",
    B: "#8c4252",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.14 + 0.88 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(x, y, r, c = C.Y, core = C.W) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r >= 3) {
        rect(x - 1, y - 1, 3, 3, c);
        px(x, y, core);
      } else {
        px(x, y, core);
      }
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const bounce = Math.sin(ph * 2);
    const sx = Math.round(bounce * 1.4);
    const sy = Math.round(-bounce * 1.6);
    const bob = Math.round(-Math.abs(Math.sin(ph)) * 2.5);
    const rx = 22 + sx;
    const ry = 19 + sy;
    const cx = 33;
    const cy = 37 + bob;

    const blushBoost = 0.5 + 0.5 * Math.sin(ph * 2 - 0.4);
    const skinRamp = [C.s, C.M, C.S, C.H];

    // Plump rounded cheek silhouette
    part(() => {
      oval(cx, cy, rx, ry, ball(cx - 5, cy - 5, rx + 2, ry + 2, skinRamp, 0.2));
      // Extra soft plump bottom bulge so it reads like a squishy cheek, not a plain ball
      oval(cx - 2, cy + 5, rx - 3, ry - 5, (x, y) => {
        const u = (x - (cx - 5)) / (rx + 1), v = (y - (cy - 5)) / (ry + 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(skinRamp, 0.1 + 0.85 * Math.max(0, -0.4 * u - 0.5 * v + 0.65 * z), x, y, 0.25);
      });
      // Soft rim shadow underside
      arc(cx, cy + 1, rx - 1, ry - 1, 0.35, 2.55, C.s, 2);
      // Warm cream specular arc top-left
      arc(cx - 2, cy - 2, rx - 4, ry - 4, 3.55, 4.45, C.H, 2);
      oval(cx - 10, cy - 8, 3, 2, C.W);
      // Plump rosy blush pad tucked nicely in mid-left cheek
      const bx = cx - 5, by = cy + 3;
      oval(bx, by, 9 + Math.round(blushBoost), 5, (x, y) => {
        const u = (x - bx) / 9, v = (y - by) / 5;
        const dist = u * u + v * v;
        if (dist < 0.42) return bayer(x, y) > 0.3 ? C.P : C.p;
        if (dist < 0.82) return bayer(x, y) > 0.45 ? C.p : C.S;
        return C.M;
      });
      // Crisp rosy blush highlight dots
      px(bx - 5, by - 2, C.W);
      px(bx - 4, by - 2, C.p);
      // Three clean diagonal shy blush hatch lines
      const shift = Math.round(blushBoost * 0.5);
      line(bx - 6, by + 3, bx - 4, by - 2 - shift, C.R, 1);
      line(bx - 1, by + 3, bx + 1, by - 2 - shift, C.R, 1);
      line(bx + 4, by + 3, bx + 6, by - 2 - shift, C.R, 1);

      // Cute dimple tuck clearly carved beside the smiling cheek corner
      const dx = cx + 12, dy = cy + 3 + Math.round(bounce * 0.5);
      arc(dx + 2, dy, 4, 5, 2.25, 4.05, C.d, 1);
      arc(dx + 3, dy, 4, 5, 2.35, 3.95, C.s, 1);
      px(dx - 2, dy - 1, C.H);
      px(dx - 2, dy, C.H);
      px(dx - 3, dy + 1, C.H);

      // Happy shy smile corner curling gently into the dimple
      arc(cx + 3, cy + 5, 9, 6, 0.2, 1.15, C.B, 1);
      px(cx + 11, cy + 6, C.B);

      // Joyful closed-eye wink curve perched high with tiny cute eyelash flick
      arc(cx - 2, cy - 9, 5, 3, 3.3, 6.12, C.B, 1);
      px(cx - 8, cy - 10, C.B);
      px(cx + 4, cy - 10, C.B);
    }, C.K, 2);

    // Floating heart-tinted blush puff dots & twinkling yellow/white stars
    const s1 = pulse(t, 3, 10, 17, 25);
    const s2 = pulse(t, 20, 27, 34, 42);
    const s3 = pulse(t, 30, 36, 40, 47);
    const s4 = pulse(t, 0, 5, 10, 16);

    star(55, 18 + Math.round(-s1 * 2), 4 * s1 + (s1 > 0.2 ? 1 : 0), C.Y, C.W);
    star(12, 16 + Math.round(-s2 * 2), 4 * s2 + (s2 > 0.2 ? 1 : 0), C.Y, C.W);
    star(56, 42 + Math.round(-s3 * 2), 3 * s3, C.W, C.K);
    star(10, 43 + Math.round(-s4 * 2), 3 * s4, C.p, C.K);
    if (s1 > 0.5) px(48, 12, C.W);
    if (s2 > 0.5) px(19, 11, C.Y);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blushing_dimple_cheek_16bit;
},
function(){
const cotton_gauze_roll_box_16bit = (() => {
  // 救急用の白い包帯ロール 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    G: "#edf2f8",
    g: "#cad6e6",
    s: "#91a6c2",
    d: "#5e728f",
    C: "#e6c39d",
    c: "#c09368",
    b: "#7f583c",
    M: "#eef5fc",
    m: "#adc0d4",
    n: "#6e829c",
    Y: "#ffe878",
    Q: "#b8f0ff",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function weave(x, y, lit) {
    const checker = ((x + y) & 1) === 0;
    if (lit > 0.78) return checker ? C.W : C.G;
    if (lit > 0.5) return checker ? C.G : C.g;
    if (lit > 0.25) return checker ? C.g : C.s;
    return checker ? C.s : C.d;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(x, y, r, c = C.W, core = C.Q) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, core);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const flutter1 = Math.sin(ph) * 2.2;
    const flutter2 = Math.sin(ph - 0.9) * 3.0;
    const rollBob = Math.round(Math.sin(ph * 2) * 0.7);

    const cx = 25, topY = 23 + rollBob, botY = 47 + rollBob, rx = 14, ry = 8;

    // Back trailing strip of fluttering unrolled gauze behind/below
    part(() => {
      const topPts = [];
      const botPts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = 35 + u * 24;
        const wave = flutter1 * u + flutter2 * u * u * 0.55;
        const yMid = 40 + rollBob + Math.sin(u * Math.PI * 0.95) * 4 + wave;
        const halfH = 8.5 - u * 1.4;
        topPts.push([x, yMid - halfH]);
        botPts.push([x, yMid + halfH]);
      }
      const strip = topPts.concat(botPts.slice().reverse());
      poly(strip, (x, y) => {
        const u = Math.max(0, Math.min(1, (x - 35) / 24));
        const wave = flutter1 * u + flutter2 * u * u * 0.55;
        const yMid = 40 + rollBob + Math.sin(u * Math.PI * 0.95) * 4 + wave;
        const v = (y - yMid) / 8.5;
        // Soft cloth fold highlights along wave crest
        const lit = 0.72 - Math.abs(v) * 0.34 + 0.16 * Math.sin(u * 4.5 + ph * 0.3) - (v > 0.45 ? 0.25 : 0);
        return weave(x, y, lit);
      });
      // Frayed gauze tail threads on right edge
      const ex = 59;
      const ey = 40 + rollBob + flutter1 + flutter2 * 0.55;
      line(ex, ey - 6, ex + 2, ey - 5 + Math.sin(ph + 1) * 1.2, C.G);
      line(ex, ey - 2, ex + 3, ey - 2 + Math.sin(ph) * 1.2, C.W);
      line(ex, ey + 2, ex + 2, ey + 3 + Math.sin(ph - 1) * 1.2, C.g);
      line(ex, ey + 5, ex + 2, ey + 6 + Math.sin(ph - 2) * 1.0, C.s);
      // Soft top highlight rim on strip
      for (let i = 1; i < topPts.length - 1; i++) {
        px(topPts[i][0], topPts[i][1] + 1, C.W);
      }
    }, C.K, 2);

    // Upright fat cylinder gauze roll body
    part(() => {
      // Bottom rounded base
      oval(cx, botY, rx, ry, C.s);
      // Side wall of cylinder
      for (let y = topY; y <= botY; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          const lit = 0.58 - u * 0.44 - Math.max(0, (y - topY) / (botY - topY) - 0.65) * 0.45;
          px(x, y, weave(x, y, lit));
        }
      }
      // Subtle vertical gauze band ridge wraps
      for (let row = topY + 6; row < botY; row += 7) {
        arc(cx, row, rx - 1, 5, 0.35, 2.75, C.g, 1);
      }
      // Bright glossy vertical highlight down left-front cylinder side
      for (let y = topY + 4; y < botY; y++) {
        px(cx - 8, y, C.W);
        px(cx - 7, y, C.W);
        if ((y & 1) === 0) px(cx - 6, y, C.G);
      }
      // Top spiral wound face
      oval(cx, topY, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - topY) / ry;
        const r = Math.sqrt(u * u + v * v);
        if (r > 0.88) return C.W;
        // Concentric bandage layer rings
        const ring = Math.sin(r * 19.0);
        if (ring < -0.55) return C.s;
        return r < 0.65 ? C.G : C.W;
      });
      // Outer crisp rim shadow of top ellipse
      arc(cx, topY, rx, ry, 0.25, 2.9, C.g, 1);
      // Inner cardboard hollow core tube
      oval(cx, topY, 6, 3.6, C.c);
      oval(cx, topY + 0.5, 4.4, 2.4, C.b);
      arc(cx, topY, 5.8, 3.4, 3.4, 5.8, C.C, 1);
    }, C.K, 2);

    // Subtle crisp vertical seam line where gauze unrolls onto trailing tail
    line(cx + 11, topY + 5, cx + 11, botY + 1, C.s, 1);
    line(cx + 12, topY + 6, cx + 12, botY, C.W, 1);

    // Silver metal bandage fastener clip gripping the unrolled edge
    const clipX = 41, clipY = 39 + rollBob + Math.round(flutter1 * 0.35);
    part(() => {
      rect(clipX, clipY - 4, 8, 9, C.m);
      rect(clipX + 1, clipY - 3, 6, 7, C.M);
      rect(clipX + 2, clipY - 2, 4, 2, C.W);
      rect(clipX + 1, clipY + 2, 6, 2, C.n);
      // Tiny silver clip prongs left & right
      px(clipX - 1, clipY - 3, C.m);
      px(clipX - 1, clipY, C.m);
      px(clipX - 1, clipY + 3, C.m);
      px(clipX + 8, clipY - 3, C.n);
      px(clipX + 8, clipY, C.n);
      px(clipX + 8, clipY + 3, C.n);
      // Center waist crimp
      line(clipX + 3, clipY - 3, clipX + 3, clipY + 3, C.s, 1);
      line(clipX + 4, clipY - 3, clipX + 4, clipY + 3, C.W, 1);
    }, C.K, 1);

    // Clean hygienic glint stars sparkling off roll and silver clip
    const s1 = pulse(t, 4, 11, 16, 23);
    const s2 = pulse(t, 22, 28, 34, 41);
    const s3 = pulse(t, 34, 39, 43, 47);
    star(17, 13 + rollBob, 4 * s1 + (s1 > 0.3 ? 1 : 0), C.W, C.Q);
    star(46, 26, 3 * s2 + (s2 > 0.4 ? 1 : 0), C.Q, C.W);
    star(45, clipY - 5, 2 * s3, C.W, C.Y);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cotton_gauze_roll_box_16bit;
},
function(){
const mini_waffle_maker_16bit = (() => {
  // 焼き目くっきり小型ワッフル器 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    S: "#e2edf7",
    rH: "#ffa8a0",
    r1: "#f04c4e",
    r2: "#c72a3b",
    r3: "#821a30",
    mH: "#f5f8fc",
    m1: "#b4c2d4",
    m2: "#6f7d94",
    d1: "#5e536b",
    d2: "#393045",
    wH: "#ffec94",
    w1: "#f4b242",
    w2: "#cb7824",
    w3: "#824014",
    Y: "#ffe862",
    O: "#ff9a38",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    // Lid pops slightly open rhythmically, breathing softly
    const open = 0.48 + 0.52 * Math.sin(ph);
    const lidY = Math.round(33 - open * 12);
    const cx = 34;

    // Lower stubby dark feet
    part(() => {
      oval(20, 56, 4, 2, C.d2);
      oval(48, 56, 4, 2, C.d2);
      oval(34, 57, 4, 2, C.d2);
    }, C.K, 1);

    // Lower red cylindrical base
    part(() => {
      for (let y = 43; y <= 55; y++) {
        for (let x = cx - 22; x <= cx + 22; x++) {
          const u = (x - cx) / 22;
          if (y > 49 && Math.abs(u) > 0.94 - (y - 49) * 0.04) continue;
          const v = (y - 43) / 12;
          let col = C.r1;
          if (u > 0.45 || v > 0.72) col = C.r3;
          else if (u > 0.1 || v > 0.45) col = C.r2;
          else if (u < -0.5 && u > -0.78 && v < 0.7) col = C.rH;
          px(x, y, col);
        }
      }
      oval(cx, 54, 21, 5, C.r3);
      arc(cx, 54, 20, 4, 0.25, 2.85, C.r2, 1);
      // Chrome lower trim rim band
      oval(cx, 44, 23, 8, C.m1);
      arc(cx, 44, 23, 8, 0.2, 2.95, C.m2, 1);
      arc(cx, 43, 22, 7, 3.3, 4.7, C.mH, 1);
      // Power glowing indicator LED dot on front base
      oval(cx + 12, 50, 2.5, 2.5, C.d2);
      const ledOn = Math.sin(ph * 2) > -0.2;
      rect(cx + 11, 49, 2, 2, ledOn ? C.Y : C.O);
      px(cx + 11, 49, C.W);
    }, C.K, 2);

    // Inner dark iron waffle plate cavity
    part(() => {
      oval(cx, 43, 20, 7, C.d2);
      // Golden Belgian waffle peeking right out of the cavity
      oval(cx, 41, 18, 6.5, (x, y) => {
        const dx = (x - cx + 22) % 6;
        const dy = (y - 36) % 4;
        const edge = ((x - cx) / 18) ** 2 + ((y - 41) / 6.5) ** 2;
        if (edge > 0.85) return C.w2;
        // Deep waffle pocket grid
        if (dx >= 1 && dx <= 3 && dy >= 1 && dy <= 2) {
          return (dx === 1 || dy === 1) ? C.w3 : C.w2;
        }
        return (y < 40 && x < cx + 6) ? C.wH : C.w1;
      });
      // Cute toasted square outer waffle rim
      arc(cx, 41, 18, 6.5, 0.1, 3.05, C.w2, 1);
      arc(cx, 40, 17, 5.5, 3.3, 5.0, C.wH, 1);
    }, C.K, 1);

    // Rising crisp curling white steam puffs coming out of the waffle gap
    for (let i = 0; i < 3; i++) {
      const life = ((t / 48) + i / 3) % 1;
      const sy = Math.round(39 - life * 24);
      const sway = Math.round(Math.sin(life * Math.PI * 2 + i * 2.1) * 3.5);
      const sx = cx + (i - 1) * 9 + sway;
      const r = life < 0.25 ? 2 + life * 8 : life < 0.7 ? 4.2 : Math.max(0, 4.2 * (1 - (life - 0.7) / 0.3));
      if (r >= 1.2) {
        part(() => {
          oval(sx, sy, r, r * 0.9, (x, y) => (y < sy ? C.W : C.S));
          if (r > 2.2) px(sx - 1, sy - 1, C.W);
        }, C.K, 1);
      }
    }

    // Back dark hinge joint
    part(() => {
      rect(cx - 8, 32 - Math.round(open * 3), 16, 4, C.d1);
      rect(cx - 7, 34 - Math.round(open * 3), 14, 2, C.d2);
    }, C.K, 1);

    // Glossy cherry-red domed upper lid hinged backward
    part(() => {
      const lidTiltH = Math.round(8 + open * 3.5);
      // Dark underside visible when lid lifts
      if (open > 0.15) {
        oval(cx, lidY + 5, 20, 6, C.d2);
        // Inner dark waffle iron grid peeking under lid
        for (let x = cx - 12; x <= cx + 12; x += 6) {
          line(x, lidY + 3, x, lidY + 7, C.d1, 1);
        }
      }
      // Red upper dome
      oval(cx, lidY, 21, lidTiltH, (x, y) => {
        const u = (x - cx) / 21, v = (y - lidY) / lidTiltH;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.7 * z;
        if (lit > 0.72) return C.rH;
        if (lit > 0.38) return C.r1;
        if (lit > 0.14) return bayer(x, y) > 0.45 ? C.r1 : C.r2;
        return C.r3;
      });
      // Glossy curved enamel reflection streak top-left
      arc(cx - 2, lidY - 1, 15, lidTiltH - 3, 3.45, 4.55, C.W, 1);
      oval(cx - 10, lidY - 4, 3, 2, C.W);
      // Chrome lid trim band
      arc(cx, lidY + 2, 21, lidTiltH - 2, 0.25, 2.9, C.m1, 1);
      // Center brushed tiny brass/gold decorative dome medallion (subtle, charming)
      oval(cx, lidY - 1, 3, 2, C.m2);
      oval(cx, lidY - 1, 2, 1.2, C.w1);
      px(cx - 1, lidY - 1, C.wH);
      // Cute stay-cool dark front handle knob
      rect(cx - 7, lidY + lidTiltH - 3, 14, 5, C.d1);
      rect(cx - 6, lidY + lidTiltH - 2, 12, 2, C.d2);
      line(cx - 5, lidY + lidTiltH - 2, cx + 4, lidY + lidTiltH - 2, C.m1, 1);
    }, C.K, 2);

    // Lower front handle bar
    part(() => {
      rect(cx - 7, 47, 14, 4, C.d2);
      line(cx - 5, 48, cx + 4, 48, C.d1, 1);
    }, C.K, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mini_waffle_maker_16bit;
},
function(){
const wooden_kendama_cup_16bit = (() => {
  // 赤い玉が跳ねる木製けん玉 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    wH: "#fff1d0",
    w1: "#edc790",
    w2: "#c9965d",
    w3: "#92623a",
    rH: "#ffaaa6",
    r1: "#ee363a",
    r2: "#bd1d2a",
    r3: "#781426",
    s1: "#f5ebd0",
    s2: "#bca178",
    Y: "#ffe862",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function woodShade(x, y, x0, x1) {
    const u = (x - x0) / Math.max(1, x1 - x0);
    const grain = ((x * 3 + Math.floor(y * 0.45)) % 7 === 0) ? -0.15 : 0;
    const lit = 0.85 - u * 0.72 + grain;
    if (lit > 0.68) return C.wH;
    if (lit > 0.4) return C.w1;
    if (lit > 0.16) return C.w2;
    return C.w3;
  }
  function star(x, y, r, c = C.Y, core = C.W) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, core);
    }, C.K, 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    // 0..32: ball arcs cheerfully from right cup up over the spike and drops onto left big cup!
    // 32..48: lands softly with a joyful spring catch bounce & rolls slightly back to poise
    let bx, by, kenDrop = 0, catchSpark = 0;
    if (t < 24) {
      const u = t / 24;
      bx = 46 - u * 27;
      by = 28 - Math.sin(u * Math.PI) * 10;
      kenDrop = Math.sin(u * Math.PI) * -1.0;
    } else if (t < 32) {
      // Soft landing press & rebound in big left cup
      const u = (t - 24) / 8;
      bx = 19;
      by = 28 + Math.sin(u * Math.PI) * 2.0;
      kenDrop = Math.sin(u * Math.PI) * 1.8;
      catchSpark = pulse(t, 24, 27, 30, 35);
    } else {
      // Cheerful quick return toss from left cup back to right cup to loop smoothly
      const u = (t - 32) / 16;
      bx = 19 + u * 27;
      by = 28 - Math.sin(u * Math.PI) * 8;
      kenDrop = Math.sin(u * Math.PI) * -0.7;
    }
    const ky = Math.round(kenDrop);
    const kx = 33;

    // Cotton string linking center hole near sarado crossbar to the flying tama ball
    const ax = kx + 1, ay = 34 + ky;
    const midX = (ax + bx) * 0.5 + 2;
    const midY = Math.max(ay, by) + (t < 24 ? 12 : 9);
    for (let i = 0; i <= 26; i++) {
      const s = i / 26, inv = 1 - s;
      const sx = inv * inv * ax + 2 * inv * s * midX + s * s * bx;
      const sy = inv * inv * ay + 2 * inv * s * midY + s * s * by + 6;
      px(sx, sy, (i & 1) === 0 ? C.s1 : C.s2);
    }

    // Wooden kendama ken body (turned grip shaft + base cup + spike + sarado cups)
    part(() => {
      // Base turned shaft
      poly([[kx - 4, 34 + ky], [kx + 4, 34 + ky], [kx + 6, 53 + ky], [kx - 6, 53 + ky]], (x, y) => woodShade(x, y, kx - 6, kx + 6));
      // Slip-stop turned collar ring
      oval(kx, 46 + ky, 7, 2.3, (x, y) => woodShade(x, y, kx - 7, kx + 7));
      // Base cup flare at bottom
      oval(kx, 53 + ky, 7, 2.8, (x, y) => woodShade(x, y, kx - 7, kx + 7));
      arc(kx, 53 + ky, 6, 2, 0.2, 2.9, C.w3, 1);
      // Tapered top spike (kensaki)
      poly([[kx - 3.5, 29 + ky], [kx + 3.5, 29 + ky], [kx + 0.6, 18 + ky], [kx - 0.6, 18 + ky]], (x, y) => woodShade(x, y, kx - 3.5, kx + 3.5));
      px(kx, 18 + ky, C.wH);
      // Crossbar sarado body
      rect(kx - 12, 29 + ky, 24, 7, (x, y) => (y < 32 + ky ? C.w1 : y < 34 + ky ? C.w2 : C.w3));
      line(kx - 11, 30 + ky, kx + 11, 30 + ky, C.wH, 1);
      // Side small right cup (kozara)
      poly([[kx + 8, 28 + ky], [kx + 18, 28 + ky], [kx + 16, 36 + ky], [kx + 8, 36 + ky]], (x, y) => woodShade(x, y, kx + 8, kx + 18));
      oval(kx + 13, 29 + ky, 5.6, 2.5, C.wH);
      oval(kx + 13, 29.4 + ky, 4.2, 1.7, C.w3);
      // Side big left cup (ozara)
      poly([[kx - 20, 27 + ky], [kx - 8, 27 + ky], [kx - 8, 37 + ky], [kx - 17, 37 + ky]], (x, y) => woodShade(x, y, kx - 20, kx - 8));
      oval(kx - 14, 28 + ky, 6.6, 2.8, C.wH);
      oval(kx - 14, 28.5 + ky, 4.9, 1.9, C.w3);
      // Tiny string knot peg on side of sarado
      rect(kx - 1, 32 + ky, 3, 2, C.w3);
      px(kx, 32 + ky, C.s1);
    }, C.K, 2);

    // Glossy vibrant red wooden tama ball
    const rb = 7.6;
    part(() => {
      oval(bx, by, rb, rb, (x, y) => {
        const u = (x - bx) / rb, v = (y - by) / rb;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = -0.45 * u - 0.55 * v + 0.68 * z;
        if (lit > 0.72) return C.rH;
        if (lit > 0.42) return C.r1;
        if (lit > 0.16) return C.r2;
        return C.r3;
      });
      // Crisp white specular dot on glossy lacquered surface
      rect(Math.round(bx - 4), Math.round(by - 4), 2, 2, C.W);
      px(bx - 2, by - 4, C.rH);
      px(bx - 4, by - 2, C.rH);
      // Dark string entry hole on lower underside of ball
      oval(bx + 1, by + 5.5, 2, 1.3, C.K);
    }, C.K, 2);

    // Crisp catch sparkles when ball drops neatly into the big cup
    if (catchSpark > 0.05) {
      star(11, 20, 4 * catchSpark + 1, C.Y, C.W);
      star(26, 17, 3 * catchSpark, C.W, C.Y);
    }
    // Small motion arc trail ticks near apex of jump
    if (t > 6 && t < 18) {
      px(bx + 11, by + 3, C.wH);
      px(bx + 14, by + 6, C.Y);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_kendama_cup_16bit;
},
function(){
const brass_paper_clip_tray_16bit = (() => {
  // 真鍮クリップの丸い磁石皿 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    nH: "#6987c4",
    n1: "#35528d",
    n2: "#1f3463",
    n3: "#121f3f",
    n4: "#0b1226",
    gH: "#fff5b2",
    g1: "#f4ca44",
    g2: "#c78b20",
    g3: "#7c4c12",
    Q: "#a8e6ff",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  // Draw a crisp classic double-loop brass wire paper clip rotated by ang
  function drawClip(cx, cy, ang, scale = 1, brighten = false) {
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const pt = (lx, ly) => [cx + (lx * cos - ly * sin) * scale, cy + (lx * sin + ly * cos) * scale * 0.68];
    const col1 = brighten ? C.gH : C.g1;
    const col2 = brighten ? C.g1 : C.g2;
    part(() => {
      // Crisp spacious outer & inner U-loops so the wire silhouette reads clearly!
      const p0 = pt(-7.5, -4.0), p1 = pt(6.5, -4.0), p2 = pt(9.0, 0), p3 = pt(6.5, 4.0), p4 = pt(-5.5, 4.0);
      const p5 = pt(-8.0, 0.5), p6 = pt(-4.5, -1.7), p7 = pt(4.0, -1.7), p8 = pt(5.5, 0), p9 = pt(4.0, 1.5), p10 = pt(-2.2, 1.5);
      line(p0[0], p0[1], p1[0], p1[1], col1, 2);
      line(p1[0], p1[1], p2[0], p2[1], col1);
      line(p2[0], p2[1], p3[0], p3[1], col2);
      line(p3[0], p3[1], p4[0], p4[1], col2, 2);
      line(p4[0], p4[1], p5[0], p5[1], col2);
      line(p5[0], p5[1], p6[0], p6[1], col1);
      line(p6[0], p6[1], p7[0], p7[1], col1);
      line(p7[0], p7[1], p8[0], p8[1], col2);
      line(p8[0], p8[1], p9[0], p9[1], col2);
      line(p9[0], p9[1], p10[0], p10[1], col1);
      px(p0[0], p0[1], C.W);
      px(p1[0], p1[1], C.gH);
    }, C.K, 1);
  }

  function star(x, y, r, c = C.gH, core = C.W) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, core);
    }, C.K, 1);
  }

  const art = (t) => {
    const cx = 34, cy = 37;
    // Two brisk magnetic snaps per 48-frame loop
    const snapA = pulse(t, 4, 9, 13, 19);
    const snapB = pulse(t, 26, 31, 35, 42);
    const magPulse = Math.max(snapA, snapB);
    const ringWave = ((t % 24) / 24);

    // Round deep-navy magnetic saucer dish
    part(() => {
      // Lower curved enamel belly
      oval(cx, cy + 5, 25, 13, C.n3);
      oval(cx, cy + 7, 21, 10, C.n4);
      arc(cx, cy + 5, 24, 12, 0.25, 2.85, C.n2, 1);
      // Outer glossy lip rim (subtle brass/navy bevel)
      oval(cx, cy, 26, 14, C.n1);
      arc(cx, cy, 26, 14, 3.25, 5.15, C.nH, 2);
      arc(cx, cy, 25, 13, 0.1, 3.05, C.n3, 1);
      // Deep curved dark-navy dish basin
      oval(cx, cy + 1, 21, 11, (x, y) => {
        const u = (x - cx) / 21, v = (y - (cy + 1)) / 11;
        const r = Math.sqrt(u * u + v * v);
        if (r < 0.36) return C.n4;
        if (r < 0.72) return (v < -0.1 && u < 0.25) ? C.n1 : C.n2;
        return C.n3;
      });
      // Center recessed magnetic target circle
      arc(cx, cy + 1, 8, 4.2, 0, Math.PI * 2, magPulse > 0.3 ? C.Q : C.nH, 1);
      // Glossy rim specular reflections
      arc(cx - 2, cy - 1, 22, 11, 3.45, 4.45, C.W, 1);
      line(cx + 15, cy + 8, cx + 21, cy + 4, C.nH, 1);
    }, C.K, 2);

    // Subtle expanding magnetic pulse ring inside dish
    if (ringWave < 0.75) {
      const rr = 18 - ringWave * 13;
      arc(cx, cy + 1, rr, rr * 0.52, 0.2, 2.9, C.Q, 1);
      arc(cx, cy + 1, rr, rr * 0.52, 3.3, 6.0, C.Q, 1);
    }

    // Crisp well-spaced gleaming golden brass paper clips resting on the navy basin
    drawClip(cx - 10, cy - 3, 0.2, 0.96, false);
    drawClip(cx + 1, cy + 5, -0.15, 1.0, false);

    // Animated bouncing outer clips snapped inward by the center magnet!
    const hop1 = Math.sin(snapA * Math.PI);
    drawClip(cx + 12 - snapA * 4, cy - 3 - hop1 * 10, 0.45 - snapA * 0.35, 1.08, snapA > 0.3);

    const hop2 = Math.sin(snapB * Math.PI);
    drawClip(cx - 8 + snapB * 4, cy + 2 - hop2 * 9, -0.4 + snapB * 0.35, 1.02, snapB > 0.3);

    // Tiny magnetic click sparks on snap apex
    if (snapA > 0.25 && snapA < 0.85) {
      star(cx + 6, cy - 12, 3 * hop1 + 1, C.gH, C.Q);
      px(cx + 15, cy - 13, C.W);
    }
    if (snapB > 0.25 && snapB < 0.85) {
      star(cx - 6, cy - 11, 3 * hop2 + 1, C.gH, C.Q);
      px(cx - 16, cy - 10, C.W);
    }
    // Subtle resting brass glint
    star(cx - 1, cy + 2, 2 * pulse(t, 16, 20, 22, 26), C.W, C.gH);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_paper_clip_tray_16bit;
},
function(){
const curved_bentwood_rocker_16bit = (() => {
  // ゆらゆら揺れる曲木ロッキングチェア 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    wH: "#e4ac74",
    w1: "#b97743",
    w2: "#884b29",
    w3: "#5c2e1d",
    w4: "#3c1d16",
    cH: "#f4d8a0",
    c1: "#d5aa68",
    c2: "#a4743d",
    c3: "#6e4724",
    G: "#ffe8a4",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const src = new Uint32Array(N * N);
  const rot = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function spx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    src[y * N + x] = c;
  }
  function srect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) spx(x + i, y + j, c);
  }
  function sline(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) spx(x, y, c);
      else if (w === 2) srect(Math.round(x), Math.round(y), 2, 2, c);
      else srect(Math.round(x - 1), Math.round(y - 1), 3, 3, c);
    }
  }
  function sbezier(p0, p1, p2, c, w = 2, steps = 32) {
    let q = p0;
    for (let i = 1; i <= steps; i++) {
      const s = i / steps, inv = 1 - s;
      const r = [
        inv * inv * p0[0] + 2 * inv * s * p1[0] + s * s * p2[0],
        inv * inv * p0[1] + 2 * inv * s * p1[1] + s * s * p2[1],
      ];
      sline(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function drawShadedBezier(p0, p1, p2, dark, mid, hi, w = 3) {
    sbezier(p0, p1, p2, dark, w);
    sbezier([p0[0], p0[1] - 0.8], [p1[0], p1[1] - 0.8], [p2[0], p2[1] - 0.8], mid, Math.max(1, w - 1));
    sbezier([p0[0] - 0.4, p0[1] - 1.2], [p1[0] - 0.4, p1[1] - 1.2], [p2[0] - 0.4, p2[1] - 1.2], hi, 1);
  }

  // Build crisp side-3/4 Thonet bentwood rocker in source buffer once
  function buildChair() {
    src.fill(0);
    // Back rocker (far leg/runner) in deeper cool walnut
    sbezier([16, 48], [34, 59], [52, 47], C.w4, 3);
    sbezier([16, 48], [34, 58], [52, 46], C.w3, 2);
    // Far curved scroll tips
    sbezier([16, 48], [13, 46], [15, 43], C.w3, 2);
    sbezier([52, 47], [55, 44], [52, 42], C.w3, 2);

    // Far legs & far armrest loop
    sbezier([26, 39], [28, 46], [26, 53], C.w3, 2);
    sbezier([41, 38], [43, 46], [46, 51], C.w3, 2);
    sbezier([22, 29], [26, 28], [40, 29], C.w3, 2);
    sbezier([40, 29], [43, 33], [41, 38], C.w3, 2);

    // Curved arched tall backrest outer hoop (far-side dark depth)
    sbezier([25, 39], [16, 22], [18, 12], C.w3, 3);
    sbezier([18, 12], [23, 8], [28, 16], C.w3, 3);
    sbezier([28, 16], [30, 26], [32, 37], C.w3, 2);

    // Backrest delicate curved vertical spindle slats
    sbezier([23, 38], [20, 26], [21, 13], C.w2, 2);
    sbezier([23, 38], [20, 26], [21, 13], C.w1, 1);
    sbezier([26, 38], [24, 27], [24, 14], C.w2, 2);
    sbezier([26, 38], [24, 27], [24, 14], C.w1, 1);

    // Curved cane-woven rocking chair seat (3/4 rounded trapezoid)
    for (let y = 36; y <= 41; y++) {
      const v = (y - 36) / 5;
      const xL = Math.round(23 - v * 2);
      const xR = Math.round(43 + v * 2);
      for (let x = xL; x <= xR; x++) {
        if (y === 41) spx(x, y, C.w3);
        else if (y === 40) spx(x, y, C.w2);
        else if (x === xL || x === xR) spx(x, y, C.w2);
        else {
          // Crisp woven cane lattice texture
          const weave = ((x + y) & 1) === 0;
          const lit = ((x - xL) / (xR - xL) < 0.55 && y <= 38);
          spx(x, y, lit ? (weave ? C.cH : C.c1) : (weave ? C.c1 : C.c2));
        }
      }
    }
    // Front rounded wood seat frame highlight
    sline(22, 39, 44, 39, C.w1, 1);
    sline(23, 37, 42, 37, C.wH, 1);

    // Main near curved backrest sweeping loop (warm walnut bentwood!)
    drawShadedBezier([22, 40], [12, 22], [15, 11], C.w3, C.w1, C.wH, 3);
    drawShadedBezier([15, 11], [20, 7], [26, 15], C.w3, C.w1, C.wH, 3);
    drawShadedBezier([26, 15], [29, 26], [30, 38], C.w3, C.w2, C.w1, 2);

    // Near horizontal cross brace bar under seat
    drawShadedBezier([22, 46], [32, 47], [43, 45], C.w3, C.w2, C.w1, 2);

    // Near curved S-legs
    drawShadedBezier([22, 40], [21, 47], [19, 53], C.w3, C.w2, C.w1, 3);
    drawShadedBezier([41, 40], [43, 47], [45, 53], C.w3, C.w2, C.w1, 3);

    // Near sweeping bentwood armrest & front loop support
    drawShadedBezier([19, 29], [28, 27], [40, 29], C.w3, C.w1, C.wH, 3);
    drawShadedBezier([40, 29], [45, 34], [42, 40], C.w3, C.w1, C.wH, 3);
    // Decorative classic bentwood inner side scroll circle under armrest!
    sbezier([26, 37], [30, 31], [36, 33], C.w3, 2);
    sbezier([26, 37], [30, 31], [36, 33], C.w1, 1);

    // Iconic long gracefully upturned near wooden rocker runner
    drawShadedBezier([10, 51], [31, 61], [54, 48], C.w4, C.w2, C.wH, 3);
    // Decorative curled scroll ends of rocker
    drawShadedBezier([10, 51], [7, 48], [10, 45], C.w3, C.w1, C.wH, 2);
    drawShadedBezier([54, 48], [58, 45], [55, 42], C.w3, C.w1, C.wH, 2);
  }
  buildChair();

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const ang = Math.sin(ph) * 0.145; // smooth soothing rock forward & back
    const shiftX = Math.round(Math.sin(ph) * 2.2);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const pivX = 33, pivY = 53;

    // Nearest-neighbor inverse rotation into rot buffer (zero holes!)
    rot.fill(0);
    let yMin = N, yMax = 0, xMin = N, xMax = 0;
    for (let dy = 3; dy <= N - 4; dy++) {
      const ry = dy - pivY;
      for (let dx = 3; dx <= N - 4; dx++) {
        const rx = dx - (pivX + shiftX);
        const sx = Math.round(pivX + rx * cos + ry * sin);
        const sy = Math.round(pivY - rx * sin + ry * cos);
        if (sx >= 3 && sx <= N - 4 && sy >= 3 && sy <= N - 4) {
          const col = src[sy * N + sx];
          if (col) {
            rot[dy * N + dx] = col;
            if (dx < xMin) xMin = dx;
            if (dx > xMax) xMax = dx;
            if (dy < yMin) yMin = dy;
            if (dy > yMax) yMax = dy;
          }
        }
      }
    }

    // Warm gliding sunlit wood sheen sweeping softly across backrest & armrest curve
    const glintY = Math.round(13 + (0.5 + 0.5 * Math.sin(ph * 2)) * 28);
    if (xMax >= xMin) {
      const yLo = Math.max(2, yMin - 1), yHi = Math.min(N - 3, yMax + 1);
      const xLo = Math.max(2, xMin - 1), xHi = Math.min(N - 3, xMax + 1);
      for (let y = yLo; y <= yHi; y++) {
        for (let x = xLo; x <= xHi; x++) {
          const i = y * N + x;
          if (rot[i]) {
            if (rot[i] === C.wH && Math.abs(y - glintY) <= 3 && x < 42) {
              main[i] = C.G;
            } else {
              main[i] = rot[i];
            }
          } else {
            const hit =
              (x > 0 && rot[i - 1]) ||
              (x < N - 1 && rot[i + 1]) ||
              (y > 0 && rot[i - N]) ||
              (y < N - 1 && rot[i + N]);
            if (hit) main[i] = C.K;
          }
        }
      }
    }

    // Subtle warm sunlit sparkle gliding on the bentwood arch crest
    const sp = 0.5 + 0.5 * Math.sin(ph * 2 - 0.6);
    if (sp > 0.72) {
      const sx = 17 + shiftX, sy = 12 + Math.round(Math.sin(ph) * 1.5);
      if (sx > 4 && sy > 4 && sx < N - 5 && sy < N - 5) {
        main[sy * N + sx] = C.W;
        main[sy * N + sx - 1] = C.G;
        main[sy * N + sx + 1] = C.G;
        main[(sy - 1) * N + sx] = C.G;
        main[(sy + 1) * N + sx] = C.G;
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return curved_bentwood_rocker_16bit;
},
function(){
const glass_prism_rainbow_16bit = (() => {
  // 虹を分ける三角ガラスプリズム 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    g0: "#e6f8ff",
    g1: "#b2e2f8",
    g2: "#73b7de",
    g3: "#467ead",
    g4: "#2c4c78",
    // Seven vivid spectrum bands
    R: "#ff4f62",
    O: "#ff9b38",
    Y: "#ffee52",
    G: "#4ce072",
    C: "#3cd2f8",
    B: "#547eff",
    V: "#b162ff",
    // Bright pulse shimmer accents
    Rw: "#ffb0b8",
    Yw: "#ffffbd",
    Cw: "#b8f6ff",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c = C.W, core = C.g0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, core);
    }, C.K, 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const BANDS = [C.R, C.O, C.Y, C.G, C.C, C.B, C.V];
  const SHIM = [C.Rw, C.Y, C.Yw, C.W, C.Cw, C.g0, C.Rw];

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const wavePos = (t / 48) * 28; // flowing light crest along rainbow
    const prismBob = Math.round(Math.sin(ph) * 0.8);

    // Prism vertices (3/4 crystal triangular prism)
    const apex = [30, 14 + prismBob];
    const botL = [15, 48 + prismBob];
    const botR = [41, 48 + prismBob];
    const backApex = [37, 12 + prismBob];
    const backR = [47, 45 + prismBob];

    // Incoming white beam entering left facet from lower-left
    part(() => {
      poly([
        [9, 41 + prismBob],
        [9, 38 + prismBob],
        [23, 30 + prismBob],
        [24, 34 + prismBob],
      ], (x, y) => {
        const travel = ((x - wavePos * 1.4) % 10 + 10) % 10;
        if (travel < 2.2) return C.W;
        return (y < 36 + prismBob && x < 18) ? C.W : C.g0;
      });
      line(9, 39 + prismBob, 23, 31 + prismBob, C.W, 1);
    }, C.K, 1);

    // Seven-band refracted rainbow light fan expanding to the right!
    part(() => {
      for (let i = 0; i < 7; i++) {
        const y0a = 29 + i * 1.65 + prismBob;
        const y0b = 29 + (i + 1) * 1.65 + prismBob;
        const y1a = 18 + i * 4.6 + prismBob;
        const y1b = 18 + (i + 1) * 4.6 + prismBob;
        const endX = 59 - Math.abs(i - 3) * 0.8;
        poly([
          [38, y0a],
          [endX, y1a],
          [endX, y1b],
          [38, y0b],
        ], (x) => {
          const dist = x - 38;
          const shimmer = ((dist - wavePos + i * 2.5) % 14 + 14) % 14;
          if (shimmer < 1.8) return SHIM[i];
          if (dist > 18 && bayer(x, Math.floor(y1a)) > 0.65) return SHIM[i];
          return BANDS[i];
        });
      }
      // Subtle twinkling sparkle pixel dots riding down the rainbow
      for (let k = 0; k < 3; k++) {
        const u = ((t / 48) + k / 3) % 1;
        const sx = Math.round(40 + u * 20);
        const sy = Math.round(24 + k * 9 + Math.sin(ph + k) * 2 + prismBob);
        px(sx, sy, C.W);
        px(sx + 1, sy, C.g0);
      }
    }, C.K, 1);

    // Crystal glass triangular prism body (layered behind highlight edge)
    part(() => {
      // Right bevel receding side facet (slightly deeper cool crystal blue)
      poly([apex, backApex, backR, botR], (x, y) => {
        const v = (y - (12 + prismBob)) / 36;
        if (v < 0.28) return C.g2;
        if (v < 0.72) return bayer(x, y) > 0.4 ? C.g3 : C.g2;
        return C.g4;
      });
      // Main front equilateral glass face
      poly([apex, botL, botR], (x, y) => {
        const u = (x - 15) / 26;
        const v = (y - (14 + prismBob)) / 34;
        // Internal white-cyan refracted beam wedge glowing inside the glass!
        if (x >= 22 && x <= 39) {
          const topBeam = 30 + (x - 22) * -0.08 + prismBob;
          const botBeam = 34 + (x - 22) * 0.45 + prismBob;
          if (y >= topBeam && y <= botBeam) {
            return (y < topBeam + 2.5) ? C.W : C.g0;
          }
        }
        // Subtle diagonal glass reflection sheen
        if (Math.abs((u - 0.15) - (v - 0.35) * 0.4) < 0.11 && v < 0.75) return C.g0;
        if (v > 0.78) return bayer(x, y) > 0.4 ? C.g2 : C.g3;
        if (u > 0.58) return C.g2;
        return bayer(x, y) > 0.35 ? C.g1 : C.g2;
      });
      // Crisp bright bevel edge ribs
      line(apex[0], apex[1], botL[0], botL[1], C.W, 1);
      line(apex[0], apex[1], botR[0], botR[1], C.g0, 1);
      line(apex[0], apex[1], backApex[0], backApex[1], C.W, 1);
      line(backApex[0], backApex[1], backR[0], backR[1], C.g1, 1);
      line(botL[0] + 1, botL[1] - 1, botR[0] - 1, botR[1] - 1, C.g3, 1);
      // Glossy top crystal tip highlight
      px(apex[0], apex[1] + 1, C.W);
      px(apex[0] - 1, apex[1] + 2, C.W);
      px(apex[0] + 1, apex[1] + 2, C.g0);
      // Small bright spark dot where beam splits inside left face
      rect(22, 30 + prismBob, 2, 2, C.W);
    }, C.K, 2);

    // Floating twinkling prism glints
    const pulse = (a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
    star(29, 10 + prismBob, 3 * pulse(2, 8, 13, 20), C.W, C.g0);
    star(57, 17, 3 * pulse(16, 22, 27, 34), C.Y, C.W);
    star(58, 49, 2 * pulse(30, 35, 40, 46), C.Cw, C.W);
    star(11, 30, 2 * pulse(6, 12, 18, 25), C.W, C.g0);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_prism_rainbow_16bit;
},
function(){
const analog_vu_meter_box_16bit = (() => {
  // 針が踊るアナログ音量メーター 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    cH: "#76778c",
    c1: "#49475c",
    c2: "#312e40",
    c3: "#1e1b29",
    b1: "#e6b865",
    b2: "#a8742b",
    // Warm tungsten lamp glow backdrop inside VU meter glass
    a0: "#fffbe0",
    a1: "#ffe79b",
    a2: "#f5c260",
    a3: "#cf8734",
    a4: "#945424",
    // Meter ink, needle, peak LED
    R: "#f43a3e",
    rH: "#ff9a92",
    rD: "#a81a24",
    G: "#58e878",
    I: "#3c2824",
    gH: "#d6eeff",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.3) px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Lively musical beat needle curve across 48 frames (loops cleanly)
  function needleLevel(t) {
    const ph = t / 48 * Math.PI * 2;
    const base = 0.5 + 0.34 * Math.sin(ph * 2 - 0.5) + 0.22 * Math.sin(ph * 5 + 0.8) + 0.14 * Math.sin(ph * 3);
    return Math.max(0.06, Math.min(0.98, base));
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const lvl = needleLevel(t);
    const overRed = lvl > 0.72;
    const lampPulse = 0.04 * Math.sin(ph * 4);

    // Small rubber desktop feet under black meter box
    part(() => {
      rect(14, 54, 7, 3, C.c3);
      rect(47, 54, 7, 3, C.c3);
    }, C.K, 1);

    // Main matte-black analog VU meter cabinet with subtle 3/4 top edge
    part(() => {
      // Slanted top metallic plane
      for (let y = 13; y <= 18; y++) {
        const inset = 18 - y;
        for (let x = 10 + inset; x <= 58 - inset; x++) {
          px(x, y, y <= 14 ? C.cH : C.c1);
        }
      }
      // Front charcoal metal housing
      rrect(8, 17, 52, 37, 3, (x, y) => {
        if (y <= 18) return C.cH;
        if (x <= 10 || y >= 51) return C.c3;
        if (x >= 56) return C.c3;
        return bayer(x, y) > 0.65 && y < 26 ? C.c1 : C.c2;
      });
      // Corner brass hex mounting screws
      const screws = [[12, 21], [55, 21], [12, 49], [55, 49]];
      for (const [sx, sy] of screws) {
        rect(sx, sy, 2, 2, C.b2);
        px(sx, sy, C.b1);
      }

      // Recessed inner bezel frame around amber dial panel
      rrect(13, 21, 42, 24, 2, C.c3);
      // Warm tungsten-lit arched vintage VU dial face!
      rrect(15, 23, 38, 20, 2, (x, y) => {
        const u = (x - 34) / 19;
        const v = (y - 31) / 12;
        const dist = Math.sqrt(u * u * 0.85 + v * v * 0.72) - lampPulse;
        if (dist < 0.34) return C.a0;
        if (dist < 0.62) return bayer(x, y) > 0.3 ? C.a1 : C.a2;
        if (dist < 0.92) return bayer(x, y) > 0.45 ? C.a2 : C.a3;
        return C.a4;
      });

      // Curved scale arc (normal dark ink left-center, vivid red overload zone right!)
      const pivX = 34, pivY = 47;
      arc(pivX, pivY, 20, 17, 3.85, 4.98, C.I, 1);
      arc(pivX, pivY, 20, 17, 4.98, 5.56, C.R, 2);
      // Fine radial scale tick marks
      for (let i = 0; i <= 8; i++) {
        const a = 3.88 + (i / 8) * (5.54 - 3.88);
        const isRed = i >= 6;
        const rIn = (i % 2 === 0) ? 16 : 18;
        const x0 = pivX + Math.cos(a) * rIn;
        const y0 = pivY + Math.sin(a) * rIn * 0.85;
        const x1 = pivX + Math.cos(a) * 21.5;
        const y1 = pivY + Math.sin(a) * 21.5 * 0.85;
        line(x0, y0, x1, y1, isRed ? C.R : C.I, 1);
      }

      // Crisp miniature pixel "VU" emblem centered above needle pivot
      // V
      line(30, 35, 31, 38, C.I); line(32, 35, 31, 38, C.I);
      // U
      line(35, 35, 35, 38, C.I); line(38, 35, 38, 38, C.I); px(36, 38, C.I); px(37, 38, C.I);

      // Dancing slender crimson analog needle!
      const nAng = 3.9 + lvl * (5.52 - 3.9);
      const nx = pivX + Math.cos(nAng) * 20;
      const ny = pivY + Math.sin(nAng) * 20 * 0.85;
      // Soft faint shadow slightly right of needle
      line(pivX + 1, pivY - 3, nx + 1, ny + 1, C.a3, 1);
      // Main vibrant red pointer needle
      line(pivX, pivY - 3, nx, ny, C.R, 1);
      px(nx, ny, C.rH);

      // Bottom dark semicircle needle pivot cap hiding inside bezel
      oval(pivX, 43, 5, 3, C.c3);
      oval(pivX, 43, 3, 2, C.c1);

      // Subtle diagonal sweeping glass reflection highlight
      const gx = 18 + Math.round((0.5 + 0.5 * Math.sin(ph)) * 22);
      line(gx, 24, gx - 5, 31, C.W, 1);
      line(gx + 3, 24, gx - 2, 30, C.gH, 1);

      // Bottom control strip: small rotary knob, tiny green power LED, glowing red peak LED
      // Power LED
      rect(18, 48, 2, 2, C.G);
      px(18, 48, C.W);
      // Tiny horizontal chrome strip
      line(23, 49, 43, 49, C.c1, 1);
      line(23, 50, 43, 50, C.c3, 1);
      // Peak overload LED flashes bright red whenever needle bounces into red!
      rect(47, 48, 3, 2, overRed ? C.R : C.rD);
      if (overRed) {
        px(48, 48, C.rH);
        px(48, 47, C.rH);
      }
      // Subtle top side trim screw accents
      rect(31, 47, 6, 4, C.b2);
      rect(32, 48, 4, 2, C.b1);
    }, C.K, 2);

    // Side knurled ear / mounting handle peg accents
    part(() => {
      rect(6, 26, 2, 16, C.c1);
      rect(60, 26, 2, 16, C.c2);
      px(6, 27, C.cH);
    }, C.K, 1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return analog_vu_meter_box_16bit;
},
function(){
const vintage_street_clock_16bit = (() => {
  // 街角の白い双面柱時計 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    f1: "#eef2f8",
    f2: "#c8d4e6",
    iH: "#707a9c",
    i1: "#49506b",
    i2: "#2f3246",
    i3: "#1e1d2e",
    gH: "#fff2a8",
    g1: "#e6b444",
    g2: "#a87024",
    g3: "#6a421a",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), 2, 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c = C.gH, core = C.W) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, core);
    }, C.K, 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const art = (t) => {
    const cx = 33;
    const dialY = 23;
    // Brisk minute hand sweeps 2 full rotations per 48 frames; hour hand glides smoothly
    const minAng = -Math.PI / 2 + (t / 48) * Math.PI * 4;
    const hrAng = -Math.PI / 2 + (t / 48) * Math.PI * 2 / 3 + 0.8;

    // Ornate black wrought-iron pedestal base & fluted column
    part(() => {
      // Wide stepped iron base plinth
      rect(cx - 10, 55, 20, 4, (x, y) => (y === 55 ? C.iH : y === 58 ? C.i3 : x < cx - 3 ? C.i1 : C.i2));
      rect(cx - 8, 51, 16, 4, (x) => (x < cx - 3 ? C.iH : x < cx + 2 ? C.i1 : C.i2));
      rect(cx - 6, 47, 12, 4, (x) => (x < cx - 2 ? C.iH : x < cx + 2 ? C.i1 : C.i2));
      // Decorative brass collar ring above base
      rect(cx - 7, 45, 14, 2, (x) => (x < cx ? C.g1 : C.g2));
      px(cx - 5, 45, C.gH);
      // Tapered fluted iron column shaft
      for (let y = 33; y <= 45; y++) {
        const w = y < 38 ? 3 : 4;
        for (let x = cx - w; x <= cx + w; x++) {
          let col = C.i2;
          if (x === cx - w + 1) col = C.iH;
          else if (x < cx) col = C.i1;
          else if (x === cx + w) col = C.i3;
          px(x, y, col);
        }
      }
      // Upper stepped iron capital collar below clock head
      rect(cx - 6, 34, 12, 3, (x) => (x < cx - 1 ? C.iH : C.i2));
      rect(cx - 8, 32, 16, 2, (x) => (x < cx ? C.g1 : C.g2));

      // Ornate wrought-iron scrollwork curls framing both sides of the pedestal neck!
      arc(cx - 9, 36, 5, 5, 0.2, 4.4, C.i1, 1);
      arc(cx - 9, 36, 4, 4, 1.8, 3.6, C.iH, 1);
      arc(cx + 9, 36, 5, 5, -1.2, 2.9, C.i2, 1);
      px(cx - 13, 35, C.iH);
      px(cx + 13, 35, C.i1);

      // Decorative double-sided iron drum casing thickness visible on the right edge!
      oval(cx + 5, dialY, 12, 12, C.i2);
      arc(cx + 5, dialY, 12, 12, -1.2, 1.3, C.i1, 1);
      arc(cx + 5, dialY, 12, 12, -0.5, 0.5, C.iH, 1);
      // Small secondary side sliver showing second face white rim
      arc(cx + 7, dialY, 10, 10, -0.8, 0.8, C.f2, 1);

      // Ornate finial spire crown perched atop the street clock
      oval(cx + 1, 10, 4, 2.2, C.g1);
      line(cx + 1, 7, cx + 1, 11, C.gH, 1);
      px(cx, 9, C.gH);
      px(cx + 2, 10, C.g2);
      px(cx + 1, 7, C.W);
    }, C.K, 2);

    // Round double-sided brass-bezeled clock head & crisp bright white enamel face
    part(() => {
      // Gold brass outer bezel ring
      oval(cx, dialY, 12.5, 12.5, (x, y) => {
        const u = (x - cx) / 12.5, v = (y - dialY) / 12.5;
        const lit = -0.5 * u - 0.6 * v;
        if (lit > 0.35) return C.gH;
        if (lit > -0.1) return C.g1;
        if (lit > -0.5) return C.g2;
        return C.g3;
      });
      // Crisp bright white enamel dial face
      oval(cx, dialY, 10, 10, (x, y) => {
        const u = (x - cx) / 10, v = (y - dialY) / 10;
        const r = Math.sqrt(u * u + v * v);
        if (r > 0.86) return C.f2;
        return (u + v > 0.55) ? C.f1 : C.W;
      });
      // Crisp 12/3/6/9 and intermediate hour tick marks
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        const isCard = (i % 3 === 0);
        const r0 = isCard ? 6.8 : 7.8;
        const x0 = cx + Math.cos(a) * r0, y0 = dialY + Math.sin(a) * r0;
        const x1 = cx + Math.cos(a) * 8.9, y1 = dialY + Math.sin(a) * 8.9;
        line(x0, y0, x1, y1, isCard ? C.K : C.i1, 1);
      }
      // Advancing dark wrought-iron hour hand & minute hand
      const hx = cx + Math.cos(hrAng) * 4.8, hy = dialY + Math.sin(hrAng) * 4.8;
      const mx = cx + Math.cos(minAng) * 7.4, my = dialY + Math.sin(minAng) * 7.4;
      line(cx, dialY, hx, hy, C.K, 2);
      line(cx, dialY, mx, my, C.i3, 1);
      // Center gold pin cap
      rect(cx - 1, dialY - 1, 2, 2, C.g1);
      px(cx - 1, dialY - 1, C.gH);
      // Delicate curved white glass reflection glint
      arc(cx - 1, dialY - 1, 7.5, 7.5, 3.55, 4.35, C.W, 1);
    }, C.K, 2);

    // Finial crown sparkle & gold bezel twinkle
    const s1 = pulse(t, 4, 10, 16, 23);
    const s2 = pulse(t, 26, 32, 38, 45);
    star(cx + 1, 7, 3 * s1 + (s1 > 0.35 ? 1 : 0), C.gH, C.W);
    star(cx - 11, dialY - 8, 2 * s2 + (s2 > 0.4 ? 1 : 0), C.W, C.gH);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_street_clock_16bit;
},
function(){
const autumn_ginkgo_avenue_16bit = (() => {
  // 黄金の銀杏並木と石の小道 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W: "#fffefd",
    // Warm sunlit sky arch behind avenue
    k0: "#fff6cc",
    k1: "#c9e7f8",
    k2: "#8cc2eb",
    // Ginkgo golden canopy tones
    y0: "#fff8a6",
    y1: "#ffe042",
    y2: "#f0ac22",
    y3: "#c96e16",
    y4: "#873e16",
    // Dark warm tree trunks & branches
    b1: "#8f5a3e",
    b2: "#633828",
    b3: "#40211c",
    // Cobblestone path & autumn mound edges
    s0: "#e6ecf5",
    s1: "#bcc6d9",
    s2: "#8490a8",
    s3: "#535d75",
    // Golden ground carpet & soft moss shadow
    e1: "#c79a44",
    e2: "#8c5c26",
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const yLo = Math.max(2, by0 - e), yHi = Math.min(N - 3, by1 + e);
    const xLo = Math.max(2, bx0 - e), xHi = Math.min(N - 3, bx1 + e);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (x - k >= 0 && temp[i - k]) hit = true;
          else if (x + k < N && temp[i + k]) hit = true;
          else if (y - k >= 0 && temp[i - k * N]) hit = true;
          else if (y + k < N && temp[i + k * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Golden fan-leaf textured canopy blob
  function canopy(cx, cy, rx, ry) {
    oval(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const lit = 0.58 - 0.35 * u - 0.5 * v + ((Math.sin(x * 1.4 + y * 0.9) * 0.14));
      if (lit > 0.78) return C.y0;
      if (lit > 0.54) return bayer(x, y) > 0.35 ? C.y1 : C.y0;
      if (lit > 0.32) return bayer(x, y) > 0.45 ? C.y2 : C.y1;
      if (lit > 0.14) return C.y3;
      return C.y4;
    });
  }

  // Little fan-shaped falling ginkgo leaf
  function ginkgoLeaf(x, y, col = C.y1, tip = C.y0) {
    x = Math.round(x); y = Math.round(y);
    px(x, y, tip);
    px(x - 1, y, col);
    px(x + 1, y, col);
    px(x, y + 1, col);
    px(x, y + 2, C.y3);
  }

  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;

    // Shaped floating autumn vignette diorama (rounded canopy top + curved stone-path mound base, zero rectangle!)
    part(() => {
      // Soft golden sky archway peeking between distant ginkgo crowns
      oval(34, 30, 14, 15, (x, y) => {
        if (y < 24) return bayer(x, y) > 0.4 ? C.k2 : C.k1;
        if (y < 32) return bayer(x, y) > 0.5 ? C.k1 : C.k0;
        return C.k0;
      });
      // Soft distant golden haze trees flanking vanishing point
      canopy(29, 34, 6, 6);
      canopy(39, 34, 6, 6);

      // Curved floating ground island & shimmering golden leaf carpet!
      oval(34, 48, 22, 9.5, (x, y) => {
        const v = (y - 48) / 9.5;
        if (v > 0.58) return C.e2;
        const rustle = Math.sin(x * 0.45 + ph) * 0.08;
        const l = 0.56 - v * 0.45 + rustle + (bayer(x, y) - 0.5) * 0.35;
        if (l > 0.72) return C.y0;
        if (l > 0.46) return C.y1;
        if (l > 0.24) return C.y2;
        return C.y3;
      });
      // Thin earthy dark underside rim of diorama mound
      oval(34, 54, 18, 3.5, (x, y) => (y >= 55 ? C.b3 : C.e2));

      // Perspective winding pale-gray cobblestone footpath leading down the middle!
      poly([[31, 39], [37, 39], [44, 54], [24, 54]], (x, y) => {
        const row = Math.floor((y - 39) / 3.0);
        const mortY = ((y - 39) % 3.0) < 0.7;
        const mortX = ((x + row * 4) % 6) === 0;
        if (mortY || mortX) return C.s3;
        const depth = (y - 39) / 15;
        if (depth < 0.25) return C.s0;
        if (Math.abs(x - 34) > 7 && depth > 0.55) return C.s2;
        return bayer(x, y) > 0.45 ? C.s1 : C.s0;
      });
      // Scattered fallen golden leaves shimmering along the stone path!
      const carpetPts = [
        [27, 50], [31, 46], [38, 48], [41, 51], [29, 52],
        [35, 44], [33, 50], [39, 45], [28, 44], [36, 53],
      ];
      for (let i = 0; i < carpetPts.length; i++) {
        const [lx, ly] = carpetPts[i];
        const glint = Math.sin(ph * 2 + i * 1.3) > 0.35;
        px(lx, ly, glint ? C.y0 : C.y1);
        px(lx + 1, ly, C.y2);
      }

      // Midground pair of dark warm ginkgo trunks
      poly([[24, 29], [27, 29], [28, 43], [23, 43]], (x) => (x < 25 ? C.b1 : C.b2));
      poly([[41, 29], [44, 29], [45, 43], [40, 43]], (x) => (x < 42 ? C.b1 : C.b2));

      // Foreground tall majestic left & right ginkgo trunks framing the avenue
      poly([[17, 26], [22, 26], [23, 48], [16, 48]], (x) => (x < 19 ? C.b1 : x < 21 ? C.b2 : C.b3));
      poly([[46, 26], [51, 26], [52, 48], [45, 48]], (x) => (x < 48 ? C.b1 : x < 50 ? C.b2 : C.b3));
      // Small root flares dipping into golden carpet
      poly([[15, 49], [24, 49], [23, 46], [16, 46]], C.b2);
      poly([[44, 49], [53, 49], [52, 46], [45, 46]], C.b2);

      // Lush scalloped golden ginkgo canopies gently swaying in autumn breeze
      canopy(25 + sway * 0.5, 22, 9, 8);
      canopy(43 + sway * 0.5, 22, 9, 8);
      canopy(34 + sway * 0.4, 17, 10, 7);
      canopy(18 + sway * 0.8, 25, 9, 9);
      canopy(50 + sway * 0.8, 25, 9, 9);
      canopy(21 + sway * 0.7, 19, 8.5, 7.5);
      canopy(47 + sway * 0.7, 19, 8.5, 7.5);
      // Warm sunlit leaf crest bumps top edge
      oval(28 + sway * 0.4, 14, 4.5, 3.5, C.y0);
      oval(40 + sway * 0.4, 15, 4, 3, C.y0);
    }, C.K, 2);

    // 6 distinct golden fan-shaped leaves fluttering downward in graceful S-curves!
    const leafSeeds = [
      [21, 0.0, 28, C.y1],
      [34, 0.2, 24, C.y0],
      [45, 0.4, 27, C.y1],
      [28, 0.6, 25, C.y2],
      [40, 0.8, 22, C.y0],
      [19, 0.5, 22, C.y1],
    ];
    for (let i = 0; i < leafSeeds.length; i++) {
      const [bx, offset, span, col] = leafSeeds[i];
      const u = ((t / 48) + offset) % 1;
      const ly = 22 + u * span;
      const lx = bx + Math.sin(u * Math.PI * 3 + i) * 3.8;
      if (ly < 53) ginkgoLeaf(lx, ly, col, C.y0);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return autumn_ginkgo_avenue_16bit;
}
]);
