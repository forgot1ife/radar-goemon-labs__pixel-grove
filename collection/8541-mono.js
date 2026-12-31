window.pixelBatch("8541-mono",[
function(){
const terr_salt_evaporation_pans_mono = (() => {
  // 塩田段床　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const iso = (u, v) => [78 + (u - v) * 0.66, 23 + (u + v) * 0.41];
  const cell = (u0, v0, u1, v1) => [iso(u0, v0), iso(u1, v0), iso(u1, v1), iso(u0, v1)];
  const inQuad = (p, x, y) => hit(p, x, y);
  // 池：[u, v, 濃さ]
  const ponds = [[6, 6, 0.8], [55, 6, 0.42], [6, 39, 0.24], [55, 39, 0.07], [6, 72, 0.12], [55, 72, 0.62]];
  const land = layer(() => {
    const [a, b, c, d] = cell(0, 0, 104, 104);
    const down = (p, h) => [p[0], p[1] + h];
    poly([d, c, down(c, 25), down(d, 25)], grad(d[0], d[1], 0.18, c[0], c[1] + 25, 0.42), 2.4);
    poly([c, b, down(b, 25), down(c, 25)], dn(0.66), 2.4);
    for (const h of [8, 17]) line([down(d, h), down(c, h), down(b, h)], W);
    for (let i = 0; i < 22; i++) {
      const x = 16 + i * 5.8, y = (x < 78 ? d[1] + (x - d[0]) * 0.62 : c[1] - (x - 78) * 0.62) + 6 + (i * 7) % 15;
      dot(x, y, W); dot(x + 1, y, W); dot(x, y + 1, K);
    }
    poly([a, b, c, d], W, 2.4);
    for (let i = 0; i < 60; i++) { const p = iso((i * 37) % 104, (i * 61) % 104); dot(p[0], p[1], K); }
    for (const [u, v, k] of ponds) {
      const q = cell(u, v, u + 43, v + 27);
      poly(q, dn(k), 2);
      // 縁の内側の影と白い塩
      line([q[3], q[0], q[1]], K, 3);
      line([q[3], q[2], q[1]], W, 2);
    }
  });
  function scene(t) {
    put(land);
    ponds.forEach(([u, v, k], n) => {
      const q = cell(u + 2, v + 2, u + 41, v + 25), c = iso(u + 21, v + 13);
      for (let i = 0; i < 2; i++) {
        const r = ((t + n * 7 + i * 24) % 48) / 48;
        const ring = arc(c[0], c[1], 4 + r * 24, 2 + r * 12, 0, TAU, 40);
        for (let j = 0; j < ring.length; j++) {
          const [x, y] = ring[j];
          if (j % 10 < 6 && inQuad(q, x, y)) dot(x, y, k > 0.4 ? W : K);
        }
      }
    });
    // 塩の山
    for (const [u, v, r] of [[76, 52, 12], [88, 57, 8], [22, 84, 11], [70, 19, 7]]) {
      const [x, y] = iso(u, v);
      poly([[x - r, y + 1], [x - 2, y - r - 2], [x + 2, y - r - 2], [x + r, y + 1], [x, y + r * 0.45]], W, 1.8);
      poly([[x + 1, y - r - 1], [x + r - 1, y + 1], [x + 1, y + r * 0.45 - 1]], dn(0.35), 0);
      dot(x - 3, y - 2, K); dot(x - 1, y - 5, K);
    }
    // 木の均し道具
    const d = Math.round(wave(t, 1) * 4);
    const [hx, hy] = iso(30 + d, 52);
    tube([[hx, hy], [hx - 20, hy - 27]], 2.2, 2.2, dn(0.45), 1.8);
    tube([[hx - 11, hy + 6], [hx + 11, hy - 6]], 3.4, 3.4, dn(0.7), 1.8);
    line([[hx - 10, hy + 4], [hx + 10, hy - 7]], W);
    twinkle(t, 4, ...iso(77, 46), 8);
    twinkle(t, 18, ...iso(22, 76), 7);
    twinkle(t, 30, ...iso(70, 15), 6);
    twinkle(t, 40, ...iso(30, 16), 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_salt_evaporation_pans_mono;
},
function(){
const bg_submarine_kelp_ruin_mono = (() => {
  // 海底神殿　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const inFrame = (x, y) => {
    const dx = Math.max(26 - x, 0, x - 130), dy = Math.max(26 - y, 0, y - 130);
    return x >= 14 && x <= 142 && y >= 14 && y <= 142 && dx * dx + dy * dy <= 145;
  };
  const column = (x, top, w, broken) => {
    const h = 126 - top;
    const marble = (px, py) => {
      const u = (px - x) / w;
      const flute = (px - x + 40) % 6 === 0 && u > -0.8 && u < 0.8;
      return flute || th(px, py) < 0.02 + 0.62 * lim(Math.abs(u * 0.5 + 0.2) * 1.5 - 0.1) ? K : W;
    };
    box(x - w / 2, top, w, h, marble, 2.2);
    if (broken) poly([[x - w / 2, top], [x - w / 2 + 3, top - 9], [x - 1, top - 3], [x + 4, top - 7], [x + w / 2, top]], marble, 2);
    else {
      box(x - w / 2 - 3, top - 4, w + 6, 5, marble, 2);
      box(x - w / 2 - 6, top - 11, w + 12, 7, grad(x - w, top, 0, x + w, top, 0.5), 2);
      for (const s of [-1, 1]) ell(x + s * (w / 2 + 2), top - 2, 3, 3, W, 1.4);
    }
    box(x - w / 2 - 3, 123, w + 6, 6, marble, 2);
    for (let i = 0; i < 26; i++) {
      const px = x - w / 2 + (i * 7) % w, py = top + (i * i * 3) % (broken ? 30 : 14);
      dot(px, py, K); dot(px + 1, py, K); dot(px, py + 1, K);
    }
  };
  const ruin = layer(() => {
    column(36, 49, 18, false);
    column(78, 89, 14, true);
    column(119, 56, 20, false);
    line([[113, 78], [120, 88], [117, 96], [123, 104]], K);
    // 砂と瓦礫
    const sand = [[14, 128], [30, 122], [52, 131], [74, 124], [98, 132], [122, 123], [142, 129], [142, 134], [131, 142], [25, 142], [14, 134]];
    poly(sand, grad(12, 120, 0.05, 12, 146, 0.55), 2);
    for (const [x, y] of [[62, 134], [94, 137]]) ell(x, y, 9, 5, ball(x, y, 10, 6, 0, 0.6), 1.8, 0.25);
    for (let i = 0; i < 30; i++) dot(18 + (i * 31) % 120, 130 + (i * 13) % 12, K);
  });
  const rimLayer = layer(() => shape(14, 14, 142, 142, inFrame, K, 2.6));
  const water = rimLayer.i.filter(i => inFrame(i % S, (i / S) | 0));
  function scene(t) {
    // 水と斜めに差す光
    const sway = wave(t) * 5;
    const bands = [[30 + sway, 8], [66 - sway, 6], [100 + sway * 0.6, 10]];
    put(rimLayer);
    for (let n = 0; n < water.length; n++) {
      const i = water[n], x = i % S, y = (i / S) | 0;
      let d = 0.42 + 0.5 * lim((y - 14) / 112);
      const q = x - y * 0.45;
      for (let b = 0; b < 3; b++) {
        const k = Math.abs(q - bands[b][0]), w = bands[b][1];
        if (k < w) d -= (1 - k / w) * 0.55 * lim((135 - y) / 80);
      }
      G[i] = th(x, y) < d ? K : W;
    }
    // 水面
    for (let x = 18; x < 138; x++) {
      const y = 19 + Math.sin(x / 9 + t / 48 * TAU * 2) * 2.2;
      dot(x, y, W); dot(x, y + 1, W);
      if ((x + t) % 14 < 7) dot(x, y + 5, W);
    }
    put(ruin);
    // 海藻
    for (const [bx, h, p] of [[25, 62, 0], [33, 36, 2], [101, 40, 4], [130, 74, 1], [57, 22, 3]]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([bx + Math.sin(i * 0.9 - t / 48 * TAU + p) * i * 0.6, 136 - h * i / 8]);
      tube(pts, 4.6, 1.6, dn(0.22), 2);
      line(pts, K);
      for (let i = 2; i < 8; i += 2) ell(pts[i][0] + (i % 4 ? 5 : -5), pts[i][1], 5, 2.6, dn(0.2), 1.7, i % 4 ? -0.5 : 0.5);
    }
    // 小魚の群れ
    for (const [ox, oy, s] of [[0, 62, 1], [13, 54, 0.8], [15, 73, 0.9], [31, 65, 1], [62, 41, 0.75]]) {
      const x = 22 + ((ox + t * 2) % 96) + 6, y = oy + Math.sin(t / 48 * TAU * 2 + ox) * 2.5;
      const tail = Math.sin(t / 48 * TAU * 6 + ox) * 2;
      poly([[x - 5 * s, y], [x - 11 * s, y - 4 * s + tail], [x - 11 * s, y + 4 * s + tail]], K, 1.5);
      for (let pass = 0; pass < 1; pass++) ell(x, y, 7 * s, 3.4 * s, K, 1.5);
      line([[x - 3 * s, y + 1], [x + 2 * s, y + 1]], W);
      dot(x + 4 * s, y - 1, W);
    }
    // 泡
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48, x = [54, 96, 62, 104][i] + Math.sin(k / 4 + i) * 2, y = 120 - k * 2;
      if (y > 28) { ell(x, y, 2.6, 2.6, W, 1.2); dot(x, y + 1, K); dot(x + 1, y, K); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_submarine_kelp_ruin_mono;
},
function(){
const sport_boxing_headgear_mono = (() => {
  // ボクシング防具帽　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const leather = (cx, cy, rx, ry) => ball(cx, cy, rx, ry, -0.06, 0.78);
  const gear = layer(() => {
    const outline = bez([16, 82], [10, 6], [146, 6], [140, 82], 30).concat(bez([140, 82], [142, 116], [118, 140], [96, 141], 14), bez([60, 141], [38, 140], [14, 116], [16, 82], 14));
    poly(outline, leather(72, 66, 74, 80), 2.8);
    // 顔の開き
    const face = bez([44, 72], [46, 52], [110, 52], [112, 72], 20).concat(bez([112, 72], [112, 92], [104, 98], [96, 103], 10), bez([60, 103], [52, 98], [44, 92], [44, 72], 10));
    poly(face, dn(0.93), 2.8);
    line(face.concat([face[0]]).map(([x, y]) => [78 + (x - 78) * 1.15, 78 + (y - 78) * 1.17]), K, 2);
    line(face.concat([face[0]]).map(([x, y]) => [78 + (x - 78) * 1.09, 78 + (y - 78) * 1.1]), W);
    // 額パッド
    const brow = bez([36, 60], [44, 30], [112, 30], [120, 60], 22).concat(bez([120, 60], [100, 52], [56, 52], [36, 60], 14));
    poly(brow, leather(72, 40, 50, 30), 2.4);
    round(62, 39, 32, 12, 3, W, 1.8);
    line([[67, 45], [89, 45]], K, 2); line([[78, 41], [78, 49]], K, 2);
    // 頬パッドとあご
    for (const s of [-1, 1]) {
      const X = x => 78 + s * x;
      const cheek = bez([X(58), 64], [X(36), 66], [X(30), 84], [X(27), 94], 12).concat(bez([X(27), 94], [X(18), 108], [X(16), 118], [X(20), 126], 8), bez([X(20), 126], [X(46), 124], [X(62), 100], [X(58), 64], 14));
      poly(cheek, leather(X(44) - 4, 84, 30, 40), 2.4);
      ell(X(49), 82, 8, 11, dn(0.3), 2);
      ell(X(49), 82, 3.5, 5.5, K, 0);
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.8; dot(X(49) + Math.cos(a) * 6, 82 + Math.sin(a) * 8, K); }
    }
    round(52, 113, 52, 20, 9, leather(72, 116, 32, 18), 2.4);
    box(68, 135, 20, 9, grad(68, 135, 0, 88, 144, 0.5), 2);
    line([[73, 137], [83, 137]], K, 2);
    // 縫い目
    const seam = p => { for (let i = 0; i < p.length; i += 3) { dot(p[i][0], p[i][1], W); if (p[i + 1]) dot(p[i + 1][0], p[i + 1][1], W); } };
    seam(bez([23, 80], [20, 18], [136, 18], [133, 80], 90));
    seam(bez([41, 59], [50, 35], [106, 35], [115, 59], 54));
    seam(bez([57, 119], [66, 116], [90, 116], [99, 119], 30));
  });
  function scene(t) {
    const hop = Math.round(-Math.abs(wave(t, 1)) * 5) + 1;
    // 影
    ell(78, 147, 36 + hop * 2, 2.4, dn(0.55), 0);
    put(gear, 0, hop);
    glint(-14 + t * 4.8, 7, (x, y) => !(x > 46 && x < 110 && y > 62 + hop && y < 102 + hop));
    twinkle(t, 8, 38, 36 + hop, 8);
    twinkle(t, 24, 130, 62 + hop, 6);
    twinkle(t, 36, 96, 120 + hop, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_boxing_headgear_mono;
},
function(){
const cloth_conical_non_la_mono = (() => {
  // ヤシ葉の円錐笠　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const apex = [78, 20];
  const rimAt = a => [78 + Math.cos(a) * 68, 89 + Math.sin(a) * 24];
  const hat = layer(() => {
    // 笠の裏側の縁
    ell(78, 91, 68, 25, dn(0.85), 2.4);
    for (let i = 1; i < 16; i++) line([[78, 80], rimAt(Math.PI * i / 16)], K);
    const lower = [];
    for (let i = 0; i <= 32; i++) lower.push(rimAt(Math.PI * i / 32));
    poly([apex, [146, 89], ...lower.slice(1, 32), [10, 89]], (x, y) => {
      const a = Math.atan2(x - 78, y - 14) / 1.2;
      return th(x, y) < 0.03 + 0.62 * lim((a + 0.35) * 0.75) ? K : W;
    }, 2.4);
    // 放射状の葉脈
    for (let i = 1; i < 24; i++) {
      const p = rimAt(Math.PI * i / 24);
      line([[78 + (p[0] - 78) * 0.07, 20 + (p[1] - 20) * 0.07], p], K);
    }
    // 編み目の輪
    for (let n = 1; n < 9; n++) {
      const k = n / 9, ring = [];
      for (let i = 0; i <= 40; i++) {
        const p = rimAt(Math.PI * i / 40);
        ring.push([78 + (p[0] - 78) * k, 20 + (p[1] - 20) * k]);
      }
      for (let i = 0; i < ring.length - 1; i += 2) line([ring[i], ring[i + 1]], K);
      for (let i = 1; i < 14; i++) dot(ring[i][0] - 1, ring[i][1] + 2, W);
    }
    line(lower.map(([x, y]) => [x, y - 4]), K, 2);
    line(lower.map(([x, y]) => [x, y - 2]), W);
    line([[75, 25], [24, 80]], W, 3);
    ell(78, 20, 6, 4, ball(78, 20, 7, 5, 0, 0.6), 2);
  });
  function scene(t) {
    const s = wave(t), bob = Math.round(wave(t, 2) * 2);
    // 赤い顎紐
    const knot = [78 + s * 8, 130 + bob];
    for (const side of [-1, 1]) {
      tube(bez([78 + side * 35, 100 + bob], [78 + side * 36, 122], [knot[0] + side * 20, knot[1] - 3], knot, 18), 3.4, 3.4, dn(0.8), 2);
    }
    for (const side of [-1, 1]) {
      const [x, y] = knot;
      poly([[x, y], [x + side * 19, y - 9 + s * side * 2], [x + side * 21, y + 6 + s * side * 2], [x + side * 4, y + 3]], dn(0.7), 2);
      line([[x + side * 4, y], [x + side * 16, y - 3 + s * side * 2]], W);
      tube(bez([x + side * 2, y + 2], [x + side * 6, y + 9], [x + side * 5 + s * 5, y + 11], [x + side * 10 + s * 7, y + 15], 10), 3.2, 2.6, dn(0.75), 1.8);
    }
    ell(knot[0], knot[1], 6, 6, ball(knot[0], knot[1], 7, 7, 0.3, 0.95), 2);
    const tilt = Math.round(s * 2);
    // 傾き：左右を少しずつずらして重ねる
    for (let n = 0; n < hat.i.length; n++) {
      const i = hat.i[n], x = i % S, y = (i / S) | 0;
      dot(x, y + bob + Math.round((x - 78) / 70 * tilt), hat.c[n]);
    }
    // 涼風
    for (const [bx, by, lag] of [[104, 30, 0], [18, 44, 24]]) {
      const u = (t - lag + 48) % 48;
      if (u > 26) continue;
      const x = bx + u * 0.55;
      const p = [[x, by], [x + 9, by - 2], [x + 18, by], [x + 23, by - 1], [x + 24, by - 5], [x + 20, by - 6]];
      line(p, W, 4); line(p, K, 2);
    }
    twinkle(t, 10, 56, 48 + bob, 7);
    twinkle(t, 34, 126, 82 + bob, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_conical_non_la_mono;
},
function(){
const drink_japanese_yuzu_shochu_pot_mono = (() => {
  // 黒ぢょか　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  // 湯気：黒ふちのある白い筋が昇る
  function steam(x, y, h, t, p) {
    // 先に黒ふちを全部置き、後から白を通して一本の筋にする
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < h; k++) {
      if (((k - t / 2 + p * 7 + 96) % 12) >= 8) continue;
      const u = x + Math.sin(k * 0.28 - t / 48 * TAU * 2 + p) * 3.2, r = k > h - 6 ? 0.8 : 1.4;
      ell(u, y - k, pass ? r : r + 1.5, pass ? 0.8 : 2, pass ? W : K, 0);
    }
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const glossy = (x, y) => (th(x, y) < 0.92 ? K : W);
  const set = layer(() => {
    poly([[10, 128], [20, 118], [138, 118], [146, 128]], grad(20, 118, 0.3, 140, 128, 0.6), 2.2);
    box(10, 128, 136, 10, dn(0.72), 2.2);
    line([[12, 130], [144, 130]], W);
    line([[30, 134], [70, 133], [96, 135]], K, 2);
    // 籐の持ち手
    const hoop = bez([36, 82], [30, 20], [104, 20], [98, 82], 30);
    tube(hoop, 4.6, 4.6, dn(0.4), 2.2);
    for (let i = 3; i < 28; i += 2) line([[hoop[i][0] - 3, hoop[i][1] - 3], [hoop[i][0] + 3, hoop[i][1] + 3]], K);
    // 注ぎ口
    poly([[100, 90], [132, 68], [142, 75], [110, 106]], rod(104, 96, 138, 70, 9, 0.5, 1.0), 2.4);
    ell(137, 71.5, 4, 7, K, 1.5, 0.9);
    line([[106, 90], [130, 73]], W, 2);
    // 胴
    ell(67, 97, 49, 25, ball(61, 90, 58, 34, 0.6, 1.2), 2.6);
    line(arc(67, 97, 43, 20, 3.4, 4.45), W, 3);
    line(arc(67, 97, 43, 20, 4.65, 4.9, 6), W, 2);
    line(arc(67, 93, 48, 17, 0.25, 2.9), W);
    for (const x of [35, 99]) { box(x - 4, 76, 9, 9, glossy, 2); line([[x - 2, 78], [x + 2, 78]], W); }
    ell(67, 76, 24, 7, glossy, 2.2);
    line(arc(67, 76, 20, 4.5, 3.3, 5.4), W, 2);
    ell(67, 69, 9, 6, ball(64, 66, 11, 8, 0.4, 1.0), 2);
    box(52, 121, 34, 4, K, 1);
    // ゆず
    ell(27, 118, 15, 14, ball(23, 113, 18, 17, -0.05, 0.5), 2.4);
    for (let i = 0; i < 22; i++) dot(18 + (i * 11) % 20, 110 + (i * 7) % 18, K);
    ell(27, 106, 3, 2, K, 0);
    poly([[28, 104], [36, 93], [49, 94], [42, 103]], dn(0.65), 2);
    line([[29, 104], [44, 97]], W);
    // 白磁のお猪口
    poly([[105, 112], [143, 112], [137, 132], [111, 132]], rod(124, 100, 124, 140, 19, -0.1, 0.5), 2.4);
    ell(124, 112, 19, 6, W, 2.2);
    ell(124, 112.5, 15, 4, grad(110, 108, 0.6, 138, 116, 0.1), 1);
    for (const y of [120, 124]) line([[109 + (y - 112) * 0.3, y], [124, y + 2], [139 - (y - 112) * 0.3, y]], K, 2);
    box(115, 133, 18, 3, W, 1.4);
  });
  function scene(t) {
    put(set);
    steam(137, 64, 36, t, 0);
    steam(58, 56, 24, t, 2.4);
    steam(122, 105, 20, t, 4);
    const gx = 114 + (t % 24) * 0.8;
    line([[gx, 112], [gx + 4, 112]], W);
    twinkle(t, 6, 40, 87, 7);
    twinkle(t, 22, 140, 116, 5);
    twinkle(t, 36, 80, 68, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_japanese_yuzu_shochu_pot_mono;
},
function(){
const toy_wooden_hammer_ball_bench_mono = (() => {
  // 玉落とし台　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const r = [];
    n = n || 20;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return r;
  }
  // 傾けた座標系
  function frameAt(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const wood = (ax, ay, bx, by) => grad(ax, ay, 0.08, bx, by, 0.5);
  const holes = [[34, 80], [65, 80], [96, 80]];
  const bench = layer(() => {
    for (const x of [13, 104]) {
      box(x, 84, 13, 56, wood(x, 84, x + 13, 140), 2.4);
      for (const k of [3, 8]) line([[x + k, 90], [x + k + 1, 112], [x + k, 134]], K);
    }
    // 中の斜面
    box(26, 90, 78, 40, dn(0.86), 2);
    poly([[26, 108], [104, 123], [104, 132], [26, 117]], wood(26, 108, 104, 132), 2);
    line([[27, 109], [103, 124]], W, 2);
    box(13, 132, 104, 9, wood(13, 132, 117, 141), 2.4);
    // 天板
    poly([[10, 80], [22, 68], [122, 68], [119, 80]], grad(20, 68, 0.0, 118, 80, 0.2), 2.2);
    poly([[119, 80], [122, 68], [122, 80], [119, 92]], dn(0.6), 2);
    box(10, 80, 109, 12, wood(10, 80, 119, 92), 2.4);
    line([[12, 82], [117, 82]], W);
    line(bez([16, 87], [42, 84], [70, 90], [112, 86], 20), K);
    for (const [x, y] of holes) ell(x, y - 6, 13, 5, K, 1);
    for (const x of [18, 111]) { ell(x, 98, 2.8, 2.8, W, 1.6); dot(x, 98, K); }
  });
  const ball3 = [0.28, 0.88, 0.04];
  function marble(x, y, n) {
    const d = ball3[n];
    ell(x, y, 13, 13, ball(x, y, 14, 14, d - 0.3, d + 0.55), 2.4);
    ell(x - 5, y - 5, 3, 2.4, W, 0, -0.7);
    if (n === 0) line(arc(x, y, 8, 8, 0.3, 1.8, 8), W);
  }
  function scene(t) {
    put(bench);
    marble(65, 66, 1);
    marble(96, 66, 2);
    // 赤い玉（左）：叩かれて沈み、下の出口から転がり出る
    if (t < 11) marble(34, 66, 0);
    else if (t < 16) {
      marble(34, 66 + (t - 10) * 3.2, 0);
      poly([[18, 80], [50, 80], [50, 92], [18, 92]], wood(10, 80, 119, 92), 0);
      line([[18, 82], [50, 82]], W);
      line(arc(34, 75, 13, 4, 0, Math.PI, 14), K, 2);
    } else if (t < 34) {
      const k = (t - 16) / 18;
      marble(36 + 92 * k * k, k < 0.72 ? 97 + 17 * (k / 0.72) ** 2 : 114 + 15 * ((k - 0.72) / 0.28) ** 2, 0);
    } else if (t < 40) marble(128, 129 - Math.abs(Math.sin((t - 34) / 6 * Math.PI)) * 6, 0);
    else marble(34, [20, 34, 48, 60, 68, 64, 66, 66][t - 40], 0);
    // 木槌
    let a;
    if (t < 6) a = 0.2;
    else if (t < 11) a = 0.2 - 0.8 * ((t - 5) / 5) ** 2;
    else if (t < 14) a = -0.6;
    else if (t < 26) a = -0.6 + 0.8 * (1 - Math.cos((t - 14) / 12 * Math.PI)) / 2;
    else a = 0.2 + Math.sin((t - 26) / 22 * TAU) * 0.07;
    // 柄の握り元を右に置き、左の玉を叩く
    const piv = [81, 35], M = frameAt(piv[0], piv[1], a);
    tube([M(22, -2), M(-42, 0)], 3.6, 3.6, dn(0.3), 2);
    const H = frameAt(...M(-46, 4), a);
    poly([H(-10, -15), H(10, -15), H(10, 15), H(-10, 15)], rod(...H(0, -15), ...H(0, 15), 11, 0.05, 0.75), 2.4);
    for (const v of [-10, 10]) line([H(-10, v), H(10, v)], K, 2);
    line([H(-6, -13), H(-6, 13)], W, 2);
    if (t >= 11 && t < 15) {
      for (const [dx, dy] of [[-18, -6], [-15, -15], [18, -8], [15, -17]]) {
        const p = [[34 + dx, 58 + dy], [34 + dx * 1.45, 58 + dy * 1.45]];
        line(p, W, 4); line(p, K, 2);
      }
    }
    twinkle(t, 30, 92, 60, 6);
    twinkle(t, 44, 62, 60, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_hammer_ball_bench_mono;
},
function(){
const deco_brass_dragonfly_hook_mono = (() => {
  // トンボの壁掛け　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const brassBall = (cx, cy, rx, ry) => ball(cx, cy, rx, ry, -0.02, 0.85);
  const wingPath = (s, low) => {
    const X = x => 78 + s * x;
    return low
      ? bez([X(7), 68], [X(30), 66], [X(62), 72], [X(58), 88], 14).concat(bez([X(58), 88], [X(54), 104], [X(20), 90], [X(7), 75], 14))
      : bez([X(7), 58], [X(22), 26], [X(68), 20], [X(68), 41], 14).concat(bez([X(68), 41], [X(68), 58], [X(30), 66], [X(7), 66], 14));
  };
  const wings = layer(() => {
    for (const s of [-1, 1]) for (const low of [true, false]) {
      const p = wingPath(s, low), X = x => 78 + s * x;
      poly(p, W, 2.4);
      poly(p.map(([x, y]) => low ? [X(31) + (x - X(31)) * 0.82, 81 + (y - 81) * 0.76] : [X(36) + (x - X(36)) * 0.85, 47 + (y - 47) * 0.76]), grad(X(8), low ? 70 : 62, 0.45, X(60), low ? 90 : 36, 0.02), 1);
      const veins = low
        ? [bez([X(8), 71], [X(26), 74], [X(40), 82], [X(52), 92]), bez([X(10), 70], [X(30), 68], [X(44), 74], [X(57), 84]), bez([X(9), 73], [X(18), 80], [X(28), 86], [X(36), 92])]
        : [bez([X(8), 61], [X(24), 38], [X(48), 30], [X(66), 36]), bez([X(10), 62], [X(30), 52], [X(48), 46], [X(65), 48]), bez([X(10), 64], [X(26), 60], [X(40), 58], [X(50), 58])];
      for (const v of veins) {
        line(v, K);
        for (let i = 3; i < v.length - 2; i += 3) line([v[i], [v[i][0] + s * 4, v[i][1] + (i % 2 ? 5 : -5)]], K);
      }
      box(X(low ? 46 : 56) - 3, low ? 77 : 33, 7, 4, dn(0.8), 1);
    }
  });
  const insect = layer(() => {
    // 尾の先が丸まるフック
    const tail = [[78, 76], [78, 98], [79, 116]].concat(bez([79, 116], [80, 140], [96, 150], [106, 137], 12), bez([106, 137], [113, 124], [99, 118], [94, 127], 10));
    tube(tail, 7, 3.6, rod(72, 76, 72, 140, 7, 0, 0.7), 2.4);
    for (const [x, y] of [[78, 85], [78, 94], [78, 103], [78, 112], [80, 121], [83, 130]]) {
      line([[x - 7, y - 1], [x, y + 2], [x + 7, y - 1]], K, 2);
      line([[x - 4, y - 4], [x - 1, y - 3]], W, 2);
    }
    ell(94, 127, 4.5, 4.5, brassBall(94, 127, 5, 5), 2);
    ell(78, 64, 12, 19, brassBall(78, 64, 13, 20), 2.4);
    box(73, 58, 11, 11, grad(73, 58, 0, 84, 69, 0.6), 1.6);
    ell(78.5, 63.5, 2, 2, K, 0);
    ell(78, 41, 11, 8, brassBall(78, 41, 12, 9), 2.2);
    for (const s of [-1, 1]) {
      tube(bez([78 + s * 4, 30], [78 + s * 6, 18], [78 + s * 13, 14], [78 + s * 20, 13], 8), 1.4, 1.4, K, 1);
      ell(78 + s * 11, 33, 10, 10, ball(78 + s * 11, 33, 11, 11, 0.25, 1.05), 2.4);
      ell(78 + s * 11 - 3, 29, 3, 2.4, W, 0);
    }
  });
  function scene(t) {
    put(wings);
    put(insect);
    glint(-18 + t * 5.4, 6, (x, y) => y > 24);
    twinkle(t, 6, 29, 38, 7);
    twinkle(t, 18, 126, 84, 6);
    twinkle(t, 30, 108, 133, 6);
    twinkle(t, 40, 130, 34, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_brass_dragonfly_hook_mono;
},
function(){
const mat_stibnite_silver_blades_mono = (() => {
  // 輝安鉱　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  // [根元x, 根元y, 先端x, 先端y, 半幅]
  const blades = [
    [62, 122, 17, 72, 7], [94, 120, 140, 66, 7.5], [70, 118, 34, 36, 8], [88, 118, 120, 32, 8.5],
    [58, 126, 14, 106, 6], [100, 126, 143, 104, 6], [82, 118, 84, 11, 11], [72, 124, 54, 56, 8], [92, 126, 108, 62, 8]
  ];
  const faces = [];
  const crystal = (bx, by, tx, ty, w) => {
    const L = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / L, uy = (ty - by) / L;
    const p = (s, v) => [bx + ux * s - uy * v, by + uy * s + ux * v];
    const all = [p(0, -w), p(L - w * 1.8, -w), p(L, -w * 0.15), p(L - w * 1.2, w), p(0, w)];
    poly(all, dn(0.55), 2.4);
    const lit = -uy + ux < 0 ? 1 : -1;
    const half = lit > 0
      ? [p(0, w * 0.1), p(L - w * 1.5, w * 0.1), p(L - w * 1.2, w), p(0, w)]
      : [p(0, -w), p(L - w * 1.8, -w), p(L - w * 1.5, w * 0.1), p(0, w * 0.1)];
    poly(half, grad(...p(0, 0), 0.5, ...p(L, 0), 0.0), 0);
    const dark = lit > 0
      ? [p(0, -w), p(L - w * 1.8, -w), p(L - w * 1.5, -w * 0.45), p(0, -w * 0.45)]
      : [p(0, w * 0.55), p(L - w * 1.3, w * 0.55), p(L - w * 1.2, w), p(0, w)];
    poly(dark, dn(0.92), 0);
    line([p(2, w * 0.1), p(L - w * 1.5, w * 0.1), p(L, -w * 0.15)], K);
    line([p(4, w * 0.1 + lit * 2), p(L - w * 1.8, w * 0.1 + lit * 2)], W);
    for (let s = 14; s < L - w * 2; s += 15) line([p(s, -lit * w * 0.1), p(s + 8, -lit * w * 0.1)], W);
    faces.push([p(0, -w), p(L, 0), p(0, w)]);
  };
  const cluster = layer(() => {
    for (const b of blades) crystal(...b);
    const rock = [[20, 130], [32, 114], [48, 118], [60, 108], [74, 117], [90, 109], [106, 120], [124, 114], [138, 132], [128, 144], [30, 144]];
    poly(rock, (x, y) => ((x * 5 + y * 3) % 23 === 0 ? W : th(x, y) < 0.6 + lim((y - 112) / 34) * 0.32 ? K : W), 2.4);
    for (const q of [[[32, 115], [46, 128], [48, 119]], [[60, 109], [68, 126], [74, 118]], [[90, 110], [98, 128], [106, 121]], [[124, 115], [120, 130], [137, 132]]]) {
      poly(q, dn(0.3), 1);
    }
    crystal(52, 138, 42, 112, 4);
    crystal(84, 140, 88, 116, 4.5);
    crystal(112, 139, 122, 118, 4);
  });
  const onBlade = (x, y) => y < 112 && faces.some(f => hit(f, x, y));
  function scene(t) {
    put(cluster);
    glint(-10 + t * 5, 9, onBlade);
    twinkle(t, 4, 84, 16, 9);
    twinkle(t, 16, 36, 40, 7);
    twinkle(t, 27, 119, 36, 8);
    twinkle(t, 38, 138, 69, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_stibnite_silver_blades_mono;
},
function(){
const inst_chinese_guqin_seven_mono = (() => {
  // 古琴　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = lim(-0.5 * u - 0.6 * v + 0.64 * z);
    return th(x, y) < hi - (hi - lo) * l * 1.2 ? K : W;
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  // 傾けた座標系
  function frameAt(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  // 白ふちの黒い音符
  function note(x, y, s) {
    for (let pass = 0; pass < 2; pass++) {
      const c = pass ? K : W, e = pass ? 0 : 1.6;
      ell(x, y, 3.2 * s + e, 2.4 * s + e, c, 0, -0.4);
      line([[x + 2.5 * s, y], [x + 2.5 * s, y - 11 * s]], c, pass ? 2 : 5);
      line([[x + 3 * s, y - 11 * s], [x + 7 * s, y - 7 * s], [x + 6 * s, y - 4 * s]], c, pass ? 2 : 5);
    }
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const base7 = frameAt(79, 82, -0.56), F = (u, v) => base7(u * 0.91, v * 0.95);
  const lacq = (x, y) => (th(x, y) < 0.9 ? K : W);
  const shapeTop = () => {
    const up = [[-70, -16], [-62, -18], [-30, -15], [-18, -19], [8, -19], [20, -15], [38, -19], [48, -14], [56, -18], [70, -20], [76, -14]];
    const dn2 = up.map(([u, v]) => [u, -v]).reverse();
    return up.concat(dn2).map(([u, v]) => F(u, v));
  };
  const body = layer(() => {
    poly(shapeTop().map(([x, y]) => [x + 5, y + 8]), dn(0.6), 2.4);
    poly(shapeTop(), lacq, 2.4);
    line(shapeTop().slice(0, 11).map(([x, y]) => [x + 1, y + 2]), W);
    // 端の龍齦と岳山
    for (const u of [-62, 62]) {
      poly([F(u - 3, -16), F(u + 3, -16), F(u + 3, 16), F(u - 3, 16)], grad(...F(u, -16), 0, ...F(u, 16), 0.5), 1.6);
    }
    // 十三の徽
    for (let i = 0; i < 13; i++) {
      const u = -50 + i * 8.4, r = i === 6 ? 2.8 : 1.7;
      ell(...F(u, -15.5), r, r, W, 1);
    }
    // 房を下げる軫
    for (const v of [-9, 0, 9]) tube([F(-70, v), F(-77, v)], 2.4, 2.4, W, 1.6);
  });
  function scene(t) {
    put(body);
    const active = Math.floor(t / 48 * 7) % 7;
    for (let i = 0; i < 7; i++) {
      const v = -10 + i * 3.6, p = [];
      const local = (t / 48 * 7) % 1, amp = i === active ? Math.sin(t * 2.4) * 3 * (1 - local) : 0;
      for (let k = 0; k <= 20; k++) {
        const u = -62 + k * 6.2;
        p.push(F(u, v + Math.sin(k / 20 * Math.PI) * amp));
      }
      if (i === active) {
        line(p, W, 2);
        line(p.map((q, k) => F(-62 + k * 6.2, v - Math.sin(k / 20 * Math.PI) * amp)), W);
      } else line(p, W);
    }
    // 赤い房
    const s = wave(t, 1) * 4;
    const [ax, ay] = F(-72, 12);
    line([[ax, ay], [ax + s * 0.4, ay + 9]], K, 2);
    ell(ax + s * 0.5, ay + 11, 4, 4, ball(ax, ay + 10, 5, 5, 0.3, 0.9), 2);
    poly([[ax - 3 + s * 0.5, ay + 14], [ax + 3 + s * 0.5, ay + 14], [ax + 8 + s, ay + 30], [ax - 6 + s, ay + 30]], dn(0.7), 2);
    for (const k of [-3, 1, 5]) line([[ax + s * 0.5, ay + 16], [ax + k + s, ay + 29]], W);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 38) note([24, 46, 66][i] + Math.sin(k / 5 + i) * 4, 56 - k * 0.8 + i * 2, k > 30 ? 0.75 : 1.1);
    }
    note(122 + Math.sin(t / 48 * TAU) * 4, 128 - Math.abs(wave(t, 2)) * 6, 1);
    twinkle(t, 8, ...F(-16, -15.5), 6);
    twinkle(t, 24, ...F(18, -15.5), 7);
    twinkle(t, 38, ...F(52, -15.5), 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_chinese_guqin_seven_mono;
},
function(){
const daily_copper_tamagoyaki_pan_mono = (() => {
  // 銅の玉子焼き鍋　1bit 12fps 48コマ
  const S = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const screenBuf = new Uint8Array(S * S), mask = new Uint8Array(S * S);
  let G = screenBuf;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const lim = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (t, n, p) => Math.sin(t / 48 * TAU * (n || 1) + (p || 0));
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) G[y * S + x] = c;
  }
  // 塗り：黒の濃さ d を網点にする
  const dn = d => (x, y) => (th(x, y) < d ? K : W);
  const grad = (ax, ay, a, bx, by, b) => (x, y) => {
    const u = bx - ax, v = by - ay;
    return th(x, y) < a + (b - a) * lim(((x - ax) * u + (y - ay) * v) / (u * u + v * v)) ? K : W;
  };
  // 軸に沿った丸棒の陰影
  const rod = (ax, ay, bx, by, r, lo, hi) => {
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let nx = -(by - ay) / L, ny = (bx - ax) / L;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - ax) * nx + (y - ay) * ny) / r;
      return th(x, y) < lo + (hi - lo) * lim(Math.abs(s - 0.4) * 0.75) ? K : W;
    };
  };
  function shape(x0, y0, x1, y1, test, tone, ol) {
    if (ol === undefined) ol = 2;
    const list = [];
    x0 = Math.max(3, Math.floor(x0)); y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1)); y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (test(x, y)) { list.push(y * S + x); mask[y * S + x] = 1; }
    }
    if (ol > 0) {
      const n = Math.ceil(ol), rr = ol * ol + 0.5;
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) {
          if (a * a + b * b <= rr && !mask[(y + b) * S + x + a]) dot(x + a, y + b, K);
        }
      }
    }
    const f = typeof tone === "function";
    for (const i of list) { G[i] = f ? tone(i % S, (i / S) | 0) : tone; mask[i] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, ol, a) {
    const c = Math.cos(a || 0), s = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / (rx + 0.3), v = ((y - cy) * c - (x - cx) * s) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, ol);
  }
  function hit(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], ay = a[1] - 0.013, by = b[1] - 0.013;
      if ((ay > y) !== (by > y) && x < (b[0] - a[0]) * (y - ay) / (by - ay) + a[0] + 0.011) r = !r;
    }
    return r;
  }
  function poly(p, tone, ol) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => hit(p, x, y), tone, ol);
  }
  const box = (x, y, w, h, tone, ol) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, ol);
  function round(x, y, w, h, r, tone, ol) {
    shape(x, y, x + w, y + h, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - r)), dy = Math.max(y + r - py, 0, py - (y + h - r));
      return px >= x && px <= x + w && py >= y && py <= y + h && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, ol);
  }
  // 太さが r0→r1 に変わる折れ線の立体
  function tube(p, r0, r1, tone, ol) {
    const R = Math.max(r0, r1) + 1, xs = p.map(q => q[0]), ys = p.map(q => q[1]), n = p.length - 1;
    shape(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[i + 1], u = b[0] - a[0], v = b[1] - a[1];
        const k = lim(((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1));
        const ex = x - a[0] - u * k, ey = y - a[1] - v * k, w = r0 + (r1 - r0) * (i + k) / n + 0.25;
        if (ex * ex + ey * ey <= w * w) return true;
      }
      return false;
    }, tone, ol);
  }
  function line(p, c, w) {
    w = w || 1;
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i], b = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let m = 0; m < w; m++) dot(x + m, y + j, c);
      }
    }
  }
  function bez(a, b, c, d, n) {
    const r = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return r;
  }
  // 斜めの光の帯（描かれた面の上だけ）
  function glint(pos, w, region) {
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const d = x + y * 0.6 - pos;
      if (d < -2 || d > w + 2 || !G[y * S + x] || !region(x, y)) continue;
      if (d >= 0 && d <= w) G[y * S + x] = W;
      else if ((x + y) & 1) G[y * S + x] = W;
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, K); dot(x + j, y + i, K); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, W);
  }
  function twinkle(t, at, x, y, r) {
    const k = (t - at + 48) % 48;
    if (k < 12) star(x, y, (r || 6) * Math.sin((k + 1) / 13 * Math.PI));
  }
  // 湯気：黒ふちのある白い筋が昇る
  function steam(x, y, h, t, p) {
    // 先に黒ふちを全部置き、後から白を通して一本の筋にする
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < h; k++) {
      if (((k - t / 2 + p * 7 + 96) % 12) >= 8) continue;
      const u = x + Math.sin(k * 0.28 - t / 48 * TAU * 2 + p) * 3.2, r = k > h - 6 ? 0.8 : 1.4;
      ell(u, y - k, pass ? r : r + 1.5, pass ? 0.8 : 2, pass ? W : K, 0);
    }
  }
  function layer(fn) {
    const prev = G, buf = new Uint8Array(S * S);
    G = buf; fn(); G = prev;
    const idx = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function put(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (!dx && !dy) G[i] = L.c[k];
      else dot(i % S + dx, ((i / S) | 0) + dy, L.c[k]);
    }
  }

  const copper = (ax, ay, bx, by, lo, hi) => (x, y) => {
    const u = lim(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
    return th(x, y) < lo + (hi - lo) * u ? K : W;
  };
  const top = [[12, 96], [64, 62], [130, 90], [76, 130]];
  const inner = [[23, 96], [64, 70], [118, 91], [76, 121]];
  const floorQ = [[34, 99], [64, 81], [105, 97], [76, 116]];
  const pan = layer(() => {
    const down = ([x, y]) => [x, y + 15];
    poly([top[0], top[3], down(top[3]), down(top[0])], copper(12, 96, 76, 145, 0.25, 0.7), 2.4);
    poly([top[3], top[2], down(top[2]), down(top[3])], copper(76, 140, 130, 100, 0.55, 0.9), 2.4);
    line([[15, 101], [76, 140], [127, 101]], W);
    poly(top, grad(20, 70, 0.05, 130, 124, 0.45), 2.4);
    // 錫引きの内側
    poly(inner, copper(40, 80, 100, 115, 0.45, 0.2), 2);
    poly([inner[0], inner[1], floorQ[1], floorQ[0]], dn(0.55), 1);
    poly([inner[1], inner[2], floorQ[2], floorQ[1]], dn(0.3), 1);
    poly(floorQ, grad(40, 90, 0.2, 100, 108, 0.0), 1.4);
    for (let i = 0; i < 40; i++) {
      const x = 42 + (i * 29) % 58, y = 88 + (i * 17) % 24;
      if (hit(floorQ, x, y)) dot(x, y, K);
    }
    line([top[0], top[1], top[2]], W);
    // 取っ手の金具
    tube([[99, 77], [114, 65]], 4.5, 4.5, rod(99, 77, 114, 65, 5, 0.3, 0.8), 2.2);
    for (const [x, y] of [[92, 79], [106, 85]]) { ell(x, y, 2.6, 2.6, W, 1.6); dot(x, y, K); }
    // 白木の柄
    tube([[113, 66], [134, 31]], 7.4, 8.2, rod(113, 66, 134, 31, 9, -0.05, 0.55), 2.4);
    line(bez([113, 62], [120, 52], [123, 42], [132, 29]), K);
    line(bez([118, 66], [122, 56], [130, 48], [136, 34]), K);
    tube([[113, 66], [116, 61]], 8.4, 8.4, dn(0.75), 2);
    ell(133.5, 32, 2.4, 2.4, K, 0);
  });
  function scene(t) {
    put(pan);
    glint(-6 + t * 4.6, 7, (x, y) => y > 68 && (hit(floorQ, x, y) || y > 100));
    steam(48, 84, 40, t, 0);
    steam(68, 76, 52, t, 2.2);
    steam(88, 86, 38, t, 4.3);
    twinkle(t, 6, 19, 97, 7);
    twinkle(t, 20, 124, 45, 6);
    twinkle(t, 34, 76, 131, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    screenBuf.fill(0);
    scene(t);
    for (let i = 0; i < screenBuf.length; i++) out[i] = screenBuf[i] === W ? 0xfffbffff : screenBuf[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_copper_tamagoyaki_pan_mono;
}
]);
