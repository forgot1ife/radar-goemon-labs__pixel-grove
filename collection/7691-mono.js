window.pixelBatch("7691-mono",[
function(){
const bg_dry_dock_shipyard_mono = (() => {
  // 大きな木造帆船を建造する港の造船ドック　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const FX = 11, FY = 18, FW = 135, FH = 122;
  const insideFrame = tone => (x, y) => (x > FX && x < FX + FW - 1 && y > FY && y < FY + FH - 1 ? (typeof tone === "function" ? tone(x, y) : tone) : null);
  const sky = bake(() => {
    part(() => rrect(FX, FY, FW, FH, 9, (x, y) => (dith(x, y) < 0.34 - clamp((y - FY) / 46) * 0.34 ? K : W)), 2);
    // 水平線と海
    rect(FX, 66, FW, 18, hatch(4, 0, 1, 1, W));
    on(() => { rect(FX, 66, FW, 2, K); rect(FX, 76, FW, 8, D(0.5)); for (let x = FX; x < FX + FW; x += 13) line(x, 72 + x % 5, x + 6, 72 + x % 5, W); });
    // 遠くの街並み
    for (const [x, w, h] of [[13, 10, 9], [24, 7, 14], [32, 12, 7], [118, 9, 8], [128, 14, 12]]) {
      rect(x, 67 - h, w, h, D(0.6));
      poly([[x - 1, 67 - h], [x + w / 2, 62 - h], [x + w, 67 - h]], K);
    }
    // 石積みのドック
    for (let s = 0; s < 3; s++) {
      const y = 84 + s * 18, inset = s * 9;
      part(() => rect(FX + 1, y, FW - 2, 18, (x, j) => {
        const r = j - y;
        if (r < 4) return r === 3 ? K : W;
        if (mod(x + s * 7 + (r > 10 ? 8 : 0), 17) === 0 || r === 10) return K;
        return dith(x, j) < 0.2 + s * 0.2 ? K : W;
      }), 1);
    }
  });
  const hull = bake(() => {
    // 盤木
    for (const x of [46, 66, 88, 108]) part(() => rect(x, 122, 11, 12, hatch(3, 1, 1, 1)), 2);
    // 肋骨
    for (const [x, top] of [[36, 57], [49, 64], [62, 68], [75, 69], [88, 68], [101, 63], [113, 55]]) {
      const lean = x < 60 ? -4 : x > 90 ? 4 : 0;
      part(() => path(bez([x + lean, top], [x + lean * 2, top + 16], [x, 90], [x - lean, 104]), D(0.15), 5), 2);
    }
    // 外板
    part(() => poly(bez([24, 78], [40, 98], [112, 98], [132, 70]).concat(bez([132, 70], [128, 114], [108, 127], [88, 127]), bez([62, 127], [40, 126], [28, 108], [24, 78])), (x, y) => {
      const sag = Math.sin(clamp((x - 24) / 108) * Math.PI) * 13;
      if (mod(y - sag, 7) === 0) return K;
      if (mod(x * 3 + Math.floor((y - sag) / 7) * 29, 61) < 2) return K;
      return dith(x, y) < 0.18 + clamp((y - 92) / 34) * 0.62 ? K : W;
    }));
    path(bez([25, 79], [41, 99], [112, 99], [131, 71]), D(0.9), 5);
    path(bez([25, 77], [41, 97], [112, 97], [131, 69]), W, 2);
    // 帆柱と舳先
    part(() => line(75, 30, 75, 92, cyl(72, 78, 0.1, 0.8), 6), 2);
    part(() => { line(58, 42, 93, 42, D(0.2), 3); line(128, 72, 142, 58, D(0.2), 4); }, 2);
    line(73, 34, 34, 76, K); line(77, 34, 116, 66, K); line(59, 42, 50, 70, K);
    // 足場
    part(() => {
      for (const x of [19, 33, 46]) line(x, 82, x, 136, W, 3);
      line(16, 96, 50, 96, W, 3); line(16, 116, 50, 116, W, 3);
      line(20, 116, 32, 98, W, 2); line(34, 134, 45, 118, W, 2);
    }, 1);
    // クレーン
    part(() => {
      line(127, 29, 124, 108, D(0.15), 4); line(137, 29, 140, 108, D(0.15), 4);
      for (let y = 34; y < 100; y += 13) { line(127, y, 138, y + 12, W, 2); line(137, y, 126, y + 12, W, 2); }
      line(96, 30, 140, 29, D(0.15), 4);
    }, 1);
    line(127, 22, 100, 30, K);
  });
  function gull(x, y, ph, t) {
    const flap = Math.round(Math.sin(t * TAU / 12 + ph) * 4);
    part(() => {
      path([[x - 10, y - flap], [x - 6, y - 3 - flap / 2], [x, y + 1], [x + 6, y - 3 - flap / 2], [x + 10, y - flap]].map(p => p), insideFrame(W), 3);
      ell(x, y + 1, 3, 2.5, insideFrame(W));
    }, 2);
    px(x, y + 1, insideFrame(K));
  }
  function art(t) {
    stamp(sky);
    for (const [bx, by, w, ph] of [[36, 37, 14, 0], [104, 50, 11, 2]]) {
      const x = bx + Math.round(wave(t, 48, ph) * 5);
      part(() => { ell(x, by, w, 4, W); ell(x - w * 0.3, by - 4, w * 0.5, 5, W); ell(x + w * 0.25, by - 3, w * 0.4, 3.5, W); }, 1);
      line(x - w + 4, by + 2, x + w - 4, by + 2, D(0.3));
    }
    stamp(hull);
    // 吊り荷
    const hang = 52 + Math.round(wave(t, 48) * 5);
    line(102, 31, 102, hang, K);
    part(() => rect(93, hang, 19, 8, hatch(4, 1, -1, 2)), 2);
    line(102, hang - 4, 95, hang, K); line(102, hang - 4, 110, hang, K);
    // たなびく旗
    part(() => {
      for (let i = 0; i < 20; i++) {
        const d = Math.round(Math.sin(i * 0.45 - t * TAU / 12) * (i / 7));
        for (let j = 0; j < 12 - Math.floor(i / 4); j++) px(77 + i, 26 + j + d + Math.floor(i / 8), j > 3 && j < 7 ? W : D(0.85));
      }
    }, 1);
    part(() => ell(75, 24, 3, 3, W), 1);
    const g = mod(t * 3 + 40, 144);
    gull(Math.round(g + 4), 33 + Math.round(wave(t, 24) * 2), 0, t);
    gull(Math.round(mod(g + 62, 144) + 4), 52 + Math.round(wave(t, 24, 2) * 2), 2.4, t);
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_dry_dock_shipyard_mono;
},
function(){
const ui_web_batch_select_cards_mono = (() => {
  // 三枚のカードに緑の印が順に点く一括選択UI　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const W1 = 46, H1 = 78;
  function card(x, y, k, on1, lift) {
    y -= lift;
    part(() => rrect(x + 4, y + 5, W1, H1, 7, D(0.7)), 0);
    part(() => rrect(x, y, W1, H1, 7, W), on1 ? 2 : 1);
    if (on1) {
      rrect(x + 2, y + 2, W1 - 4, H1 - 4, 6, (i, j) => (i < x + 5 || i > x + W1 - 6 || j < y + 5 || j > y + H1 - 6 ? D(0.8)(i, j) : null));
    }
    // 画像枠：カードごとに別の絵
    rrect(x + 7, y + 22, W1 - 14, 28, 3, D(0.2));
    if (k === 0) {
      poly([[x + 8, y + 48], [x + 17, y + 33], [x + 24, y + 43], [x + 29, y + 37], [x + 37, y + 48]], D(0.85));
      ell(x + 31, y + 29, 4, 4, W);
    } else if (k === 1) {
      ell(x + 23, y + 36, 10, 10, ball(x + 20, y + 33, 13, 13, 0, 0.9));
    } else {
      poly([[x + 23, y + 26], [x + 34, y + 47], [x + 12, y + 47]], hatch(3, 1, 1, 2));
      line(x + 23, y + 27, x + 33, y + 46, K); line(x + 23, y + 27, x + 13, y + 46, K); line(x + 13, y + 47, x + 33, y + 47, K);
    }
    rect(x + 8, y + 57, 29, 4, K);
    rect(x + 8, y + 65, 22, 3, D(0.5));
    rect(x + 8, y + 71, 26, 2, D(0.5));
  }
  function check(cx, cy, state, pop) {
    const r = 10 + Math.round(pop * 3);
    part(() => ell(cx, cy, r, r, W), 2);
    if (state) {
      ell(cx, cy, r - 2, r - 2, ball(cx - 3, cy - 4, r * 1.7, r * 1.7, 0.75, 1));
      part(() => path([[cx - 5, cy], [cx - 2, cy + 4], [cx + 6, cy - 4]], W, 3), 0);
    } else {
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; px(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, K); }
    }
  }
  function art(t) {
    const p = mod(t + 20, 48);
    const when = [6, 16, 26];
    const xs = [14, 52, 90], ys = [51, 45, 39];
    const marks = [];
    for (let k = 0; k < 3; k++) {
      const s = p >= when[k] && p < 43;
      const pop = pulse(p, when[k] - 1, when[k] + 1, when[k] + 2, when[k] + 6);
      const lift = Math.round(pop * 4);
      card(xs[k], ys[k], k, s, lift);
      marks.push([xs[k] + W1 - 8, ys[k] + 4 - lift, s, pop]);
    }
    for (const m of marks) check(...m);
    for (let k = 0; k < 3; k++) {
      const s = pulse(p, when[k], when[k] + 2, when[k] + 4, when[k] + 9);
      if (s <= 0) continue;
      const cx = xs[k] + W1 - 7, cy = ys[k] + 4, d = 15 + (p - when[k]) * 0.6;
      for (const a of [-2.5, -1.9, -1.2, -0.5]) {
        part(() => line(cx + Math.cos(a) * d, cy + Math.sin(a) * d, cx + Math.cos(a) * (d + 3 + 4 * s), cy + Math.sin(a) * (d + 3 + 4 * s), K, 2), 1, W);
      }
    }
    // 選択件数の3つの丸
    for (let k = 0; k < 3; k++) {
      const x = 62 + k * 16;
      part(() => ell(x + 2, 137, 4, 4, p >= when[k] && p < 43 ? D(0.88) : W), 2);
    }
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_batch_select_cards_mono;
},
function(){
const person_tea_blender_sommelier_mono = (() => {
  // 茶葉の香りを確かめる白衣のお茶ブレンダー　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const hairTone = (x, y) => (mod(x + Math.round(y * 0.5 + Math.sin(y / 7) * 3), 7) === 0 && x + y < 120 ? W : dith(x, y) < 0.9 ? K : W);
  const skin = (cx, cy) => ball(cx - 8, cy - 8, 44, 44, -0.25, 0.42);
  const chest = bake(() => {
    part(() => ell(72, 24, 17, 13, hairTone));
    arc(72, 24, 12, 8, 3.4, 4.9, W, 2);
    // 後ろ髪
    part(() => ell(68, 61, 41, 39, hairTone));
    // 白衣
    part(() => poly([[34, 106], [52, 96], [86, 96], [106, 105], [114, 144], [24, 144]], cyl(20, 120, 0, 0.6)));
    part(() => poly([[57, 97], [81, 97], [69, 123]], D(0.55)), 1);
    part(() => poly([[52, 95], [68, 112], [60, 122], [48, 101]], W), 1);
    part(() => poly([[86, 95], [70, 112], [78, 122], [90, 101]], D(0.08)), 1);
    line(69, 123, 69, 143, K, 2);
    for (const y of [129, 139]) part(() => ell(74, y, 2, 2, D(0.5)), 1);
    rect(84, 126, 17, 2, K); rect(87, 119, 2, 8, K); rect(92, 121, 2, 6, K);
    path([[41, 116], [36, 143]], D(0.6), 2); path([[100, 116], [104, 143]], D(0.75), 2);
  });
  const jar = bake(() => {
    part(() => rect(12, 113, 27, 31, cyl(12, 39, 0.15, 0.95)));
    part(() => rrect(11, 105, 29, 10, 3, cyl(11, 40, 0, 0.7)), 1);
    part(() => rect(16, 120, 19, 17, W), 1);
    part(() => ell(25, 129, 6, 3.5, D(0.8), -0.7), 1);
    line(20, 133, 30, 125, W);
    line(16, 107, 16, 112, W, 2);
  });
  function art(t) {
    const near = pulse(t, 5, 16, 32, 43);
    const happy = near > 0.65;
    const bob = Math.round(wave(t, 24) * 1.2);
    stamp(chest);
    off(0, bob, () => {
      part(() => ell(69, 66, 32, 30, skin(69, 66)));
      // 前髪
      part(() => poly([[34, 70], [33, 48], [46, 34], [68, 29], [90, 36], [103, 53], [105, 66], [99, 79], [96, 60], [87, 50], [83, 58], [76, 45], [62, 54], [60, 46], [46, 58], [42, 74], [38, 86]], hairTone));
      arc(68, 62, 29, 28, 3.6, 4.5, W, 3);
      // 衛生キャップ代わりの白いヘアバンド
      part(() => path(arcPts(69, 62, 31, 30, 3.75, 5.6), W, 4), 1);
      // 耳
      part(() => ell(38, 75, 4, 6, skin(40, 72)), 1);
      // 目・眉・口
      if (happy) {
        for (const x of [55, 82]) { path(arcPts(x, 74, 7, 5.5, 3.4, 6.0), K, 3); }
      } else {
        for (const x of [55, 82]) {
          ell(x, 72, 4, 6, K); rect(x - 2, 68, 2, 3, W); px(x + 1, 75, W);
          path(arcPts(x, 71, 6, 7, 3.7, 5.7), K, 2);
        }
      }
      path([[49, 61], [56, 59], [61, 60]], K, 1); path([[76, 60], [82, 59], [88, 61]], K, 1);
      for (const x of [46, 90]) for (let i = 0; i < 4; i++) line(x + i * 3 - 2, 81, x + i * 3 - 4, 85, D(0.6));
      px(71, 79, K); px(72, 80, K); px(71, 81, K);
      if (happy) { part(() => poly([[62, 85], [77, 85], [74, 91], [69, 93], [65, 91]], K), 0); rect(67, 89, 6, 2, D(0.4)); }
      else path(arcPts(69, 84, 7, 5, 0.5, 2.6), K, 2);
    });
    stamp(jar);
    // 茶缶に添えた手
    part(() => ell(40, 130, 7, 8, skin(40, 129)), 2);
    for (let k = 0; k < 3; k++) line(33, 126 + k * 4, 39, 127 + k * 4, K);
    // 匙と腕
    const hx = Math.round(123 - 9 * near), hy = Math.round(119 - 11 * near) + bob;
    const sx = hx - 18, sy = hy - 14;
    part(() => { line(104, 132, 121, 125, D(0.1), 17); line(121, 125, hx + 3, hy + 7, D(0.05), 15); }, 2);
    path([[105, 138], [122, 132]], D(0.55), 3);
    part(() => line(hx + 6, hy + 4, sx + 5, sy + 2, D(0.25), 4), 1);
    line(hx + 4, hy + 2, sx + 7, sy + 2, W);
    part(() => ell(sx, sy, 10, 6, ball(sx - 3, sy - 2, 13, 9, 0, 0.75)), 2);
    ell(sx, sy - 1, 7, 3, D(0.55));
    // 茶葉
    for (const [dx, dy, a] of [[-4, -4, -0.5], [2, -6, 0.6], [4, -3, -0.2], [-1, -2, 0.2]]) {
      part(() => ell(sx + dx, sy + dy, 4, 2.2, D(0.35), a), 1);
      px(sx + dx - 1, sy + dy, K); px(sx + dx, sy + dy, K);
    }
    part(() => { ell(hx, hy + 3, 8, 7.5, skin(hx, hy + 2)); }, 2);
    for (let k = 0; k < 3; k++) line(hx - 6, hy + 1 + k * 3, hx - 1, hy + 2 + k * 3, K);
    part(() => line(hx - 3, hy - 3, hx - 8, hy - 4, W, 3), 1);
    // 香り
    const aroma = (dx, ph, len) => {
      const p = mod(t + ph, 24);
      part(() => {
        for (let i = 0; i < len; i++) {
          if (mod(i - p, 24) >= 18) continue;
          const y = sy - 9 - i;
          const x = sx + dx + Math.sin(i * 0.28 - t * TAU / 24 + ph) * 3.5;
          px(x, y, W); px(x + 1, y, W);
        }
      }, 1);
    };
    aroma(12, 0, 36);
    aroma(22, 9, 30);
    if (near > 0.25) aroma(31, 17, 24);
    spark(128, 40, 9 * pulse(t, 18, 22, 27, 33));
    spark(20, 66, 6 * pulse(t, 23, 27, 30, 35));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_tea_blender_sommelier_mono;
},
function(){
const ui_game_world_map_scroll_mono = (() => {
  // 折り目が開いて島々が現れる全体地図ボタンUI　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  // 島（u:0..3 の横位置, v:0..1 の縦位置）
  const isle = (u, v, cu, cv, ru, rv, seed) => {
    const a = (u - cu) / ru, b = (v - cv) / rv, q = Math.atan2(b, a);
    return Math.hypot(a, b) / (1 + 0.16 * Math.sin(q * 3 + seed) + 0.1 * Math.sin(q * 5 + seed * 2));
  };
  const ISLES = [[0.62, 0.3, 0.5, 0.18, 1], [1.48, 0.7, 0.52, 0.17, 3], [2.32, 0.33, 0.45, 0.18, 5], [0.48, 0.76, 0.26, 0.09, 2], [1.66, 0.2, 0.18, 0.07, 4], [2.6, 0.84, 0.16, 0.07, 6]];
  // 島の形は最初に一度だけ計算して表にする
  const GU = 160, GV = 110, field = new Float32Array((GU * 3 + 1) * (GV + 1));
  for (let j = 0; j <= GV; j++) {
    for (let i = 0; i <= GU * 3; i++) {
      let d = 9;
      for (const s of ISLES) d = Math.min(d, isle(i / GU, j / GV, s[0], s[1], s[2], s[3], s[4]));
      field[j * (GU * 3 + 1) + i] = d;
    }
  }
  const land = (u, v) => field[Math.round(v * GV) * (GU * 3 + 1) + Math.round(clamp(u / 3) * GU * 3)];
  function art(t) {
    const fold = 0.5 - 0.5 * Math.cos(t * TAU / 48);
    const w = Math.round(45 - fold * 6), sk = Math.round(8 + fold * 7);
    const left = 55 - w, right = 101 + w;
    const info = x => {
      if (x < 55) { const q = (x - left) / w; return [20 + sk * (1 - q), q, 0]; }
      if (x <= 101) { const q = (x - 55) / 46; return [20 + sk * q, 1 + q, 1]; }
      const q = (x - 101) / w; return [20 + sk * (1 - q), 2 + q, 2];
    };
    const H = 106;
    // 厚み
    part(() => {
      for (let x = left; x <= right; x++) { const y = Math.round(info(x)[0]); for (let j = y + 6; j <= y + H + 5; j++) px(x, j, D(0.8)); }
    }, 2);
    part(() => {
      for (let x = left; x <= right; x++) {
        const [top, u, k] = info(x), y0 = Math.round(top), shade = k === 1;
        for (let j = 0; j <= H; j++) {
          const v = j / H, y = y0 + j;
          let c;
          if (u < 0.13 || u > 2.87 || v < 0.055 || v > 0.945) c = dith(x, y) < (shade ? 0.3 : 0.05) ? K : W;
          else if (u < 0.17 || u > 2.83 || v < 0.075 || v > 0.925) c = K;
          else {
            const d = land(u, v);
            if (d < 0.78) c = shade ? (dith(x, y) < 0.3 ? K : W) : (mod(x, 6) === 0 && mod(y, 6) === 0 ? K : W);
            else if (d < 1.0) c = dith(x, y) < (shade ? 0.3 : 0.12) ? K : W;
            else if (d < 1.17) c = K;
            else if (d < 1.38) c = W;
            else {
              c = dith(x, y) < (shade ? 0.82 : 0.62) ? K : W;
              const wx = mod(x + (Math.floor(y / 9) % 2) * 9, 18);
              if (mod(y, 9) === (wx > 2 && wx < 6 ? 0 : 1) && wx < 9) c = W;
            }
          }
          px(x, y, c);
        }
      }
    }, 2);
    for (const x of [55, 101]) { const y = Math.round(info(x)[0]); line(x, y + 1, x, y + H - 1, K, 1); line(x + 1, y + 4, x + 1, y + H - 4, W, 1); line(x - 1, y + 2, x - 1, y + H - 2, D(0.5), 1); }
    const spot = (u, v) => {
      const x = Math.round(u < 1 ? left + u * w : u < 2 ? 55 + (u - 1) * 46 : 101 + (u - 2) * w);
      return [x, Math.round(info(x)[0] + v * H)];
    };
    // 航路
    const route = [[0.62, 0.36], [0.95, 0.52], [1.35, 0.46], [1.58, 0.62], [1.95, 0.57], [2.34, 0.36]].map(q => spot(q[0], q[1]));
    let n = 0;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i];
      const len = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let j = 0; j < len; j++, n++) {
        if (mod(n - t / 2, 8) < 4) {
          const x = a[0] + (b[0] - a[0]) * j / len, y = a[1] + (b[1] - a[1]) * j / len;
          part(() => rect(x - 1, y - 1, 3, 3, W), 1);
        }
      }
    }
    part(() => ell(route[0][0], route[0][1], 5, 5, W), 2);
    ell(route[0][0], route[0][1], 2, 2, K);
    // 木と山
    for (const [u, v] of [[0.38, 0.25], [0.84, 0.23], [1.22, 0.74], [2.62, 0.3]]) {
      const [x, y] = spot(u, v);
      part(() => { poly([[x - 5, y + 2], [x, y - 8], [x + 5, y + 2]], D(0.75)); rect(x - 1, y + 2, 2, 4, K); }, 1, W);
    }
    const [mx, my] = spot(1.72, 0.72);
    part(() => poly([[mx - 11, my + 7], [mx, my - 10], [mx + 11, my + 7]], hatch(3, 1, -1, 1)), 1);
    part(() => poly([[mx - 4, my - 3], [mx, my - 10], [mx + 4, my - 3], [mx + 1, my - 5], [mx - 1, my - 2]], W), 1);
    // 目的地
    const [cx, cy] = spot(2.3, 0.33);
    const beat = mod(t, 24);
    if (beat < 15) {
      const r = 9 + beat * 0.8;
      for (let a = 0; a < 48; a++) {
        if (beat > 8 && a % 4 > 1) continue;
        const x = cx + Math.cos(a * TAU / 48) * r, y = cy + Math.sin(a * TAU / 48) * r * 0.85;
        rect(x - 1, y - 1, 3, 3, K); px(x, y, W);
      }
    }
    const s = 7 + Math.round(3 * pulse(beat, 0, 4, 6, 13));
    part(() => { line(cx - s, cy - s, cx + s, cy + s, K, 5); line(cx + s, cy - s, cx - s, cy + s, K, 5); }, 2, W);
    // 方位盤
    const [rx, ry] = spot(2.42, 0.73);
    part(() => ell(rx, ry, 11, 11, W), 2);
    arc(rx, ry, 8, 8, 0, TAU, D(0.6));
    poly([[rx, ry - 11], [rx + 3, ry], [rx - 3, ry]], K);
    poly([[rx, ry + 11], [rx + 3, ry], [rx - 3, ry]], D(0.4));
    poly([[rx - 8, ry], [rx, ry - 2], [rx + 8, ry], [rx, ry + 2]], K);
    ell(rx, ry, 1.5, 1.5, W);
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_world_map_scroll_mono;
},
function(){
const airport_catering_lift_truck_mono = (() => {
  // 荷箱が高く昇降する空港の機内食運搬車　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  function wheel(x, a) {
    part(() => ell(x, 128, 13, 13, D(0.9)), 2);
    arc(x, 128, 10.5, 10.5, 3.4, 4.8, W, 1);
    part(() => ell(x, 128, 6, 6, ball(x - 1, 127, 8, 8, 0, 0.6)), 1);
    for (let k = 0; k < 4; k++) line(x, 128, x + Math.cos(a + k * TAU / 4) * 5, 128 + Math.sin(a + k * TAU / 4) * 5, K);
    ell(x, 128, 1.5, 1.5, W);
  }
  const truck = bake(() => {
    // シャシー
    part(() => rect(11, 108, 132, 14, cylv(108, 122, 0.45, 1)), 2);
    line(14, 110, 100, 110, W, 1);
    // 運転席
    part(() => poly([[104, 75], [127, 75], [137, 87], [144, 101], [144, 120], [104, 120]], grad(104, 75, 144, 122, 0, 0.35)), 2);
    part(() => poly([[111, 81], [125, 81], [136, 97], [111, 97]], grad(111, 81, 134, 99, 0.15, 0.8)), 2);
    path([[115, 84], [115, 92]], W, 2); path([[119, 84], [123, 89]], W, 2);
    line(107, 79, 107, 116, K); line(107, 101, 142, 101, K);
    rect(104, 103, 40, 4, hatch(3, 1, 1, 2));
    rect(113, 111, 8, 2, K);
    part(() => rect(139, 108, 5, 7, W), 1);
    part(() => rect(11, 111, 5, 7, hatch(2, 1, 1, 1)), 1);
    part(() => rect(141, 116, 5, 6, D(0.8)), 1);
  });
  function art(t) {
    const lift = Math.round(29 * (0.5 - 0.5 * Math.cos((t + 14) * TAU / 48)));
    const by = 93 - lift;
    // X字のシザーズ
    part(() => { rect(17, 103, 80, 6, D(0.7)); rect(17, by, 80, 5, D(0.7)); }, 2);
    const strut = (x0, y0, x1, y1) => {
      part(() => line(x0, y0, x1, y1, hatch(4, 1, 1, 2), 7), 2);
      line(x0, y0 - 2, x1, y1 - 2, W, 1);
    };
    strut(24, 105, 90, by + 4);
    strut(90, 105, 24, by + 4);
    const my = (109 + by) / 2;
    part(() => line(57, 106, 57, my, cyl(54, 60, 0, 0.8), 5), 2);
    for (const [x, y] of [[57, my], [24, 105], [90, 105], [24, by + 4], [90, by + 4]]) {
      part(() => ell(x, y, 4, 4, W), 2);
      ell(x, y, 1.3, 1.3, K);
    }
    // 荷箱
    const top = by - 49;
    part(() => poly([[10, top], [19, top - 7], [108, top - 7], [99, top]], D(0.12)), 2);
    part(() => poly([[99, top], [108, top - 7], [108, by - 7], [99, by]], D(0.55)), 2);
    part(() => rect(10, top, 90, 50, (x, y) => {
      const k = mod(x - 10, 11);
      if (y > by - 7) return dith(x, y) < 0.2 ? K : W;
      return k === 9 ? K : k === 10 ? W : k > 6 && dith(x, y) < 0.3 ? K : W;
    }), 2);
    rect(10, by - 15, 90, 7, hatch(3, 1, 1, 2));
    rect(10, by - 16, 90, 1, K); rect(10, by - 8, 90, 2, K);
    // 扉
    part(() => rect(16, top + 6, 21, 41, (x, y) => (mod(y, 6) === 0 ? K : W)), 2);
    rect(31, top + 27, 3, 6, K);
    // 機内食の印
    part(() => ell(68, top + 19, 15, 13, W), 2);
    part(() => { poly([[57, top + 23], [58, top + 17], [63, top + 12], [73, top + 12], [78, top + 17], [79, top + 23]], D(0.8)); }, 0);
    rect(55, top + 24, 27, 3, K);
    ell(68, top + 10, 2, 2, K);
    path(arcPts(68, top + 23, 7, 8, 3.6, 4.5), W, 2);
    // 前の渡し板と手すり
    part(() => rect(100, by - 1, 15, 4, hatch(3, 1, -1, 2)), 1);
    path([[102, by - 14], [114, by - 14], [114, by - 2]], K, 2);
    line(108, by - 13, 108, by - 2, K);
    stamp(truck);
    // 回転灯
    const spin = mod(t, 12) / 12 * TAU;
    part(() => rrect(113, 66, 11, 10, 4, (x, y) => (Math.cos(spin + (x - 118) * 0.45) > 0.25 ? W : D(0.65)(x, y))), 2);
    if (Math.sin(spin) > -0.3) {
      const s = Math.cos(spin) > 0 ? 1 : -1;
      for (const a of [-0.6, 0, 0.6]) line(118 + s * 9, 70 + a * 6, 118 + s * 15, 70 + a * 11, K, 2);
    }
    wheel(33, t * TAU / 24);
    wheel(61, t * TAU / 24 + 1);
    wheel(123, t * TAU / 24 + 2);
    spark(17, top + 3, 7 * pulse(t, 4, 8, 11, 17));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_catering_lift_truck_mono;
},
function(){
const bamboo_silk_weaving_hut_mono = (() => {
  // 軒先に色鮮やかな反物を干す高床の機織り小屋　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const bambooV = (x, y0, y1) => {
    part(() => rect(x, y0, 8, y1 - y0, cyl(x, x + 8, 0, 0.9)), 2);
    for (let y = y0 + 9; y < y1 - 3; y += 14) { rect(x - 1, y, 10, 2, K); rect(x, y + 2, 8, 1, W); }
  };
  const hut = bake(() => {
    // 高床の支柱と筋交い
    for (const x of [24, 66, 112]) bambooV(x, 100, 144);
    line(32, 108, 66, 134, D(0.6), 3); line(75, 134, 111, 108, D(0.6), 3);
    // 室内の壁と機織り機
    part(() => rect(27, 55, 102, 42, (x, y) => (mod(x, 8) === 0 ? K : dith(x, y) < (y < 67 ? 0.9 : 0.65) ? K : W)), 2);
    part(() => { rect(50, 66, 5, 31, W); rect(98, 66, 5, 31, W); rect(48, 64, 57, 5, W); rect(50, 86, 53, 5, D(0.2)); }, 2);
    for (let x = 58; x < 97; x += 4) line(x, 70, x, 85, W);
    part(() => rect(56, 80, 42, 6, hatch(4, 1, 1, 2)), 1);
    // 側柱
    bambooV(21, 54, 100); bambooV(127, 54, 100);
    // 茅葺き屋根
    const roof = [[66, 14], [90, 14], [118, 30], [146, 60], [10, 60], [38, 30]];
    part(() => poly(roof, (x, y) => {
      const row = Math.floor((y - 14) / 12), e = mod(y - 14, 12);
      const s = mod(x * 2 + Math.floor((x - 78) * (y - 14) / 90) * 3 + row * 5, 7);
      if (e === 11) return K;
      if (e > 8) return s < 4 ? K : W;
      if (s === 0) return K;
      const d = 0.08 + Math.max(0, x - 86) / 110 + (e > 5 ? 0.18 : 0);
      return dith(x, y) < d ? K : W;
    }), 2);
    for (let x = 12; x < 146; x += 5) { const l = 5 + mod(x * 7, 4); part(() => line(x, 59, x - (x < 78 ? 1 : -1), 59 + l, x > 90 ? D(0.45) : W, 3), 1); }
    part(() => rrect(61, 9, 34, 8, 3, cylv(9, 17, 0, 0.9)), 2);
    for (let x = 67; x < 92; x += 8) rect(x, 9, 2, 8, K);
    // 床
    part(() => rect(12, 97, 132, 10, cylv(97, 107, 0.1, 0.95)), 2);
    for (let x = 30; x < 140; x += 24) rect(x, 97, 2, 10, K);
    // 手すり
    part(() => { rect(13, 80, 130, 5, cylv(80, 85, 0, 0.8)); for (const x of [15, 44, 74, 106, 138]) rect(x, 80, 4, 19, W); }, 2);
  });
  function cloth(x, w, style, ph, len, t) {
    const pts = [], back = [];
    const off0 = k => Math.sin(k * 4.4 - t * TAU / 24 + ph) * 5 * k + 2 * k * k;
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, y = 82 + k * len;
      pts.push([x + off0(k), y]);
      back.push([x + w + off0(k) + Math.sin(k * 6 - t * TAU / 24 + ph) * 1.5 * k, y]);
    }
    part(() => {
      poly(pts.concat(back.slice().reverse()), (i, j) => {
        const k = clamp((j - 82) / len), u = i - x - off0(k);
        const wv = Math.cos(k * 4.4 - t * TAU / 24 + ph);
        if (style === 0) {
          if (j > 82 + len - 12 && mod(j, 4) < 2) return W;
          return dith(i, j) < 0.82 + wv * 0.18 ? K : W;
        }
        if (style === 1) {
          const q = Math.abs(mod(u, 10) - 5) + Math.abs(mod(j - k * 3, 10) - 5);
          if (q < 3) return K;
          return dith(i, j) < wv * 0.3 ? K : W;
        }
        if (mod(j - Math.round(off0(k) * 0.4), 9) < 4) return dith(i, j) < 0.75 ? K : W;
        return dith(i, j) < wv * 0.28 ? K : W;
      });
    }, 2);
    path(pts.map(p => [p[0] + 2, p[1]]), W, 1);
    const e = pts[16], f = back[16];
    for (let i = 1; i < 6; i++) { const sx = e[0] + (f[0] - e[0]) * i / 6; line(sx, e[1] + 1, sx, e[1] + 5, K); }
    part(() => rrect(x - 2, 78, w + 5, 8, 3, style === 0 ? D(0.75) : W), 1);
  }
  function art(t) {
    stamp(hut);
    const shuttle = 60 + Math.round((0.5 - 0.5 * Math.cos(t * TAU / 24)) * 28);
    part(() => ell(shuttle + 4, 75, 7, 3, W), 2);
    cloth(25, 20, 0, 0, 48, t);
    cloth(63, 22, 1, 1.9, 52, t);
    cloth(105, 20, 2, 3.8, 45, t);
    // 吊り灯籠
    const lx = 118 + Math.round(wave(t, 24) * 2);
    line(118, 61, lx, 68, K);
    part(() => ell(lx, 74, 6, 7, ball(lx - 1, 73, 9, 9, 0, 0.5)), 2, K);
    rect(lx - 3, 66, 7, 2, K); rect(lx - 3, 80, 7, 2, K); line(lx, 68, lx, 79, D(0.6));
    spark(27, 22, 8 * pulse(t, 8, 12, 16, 23));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_silk_weaving_hut_mono;
},
function(){
const bee_honeycomb_gauntlet_mono = (() => {
  // 六角の蜂の巣模様が黄金に輝く蜜蜂の籠手　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const iron = (x0, x1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (u > 0.16 && u < 0.27) return dith(x, y) < 0.15 ? K : W;
    return dith(x, y) < (u < 0.45 ? 0.68 : u > 0.88 ? 0.6 : 0.9) ? K : W;
  };
  const gold = (x0, y0, x1, y1) => grad(x0, y0, x1, y1, 0, 0.5);
  const hexPts = (x, y, r) => {
    const p = [];
    for (let i = 0; i < 6; i++) p.push([x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r]);
    return p;
  };
  const HR = 8.5;
  function honey(region, beat) {
    const xs = region.map(p => p[0]), ys = region.map(p => p[1]);
    const lo = Math.min(...xs) - HR, hi = Math.max(...xs) + HR, top = Math.min(...ys) - HR, bot = Math.max(...ys) + HR;
    part(() => {
      poly(region, (x, y) => (dith(x, y) < 0.9 - beat * 0.9 ? K : W));
      on(() => {
        for (let c = -1; c < 11; c++) {
          for (let r = -1; r < 12; r++) {
            const x = 20 + c * HR * 1.62, y = 30 + r * HR * 1.86 + (c % 2 ? HR * 0.93 : 0);
            if (x < lo || x > hi || y < top || y > bot) continue;
            const p = hexPts(x, y, HR - 0.8);
            poly(p, ball(x - 2, y - 2, HR * 1.4, HR * 1.4, 0, 0.55));
            line(p[3][0] + 2, p[3][1] - 1, p[4][0] + 1, p[4][1] + 1, W, 2);
          }
        }
      });
    }, 2);
  }
  const fingers = [[31, 27], [51, 18], [72, 18], [93, 26]];
  function art(t) {
    const beat = 0.5 - 0.5 * Math.cos(t * TAU / 24);
    // 指
    fingers.forEach(([x, y]) => {
      part(() => rrect(x, y, 20, 66 - y, 8, iron(x, x + 20)), 2);
      part(() => poly([[x + 2, y + 9], [x + 10, y + 3], [x + 18, y + 9], [x + 18, y + 19], [x + 10, y + 24], [x + 2, y + 19]], gold(x, y, x + 20, y + 24)), 2);
      line(x + 4, y + 10, x + 10, y + 6, W, 2);
      rect(x + 7, y + 11, 6, 6, K); rect(x + 8, y + 12, 4, 4, beat > 0.5 ? W : D(0.5));
      rect(x + 1, y + 29, 18, 3, K); rect(x + 2, y + 32, 16, 1, W);
    });
    // 手の甲
    part(() => poly([[30, 58], [114, 58], [117, 82], [102, 101], [45, 101], [31, 82]], iron(28, 120)), 2);
    honey([[37, 64], [108, 64], [110, 81], [98, 95], [49, 95], [37, 81]], beat);
    // ナックル帯
    part(() => rect(28, 55, 89, 10, gold(28, 55, 117, 66)), 2);
    for (let x = 36; x < 114; x += 16) { ell(x + 4, 60, 2.5, 2.5, K); px(x + 3, 59, W); }
    // 手首の覆い
    part(() => poly([[44, 108], [104, 108], [121, 144], [27, 144]], iron(27, 121)), 2);
    honey([[50, 114], [98, 114], [108, 136], [40, 136]], 1 - beat);
    part(() => poly([[31, 136], [117, 136], [121, 144], [27, 144]], gold(31, 136, 121, 144)), 2);
    part(() => rrect(39, 99, 69, 12, 4, gold(39, 99, 108, 111)), 2);
    for (let x = 46; x < 104; x += 11) { rect(x, 103, 4, 4, K); px(x, 103, W); }
    // 親指
    part(() => poly([[111, 59], [125, 64], [134, 80], [130, 98], [111, 108], [95, 105], [94, 93], [113, 87], [117, 74]], iron(94, 138)), 2);
    part(() => poly([[115, 68], [125, 70], [130, 82], [120, 84]], gold(115, 68, 130, 85)), 2);
    line(112, 89, 118, 104, K, 2); line(115, 89, 121, 103, W, 1);
    // 漏れ出す琥珀の光
    if (beat > 0.4) {
      const d = (beat - 0.4) * 12;
      for (const [x, y, dx, dy] of [[24, 72, -1, -0.2], [27, 94, -1, 0.3], [33, 117, -1, 0.2], [119, 118, 1, 0.1], [128, 50, 0.8, -0.8], [25, 50, -0.8, -0.7]]) {
        part(() => line(x + dx * d * 0.6, y + dy * d * 0.6, x + dx * (d * 1.4 + 3), y + dy * (d * 1.4 + 3), W, 2), 1);
      }
    }
    // 蜜蜂
    const a = t * TAU / 48;
    const bx = Math.round(23 + Math.cos(a) * 6), by = Math.round(112 - 6 * Math.sin(a * 2));
    const flap = t % 4 < 2 ? 0 : 3;
    part(() => { ell(bx - 2, by - 8 + flap, 4, 6 - flap, W, -0.4); ell(bx + 6, by - 8 + flap, 4, 5 - flap, D(0.1), 0.4); }, 1);
    part(() => ell(bx + 1, by, 10, 7, (x) => (mod(x - bx + 1, 8) < 4 ? K : W)), 2);
    part(() => ell(bx - 8, by - 1, 4, 5, K), 1, W);
    px(bx - 9, by - 3, W); px(bx - 10, by - 3, W);
    line(bx + 11, by, bx + 14, by + 1, K);
    spark(40, 30, 8 * pulse(t, 4, 8, 11, 18));
    spark(129, 74, 8 * pulse(t, 26, 30, 33, 40));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bee_honeycomb_gauntlet_mono;
},
function(){
const corkscrew_hazel_branch_mono = (() => {
  // くるくると螺旋状にうねる不思議な雲竜ハシバミ枝　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  // 制御点を通る曲線を細かく刻む
  function curve(p) {
    const out = [];
    for (let k = 0; k < p.length - 1; k++) {
      const a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], e = p[Math.min(p.length - 1, k + 2)];
      for (let i = 0; i < 16; i++) {
        const s = i / 16, s2 = s * s, s3 = s2 * s;
        const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * s2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * s3);
        out.push([f(0), f(1)]);
      }
    }
    return out;
  }
  // 螺旋の交差が分かるよう、古い部分の上を通るときだけ縁取りを乗せる
  function limb(pts, r0, r1) {
    const owner = new Int16Array(N * N).fill(-999);
    part(() => {
      pts.forEach(([x, y], i) => {
        const r = r0 + (r1 - r0) * i / pts.length;
        for (let Y = Math.floor(y - r - 3); Y <= y + r + 3; Y++) {
          for (let X = Math.floor(x - r - 3); X <= x + r + 3; X++) {
            const d = Math.hypot(X - x, Y - y), o = Y * N + X;
            if (d <= r) {
              const l = ((x - X) * 0.55 + (y - Y) * 0.83) / r;
              const band = mod(i + Math.round((X - Y) * 0.5), 13) === 0;
              px(X, Y, l > 0.25 && l < 0.62 ? (band ? K : W) : dith(X, Y) < (l > 0 ? 0.48 : 0.82) ? K : W);
              owner[o] = i;
            } else if (d <= r + 2 && i - owner[o] > 26) px(X, Y, K);
          }
        }
      });
    }, 2);
  }
  const trunk = curve([[22, 130], [36, 116], [55, 115], [66, 102], [59, 89], [45, 90], [42, 102], [53, 108], [70, 99], [78, 83], [90, 76], [104, 74], [112, 62], [105, 50], [92, 53], [93, 66], [106, 66], [119, 52], [118, 36], [132, 24]]);
  const armL = curve([[72, 95], [62, 78], [46, 74], [34, 63], [37, 49], [50, 46], [56, 57], [47, 65], [33, 56], [31, 39], [40, 28], [30, 18]]);
  const armR = curve([[84, 79], [96, 90], [110, 86], [123, 90], [125, 103], [114, 108], [108, 99], [116, 91], [131, 94], [139, 108]]);
  function bud(x, y, dx, dy) {
    part(() => ell(x + dx * 4, y + dy * 4, 5.5, 3.4, ball(x + dx * 3, y + dy * 3, 7, 6, 0, 0.7), Math.atan2(dy, dx)), 2);
    line(x + dx * 2, y + dy * 2, x + dx * 8, y + dy * 8, K);
  }
  const wood = bake(() => {
    limb(armL, 4.4, 2.2); limb(armR, 4.4, 2.2); limb(trunk, 7, 3.2);
    part(() => ell(22, 130, 7, 7, W), 2);
    arc(22, 130, 4, 4, 0, TAU, K); px(22, 130, K);
    for (const [p, dx, dy] of [[armL[armL.length - 1], -0.8, -0.6], [armR[armR.length - 1], 0.45, 0.9], [trunk[trunk.length - 1], 0.85, -0.5], [trunk[18], -0.6, -0.8], [armL[52], -0.95, -0.2], [trunk[178], 0.95, -0.2], [armL[172], 0.8, -0.6]]) bud(p[0], p[1], dx, dy);
  });
  function catkin(x, y, len, ph, t) {
    const sw = Math.sin(t * TAU / 24 + ph);
    const at = q => [x + sw * 7 * q * q + Math.sin(t * TAU / 24 + ph - q * 2.5) * 2 * q, y + 4 + q * len];
    const rad = q => (q < 0.12 ? 2 + q * 16 : 4 - Math.max(0, q - 0.6) * 5);
    line(x, y - 2, ...at(0.04), K, 2);
    part(() => {
      for (let i = 0; i <= len; i++) {
        const q = i / len, p = at(q), r = rad(q) + (mod(i, 5) < 2 ? 0.8 : 0);
        const x0 = Math.round(p[0] - r), x1 = Math.round(p[0] + r);
        for (let a = x0; a <= x1; a++) {
          const row = mod(i + Math.abs(a - Math.round(p[0])), 5);
          px(a, p[1], row === 0 ? D(0.8) : a > p[0] + r * 0.3 ? D(0.35) : W);
        }
      }
    }, 2);
  }
  function art(t) {
    stamp(wood);
    [[armL, 30, 34, 0], [trunk, 44, 20, 1.7], [trunk, 158, 48, 3.4], [armR, 36, 34, 4.6]].forEach(([b, i, len, ph]) => {
      catkin(Math.round(b[i][0]), Math.round(b[i][1]) + 3, len, ph, t);
    });
    [[60, 20, 0], [82, 122, 17], [18, 72, 33]].forEach(([x, y, ph]) => {
      const p = mod(t + ph, 48);
      if (p >= 28) return;
      const a = x + p * 0.55, b = y + Math.sin(p * TAU / 24) * 4 + p * 0.2;
      part(() => { rect(a, b, 3, 3, W); }, 1);
      part(() => rect(a - 6, b + 5, 2, 2, W), 1);
    });
    spark(103, 20, 8 * pulse(t, 14, 18, 22, 29));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corkscrew_hazel_branch_mono;
},
function(){
const bookbinder_awl_cradle_mono = (() => {
  // 紙束をV字に支えて穴を刺す製本用V字台　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  // 溝は手前の断面(V)を右奥へ押し出した形。s=奥行き(0手前→1奥)
  const AX = 44, AY = -28;
  const P = (x, y, s) => [x + AX * s, y + AY * s];
  const wood = (base, slope, gap) => (x, y) => {
    const g = mod(Math.round(y - x * slope + Math.sin(x / 8) * 2), gap);
    if (g === 0 && mod(x, 31) < 23) return K;
    return dith(x, y) < base ? K : W;
  };
  const cradle = bake(() => {
    const endPlate = (s, base) => {
      part(() => poly([P(12, 76, s), P(23, 76, s), P(56, 111, s), P(89, 76, s), P(100, 76, s), P(93, 141, s), P(19, 141, s)], wood(base, 0.02, 9)), 2);
    };
    endPlate(1, 0.6);
    // 内側の2面
    part(() => poly([P(17, 73, 0), P(17, 73, 1), P(56, 114, 1), P(56, 114, 0)], wood(0.5, -0.64, 8)), 2);
    part(() => poly([P(56, 114, 0), P(56, 114, 1), P(95, 73, 1), P(95, 73, 0)], wood(0.1, -0.64, 8)), 2);
    endPlate(0, 0.14);
    // 端板の縁と木口
    for (const [x0, x1] of [[13, 22], [90, 99]]) line(x0, 77, x1, 77, W, 2);
    path([[23, 77], [56, 112], [89, 77]], D(0.5), 2);
    for (const [x, y] of [[30, 126], [82, 126]]) { ell(x, y, 4, 4, K); ell(x, y, 2, 2, D(0.3)); px(x - 1, y - 1, W); }
    line(24, 134, 88, 134, D(0.6), 2);
    // 二つ折りの紙束
    const s0 = 0.1, s1 = 0.86;
    part(() => poly([P(26, 68, s0), P(26, 68, s1), P(56, 100, s1), P(56, 100, s0)], grad(40, 50, 80, 100, 0.02, 0.3)), 2);
    part(() => poly([P(56, 100, s0), P(56, 100, s1), P(86, 68, s1), P(86, 68, s0)], (x, y) => (dith(x, y) < 0.02 ? K : W)), 2);
    // 手前の小口：重なった紙の層
    part(() => poly([P(26, 68, s0), P(56, 100, s0), P(86, 68, s0), P(90, 74, s0), P(56, 110, s0), P(22, 74, s0)], W), 2);
    for (const k of [2.6, 5.2, 7.8]) path([P(26 - k * 0.4, 68 + k * 0.65, s0), P(56, 100 + k, s0), P(86 + k * 0.4, 68 + k * 0.65, s0)], D(0.75), 1);
    line(...P(56, 100, s0), ...P(56, 100, s1), K, 2);
    line(...P(54, 97, s0), ...P(54, 97, s1), D(0.4), 2);
    for (const off of [8, 15, 22]) {
      line(...P(56 - off, 100 - off * 1.07, 0.24), ...P(56 - off, 100 - off * 1.07, 0.7), D(0.45));
      line(...P(56 + off, 100 - off * 1.07, 0.24), ...P(56 + off, 100 - off * 1.07, 0.7), D(0.3));
    }
  });
  const holes = [0.28, 0.48, 0.68].map(s => P(56, 100, s));
  function art(t) {
    const down = pulse(t, 9, 18, 24, 35);
    const ax = Math.round(holes[1][0]), hy = Math.round(holes[1][1]);
    const tip = Math.round(hy - 29 + 29 * down * down);
    stamp(cradle);
    holes.forEach(([x, y], k) => {
      if (k !== 1 || (t >= 18 && t < 44)) { ell(x, y, 2, 2, K); px(x + 2, y + 2, W); }
    });
    // かがり糸
    const sw = Math.round(wave(t, 24) * 3);
    const thread = bez(holes[2], [112, 56], [132, 74 + sw], [128 + sw, 114]);
    part(() => path(thread, D(0.7), 2), 1, W);
    // 目打ち
    part(() => poly([[ax - 2, tip - 18], [ax + 3, tip - 18], [ax + 2, tip - 7], [ax + 1, tip], [ax, tip], [ax - 1, tip - 7]], (x, y) => (x < ax + 1 ? W : D(0.55)(x, y))), 2);
    part(() => rrect(ax - 4, tip - 24, 10, 7, 2, cyl(ax - 4, ax + 6, 0, 0.9)), 2);
    part(() => poly([[ax - 2, tip - 24], [ax + 3, tip - 24], [ax + 9, tip - 31], [ax + 9, tip - 38], [ax + 4, tip - 43], [ax - 3, tip - 43], [ax - 8, tip - 38], [ax - 8, tip - 31]], ball(ax - 2, tip - 36, 12, 13, 0.15, 0.95)), 2);
    arc(ax, tip - 34, 6, 6, 3.3, 4.4, W, 2);
    if (t >= 18 && t < 26) {
      const d = (t - 17) * 1.3;
      for (const [dx, dy] of [[-1, -0.4], [1, -0.4], [-0.9, 0.35], [0.9, 0.35]]) {
        part(() => line(ax + dx * (7 + d), hy + dy * (7 + d), ax + dx * (12 + d), hy + dy * (12 + d), K, 2), 1, W);
      }
    }
    spark(128, 20, 9 * pulse(t, 32, 36, 40, 46));
    spark(27, 40, 8 * pulse(t, 2, 5, 8, 14));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bookbinder_awl_cradle_mono;
},
function(){
const bumper_boat_pool_mono = (() => {
  // 水面で弾み合う丸いバンパーボート　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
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
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const pool = bake(() => {
    part(() => ell(78, 112, 68, 31, D(0.35)), 2);
    on(() => {
      ell(78, 116, 62, 25, D(0.5));
      arc(78, 112, 62, 26, 3.5, 4.4, W, 2);
    });
  });
  const tube = (x, y) => {
    const u = (x - 66) / 66, v = (y - 82) / 42;
    return dith(x, y) < 0.04 + clamp(u * 0.5 + v * 0.62 - 0.1) * 0.8 ? K : W;
  };
  function art(t) {
    const hop = Math.max(0, Math.sin(t * TAU / 24));
    const dy = -Math.round(hop * 9);
    const dx = Math.round(Math.sin(t * TAU / 48) * 4);
    const yaw = Math.round(Math.cos(t * TAU / 48) * 6);
    stamp(pool);
    // 波紋
    const ring = mod(t, 24) / 24;
    for (let a = 0; a < 180; a++) {
      if (mod(a + t * 2, 30) < 11) continue;
      const q = a * TAU / 180;
      const x = 78 + Math.cos(q) * (52 + ring * 12), y = 114 + Math.sin(q) * (19 + ring * 8);
      px(x, y, W); px(x, y + 1, W);
      px(x, y + 2, K);
    }
    ell(78 + dx, 120, 43 + dy, 12 + dy / 3, D(0.85));
    off(dx, dy, () => {
      // 旗ざお
      part(() => line(114 + yaw, 90, 114 + yaw, 29, W, 3), 1);
      part(() => {
        for (let i = 0; i < 20; i++) {
          const d = Math.round(Math.sin(i * 0.4 - t * TAU / 12) * (i / 8));
          for (let j = 0; j < 17 - Math.floor(i * 0.75); j++) px(117 + yaw + i, 30 + j + Math.floor(i * 0.3) + d, j > 4 && j < 8 ? W : D(0.8));
        }
      }, 2);
      part(() => ell(115 + yaw, 27, 3, 3, W), 1);
      // 奥側の浮き輪
      part(() => ell(78, 96, 56, 23, tube), 2);
      part(() => ell(78, 92, 40, 13, D(0.88)), 2);
      // 操縦者
      const bx = 70 - yaw;
      part(() => poly([[bx - 15, 96], [bx - 12, 74], [bx - 4, 68], [bx + 8, 68], [bx + 15, 76], [bx + 17, 96]], hatch(4, 1, 1, 2)), 2);
      part(() => rrect(bx - 8, 72, 19, 26, 6, ball(bx - 4, 78, 18, 24, 0, 0.55)), 1);
      rect(bx - 6, 83, 15, 3, K);
      part(() => ell(bx + 1, 52, 18, 17, ball(bx - 5, 46, 30, 30, -0.2, 0.45)), 2);
      part(() => poly([[bx - 18, 51], [bx - 15, 39], [bx - 5, 33], [bx + 8, 33], [bx + 18, 41], [bx + 20, 52], [bx + 12, 45], [bx + 5, 47], [bx + 1, 42], [bx - 8, 47], [bx - 13, 45]], D(0.88)), 2);
      arc(bx - 1, 49, 13, 12, 3.7, 4.6, W, 2);
      for (const ex of [bx - 6, bx + 8]) {
        if (hop > 0.6) path([[ex - 3, 55], [ex, 52], [ex + 3, 55]], K, 2);
        else { ell(ex, 54, 2, 3, K); px(ex - 1, 52, W); }
      }
      for (const ex of [bx - 11, bx + 13]) for (let i = 0; i < 3; i++) px(ex + i * 2 - 2, 60, K);
      if (hop > 0.6) part(() => poly([[bx - 3, 60], [bx + 6, 60], [bx + 3, 65], [bx, 65]], K), 0);
      else path(arcPts(bx + 1, 59, 4, 3.5, 0.5, 2.6), K, 2);
      // 船体
      const hull = [[37, 89], [45, 82], [56, 86], [72, 90], [96, 90], [109, 82], [118, 90], [112, 106], [96, 112], [58, 112], [42, 104]];
      part(() => poly(hull, hatch(3, 1, 1, 2)), 2);
      on(() => poly([[37, 100], [118, 100], [112, 112], [42, 112]], D(0.8)));
      path([[39, 89], [46, 84], [56, 88], [72, 92], [96, 92], [109, 84], [116, 90]], W, 2);
      // ハンドル
      const wx = 77 - yaw * 0.5, turn = Math.sin(t * TAU / 24) * 0.6;
      part(() => {
        path(arcPts(wx, 87, 14, 9, 0, TAU, 28), W, 3);
        line(wx - Math.cos(turn) * 13, 87 - Math.sin(turn) * 8, wx + Math.cos(turn) * 13, 87 + Math.sin(turn) * 8, W, 2);
        ell(wx, 87, 4, 3, W);
      }, 1);
      px(wx, 87, K);
      for (const s of [-1, 1]) {
        const hx = wx + s * 13 * Math.cos(turn * 0.6), hy = 87 + s * 13 * Math.sin(turn * 0.6);
        part(() => ell(hx, hy, 4.5, 4.5, ball(hx - 1, hy - 1, 6, 6, 0, 0.4)), 2);
      }
      // 手前側の浮き輪
      const near = arcPts(78, 96, 49, 19, 0, Math.PI, 30);
      part(() => { for (const p of near) ell(p[0], p[1], 9, 10, tube); }, 2);
      path(arcPts(78, 91, 49, 19, 1.75, 2.85, 14), W, 3);
      for (const a of [0.5, 1.57, 2.64]) {
        const x = 78 + Math.cos(a) * 49, y = 96 + Math.sin(a) * 19;
        path([[x - Math.cos(a) * 3, y - 9], [x, y], [x - Math.cos(a) * 2, y + 8]], D(0.7), 2);
      }
      part(() => ell(78, 115, 10, 6, W), 2);
      ell(78, 115, 6, 3, D(0.85)); px(76, 114, W);
    });
    // 水しぶき
    const s = mod(t, 24) - 11;
    if (s >= 0 && s < 12) {
      for (const [x, y, vx, vy] of [[20, 112, -0.7, -3.6], [28, 123, -0.9, -2.4], [135, 112, 0.7, -3.6], [128, 123, 0.9, -2.4], [16, 104, -0.3, -4.2], [140, 103, 0.3, -4.2]]) {
        const qx = x + vx * s, qy = y + vy * s + s * s * 0.3;
        const r = s < 7 ? 3 : 2;
        part(() => { ell(qx, qy, r, r, W); poly([[qx - r + 1, qy - 1], [qx - vx, qy - r - 3], [qx + r - 1, qy - 1]], W); }, 1);
      }
    }
    part(() => { for (let x = 36; x <= 120; x++) { const y = 137 + Math.round(Math.sin(x * 0.28 - t * TAU / 12) * 2); px(x, y, W); px(x, y + 1, W); } }, 1);
    spark(30, 44, 8 * pulse(t, 3, 7, 10, 16));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bumper_boat_pool_mono;
}
]);
