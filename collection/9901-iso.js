window.pixelBatch("9901-iso",[
function(){
const cloth_yellow_hoodie_iso = (() => {
  // 黄色いパーカー　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 40, OY = 58, K = 1;
  const Y = ramp("a85a0c d98a10 f7b617 ffd632 ffed80");
  const RIB = ramp("8a4608 b96c0c d98c10 efa818 ffc834");
  const RIM = ramp("d98a10 f7b617 ffd632 ffed80 fff8c4");
  const IN = ramp("4a2206 5e2c08 74380a 8c470c a45c0e");
  const CORD = hx("#fffefd"), CORDE = hx("#8a4a0a");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 画面上の折れ線（ひも・リボン）。edge 色で縁取る
  function cord(pts, c, edge, w = 1) {
    const dots = [];
    for (let s = 1; s < pts.length; s++) {
      const [ax, ay] = pts[s - 1], [bx, by] = pts[s];
      const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        for (let q = 0; q < w; q++) dots.push([x + q, y]);
      }
    }
    if (edge) for (const [x, y] of dots) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y] of dots) put(x, y, c);
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }
  // 太さが変わる丸棒。点 a→b、半径 ra→rb
  function cap(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h;
  }
  // 2点を結ぶ丸棒が収まる箱
  const around = (a, b, r) => [0, 1, 2].flatMap(k => [Math.min(a[k], b[k]) - r, Math.max(a[k], b[k]) + r]);

  const stripe = (x, y) => (Math.floor(x - y + 64) % 3 === 0 ? RIB : Y);
  const width = z => (z < 5 ? 13.4 : 14.4 + Math.max(0, 12 - z) * 0.08);
  const depth = z => (z < 5 ? 6.4 : 7.4 - Math.max(0, z - 26) * 0.3);

  function body(L) {
    const top = (x, y) => 34 - Math.max(0, Math.abs(x) - 6) * 0.45 - y * y * 0.06;
    solid(L, 1, (x, y, z) => Math.max(soft(x, y, width(z), depth(z)), -z, z - top(x, y)), [-16, 16, -8, 8, 0, 34], (x, y, z) => {
      if (z < 5) return stripe(x, y);
      if (y > -5 && z > 26 && Math.abs(x) < Math.min(8.4, (z - 26) * 1.15)) return IN; // えりぐり
      return Y;
    });
    for (const s of [-1, 1]) {
      const a = [s * 12.5, 0, 28], b = [s * 19.5, 0.5, 18], c = [s * 21.5, 2, 9], d = [s * 22, 2.5, 4];
      solid(L, s < 0 ? 12 : 13, (x, y, z) => Math.min(cap(x, y, z, a, b, 5.4, 4.8), cap(x, y, z, b, c, 4.8, 4.3)), around(a, c, 6), Y);
      solid(L, s < 0 ? 14 : 15, (x, y, z) => cap(x, y, z, c, d, 3.9, 3.7), around(c, d, 4.2), stripe);
    }
    // フード（手前をえぐって内側を見せる）
    const inner = (x, y, z) => ell(x, y - 2.5, z - 37, 8.8, 8, 8.4);
    solid(L, 16, (x, y, z) => Math.max(ell(x, y + 4, z - 37, 11.8, 9, 10.8), -inner(x, y, z), 30 - z), [-13, 13, -14, 6, 30, 49], (x, y, z) => {
      const k = inner(x, y, z);
      return k < 0.7 ? IN : k < 1.8 ? RIM : Y;
    });
    // カンガルーポケット
    const half = z => 10.8 - Math.max(0, z - 10) * 0.85;
    solid(L, 17, (x, y, z) => Math.max(Math.abs(x) - half(z), 5.5 - z, z - 15.5, 3 - y, soft(x, y - 1.5, width(z), depth(z))), [-12, 12, 3, 10, 5.5, 15.5], (x, y, z) => {
      if (z > 9.5 && Math.abs(x) > half(z) - 1.5) return IN;
      return z > 14.2 ? RIM : Y;
    });
  }

  const bob = t => Math.round(wave(t, 24) * 0.8);
  function scene(t) {
    blit(layer("body", body), 0, bob(t));
  }

  function deco(t) {
    const sw = wave(t, 24, -1.1) * 1.8, dy = bob(t);
    for (const s of [-1, 1]) {
      const pts = [P(s * 3.2, 7.6, 30), P(s * 3.8 + sw * 0.4, 8.8, 23), P(s * 4.4 + sw, 9.2, 17)];
      for (const p of pts) p[1] += dy;
      cord(pts, CORD, CORDE);
      const e = pts[2];
      cord([[e[0], e[1] + 1], [e[0], e[1] + 3]], CORD, CORDE, 2);
      const a = pts[0];
      put(a[0], a[1] - 1, RIB[0]); put(a[0] + 1, a[1] - 1, RIB[0]);
    }
    const p = P(-6, 0, 46), q = P(13, 6, 20);
    sparkle(t, 6, p[0], p[1] + dy);
    sparkle(t, 30, q[0], q[1] + dy);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_hoodie_iso;
},
function(){
const cloth_green_jacket_iso = (() => {
  // 緑のマウンテンパーカー　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 41, OY = 58, K = 1;
  const G = ramp("12442e 1b6640 2a8a52 45ad66 8cdc8a");
  const GD = ramp("0c3022 12442e 1c5c3a 2a7a4a 4aa066");
  const LN = ramp("0a2419 0f3424 14462f 1b5a3a 246e46");
  const ZIP = ramp("77748f a19fba cbc9dd eeedf7 ffffff");
  const RIM = ramp("2a8a52 45ad66 6cc97c 9ae29a c8f4c0");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 画面上の折れ線（ひも・リボン）。edge 色で縁取る
  function cord(pts, c, edge, w = 1) {
    const dots = [];
    for (let s = 1; s < pts.length; s++) {
      const [ax, ay] = pts[s - 1], [bx, by] = pts[s];
      const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        for (let q = 0; q < w; q++) dots.push([x + q, y]);
      }
    }
    if (edge) for (const [x, y] of dots) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y] of dots) put(x, y, c);
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }
  // 太さが変わる丸棒。点 a→b、半径 ra→rb
  function cap(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h;
  }
  // 2点を結ぶ丸棒が収まる箱
  const around = (a, b, r) => [0, 1, 2].flatMap(k => [Math.min(a[k], b[k]) - r, Math.max(a[k], b[k]) + r]);

  const width = z => 14.6 + (z < 12 ? (12 - z) * 0.07 : 0);
  const depth = z => 7.4 - Math.max(0, z - 27) * 0.3;

  function hood(L) {
    solid(L, 2, (x, y, z) => Math.max(ell(x, y + 6.5, z - 36, 13.2, 7.2, 10.4), 27 - z), [-15, 15, -15, 2, 27, 48], (x, y, z) => {
      if (Math.abs(x) < 0.7) return LN;
      return z > 43 ? RIM : G;
    });
  }

  function body(L) {
    const top = (x, y) => 35.5 - Math.max(0, Math.abs(x) - 6) * 0.42 - y * y * 0.05;
    solid(L, 11, (x, y, z) => Math.max(soft(x, y, width(z), depth(z)), -z, z - top(x, y)), [-16, 16, -8, 8, 0, 36], (x, y, z) => {
      if (z < 3.6) return z > 2.6 ? LN : GD;
      if (y > 3) {
        const ax = Math.abs(x);
        if (ax < 1.1) return ZIP[Math.floor(z) % 2 ? 2 : 4];
        if (ax < 2.4) return LN;
        // 斜めの胸ポケット（白いファスナー）
        const d = ax - (5.2 + (21 - z) * 0.55);
        if (z > 12.5 && z < 21.5) {
          if (Math.abs(d) < 0.9) return ZIP[z > 20 ? 4 : 3];
          if (d >= 0.9 && d < 2.1) return LN;
        }
      }
      if (Math.abs(z - 27.5 + Math.abs(x) * 0.14) < 0.55) return LN; // 切り替え線
      return G;
    });
    for (const s of [-1, 1]) {
      const a = [s * 12.5, 0, 30], b = [s * 19.8, 0.5, 19], c = [s * 21.6, 2, 9], d = [s * 22, 2.4, 5];
      solid(L, s < 0 ? 12 : 13, (x, y, z) => Math.min(cap(x, y, z, a, b, 5.8, 5.2), cap(x, y, z, b, c, 5.2, 4.5)), around(a, c, 6.5), (x, y, z) => (Math.abs(z - 19.5) < 0.6 ? LN : G));
      solid(L, s < 0 ? 15 : 16, (x, y, z) => cap(x, y, z, c, d, 4.2, 4), around(c, d, 4.5), (x, y, z) => (y > 3.5 && z > 5 && z < 7.6 ? ZIP[2] : GD));
    }
    // 立ちえり
    const hole = (x, y) => oval(x, y - 0.3, 5.6, 4.4);
    const rim = y => 42 - y * 0.35;
    solid(L, 14, (x, y, z) => Math.max(oval(x, y, 8.4, 6.6), -hole(x, y), 33 - z, z - rim(y)), [-9, 9, -7, 7, 33, 45], (x, y, z) => {
      if (hole(x, y) < 0.7) return LN;
      if (y > 3 && Math.abs(x) < 1.1) return ZIP[Math.floor(z) % 2 ? 2 : 4];
      return z > rim(y) - 1.4 ? RIM : G;
    });
  }

  // 裾がそよ風でふわりと揺れる
  const sway = (t, y) => (y < 52 ? 0 : Math.round(1.7 * wave(t, 24, -(y - 52) * 0.16) * Math.min(1, (y - 52) / 14)));
  function scene(t) {
    blit(layer("body", body), (x, y) => sway(t, y));
    blit(layer("hood", hood), (x, y) => (y < 20 ? Math.round(wave(t, 24, 1.2) * 1.2) : 0), Math.round(wave(t, 24) * 0.6));
  }

  function deco(t) {
    // ファスナーの引き手
    const z = P(0, 8.4, 39), sw = Math.round(wave(t, 24, -0.8) * 1.2);
    cord([[z[0], z[1]], [z[0] + sw, z[1] + 4]], ZIP[4], INK);
    // そよ風
    for (const [y, at] of [[14, 0], [66, 24]]) {
      const p = (t + at) % 48;
      if (p >= 20) continue;
      const x = 3 + Math.floor(p * 0.45);
      cord([[x, y + 1], [x + 3, y], [x + 7, y]], hx("#6fb0e4"));
      cord([[x + 2, y + 4], [x + 5, y + 3]], hx("#9fcdf0"));
    }
    const a = P(-7, 2, 45), b = P(12, 7, 12);
    sparkle(t, 10, a[0], a[1], hx("#c8f4c0"));
    sparkle(t, 34, b[0], b[1], hx("#c8f4c0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_green_jacket_iso;
},
function(){
const cloth_denim_overalls_iso = (() => {
  // 青いオーバーオール　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 40, OY = 63, K = 0.96;
  const B = ramp("1c3a72 27559e 3a76c8 5a99e2 9cc8f8");
  const BD = ramp("12284f 1c3a72 2a5598 3c72bc 5c94d8");
  const BL = ramp("3a66a8 5c8fd0 82b2e8 a8cef5 d4e8ff");
  const GOLD = ramp("8a5608 c08412 eab52a ffd84e fff3a8");
  const ST = hx("#ffb53c");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 部品 id の表面を斜めに走るつや（下の色を amount だけ白へ寄せる）
  const glow = (c, k) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  };
  function sweep(t, id, amount, from, speed, width = 4, slope = 0.6) {
    const pos = from + t * speed;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x, d = x + y * slope - pos;
        if (d >= 0 && d < width && scr.id[i] === id && out[i] === scr.col[i]) out[i] = glow(out[i], d < 1 || d >= width - 1 ? amount * 0.5 : amount);
      }
    }
  }
  // 角を丸めた箱（中心からの座標と半分の寸法）
  function rbox(x, y, z, a, b, c, r) {
    const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
    const u = p > 0 ? p : 0, v = q > 0 ? q : 0, w = s > 0 ? s : 0;
    return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(p, q, s), 0) - r;
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }
  // 太さが変わる丸棒。点 a→b、半径 ra→rb
  function cap(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h;
  }

  const front = x => 7 * Math.cbrt(Math.max(0, 1 - Math.abs(x / 14) ** 3));
  const dash = v => Math.floor(v) % 3 !== 0;

  function body(L) {
    for (const s of [-1, 1]) {
      const cx = s * 7.8;
      solid(L, s < 0 ? 11 : 12, (x, y, z) => Math.max(oval(x - cx, y, 6 + z * 0.035, 5.6 + z * 0.045), 4 - z, z - 27), [cx - 8, cx + 8, -8, 8, 4, 27], (x, y, z) => {
        if (y > 0 && Math.abs(x - cx) < 0.6 && dash(z)) return BL[1];
        if (x > 0 && Math.abs(y) < 0.6 && x - cx > 4 && dash(z)) return ST;
        return B;
      });
      // 折り返した裾
      solid(L, s < 0 ? 13 : 14, (x, y, z) => Math.max(oval(x - cx, y, 7, 6.6), -z, z - 5), [cx - 8, cx + 8, -8, 8, 0, 5], (x, y, z) => {
        if (z > 1.4 && z < 2.6 && dash(x - y + 60)) return ST;
        return BL;
      });
    }
    solid(L, 15, (x, y, z) => Math.max(soft(x, y, 14, 7), 25.5 - z, z - 34.5), [-15, 15, -8, 8, 25.5, 34.5], (x, y, z) => {
      if (z > 33.6 && soft(x, y, 11.6, 5) < 0) return BD[1];
      if (z > 31.8 && z < 33) return dash(x - y + 60) ? ST : BD;
      if (y > 2 && Math.abs(x) < 0.6 && z < 31) return BD;
      if (y > 2) {
        const d = Math.abs(x) - (7.4 + (z - 26) * 0.62);
        if (Math.abs(d) < 0.6 && z < 32) return dash(z) ? ST : BD;
      }
      return B;
    });
    // 胸当て
    const half = z => 10.6 - (z - 33) * 0.08;
    solid(L, 16, (x, y, z) => Math.max(Math.abs(x) - half(z), 33 - z, z - 49, y - front(x) - 0.6, front(x) - 3.2 - y), [-12, 12, 1, 9, 33, 49], (x, y, z) => {
      const ax = Math.abs(x);
      if (z > 47.4) return BL;
      // 大きな胸ポケット
      if (ax < 6.4 && z > 35 && z < 45) {
        if (ax > 5.2 || z < 36.2) return dash(ax > 5.2 ? z : x + 60) ? ST : B;
        if (z > 43.7) return BL;
        return B;
      }
      if (ax > half(z) - 1.6 && ax < half(z) - 0.5) return dash(z) ? ST : B;
      return B;
    });
    // 肩ひも（平たい帯。胸当てから外へ開いて背中へ回る）
    for (const s of [-1, 1]) {
      const pts = [[s * 7.4, 3.8, 47], [s * 10.5, 1, 55], [s * 10, -4, 53], [s * 7.5, -6, 40]].map(p => [p[0], p[1] * 1.8, p[2]]);
      solid(L, s < 0 ? 17 : 18, (x, y, z) => Math.min(cap(x, y * 1.8, z, pts[0], pts[1], 2.1, 2.1), cap(x, y * 1.8, z, pts[1], pts[2], 2.1, 2.1), cap(x, y * 1.8, z, pts[2], pts[3], 2.1, 2.1)) * 0.6,
        [s < 0 ? -14 : 3, s < 0 ? -3 : 14, -8, 7, 33, 62], (x, y, z) => (z > 49 && z < 52 && y > -1 ? BL : B));
      solid(L, s < 0 ? 19 : 20, (x, y, z) => rbox(x - s * 7.2, y - 7.8, z - 46.2, 2.5, 1.2, 2.7, 0.9), [s * 7.2 - 3, s * 7.2 + 3, 6, 10, 43, 50],
        (x, y, z) => (Math.abs(x - s * 7.2) < 0.9 && Math.abs(z - 46.2) < 1 ? GOLD[0] : GOLD));
      solid(L, s < 0 ? 21 : 22, (x, y, z) => ell(x - s * 13.6, y - 4.2, z - 31, 1.8, 1.8, 1.8), [s * 13.6 - 2, s * 13.6 + 2, 2, 7, 29, 33], GOLD);
    }
  }

  const sway = (t, y) => (y < 56 ? 0 : Math.round(1.2 * wave(t, 24, -(y - 56) * 0.2) * Math.min(1, (y - 56) / 10)));
  function scene(t) {
    blit(layer("body", body), (x, y) => sway(t, y));
  }

  function deco(t) {
    sweep(t % 24, 19, 0.7, 16, 1.6, 3);
    sweep((t + 12) % 24, 20, 0.7, 32, 1.6, 3);
    const a = P(-6.4, 9, 48.5), b = P(8.6, 9, 47);
    sparkle(t, 8, a[0], a[1]);
    sparkle(t, 30, b[0], b[1]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_denim_overalls_iso;
},
function(){
const cloth_white_blouse_iso = (() => {
  // 白いフリルブラウス　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 40, OY = 59, K = 1.08;
  const W = ramp("8a80ac b3acd0 dad7ee f4f3fd ffffff");
  const SH = ramp("6f6594 8a80ac a9a2c8 c4bfde dcd9ee");
  const R = ramp("8c1f4a bc3062 e0497a f5769c ffb0c4");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }
  // 太さが変わる丸棒。点 a→b、半径 ra→rb
  function cap(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h;
  }
  // 2点を結ぶ丸棒が収まる箱
  const around = (a, b, r) => [0, 1, 2].flatMap(k => [Math.min(a[k], b[k]) - r, Math.max(a[k], b[k]) + r]);

  const width = z => (z < 11 ? 11 + (11 - z) * 0.34 : 11 + (z - 11) * 0.12);
  const depth = z => (z < 11 ? 5.4 + (11 - z) * 0.16 : 5.4 + (z - 11) * 0.07);

  function body(L) {
    const top = (x, y) => 35 - Math.max(0, Math.abs(x) - 5) * 0.4 - y * y * 0.05;
    const flare = (x, y, z) => (z < 10 ? 1 + 0.075 * Math.sin(Math.atan2(y, x) * 14) * (1 - z / 10) : 1);
    solid(L, 1, (x, y, z) => {
      const m = flare(x, y, z);
      return Math.max(soft(x, y, width(z) * m, depth(z) * m), 0.5 - z, z - top(x, y));
    }, [-17, 17, -9, 9, 0.5, 35], (x, y, z) => {
      if (z < 10 && Math.sin(Math.atan2(y, x) * 14) < -0.55) return SH;
      if (Math.abs(z - 10.6) < 0.8) return SH;
      if (y > 2) {
        const ax = Math.abs(x);
        if (ax < 0.9 && (Math.abs(z - 15) < 1 || Math.abs(z - 20) < 1 || Math.abs(z - 5.5) < 1)) return SH[0];
        if (ax > 1.4 && ax < 2.2) return SH;
      }
      return W;
    });
    for (const s of [-1, 1]) {
      const a = [s * 14, 0, 27], b = [s * 19, 1, 17], c = [s * 21, 2, 10.5];
      solid(L, s < 0 ? 12 : 13, (x, y, z) => ell(x - s * 13.2, y, z - 27.5, 5.5, 5, 5.8), [s * 13.2 - 7, s * 13.2 + 7, -7, 7, 21, 35], W);
      solid(L, s < 0 ? 14 : 15, (x, y, z) => Math.min(cap(x, y, z, a, b, 4.5, 3.8), cap(x, y, z, b, c, 3.8, 3.4)), around(a, c, 5), W);
      // 袖口のフリル
      const ruf = (x, y) => Math.sin(Math.atan2(y - 2.3, x - s * 21.3) * 8);
      solid(L, s < 0 ? 16 : 17, (x, y, z) => {
        const r = (4.9 + (10 - z) * 0.18) * (1 + 0.13 * ruf(x, y));
        return Math.max(oval(x - s * 21.3, y - 2.3, r, r), 5 - z, z - 11);
      }, [s * 21.3 - 7, s * 21.3 + 7, -5, 10, 5, 11], (x, y, z) => (z > 8.6 && z < 10 ? R : ruf(x, y) < -0.4 ? SH : W));
    }
    // えりのフリル
    const ring = (x, y) => Math.sin(Math.atan2(y, x) * 11);
    solid(L, 18, (x, y, z) => {
      const m = 1 + 0.12 * ring(x, y);
      return Math.max(oval(x, y, 7.4 * m, 6 * m), -oval(x, y, 4.4, 3.6), 32 - z, z - (37.5 - y * 0.25));
    }, [-9, 9, -8, 8, 32, 40], (x, y, z) => (oval(x, y, 4.4, 3.6) < 0.7 ? SH : ring(x, y) < -0.45 ? SH : W));
    for (const s of [-1, 1]) {
      solid(L, s < 0 ? 19 : 20, (x, y, z) => ell((x - s * 4.6) + (z - 32) * s * 0.45, y - 6, z - 31.5, 4.8, 2.2, 2.9), [s * 4.6 - 7, s * 4.6 + 7, 3, 9, 28, 35], W);
    }
  }

  // 胸元のリボン（結び目と2本のたれ。たれは揺れる）
  function bow(sw) {
    return L => {
      for (const s of [-1, 1]) {
        const a = [s * 1.2, 8.4, 27], b = [s * 3 + sw * 0.6, 9, 22], c = [s * 4.4 + sw, 9.4, 17.5];
        solid(L, 21, (x, y, z) => Math.min(cap(x, y, z, a, b, 1.5, 1.8), cap(x, y, z, b, c, 1.8, 2.2)), [-10, 10, 6, 12, 15, 29], (x, y, z) => (z < 19.5 ? R[1] : R));
        solid(L, s < 0 ? 22 : 23, (x, y, z) => ell(x - s * 4.6, y - 8.6, z - 28.6 - (Math.abs(x) - 4.6) * 0.3, 4.4, 2.2, 3.3),
          [s * 4.6 - 5, s * 4.6 + 5, 6, 11, 24, 34], (x, y, z) => (ell(x - s * 3.4, 0, z - 28.4, 2.4, 2, 1.1) < 0 ? R[0] : R));
      }
      solid(L, 24, (x, y, z) => ell(x, y - 9.4, z - 28, 2.2, 2, 2.5), [-3, 3, 7, 12, 25, 31], R);
    };
  }

  const sway = (t, x, y) => (y > 55 && (x < 24 || x > 56) ? Math.round(1.1 * wave(t, 24, x < 40 ? 0 : 1.6)) : 0);
  function scene(t) {
    const k = Math.round(wave(t, 24) * 2);
    blit(layer("body", body), (x, y) => sway(t, x, y));
    blit(layer("bow" + k, bow(k * 0.9)));
  }

  function deco(t) {
    const a = P(-13, 2, 33), b = P(8, 7, 14);
    sparkle(t, 6, a[0], a[1], hx("#ffd6e4"));
    sparkle(t, 30, b[0], b[1], hx("#ffd6e4"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_blouse_iso;
},
function(){
const cloth_black_pants_iso = (() => {
  // 黒いスラックス　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 40, OY = 66, K = 0.95;
  const B = ramp("231d33 342c49 4b4165 675b87 9b8fbc");
  const LN = ramp("171222 1f192e 2a2340 352d4e 433a60");
  const BELT = ramp("3e1c0c 5e2c12 83421c a85e2c d08a50");
  const GOLD = ramp("8a5608 c08412 eab52a ffd84e fff3a8");
  const HL = hx("#8d82b0");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 部品 id の表面を斜めに走るつや（下の色を amount だけ白へ寄せる）
  const glow = (c, k) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  };
  function sweep(t, id, amount, from, speed, width = 4, slope = 0.6) {
    const pos = from + t * speed;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x, d = x + y * slope - pos;
        if (d >= 0 && d < width && scr.id[i] === id && out[i] === scr.col[i]) out[i] = glow(out[i], d < 1 || d >= width - 1 ? amount * 0.5 : amount);
      }
    }
  }
  // 角を丸めた箱（中心からの座標と半分の寸法）
  function rbox(x, y, z, a, b, c, r) {
    const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
    const u = p > 0 ? p : 0, v = q > 0 ? q : 0, w = s > 0 ? s : 0;
    return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(p, q, s), 0) - r;
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }

  function body(L) {
    for (const s of [-1, 1]) {
      const at = z => s * (6.2 + Math.max(0, 40 - z) * 0.075);
      solid(L, s < 0 ? 11 : 12, (x, y, z) => Math.max(oval(x - at(z), y, 5.1 + z * 0.042, 4.6 + z * 0.04), -z, z - 42), [s < 0 ? -16 : -1, s < 0 ? 1 : 16, -7, 7, 0, 42], (x, y, z) => {
        if (z < 1.6) return LN;
        if (y > 0 && Math.abs(x - at(z) - 0.3) < 0.65 && z < 38) return HL; // 折り目
        if (x - at(z) > 3 && Math.abs(y) < 0.5) return LN;
        return B;
      });
    }
    solid(L, 13, (x, y, z) => Math.max(soft(x, y, 12.2, 6.6), 38 - z, z - 49), [-13, 13, -7, 7, 38, 49], (x, y, z) => {
      if (y > 2) {
        if (Math.abs(x - 0.9) < 0.55 && z < 46 && z > 39) return LN;
        if (Math.abs(x + 0.4) < 0.55 && z < 46) return HL;
        const d = Math.abs(x) - (6.6 + (48 - z) * 0.55);
        if (z > 41 && Math.abs(d) < 0.65) return LN;
        if (z > 41 && d > 0.65 && d < 1.6) return HL;
      }
      return B;
    });
    // 腰帯と茶色いベルト
    solid(L, 14, (x, y, z) => Math.max(soft(x, y, 12.7, 7.1), 48 - z, z - 55), [-14, 14, -8, 8, 48, 55], (x, y, z) => {
      const ax = Math.abs(x);
      if ((y > 3 && ax > 6.8 && ax < 8.4) || (x > 9 && Math.abs(y) < 1)) return B; // ベルト通し
      if (z > 49 && z < 53.8) return BELT;
      return z >= 53.8 && oval(x, y, 10, 4.8) < 0 ? LN : B;
    });
    solid(L, 15, (x, y, z) => rbox(x, y - 7.6, z - 51.4, 4, 1.2, 3.6, 0.9), [-5, 5, 5, 10, 47, 56], (x, y, z) => {
      if (Math.abs(z - 51.4) < 0.6 && x > -2 && x < 2.8) return GOLD[4];
      if (Math.abs(x) < 2.2 && Math.abs(z - 51.4) < 1.9) return BELT[1];
      return GOLD;
    });
  }

  const sway = (t, y) => (y < 38 ? 0 : Math.round(1.4 * wave(t, 48, -(y - 38) * 0.05) * Math.min(1, (y - 38) / 26)));
  function scene(t) {
    blit(layer("body", body), (x, y) => sway(t, y));
  }

  function deco(t) {
    sweep(t % 24, 15, 0.7, 34, 1.4, 3);
    const a = P(-2.6, 9, 54);
    sparkle(t, 10, a[0], a[1]);
    sparkle(t, 34, a[0] + 5, a[1] + 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_black_pants_iso;
},
function(){
const cloth_red_dress_iso = (() => {
  // 赤いワンピース　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 40, OY = 57, K = 0.93;
  const R = ramp("82102a b31a30 db2c36 f4504a ff8a72");
  const RD = ramp("64081f 8a1029 b31a30 d12a34 ee4844");
  const RL = ramp("b31a30 db2c36 f4504a ff7462 ffac94");
  const IN = ramp("4c0618 64081f 7a0d25 8a1029 a0142c");
  const W = ramp("9a93bc c0bbdb e4e2f4 fbfaff ffffff");
  const GOLD = ramp("8a5608 c08412 eab52a ffd84e fff3a8");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 角を丸めた箱（中心からの座標と半分の寸法）
  function rbox(x, y, z, a, b, c, r) {
    const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
    const u = p > 0 ? p : 0, v = q > 0 ? q : 0, w = s > 0 ? s : 0;
    return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(p, q, s), 0) - r;
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }
  // 角の丸い四角に近い断面（胴まわり）
  function soft(x, y, a, b) {
    const u = Math.abs(x / a), v = Math.abs(y / b);
    return (Math.cbrt(u * u * u + v * v * v) - 1) * Math.min(a, b);
  }

  function body(L) {
    // プリーツの入ったフレアスカート
    const fold = (x, y) => Math.sin(Math.atan2(y / 0.76, x) * 11 + 0.6);
    solid(L, 1, (x, y, z) => {
      const m = 1 + 0.1 * ((28 - z) / 28) * fold(x, y);
      const r = (9 + (28 - z) * 0.44) * m, v = y / 0.76;
      return Math.max((Math.sqrt(x * x + v * v) - r) * 0.76, -z, z - 29);
    }, [-25, 25, -19, 19, 0, 29], (x, y, z) => {
      const s = fold(x, y);
      if (z < 1.5) return RD;
      return s < -0.45 ? RD : s > 0.75 ? RL : R;
    });
    // ノースリーブの身ごろ（えりと袖ぐり）
    const neck = x => Math.min(50, 40.5 + x * x * 0.17);
    solid(L, 11, (x, y, z) => {
      const a = 8.8 + (z - 28) * 0.17, b = 5.6 + Math.min(8, z - 28) * 0.08;
      const arm = ell(Math.abs(x) - 13.4, y, z - 45, 5, 12, 7.5);
      return Math.max(soft(x, y, a, b), 28 - z, z - neck(x) - (y < -1 ? 6 : 0), -arm);
    }, [-14, 14, -8, 8, 28, 50], (x, y, z) => {
      if (z > neck(x) - 1.1 && Math.abs(x) < 6.8) return IN;
      if (y > 2 && Math.abs(Math.abs(x) - 4.6 - (z - 30) * 0.12) < 0.55 && z < 39) return RD; // 胸の縫い目
      return R;
    });
    // 細い白ベルトと金のバックル
    solid(L, 12, (x, y, z) => Math.max(soft(x, y, 9.7, 6.4), 27 - z, z - 31.4), [-11, 11, -8, 8, 27, 31.4], W);
    solid(L, 13, (x, y, z) => rbox(x, y - 7, z - 29.2, 2.9, 1, 3.1, 0.8), [-4, 4, 5, 9, 26, 33], (x, y, z) => (Math.abs(x) < 1.2 && Math.abs(z - 29.2) < 1.4 ? R[1] : GOLD));
  }

  // 裾が波打ちながら左右へ
  const hem = y => Math.max(0, Math.min(1, (y - 36) / 23));
  function scene(t) {
    blit(layer("body", body),
      (x, y) => Math.round(1.6 * wave(t, 48, -(y - 36) * 0.06) * hem(y)),
      (x, y) => Math.round(1.6 * wave(t, 24, -x * 0.27) * hem(y - 4)));
  }

  function deco(t) {
    const a = P(3, 8.4, 31), b = P(-14, 8, 10), c = P(14, 6, 6);
    sparkle(t, 4, a[0], a[1]);
    sparkle(t, 20, b[0], b[1], hx("#ffb0a0"));
    sparkle(t, 34, c[0], c[1], hx("#ffb0a0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_red_dress_iso;
},
function(){
const cloth_blue_cap_iso = (() => {
  // 青いキャップ帽　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 44, OY = 43, K = 1.06;
  const C = ramp("101f6a 1b34a4 2a55d8 4c83f2 9cc2ff");
  const CD = ramp("0b154c 101f6a 1b34a4 2645c0 3a68e0");
  const W = ramp("8d94bc b7bfe0 dbe2f6 f6f8ff ffffff");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 部品 id の表面を斜めに走るつや（下の色を amount だけ白へ寄せる）
  const glow = (c, k) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  };
  function sweep(t, id, amount, from, speed, width = 4, slope = 0.6) {
    const pos = from + t * speed;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x, d = x + y * slope - pos;
        if (d >= 0 && d < width && scr.id[i] === id && out[i] === scr.col[i]) out[i] = glow(out[i], d < 1 || d >= width - 1 ? amount * 0.5 : amount);
      }
    }
  }
  function ell(x, y, z, a, b, c) {
    const u = x / a, v = y / b, w = z / c;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * Math.min(a, b, c);
  }

  const plan = (x, y) => Math.sqrt((x / 15) ** 2 + ((y - 13) / 18) ** 2);
  const brimZ = (x, y) => 2.4 - (x / 15) ** 2 * 4.2 - Math.max(0, y - 18) * 0.12;

  function cap3(k) {
    const a = k * 0.045, ca = Math.cos(a), sa = Math.sin(a);
    // 前後の軸まわりに傾けた座標へ戻す
    const lx = (x, z) => x * ca - z * sa, lz = (x, z) => x * sa + z * ca;
    return L => {
      solid(L, 1, (x, y, z) => {
        const u = lx(x, z), w = lz(x, z);
        return Math.max(ell(u, y, w, 19, 19, 18), -w);
      }, [-22, 22, -20, 20, -7, 22], (x, y, z) => {
        const u = lx(x, z), w = lz(x, z);
        if (w < 2.6) return CD;
        // 前の白いワッペン
        if (y > 9) {
          const d = Math.hypot(u, (w - 10) * 1.1);
          if (d < 6.2) return Math.abs(u) + Math.abs(w - 10) < 3.6 ? C : W;
          if (d < 7.4) return CD;
        }
        // 6枚はぎの縫い目
        const s = Math.sin(3 * Math.atan2(y, u) + Math.PI / 2);
        if (Math.abs(s) < 0.13 && w < 16.5) return CD;
        if (Math.hypot(Math.abs(u) - 12, y - 7.5, w - 11.5) < 1.6) return CD[0];
        return C;
      });
      solid(L, 11, (x, y, z) => {
        const u = lx(x, z), w = lz(x, z);
        return Math.max((plan(u, y) - 1) * 14, Math.abs(w - brimZ(u, y)) - 1.4, 10 - y);
      }, [-19, 19, 9, 32, -9, 9], (x, y, z) => {
        const u = lx(x, z), w = lz(x, z), e = plan(u, y);
        if (w < brimZ(u, y) - 0.2) return CD;
        if (e > 0.6 && e < 0.8 && y > 16) return W;
        return C;
      });
      solid(L, 12, (x, y, z) => ell(lx(x, z), y, lz(x, z) - 18.4, 3, 3, 2.2), [-6, 6, -4, 4, 14, 23], C);
    };
  }

  const pose = t => Math.round(wave(t, 48) * 3);
  const bob = t => -Math.round(Math.abs(wave(t, 48)) * 2);
  function scene(t) {
    blit(layer("p" + pose(t), cap3(pose(t))), 0, bob(t));
  }

  function deco(t) {
    sweep(t, 1, 0.4, 4, 2.6, 5, 0.7);
    const a = P(-9, 6, 18), b = P(9, 27, 2);
    sparkle(t, 9, a[0], a[1] + bob(t));
    sparkle(t, 33, b[0], b[1] + bob(t), hx("#9cc2ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_cap_iso;
},
function(){
const cloth_white_sneakers_iso = (() => {
  // 白いスニーカー　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 39, OY = 44, K = 1;
  const W = ramp("7c82a8 a6aecf d2d8ec f1f4fc ffffff");
  const SOLE = ramp("6d7296 9298b8 bcc2da dfe3f2 f6f8fd");
  const BLUE = ramp("2a6ea8 3f93cc 64bcec 93d6fa cdefff");
  const IN = ramp("2f2c4c 3d3a5e 4b4870 5a5782 6b6894");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 画面上の折れ線（ひも・リボン）。edge 色で縁取る
  function cord(pts, c, edge, w = 1) {
    const dots = [];
    for (let s = 1; s < pts.length; s++) {
      const [ax, ay] = pts[s - 1], [bx, by] = pts[s];
      const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
        for (let q = 0; q < w; q++) dots.push([x + q, y]);
      }
    }
    if (edge) for (const [x, y] of dots) { put(x - 1, y, edge); put(x + 1, y, edge); put(x, y - 1, edge); put(x, y + 1, edge); }
    for (const [x, y] of dots) put(x, y, c);
  }
  // 角を丸めた箱（中心からの座標と半分の寸法）
  function rbox(x, y, z, a, b, c, r) {
    const p = Math.abs(x) - a + r, q = Math.abs(y) - b + r, s = Math.abs(z) - c + r;
    const u = p > 0 ? p : 0, v = q > 0 ? q : 0, w = s > 0 ? s : 0;
    return Math.sqrt(u * u + v * v + w * w) + Math.min(Math.max(p, q, s), 0) - r;
  }

  const top = u => (u < -3 ? 16 : Math.max(9.4, 16 - (u + 3) * 0.47));
  const plan = (u, v, a, b) => (Math.cbrt(Math.abs(u / a) ** 3 + Math.abs(v / b) ** 3) - 1) * b;

  function shoe(ox, oy) {
    return L => {
      const box = (z0, z1) => [ox - 19, ox + 19, oy - 9, oy + 9, z0, z1];
      // 底
      solid(L, 11, (x, y, z) => {
        const u = x - ox, v = y - oy;
        return Math.max(plan(u, v, 18, 8), Math.max(0, u - 9) * 0.28 - z, z - 5);
      }, box(0, 5), (x, y, z, nx, ny, nz) => {
        const u = x - ox;
        if (nz < 0.5 && z > 2 && z < 3.4) return BLUE[2];
        if (nz < 0.5 && z < 2 && Math.floor(u + 40) % 4 === 0) return SOLE[0];
        return SOLE;
      });
      // 甲
      solid(L, 12, (x, y, z) => {
        const u = x - ox, v = y - oy;
        const hole = (Math.hypot((u + 8.5) / 6.2, v / 4.6) - 1) * 4.6;
        const body = Math.max(plan(u, v, 17 - (z - 5) * 0.28, 7.3 - Math.max(0, z - 9) * 0.28), 4.6 - z, z - top(u) + v * v * 0.07);
        return Math.max(body, -Math.max(hole, 11 - z));
      }, box(4.6, 16), (x, y, z, nx, ny, nz) => {
        const u = x - ox, v = y - oy, hole = Math.hypot((u + 8.5) / 6.2, v / 4.6);
        if (hole < 1.1 && z > 10) return IN;
        if (hole < 1.42 && z > 13) return BLUE;
        if (u < -11 && z > 6 && z < 13) return BLUE;
        // ひもと穴
        if (u > -1 && u < 10 && z > 8) {
          if (Math.abs(v) < 3.4) return Math.floor(u + 30) % 3 === 0 ? W[0] : W[4];
          if (Math.abs(v) < 4.5) return Math.floor(u + 30) % 3 === 1 ? IN[2] : W[1];
        }
        // 側面の水色ライン
        if (Math.abs(v) > 3.8 && u > -8 && u < 11 && Math.abs(z - 7.2 - (u + 8) * 0.14) < 1.15) return BLUE;
        if (u > 9.5 && u < 10.7 && z > 6) return W[1];
        return W;
      });
      // べろ
      solid(L, 13, (x, y, z) => rbox(x - ox + 1.6, y - oy, z - 15.8 + (x - ox + 1.6) * 0.3, 2.6, 3.4, 2.6, 1.6), [ox - 6, ox + 3, oy - 5, oy + 5, 11, 20],
        (x, y, z) => (z > 17.4 ? BLUE : W));
    };
  }

  // トントンと交互に弾む
  function hop(p) {
    p %= 48;
    if (p < 12) return Math.round(6 * Math.sin(Math.PI * p / 12));
    if (p < 18) return Math.round(2 * Math.sin(Math.PI * (p - 12) / 6));
    return 0;
  }
  function scene(t) {
    blit(layer("a", shoe(-2, -11)), 0, -hop(t));
    blit(layer("b", shoe(3, 10)), 0, -hop(t + 24));
  }

  function deco(t) {
    // 着地の風
    for (const [ox, oy, p] of [[-2, -11, t], [3, 10, (t + 24) % 48]]) {
      const q = p - 12;
      if ((q >= 0 && q < 4) || (p >= 18 && p < 21)) {
        const a = P(ox + 18, oy + 8, 0), d = q < 4 ? q : p - 18;
        cord([[a[0] + 1 + d, a[1] - 1], [a[0] + 3 + d, a[1] - 2]], hx("#8fa0c8"));
        cord([[a[0] - 2 + d, a[1] + 2], [a[0] + d, a[1] + 3]], hx("#8fa0c8"));
      }
    }
    const a = P(12, 16, 9), b = P(5, -13, 13);
    sparkle(t, 20, a[0], a[1], hx("#93d6fa"));
    sparkle(t, 40, b[0], b[1], hx("#93d6fa"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_sneakers_iso;
},
function(){
const cloth_brown_boots_iso = (() => {
  // 茶色のショートブーツ　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 39, OY = 51, K = 0.98;
  const LE = ramp("4a2410 6e3814 975320 bc7430 e4a25a");
  const SO = ramp("1f100c 2f1a10 452718 5f3a22 7e5232");
  const LACE = ramp("9a7848 c4a064 e6c88a fbe4b0 fff4d6");
  const COL = ramp("8a5a30 ae7a46 cc9a62 e6bc84 f8dcac");
  const IN = ramp("24100a 30170d 3e2012 4c2a18 5a341e");
  const STITCH = hx("#e8b264");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 部品 id の表面を斜めに走るつや（下の色を amount だけ白へ寄せる）
  const glow = (c, k) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  };
  function sweep(t, id, amount, from, speed, width = 4, slope = 0.6) {
    const pos = from + t * speed;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x, d = x + y * slope - pos;
        if (d >= 0 && d < width && scr.id[i] === id && out[i] === scr.col[i]) out[i] = glow(out[i], d < 1 || d >= width - 1 ? amount * 0.5 : amount);
      }
    }
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }

  const top = u => (u < -2 ? 15.5 : Math.max(10.4, 15.5 - (u + 2) * 0.4));
  const plan = (u, v, a, b) => (Math.cbrt(Math.abs(u / a) ** 3 + Math.abs(v / b) ** 3) - 1) * b;
  const shaftA = z => 8.4 + Math.max(0, z - 21) * 0.1;

  function boot(ox, oy, id) {
    return L => {
      solid(L, id, (x, y, z) => {
        const u = x - ox, v = y - oy;
        return Math.max(plan(u, v, 17.4, 8.4), Math.max(0, u - 10) * 0.25 - z, z - 4.8, u > -5 && u < -1 ? 1.4 - z : -9);
      }, [ox - 19, ox + 19, oy - 10, oy + 10, 0, 4.8], (x, y, z) => (z > 3.6 ? SO[3] : SO));
      // 足首から甲までの革
      solid(L, id + 1, (x, y, z) => {
        const u = x - ox, v = y - oy;
        const foot = Math.max(plan(u, v, 16.6 - Math.max(0, z - 5) * 0.3, 7.8 - Math.max(0, z - 8) * 0.22), 4.4 - z, z - top(u) + v * v * 0.06);
        const shaft = Math.max(oval(u + 7.4, v, shaftA(z), 7.2), 8 - z, z - 28);
        const hole = Math.max(oval(u + 7.4, v, 6, 5), 24 - z);
        return Math.max(Math.min(foot, shaft), -hole);
      }, [ox - 18, ox + 18, oy - 9, oy + 9, 4.4, 28], (x, y, z, nx, ny, nz) => {
        const u = x - ox, v = y - oy, ring = oval(u + 7.4, v, 6, 5);
        if (z > 24 && ring < 0.6) return IN;
        if (z > 24.4) return COL;
        if (z > 23.2) return LE[0];
        // 正面の編み上げ
        const front = (u + 7.4 > 3.6 && z > 12) || (u > 0 && u < 7.5 && nz > 0.45);
        if (front && Math.abs(v) < 4.2) {
          const k = Math.floor(z > 15 ? z : u * 1.25 + 40);
          if (Math.abs(v) > 3) return k % 4 === 1 ? LACE[3] : LE[1];
          return (k + Math.floor(Math.abs(v))) % 4 < 1.5 ? LACE : LE[1];
        }
        if (front && Math.abs(v) < 5.2) return LE[0];
        if (z > 6 && z < 7.2 && Math.floor(u - v + 60) % 3 !== 0) return STITCH;
        if (u > 10 && u < 11.2) return LE[1];
        return LE;
      });
    };
  }

  const bob = (t, p) => (wave(t, 24, p) > 0.75 ? -1 : 0);
  function scene(t) {
    blit(layer("a", boot(-4, -10, 11)), 0, bob(t, 0));
    blit(layer("b", boot(4, 10, 13)), 0, bob(t, Math.PI));
  }

  function deco(t) {
    // 革をなでる白いつや
    sweep(t, 12, 0.45, 22, 1.8, 4, 0.5);
    sweep((t + 24) % 48, 14, 0.45, 14, 1.8, 4, 0.5);
    const a = P(-9, -3, 27), b = P(16, 12, 9);
    sparkle(t, 10, a[0], a[1]);
    sparkle(t, 34, b[0], b[1]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_brown_boots_iso;
},
function(){
const cloth_yellow_socks_iso = (() => {
  // 黄色い靴下　12fps・48コマ（アイソメ立体）
  // 投影は 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)。画素ごとに視線(1,1,1)を立体へ当て、上面・左面・右面の明暗を決める。
  const N = 80, A = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const ramp = s => s.split(" ").map(c => hx("#" + c)); // 暗→明の5段階
  const INK = hx("#251728"), WHITE = hx("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -N, N];
  const OX = 39, OY = 55, K = 1.08;
  const M = ramp("8a4f08 b87408 e29a12 f7bc28 ffd95c");
  const MD = ramp("6a3a06 8a4f08 b87408 d28c10 eaaa22");
  const W = ramp("a89c9c cfc6c4 ece6e0 fffdf6 ffffff");
  const IN = ramp("4a2804 5c3406 704008 844c0a 9a5c0c");

  const mk = () => ({ col: new Uint32Array(A), lin: new Uint32Array(A), dep: new Float32Array(A).fill(-1e9), id: new Uint8Array(A) });
  const scr = mk(), cache = {};
  function layer(key, build) {
    let L = cache[key];
    if (!L) { L = cache[key] = mk(); build(L); }
    return L;
  }

  function shade(r, nx, ny, nz, px, py) {
    const l = -0.26 * nx + 0.51 * ny + 0.82 * nz + (BAYER[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.13;
    return r[l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0];
  }

  // f(x,y,z) <= 0 が立体の内側。box は [x0,x1,y0,y1,z0,z1]。mat は色の階段、または (x,y,z,nx,ny,nz,画素) を受けて階段か単色を返す関数。
  // id が 10 以上の部品は、手前に重なるところへ境界線が入る。
  function solid(L, id, f, box, mat) {
    const [x0, x1, y0, y1, z0, z1] = box;
    const left = Math.max(2, Math.floor(OX + K * (x0 - y1))), right = Math.min(N - 3, Math.ceil(OX + K * (x1 - y0)));
    const top = Math.max(2, Math.floor(OY + K * ((x0 + y0) / 2 - z1))), bottom = Math.min(N - 3, Math.ceil(OY + K * ((x1 + y1) / 2 - z0)));
    for (let py = top; py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K;
        const X = v + u / 2, Y = v - u / 2, i = py * N + px;
        const lo = Math.max(x0 - X, y0 - Y, z0), hi = Math.min(x1 - X, y1 - Y, z1);
        if (lo > hi || L.dep[i] >= X + Y + 3 * hi) continue;
        let s = hi, found = false;
        for (;;) {
          if (f(X + s, Y + s, s) <= 0) { found = true; break; }
          if (s <= lo) break;
          s = Math.max(lo, s - 0.6);
        }
        if (!found) continue;
        let far = Math.min(hi, s + 0.6);
        for (let k = 0; k < 5; k++) {
          const m = (s + far) / 2;
          if (f(X + m, Y + m, m) <= 0) s = m; else far = m;
        }
        const d = X + Y + 3 * s;
        if (d <= L.dep[i]) continue;
        const x = X + s, y = Y + s, z = s, e = 0.35;
        let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
        const n = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= n; ny /= n; nz /= n;
        const r = typeof mat === "function" ? mat(x, y, z, nx, ny, nz, i) : mat;
        if (typeof r === "number") { L.col[i] = r; L.lin[i] = r; }
        else { L.col[i] = shade(r, nx, ny, nz, px, py); L.lin[i] = r[0]; }
        L.dep[i] = d; L.id[i] = id;
      }
    }
  }

  // 作っておいた層を、整数のずれ（数値か (x,y) の関数）を付けて重ねる
  function blit(S, fx = 0, fy = 0) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - (typeof fx === "function" ? fx(x, y) : fx), v = y - (typeof fy === "function" ? fy(x, y) : fy);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const j = v * N + u, i = y * N + x;
        if (!S.col[j] || S.dep[j] <= scr.dep[i]) continue;
        scr.col[i] = S.col[j]; scr.lin[i] = S.lin[j]; scr.dep[i] = S.dep[j]; scr.id[i] = S.id[j];
      }
    }
  }

  function finish() {
    const { col, lin, dep, id } = scr;
    for (let i = 0; i < A; i++) {
      let c = col[i];
      if (c) {
        for (const d of NEAR) {
          const j = i + d;
          if (col[j] && id[j] !== id[i] && dep[j] - dep[i] > (id[j] >= 10 ? 0.7 : 6)) { c = lin[j]; break; }
        }
      } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) c = INK;
      out[i] = c;
    }
  }

  const wave = (t, period, phase = 0) => Math.sin(t / period * Math.PI * 2 + phase);
  // 立体上の点を画面の整数座標へ
  const P = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z))];
  function put(x, y, c) { if (x > 0 && y > 0 && x < N - 1 && y < N - 1) out[y * N + x] = c; }
  // きらめき。at コマ目から8コマかけて開いて閉じる
  function sparkle(t, at, x, y, tip = hx("#ffe66d")) {
    const d = (t - at + 48) % 48;
    if (d >= 8) return;
    const r = [1, 2, 3, 3, 2, 2, 1, 1][d];
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const c = k === r && r > 1 ? tip : WHITE;
      put(x - k, y, c); put(x + k, y, c); put(x, y - k, c); put(x, y + k, c);
    }
  }
  // 楕円の断面（柱の側面）
  function oval(x, y, a, b) {
    const u = x / a, v = y / b;
    return (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
  }
  // 太さが変わる丸棒。点 a→b、半径 ra→rb
  function cap(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz);
    h = h < 0 ? 0 : h > 1 ? 1 : h;
    const dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * h;
  }

  function sock(ox, oy, lift, id) {
    return L => {
      // 足の部分（つま先が上下する）
      const heel = [ox - 6, oy, 6.6], toe = [ox + 10, oy, 6 + lift], ankle = [ox - 5, oy, 15];
      solid(L, id, (x, y, z) => Math.min(cap(x, y, z, heel, toe, 6.4, 5.8), cap(x, y, z, ankle, heel, 6.2, 6.4)),
        [ox - 13, ox + 17, oy - 7, oy + 7, 0, 22 + lift], (x, y, z) => {
          const u = x - ox;
          if (u > 9.6 || (u < -7.5 && z < 10)) return MD;
          if (u > 8.6 || (u < -6.5 && z < 11)) return MD[1];
          return Math.floor(y - oy + 30) % 3 === 0 && z > 8 ? MD[3] : M;
        });
      // 筒と履き口
      solid(L, id, (x, y, z) => {
        const u = x - ox + 5, v = y - oy, r = z > 31 ? 0.5 : 0;
        return Math.max(oval(u, v, 6.2 + r, 5.9 + r), 13 - z, z - 36, -Math.max(oval(u, v, 4.9, 4.6), 30 - z));
      }, [ox - 13, ox + 3, oy - 8, oy + 8, 13, 36], (x, y, z) => {
        const u = x - ox + 5, v = y - oy, rib = Math.floor((Math.atan2(v, u) + 4) * 6.4) % 2;
        if (z > 29 && oval(u, v, 4.9, 4.6) < 0.5) return IN;
        if ((z > 27 && z < 29.4) || (z > 22.8 && z < 25.2)) return W;
        if (z > 31) return rib ? MD[3] : M;
        return rib ? MD[3] : M;
      });
    };
  }

  // 左右交互につま先を持ち上げる
  const kick = p => Math.max(0, Math.round(wave(p, 24) * 4));
  const step = p => (kick(p) > 2 ? -1 : 0);
  function scene(t) {
    const a = t < 24 ? kick(t % 24) : 0, b = t >= 24 ? kick(t % 24) : 0;
    blit(layer("a" + a, sock(-3, -9, a, 11)), 0, t < 24 ? step(t % 24) * 2 : 0);
    blit(layer("b" + b, sock(3, 9, b, 12)), 0, t >= 24 ? step(t % 24) * 2 : 0);
  }

  function deco(t) {
    const a = P(-12, -6, 36), b = P(14, 11, 9);
    sparkle(t, 8, a[0], a[1]);
    sparkle(t, 32, b[0], b[1]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    scr.col.fill(0); scr.dep.fill(-1e9); scr.id.fill(0);
    scene(t);
    finish();
    deco(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_socks_iso;
}
]);
