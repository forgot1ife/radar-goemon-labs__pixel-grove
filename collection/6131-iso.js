window.pixelBatch("6131-iso",[
function(){
const soil_layers_jar_iso = (() => {
  // 土の粒の沈降びん　12fps・48コマ
  const S = 84, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 2;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1f3350"), W = C("#ffffff");
  const A1 = C("#d6f2fa"), A2 = C("#a8dcee"), A3 = C("#70b4d4");
  const M = [C("#4a2a20"), C("#6e4230"), C("#8e5c3c")], S1 = [C("#c48c44"), C("#e8bc6c"), C("#fadc98")], Pb = [C("#56506a"), C("#86809a"), C("#bcb8ca")];
  const R0 = C("#ff9a70"), R1 = C("#e05a44"), R2 = C("#a03034");
  return f => {
    layer("jar", () => {
      ell(40, 68, 26, 6, C("#c4cade"));
      part(OL, 1, () => {
        cyl(40, 62, 22, 42, A1, [A3, A2, A1]);
        for (let x = 18; x <= 62; x++) {
          const u = (x - 40) / 22.4, yb = Math.round(62 + 11 * Math.sqrt(Math.max(0, 1 - u * u)));
          const s = u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0;
          for (let y = yb - 24; y <= yb; y++) {
            const lv = yb - y + (hash(x, 3) < 0.3 ? 1 : 0);
            if (lv <= 7) put(x, y, Pb[0]);
            else if (lv <= 15) put(x, y, hash(x, y) < 0.18 ? S1[Math.max(0, s - 1)] : S1[s]);
            else if (lv <= 23) put(x, y, hash(x, y) < 0.2 ? M[Math.min(2, s + 1)] : M[s]);
          }
        }
      });
      for (const [x, y, r, i] of [[24, 63, 3, 2], [31, 68, 3, 1], [39, 70, 4, 2], [48, 69, 3, 1], [56, 64, 3, 0], [30, 64, 2, 0], [46, 65, 3, 2], [54, 68, 2, 1]]) {
        part(OL, 0.6, () => ell(x, y, r, r - 1, Pb[i])); put(x - 1, y - 1, W);
      }
      part(OL, 1, () => cyl(40, 19, 17, 6, R0, [R2, R1, R0]));
      ell(40, 13, 12, 5, R1); ell(40, 12, 11, 4, R0);
      for (let x = 25; x < 58; x += 5) line(x, 14 + Math.round(9 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 18) ** 2))) - 6, x, 14 + Math.round(9 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 18) ** 2))) - 1, 1, R2);
    });
    for (let x = 19; x <= 61; x++) {
      const u = (x - 40) / 22, y = 25 + Math.round(10 * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(x * 0.4 + f * TAU / 16));
      put(x, y, W);
    }
    const calm = 1 - ease(seg(f, 30, 44)) * 0.6 * (1 - seg(f, 44, 48));
    for (let i = 0; i < 24; i++) {
      const y = 37 + ((hash(i, 3) * 15 + f * 15 * (1 + (i % 2)) / 48) % 15);
      const x = 23 + hash(i, 7) * 34 + Math.sin(f * TAU / 24 + i) * 2.5 * calm;
      if (hash(i, 11) > calm + 0.1) continue;
      const c = [M[1], S1[0], Pb[1]][i % 3];
      put(x, y, c); if (i % 4 === 0) { put(x + 1, y, c); put(x, y + 1, c); }
    }
    line(22, 24, 22, 45, 2, W); line(22, 49, 22, 50, 2, W); line(27, 31, 27, 37, 1, W);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soil_layers_jar_iso;
},
function(){
const document_camera_iso = (() => {
  // 書画カメラスタンド　12fps・36コマ
  const S = 84, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 4; y += 1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1c2040"), W = C("#fffefd"), W2 = C("#d4daea"), W3 = C("#9aa4c0"), D = C("#4a506e");
  const M0 = C("#b4bdd6"), M1 = C("#737e9e"), Y0 = C("#fff6b0"), Y1 = C("#ffd658"), Bl = C("#3f86e8"), Cy = C("#9fe4ff"), R = C("#ef5b5b"), G = C("#4cba72");
  const P = iso(40, 40);
  return f => {
    part(OL, 1, () => box(P, 2, 8, 0, 34, 28, 2, W, W2, W3));
    const Q = (u, v) => P(u, v, 2);
    poly([Q(9, 31), Q(18, 31), Q(14, 24)], G);
    line(...Q(20, 14), ...Q(32, 14), 1, Bl); line(...Q(20, 18), ...Q(28, 18), 1, D); line(...Q(22, 22), ...Q(32, 22), 1, R);
    poly([Q(24, 26), Q(31, 26), Q(31, 31), Q(24, 31)], C("#ffb03a"));
    for (let y = 33; y < 62; y++) {
      const q = (y - 33) / 29, a = 44 - q * 16, b = 54 + q * 8;
      for (let x = Math.ceil(a); x <= b; x++) {
        const edge = x < a + 1 || x > b - 1;
        if (edge ? y % 2 === 0 : (x + y * 3) % 7 === 0 && (y + 36 - f) % 9 < 5) put(x, y, edge ? Y1 : Y0);
      }
    }
    part(OL, 1, () => box(iso(16, 40), 0, 0, 0, 13, 13, 6, W, W2, W3));
    const bp = iso(16, 40)(6, 13, 3); rect(bp[0], bp[1] - 1, 2, 2, f % 12 < 6 ? G : D); rect(bp[0] - 4, bp[1] - 3, 2, 2, Bl);
    const neck = bez([16, 41], [6, 24], [18, 4], [44, 18], 28);
    part(OL, 1, () => path(neck, 5, M1));
    path(neck.map(p => [p[0] - 1, p[1] - 1]), 1, W);
    for (let i = 3; i < 26; i += 3) ell(neck[i][0], neck[i][1], 2, 1, D);
    part(OL, 1, () => box(iso(46, 13), 0, 0, 0, 18, 12, 8, W, W2, W3));
    part(OL, 1, () => cyl(49, 30, 7, 3, D, [OL, D, M1]));
    ell(49, 31, 5, 2, Bl);
    const a = f * TAU / 36;
    spark(49 + Math.cos(a) * 6, 30 + Math.sin(a) * 2.6, 2, Cy, W);
    const led = iso(46, 13)(18, 6, 4); rect(led[0] - 1, led[1], 2, 2, f % 36 < 18 ? R : D);
    if (f % 36 >= 20 && f % 36 < 30) spark(70, 16, 3, Y1, W);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return document_camera_iso;
},
function(){
const tactile_map_board_iso = (() => {
  // 触れる点字案内板　12fps・48コマ
  const S = 80, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#2a1d2c"), W = C("#ffffff");
  const Br0 = C("#f4d488"), Br1 = C("#cc9a48"), Br2 = C("#946430"), Br3 = C("#684420");
  const S0 = C("#e8edf7"), S1 = C("#bcc6dc"), S2 = C("#8690ac"), S3 = C("#586280");
  const Gn = C("#63b074"), Bl = C("#56a0d8"), Y = C("#ffd93c"), Or = C("#ff8a22");
  const P = iso(36, 32);
  const Q = (u, v, h = 0) => P(u, v, 26 - v * 0.5 + h);
  const route = [[4, 26], [11, 26], [11, 18], [21, 18], [21, 8], [31, 8], [31, 20]];
  const len = [], total = route.reduce((s, p, i) => { if (!i) return 0; const d = Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]); len.push(d); return s + d; }, 0);
  function at(d) {
    d = ((d % total) + total) % total;
    for (let i = 0; i < len.length; i++) {
      if (d <= len[i]) { const t = d / len[i]; return [route[i][0] + (route[i + 1][0] - route[i][0]) * t, route[i][1] + (route[i + 1][1] - route[i][1]) * t]; }
      d -= len[i];
    }
    return route[0];
  }
  return f => {
    layer("board", () => {
      ell(40, 62, 30, 9, C("#c4cade"));
      for (const [u, v] of [[5, 6], [27, 6], [5, 24], [27, 24]]) part(OL, 1, () => box(P, u, v, 0, 4, 4, 23 - v * 0.5, S1, S2, S3));
      part(OL, 1, () => {
        poly([Q(0, 32), Q(36, 32), Q(36, 32, -4), Q(0, 32, -4)], Br2);
        poly([Q(36, 0), Q(36, 32), Q(36, 32, -4), Q(36, 0, -4)], Br3);
        poly([Q(0, 0), Q(36, 0), Q(36, 32), Q(0, 32)], Br1);
      });
      poly([Q(3, 3), Q(33, 3), Q(33, 29), Q(3, 29)], S1);
      line(...Q(0, 0), ...Q(36, 0), 1, Br0); line(...Q(0, 0), ...Q(0, 32), 1, Br0); line(...Q(0, 32), ...Q(36, 32), 1, Br0);
      const block = (u, v, du, dv, top) => {
        poly([Q(u, v + dv), Q(u + du, v + dv), Q(u + du, v + dv, 3), Q(u, v + dv, 3)], S2);
        poly([Q(u + du, v), Q(u + du, v + dv), Q(u + du, v + dv, 3), Q(u + du, v, 3)], S3);
        poly([Q(u, v, 3), Q(u + du, v, 3), Q(u + du, v + dv, 3), Q(u, v + dv, 3)], top);
      };
      block(6, 5, 10, 8, S0); block(24, 4, 6, 3, Bl);
      path(route.map(p => Q(p[0], p[1], -1)), 2, S3); path(route.map(p => Q(p[0], p[1], 0.5)), 2, W);
      block(14, 21, 9, 6, S0); block(6, 14, 3, 8, Gn); block(24, 11, 5, 8, S0); block(25, 23, 7, 4, Bl);
      for (const [u, v] of [[18, 5], [18, 8], [18, 12], [27, 17], [8, 30]]) { const p = Q(u, v); put(p[0] + 1, p[1] + 1, S3); put(p[0], p[1], W); }
      for (const [u, v] of [[2, 2], [34, 2], [2, 30], [34, 30]]) { const p = Q(u, v); put(p[0], p[1], Br3); }
    });
    for (let i = 7; i >= 1; i--) { const q = at(f * total / 48 - i * 1.6), p = Q(q[0], q[1], 1); put(p[0], p[1], Or); if (i < 4) put(p[0] + 1, p[1], Or); }
    const q = at(f * total / 48), p = Q(q[0], q[1], 2);
    part(Or, 1, () => ell(p[0], p[1], 3, 2, Y));
    ell(p[0], p[1] - 1, 1, 0, W);
    spark(p[0], p[1] - 7, 1 + (f % 8 < 4 ? 1 : 0), Or, Y);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tactile_map_board_iso;
},
function(){
const lantern_river_night_iso = (() => {
  // 灯籠流しの川夜景　12fps・48コマ
  const S = 84, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 0; y += 9;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#0c0e28"), W1 = C("#1c2a6a"), W2 = C("#24387e"), W3 = C("#3c5ca8"), Sd = C("#121a4a"), Sd2 = C("#0c1238");
  const O0 = C("#fff4c0"), O1 = C("#ffd05c"), O2 = C("#ff9430"), O3 = C("#d05a22"), WD = C("#5a2018");
  const P = iso(40, 26);
  return f => {
    layer("river", () => {
      part(OL, 1, () => box(P, 0, 0, 0, 33, 33, 10, W1, Sd, Sd2));
      line(...P(0, 33, 10), ...P(33, 33, 10), 1, W3); line(...P(33, 0, 10), ...P(33, 33, 10), 1, W3);
      for (let i = 0; i < 22; i++) {
        const p = P(3 + hash(i, 1) * 27, 3 + hash(i, 2) * 27, 10);
        rect(p[0] - 2, p[1], 3 + (i % 3), 1, W2);
      }
      for (let u = 4; u < 32; u += 7) { const a = P(u, 33, 4), b = P(u + 3, 33, 4); line(a[0], a[1], b[0], b[1], 1, W1); const c = P(33, u, 6), d = P(33, u + 3, 6); line(c[0], c[1], d[0], d[1], 1, W1); }
    });
    const list = [[7, 2, 6], [26, 10, 6], [17, 19, 8], [0, 26, 7]].map(([u0, v, s], i) => [2 + ((u0 + f * 29 / 48) % 29), v, s, i]);
    list.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    for (const [u, v, s, i] of list) {
      const bob = Math.sin(f * TAU / 24 + i * 2) * 0.7;
      const h = Math.round(s * 1.1);
      for (let k = 0; k < 5; k++) {
        const p = P(u + s + 1 + k, v + s + 1 + k, 10);
        const w = Math.max(1, 5 - k + Math.round(Math.sin(f * TAU / 12 + k + i)));
        rect(p[0] - w / 2, p[1], w, 1, k < 2 ? O2 : O3);
      }
      for (let k = 0; k < 8; k++) { const a = P(u + s / 2, v + s / 2, 10), g = k * TAU / 8 + f * TAU / 48; put(a[0] + Math.cos(g) * s * 1.6, a[1] + Math.sin(g) * s * 0.8, O3); }
      part(OL, 1, () => {
        box(P, u - 1, v - 1, 10 + bob, s + 2, s + 2, 2, WD, WD, OL);
        box(P, u, v, 12 + bob, s, s, h, O0, O1, O2);
      });
      const t = 12 + bob + h;
      poly([P(u + 1, v + 1, t), P(u + s - 1, v + 1, t), P(u + s - 1, v + s - 1, t), P(u + 1, v + s - 1, t)], O1);
      const c = P(u + s / 2, v + s / 2, t); put(c[0], c[1], O0);
      path([P(u, v + s, 12 + bob), P(u, v + s, t), P(u + s, v + s, t), P(u + s, v + s, 12 + bob)], 1, WD);
      line(...P(u + s, v, t), ...P(u + s, v + s, t), 1, WD);
      const g = P(u + s / 2, v + s, 12 + bob + h / 2); ell(g[0], g[1], 1, 1, O0);
    }
    for (let i = 0; i < 5; i++) { const t = (f + i * 10) % 48; if (t < 8) spark([14, 66, 58, 22, 40][i], [16, 20, 10, 8, 6][i], [0, 1, 2, 2, 2, 1, 1, 0][t], O1, O0); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_river_night_iso;
},
function(){
const geyser_vent_tile_iso = (() => {
  // 湯気の噴出岩床　12fps・48コマ
  const S = 80, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#241c30"), W = C("#ffffff");
  const R0 = C("#cac6d4"), R1 = C("#a09aae"), R2 = C("#777088"), R3 = C("#534c66"), R4 = C("#393348");
  const V1 = C("#e4eefc"), V2 = C("#bccdec"), E = C("#5a6c9e"), B = C("#60b4f0"), Or = C("#d8903c");
  const P = iso(40, 36);
  return f0 => {
    const f = (f0 + 20) % 48;
    layer("tile", () => {
      part(OL, 1, () => box(P, 0, 0, 0, 33, 33, 11, R1, R2, R3));
      for (let i = 0; i < 16; i++) { const p = P(hash(i, 1) * 30, 33, 2 + hash(i, 2) * 6); rect(p[0], p[1], 3, 1, R4); const q = P(33, hash(i, 3) * 30, 2 + hash(i, 4) * 6); rect(q[0], q[1], 3, 1, R4); put(q[0], q[1] - 1, R2); }
      line(...P(0, 33, 11), ...P(33, 33, 11), 1, R0); line(...P(33, 0, 11), ...P(33, 33, 11), 1, R0);
      for (let i = 0; i < 50; i++) { const p = P(2 + hash(i, 5) * 29, 2 + hash(i, 6) * 29, 11); put(p[0], p[1], i % 2 ? R2 : R0); }
      for (const [u, v, s, h] of [[2, 3, 8, 5], [23, 2, 7, 4], [3, 23, 7, 4], [25, 24, 6, 3]]) part(OL, 1, () => box(P, u, v, 11, s, s, h, R0, R1, R3));
      ell(40, 41, 11, 5, Or); ell(40, 41, 9, 4, OL);
      path([P(16, 16, 11), P(24, 12, 11), P(29, 14, 11)], 1, OL); path([P(16, 16, 11), P(13, 24, 11), P(16, 30, 11)], 1, OL); path([P(16, 16, 11), P(9, 14, 11), P(6, 17, 11)], 1, OL);
    });
    const grow = ease(seg(f, 6, 18)) * (1 - ease(seg(f, 32, 45)));
    const H = 6 + grow * 24;
    part(E, 1, () => {
      const n = 3 + Math.floor(grow * 7);
      for (let i = 0; i < n; i++) {
        const q = i / Math.max(1, n - 1), t = (f * 1.6 + i * 5) % 6;
        const y = 40 - q * H + Math.sin(f * 0.8 + i * 2);
        const x = 40 + Math.sin(i * 2.3 + f * 0.55) * (1 + q * 3);
        const r = 3 + q * (2 + grow * 3) + (t < 3 ? 0.6 : 0);
        ell(x, y, r, r * 0.85, V2); ell(x - 1, y - 1, r * 0.72, r * 0.6, V1); ell(x - 1.5, y - 1.5, r * 0.34, r * 0.3, W);
      }
      if (grow > 0.55) {
        const y = 40 - H;
        for (const [dx, dy, r] of [[-9, 3, 5], [9, 2, 6], [0, -1, 7], [-4, -4, 5], [5, -3, 4]]) { ell(40 + dx * grow, y + dy, r * grow, r * grow * 0.8, V1); ell(39 + dx * grow, y + dy - 1, r * grow * 0.6, r * grow * 0.45, W); }
      }
    });
    if (f >= 14 && f < 38) for (let i = 0; i < 12; i++) {
      const t = (f - 14 - (i % 4) * 2) / 18;
      if (t < 0 || t > 1) continue;
      const dir = i % 2 ? 1 : -1, x = 40 + dir * (6 + hash(i, 1) * 22) * t;
      const y = 40 - H * 0.85 - 20 * t * (1 - t) + t * t * (18 + hash(i, 2) * 16);
      put(x, y, B); put(x, y + 1, B); if (i % 3 === 0) put(x + 1, y + 1, V1);
    }
    part(OL, 1, () => { box(iso(29, 39), 0, 0, 0, 5, 7, 3, R0, R1, R2); box(iso(51, 39), 0, 0, 0, 7, 5, 3, R0, R1, R2); });
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geyser_vent_tile_iso;
},
function(){
const rain_poncho_duck_iso = (() => {
  // 黄色い雨ガッパポンチョ　12fps・36コマ
  const S = 84, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 1; y += 1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#5a300c"), W = C("#ffffff");
  const Y0 = C("#fff8b0"), Y1 = C("#ffe43c"), Y2 = C("#f4b81c"), Y3 = C("#c8820f"), Y4 = C("#985808");
  const O0 = C("#ffb050"), O1 = C("#f07c24"), O2 = C("#b84c16"), IN = C("#6a4424"), IN2 = C("#432a16");
  const B = C("#40aeff"), B2 = C("#1c66c4");
  return f => {
    layer("poncho", () => {
      ell(40, 67, 32, 9, C("#c6cade"));
      part(OL, 1, () => {
        for (let y = 33; y <= 70; y++) {
          const q = Math.min(1, (y - 33) / 30), w = 13 + q * 19;
          for (let x = Math.round(40 - w); x <= Math.round(40 + w); x++) {
            const u = (x - 40) / w;
            const hem = 61 + 8 * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(u * 9) * 1.6;
            if (y > hem) continue;
            const fold = Math.sin(u * 8 + 0.6) * clamp((y - 44) / 14);
            const v = 0.55 - u * 0.5 + fold * 0.14;
            put(x, y, v > 0.82 ? Y0 : v > 0.42 ? Y1 : v > 0.14 ? Y2 : Y3);
          }
        }
      });
      for (let x = 10; x <= 70; x++) { const u = (x - 40) / 32; if (Math.abs(u) > 0.97) continue; put(x, 60 + 8 * Math.sqrt(1 - u * u) + Math.sin(u * 9) * 1.6, Y3); }
      line(35, 42, 30, 68, 1, Y3); line(36, 42, 31, 68, 1, Y0);
      for (const [x, y] of [[36, 48], [34, 56], [32, 63]]) part(Y4, 1, () => ell(x, y, 1, 1, W));
      part(OL, 1, () => {
        poly([[50, 49], [60, 53], [60, 59], [50, 55]], Y2);
      });
      line(51, 50, 59, 53, 1, Y0);
      part(OL, 1, () => {
        ell(40, 25, 19, 17, (x, y) => { const v = lit(36, 20, 26, 24)(x, y); return v > 0.8 ? Y0 : v > 0.42 ? Y1 : v > 0.2 ? Y2 : Y3; });
      });
      part(OL, 1, () => ell(34, 32, 10, 9, IN));
      ell(34, 34, 8, 6, IN2);
      part(OL, 1, () => {
        poly([[22, 24], [32, 19], [41, 23], [31, 29]], O0);
        poly([[22, 24], [31, 29], [31, 32], [23, 27]], O1);
        poly([[31, 29], [41, 23], [40, 26], [31, 32]], O2);
      });
      put(30, 23, O2); put(34, 22, O2);
      for (const [x, y] of [[25, 15], [42, 14]]) { part(Y3, 1, () => ell(x, y, 2, 2, OL)); put(x - 1, y - 1, W); }
      ell(20, 20, 2, 1, O0); ell(47, 20, 2, 1, O1);
    });
    const drops = [[[32, 7], [19, 25]], [[50, 10], [59, 30]], [[24, 40], [12, 62]], [[52, 40], [68, 61]], [[46, 36], [50, 64]]];
    drops.forEach(([a, b], i) => {
      const t = (f + i * 7) % 36;
      if (t < 7) { const y = Math.max(6, a[1] - (7 - t)); line(a[0], y, a[0], y - 2, 1, B); put(a[0], y, B2); }
      else if (t < 27) {
        const q = (t - 7) / 20, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q * q;
        part(B2, 1, () => { ell(x, y, 1.4, 1.6, B); put(x, y - 2, B); });
        put(x - 1, y - 1, W);
      } else if (t < 33) {
        const r = t - 26;
        for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.6], [-1.6, 0], [1.6, 0]]) { const x = b[0] + dx * r * 0.8, y = b[1] + dy * r * 0.8; put(x, y, B); put(x, y + 1, B2); }
      }
    });
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rain_poncho_duck_iso;
},
function(){
const black_sesame_latte_iso = (() => {
  // 黒ごまラテのマグ　12fps・48コマ
  const S = 80, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#361c28"), W = C("#ffffff");
  const C0 = C("#ffd0aa"), C1 = C("#f49a74"), C2 = C("#d66a50"), C3 = C("#a2443c"), C4 = C("#742c34");
  const G1 = C("#aca6b2"), G2 = C("#878090"), G3 = C("#625c6e"), F = C("#fffaf4"), F2 = C("#dad4de"), D = C("#2c2634");
  const P0 = C("#f4ecdc"), P1 = C("#d4c4b0"), P2 = C("#a8968c");
  return f => {
    layer("mug", () => {
      ell(40, 68, 35, 9, C("#c4cade"));
      part(OL, 1, () => cyl(38, 60, 31, 4, P0, [P2, P1, P0]));
      ell(38, 56, 26, 12, P1); ell(38, 57, 24, 11, P0);
      part(OL, 1, () => path(bez([54, 36], [77, 30], [75, 57], [54, 54], 24), 5, C2));
      path(bez([55, 35], [73, 32], [74, 46], [70, 50], 16), 1, C1);
      part(OL, 1, () => cyl(38, 55, 21, 23, C0, [C3, C2, C1]));
      line(21, 37, 21, 58, 1, C0); line(22, 39, 22, 56, 1, C0);
      ell(38, 32, 21, 10, C0);
      part(C3, 1, () => ell(38, 32, 18, 8, G2));
      ell(36, 34, 13, 5, G1); line(24, 28, 52, 28, 1, G3);
      ell(33, 55, 4, 3, F2); for (const [x, y] of [[28, 50], [33, 48], [38, 51]]) ell(x, y, 1, 1, F2);
      part(OL, 1, () => ell(60, 63, 4, 2, C("#d0c8d8"))); line(62, 62, 69, 57, 2, C("#b4accc"));
    });
    const a0 = f * TAU / 48;
    for (let i = 0; i < 44; i++) {
      const s = i / 44, a = a0 + s * 9, r = 2 + s * 12;
      const x = 38 + Math.cos(a) * r, y = 32 + Math.sin(a) * r * 0.45;
      if (i < 28) ell(x, y, 1.4, 0.8, F); else put(x, y, F2);
      if (i % 2 === 0) put(38 - Math.cos(a) * r, 32 - Math.sin(a) * r * 0.45, F2);
    }
    for (let i = 0; i < 9; i++) {
      const a = a0 + i * 2.4, r = 4 + (i % 4) * 3.4;
      const x = Math.round(38 + Math.cos(a) * r), y = Math.round(32 + Math.sin(a) * r * 0.45);
      put(x, y, D); put(x + 1, y, D);
    }
    for (let i = 0; i < 3; i++) {
      const x0 = 28 + i * 10, top = 7 + (i === 1 ? 0 : 3);
      for (let y = 24; y >= top; y--) {
        if ((y + 48 - f + i * 5) % 16 >= 12) continue;
        const x = x0 + Math.sin(y * 0.38 + f * TAU / 24 + i * 2) * 2.4;
        rect(x - 1, y, 3, 1, G2); put(x, y, F);
      }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return black_sesame_latte_iso;
},
function(){
const magnetic_drawing_pen_iso = (() => {
  // 砂鉄のお絵かき顔盤　12fps・60コマ
  const S = 84, N = S * S, L = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 0; y += -1;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function tube(x0, y0, x1, y1, w, cols) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      const v = 0.36 + 0.42 * s + 0.26 * Math.sqrt(1 - s * s);
      return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)))];
    });
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#3a1424"), W = C("#ffffff");
  const R0 = C("#ffa08a"), R1 = C("#ee4f50"), R2 = C("#b02a42"), R3 = C("#7a1634"), Bd = C("#fffaea"), Bd2 = C("#ece0c6");
  const SK = C("#ffd2a8"), SK2 = C("#e8a880"), D = C("#242032"), D2 = C("#6a6678"), PK = C("#ff8f9c");
  const B0 = C("#70ccff"), B1 = C("#2f78d4"), B2 = C("#1c4a94"), M = C("#d4dcec");
  const cx = 37, cy = 37;
  const Q = (a, b) => [cx + a, cy + a * 0.5 - b];
  const disc = (ox, oy, r, c) => {
    for (let y = -r * 2; y <= r * 2; y++) for (let x = -r; x <= r; x++) {
      const b = x * 0.5 - y;
      if (x * x + b * b <= r * r + 1) put(cx + ox + x, cy + oy + y, c);
    }
  };
  const strokes = [
    [2, 11, bez([-12, 8], [-9, 14], [-5, 14], [-3, 9], 12)],
    [13, 22, bez([3, 9], [5, 14], [9, 14], [12, 8], 12)],
    [24, 35, bez([0, -6], [-5, -14], [-12, -12], [-13, -3], 16)],
    [36, 47, bez([1, -6], [6, -14], [13, -12], [14, -3], 16)]
  ];
  return f => {
    layer("board", () => {
      ell(42, 71, 26, 6, C("#c4c8dc"));
      part(OL, 1, () => box(iso(31, 56), 0, 0, 0, 24, 14, 6, R1, R2, R3));
      part(OL, 1, () => {
        for (let k = 6; k >= 1; k--) disc(k, -Math.round(k / 2), 25, k > 3 ? R3 : R2);
        disc(0, 0, 25, R1);
      });
      for (let a = 1.8; a < 3.4; a += 0.05) { const p = Q(Math.cos(a) * 23, Math.sin(a) * 23); put(p[0], p[1], R0); }
      disc(0, 0, 19, Bd2); disc(1, 1, 18, Bd);
      for (let a = -16; a <= 16; a++) for (let b = -17; b <= 17; b++) if ((a / 15) ** 2 + (b / 16.5) ** 2 <= 1) { const p = Q(a, b - 0.5); put(p[0], p[1], (a / 15) ** 2 + (b / 16.5) ** 2 > 0.8 ? SK2 : SK); }
      for (const a of [-7, 7]) { const p = Q(a, 4); ell(p[0], p[1], 1.4, 2.2, D); put(p[0] - 1, p[1] - 1, W); }
      const n = Q(0, -1); ell(n[0], n[1], 2, 2, SK2); ell(n[0] - 1, n[1] - 1, 1, 1, SK);
      path([Q(-4, -9), Q(-2, -11), Q(2, -11), Q(4, -9)], 1, R3);
      for (const a of [-10, 10]) { const p = Q(a, -2); ell(p[0], p[1], 2, 1, PK); }
    });
    const fade = seg(f, 52, 59);
    let pen = [16, -16], placed = 0;
    strokes.forEach(([a, b, pts], s) => {
      const p = seg(f, a, b), n = Math.floor(p * (pts.length - 1));
      placed += p;
      if (f >= a && f < b) pen = pts[n];
      if (f >= b && (s === 3 || f < strokes[s + 1][0])) {
        const nx = s === 3 ? [16, -16] : strokes[s + 1][2][0], q = ease(seg(f, b, s === 3 ? b + 5 : strokes[s + 1][0]));
        const e = pts[pts.length - 1];
        pen = [e[0] + (nx[0] - e[0]) * q, e[1] + (nx[1] - e[1]) * q];
      }
      if (p <= 0) return;
      for (let i = 0; i <= n; i++) {
        const t = i / (pts.length - 1), r = s < 2 ? 1 + Math.sin(t * Math.PI) : 2.6 - t * 1.8;
        if (hash(i, s + 4) < fade * 0.5) continue;
        const c = Q(pts[i][0] + fade * (hash(i, s + 9) - 0.5) * 6, pts[i][1] - fade * fade * (pts[i][1] + 15));
        ell(c[0], c[1], r * (1 - fade * 0.6), r * (1 - fade * 0.6), D);
        if (i % 2 === 0) { put(c[0] + Math.round(hash(i, s) * 4) - 2, c[1] - Math.ceil(r), D); put(c[0], c[1] + 1, D2); }
      }
    });
    const left = Math.round(40 * (1 - placed / 4) + 10 * (placed / 4) + 30 * fade * (placed / 4));
    for (let i = 0; i < left; i++) {
      const a = -10 + hash(i, 21) * 20, p = Q(a, -15 + hash(i, 22) * 3 * (1 - Math.abs(a) / 14) + Math.abs(a) * 0.2);
      put(p[0], p[1], i % 3 ? D : D2); if (i % 4 === 0) put(p[0] + 1, p[1], D);
    }
    const t = Q(pen[0], pen[1]), px = Math.round(t[0]), py = Math.round(t[1]);
    part(OL, 1, () => {
      tube(px + 4, py + 4, px + 14, py + 14, 6, [B2, B1, B1, B0]);
      line(px + 1, py + 1, px + 3, py + 3, 3, M);
    });
    put(px, py, OL);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_drawing_pen_iso;
},
function(){
const rhythmic_ribbon_twirl_iso = (() => {
  // 新体操のリボン演技　12fps・24コマ
  const S = 80, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function tube(x0, y0, x1, y1, w, cols) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      const v = 0.36 + 0.42 * s + 0.26 * Math.sqrt(1 - s * s);
      return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)))];
    });
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#4a1040"), OL2 = C("#251728"), W = C("#ffffff");
  const P0 = C("#ffd8ea"), P1 = C("#ff8ec4"), P2 = C("#f0569c"), P3 = C("#b82c7a");
  const S0 = C("#eef2fc"), S1 = C("#a4aec8"), M0 = C("#c8e8f8"), M1 = C("#8cbcdc"), M2 = C("#6490b4"), Y = C("#ffd93c");
  const P = iso(30, 40);
  return f => {
    part(OL2, 1, () => box(P, 0, 0, 0, 34, 24, 5, M0, M1, M2));
    path([P(3, 3, 5), P(31, 3, 5), P(31, 21, 5), P(3, 21, 5), P(3, 3, 5)], 1, W);
    ell(42, 57, 13, 5, M1);
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const s = i / 90, th = TAU * (2.15 * s - f / 24), R = (2 + 10 * s) * Math.min(1, s * 5);
      const x = 31 + s * 29 + Math.cos(th) * R * 0.7 + Math.sin(th) * R * 0.3;
      const y = 40 - s * 16 + Math.sin(th) * R * 0.9;
      pts.push([x, y, Math.cos(th), s]);
    }
    part(OL, 1, () => {
      for (let i = 1; i < pts.length; i++) {
        const [x, y, c, s] = pts[i], w = 2 + 3.4 * Math.abs(c) * (0.5 + s * 0.5);
        line(pts[i - 1][0], pts[i - 1][1], x, y, w, c > 0.45 ? P1 : c > -0.3 ? P2 : P3);
      }
    });
    for (let i = 8; i < pts.length; i++) if (pts[i][2] > 0.7) put(pts[i][0] - 1, pts[i][1] - 1, P0);
    part(OL2, 1, () => {
      tube(13, 60, 31, 41, 3, [S1, S1, S0, S0]);
      tube(10, 63, 16, 57, 5, [P3, P2, P2, P1]);
      ell(31, 40, 2, 2, Y);
    });
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24;
      if (t < 8) spark([66, 16, 62, 44][i], [44, 26, 13, 9][i], [1, 2, 3, 3, 3, 2, 1, 1][t], P2, Y);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rhythmic_ribbon_twirl_iso;
},
function(){
const origami_star_jar_iso = (() => {
  // 願い星の小瓶飾り　12fps・36コマ
  const S = 84, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 0;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1e3a68"), W = C("#ffffff");
  const G0 = C("#eefaff"), G1 = C("#cdebfa"), G2 = C("#98c8e8"), Ck0 = C("#f4c890"), Ck1 = C("#cc9254"), Ck2 = C("#945c32");
  const cols = [[C("#ff86ac"), C("#c83c70")], [C("#ffe35a"), C("#dc9414")], [C("#6ec2ff"), C("#2c6cc0")], [C("#7ee08c"), C("#2c9052")], [C("#c29aff"), C("#7248bc")]];
  const stars = [[30, 61], [40, 64], [50, 61], [24, 55], [35, 55], [46, 55], [56, 54], [29, 48], [41, 47], [51, 47], [24, 41], [35, 40], [46, 39], [55, 40]];
  function star(x, y, r, rot, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4 + rot, rr = i % 2 ? r * 0.58 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9]);
    }
    poly(p, c);
  }
  return f => {
    layer("jar", () => {
      ell(40, 70, 28, 8, C("#c4cade"));
      part(OL, 1, () => {
        cyl(40, 61, 23, 32, G1, [G2, G1, G0]);
        ell(40, 29, 23, 11, G1);
        cyl(40, 27, 13, 6, G0, [G2, G1, G0]);
      });
      stars.forEach(([x, y], i) => {
        const c = cols[(i * 2 + (i > 6 ? 1 : 0)) % 5];
        part(c[1], 1, () => star(x, y, 5.6, hash(i, 2) * 1.2 - 0.6, c[0]));
        star(x + 1, y + 1, 2.4, hash(i, 2) * 1.2 - 0.6, c[1]);
        put(x - 1, y - 2, W);
      });
      line(20, 34, 20, 55, 2, W); line(20, 59, 21, 61, 1, W); line(56, 27, 60, 30, 1, W);
      path(bez([17, 61], [20, 76], [60, 76], [63, 61], 24), 1, G2);
      part(OL, 1, () => cyl(40, 22, 11, 11, Ck0, [Ck2, Ck1, Ck0]));
      for (const [x, y] of [[36, 20], [42, 23], [46, 18], [38, 17]]) put(x, y, Ck2);
      put(38, 10, Ck1); put(43, 12, Ck1);
      part(OL, 1, () => { cyl(40, 27, 14, 3, cols[0][0], [cols[0][1], cols[0][1], cols[0][0]]); });
      ell(40, 24, 11, 5, Ck1);
      cyl(40, 22, 11, 10, Ck0, [Ck2, Ck1, Ck0]);
      part(OL, 1, () => { poly([[50, 29], [58, 37], [53, 36]], cols[0][1]); poly([[50, 29], [63, 32], [59, 36]], cols[0][0]); ell(50, 29, 2, 2, cols[0][0]); });
    });
    for (let i = 0; i < stars.length; i++) {
      const t = (f + Math.floor(hash(i, 9) * 36)) % 36;
      if (t < 9) spark(stars[i][0] - 1, stars[i][1] - 1, [1, 2, 3, 3, 3, 2, 2, 1, 1][t], W);
    }
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 36;
      if (t < 9) spark([11, 69, 10, 68, 20][i], [22, 20, 48, 50, 11][i], [1, 2, 3, 4, 4, 3, 2, 1, 1][t], C("#ffb822"), W);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return origami_star_jar_iso;
}
]);
