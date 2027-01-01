window.pixelBatch("9911-iso",[
function(){
const stat_black_pen_iso = (() => {
  // 黒いゲルペン　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 40, K = 0.95;
  const BK = ramp("171122 261f37 39304f 564b76 8c80b4");
  const GR = ramp("1c1828 2c283c 433e58 605a7a 8a84a6");
  const SV = ramp("55557a 8585a8 b4b4d0 dedeee ffffff");
  const SPEC = hx("#d9d2ff");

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
  // 2点を結ぶ丸棒が収まる箱
  const around = (a, b, r) => [0, 1, 2].flatMap(k => [Math.min(a[k], b[k]) - r, Math.max(a[k], b[k]) + r]);

  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  // 視線の軸まわりに回す（画面の中で軽く傾く）
  const turn = (v, a) => {
    const c = Math.cos(a), s = Math.sin(a), k = 0.57735, d = (v[0] + v[1] + v[2]) * k * (1 - c);
    return [v[0] * c + k * (v[2] - v[1]) * s + k * d, v[1] * c + k * (v[0] - v[2]) * s + k * d, v[2] * c + k * (v[1] - v[0]) * s + k * d];
  };
  const radius = s => (s < 2 ? 1 : s < 11 ? 1 + (s - 2) * 0.44 : s < 24 ? 5.4 : s < 26 ? 5.1 : s < 52 ? 4.8 : s < 56 ? 5.3 : 3.2);
  const axis = k => {
    const d = turn(norm([0.35, -0.65, 0.68]), k * 0.056);
    const n = turn(norm([-0.31, 0.61, 0.73]), k * 0.056);
    const m = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
    return { d, n, m, tip: d.map(v => -v * 30), end: d.map(v => v * 30) };
  };

  // 斜めの長い立体は、軸を区切った小さな箱ごとに計算して軽くする
  const slices = (a, b, r, n) => Array.from({ length: n }, (_, i) => around(a.map((v, k) => v + (b[k] - v) * i / n), a.map((v, k) => v + (b[k] - v) * (i + 1) / n), r));

  function pen(k) {
    const { d, n, m, tip, end } = axis(k);
    // 軸に沿った距離 s と、軸からの2方向のずれ a, b
    const local = (x, y, z) => {
      const px = x - tip[0], py = y - tip[1], pz = z - tip[2];
      return [px * d[0] + py * d[1] + pz * d[2], px * n[0] + py * n[1] + pz * n[2], px * m[0] + py * m[1] + pz * m[2]];
    };
    return L => {
      for (const box of slices(tip, end, 6, 6)) solid(L, 1, (x, y, z) => {
        const [s, a, b] = local(x, y, z);
        return Math.max(Math.sqrt(a * a + b * b) - radius(s), -s, s - 60);
      }, box, (x, y, z, nx, ny, nz) => {
        const s = local(x, y, z)[0], gloss = 0.18 * nx + 0.6 * ny + 0.78 * nz;
        if (s < 2.4) return SV[0];
        if (s < 11) return gloss > 0.96 ? WHITE : SV;
        if (s < 12.2 || (s >= 24 && s < 26) || (s >= 52 && s < 56)) return SV;
        if (s < 24) return Math.floor(s) % 3 === 0 ? GR[0] : GR;
        return gloss > 0.965 ? SPEC : BK;
      });
      // 銀のクリップ
      for (const box of slices(axis(k).d.map(v => v * -1), end, 9, 4)) solid(L, 11, (x, y, z) => {
        const [s, a, b] = local(x, y, z);
        return Math.min(rbox(s - 43, a - 7.2, b, 12.5, 1.1, 1.8, 0.9), rbox(s - 53.6, a - 5.8, b, 2, 2.2, 1.8, 0.7), rbox(s - 31.6, a - 6.6, b, 1.6, 1.5, 2, 1.1));
      }, box, SV);
    };
  }

  const pose = t => Math.round(wave(t, 48) * 2);
  const bob = t => Math.round(wave(t, 24) * 0.9);
  function scene(t) {
    blit(layer("p" + pose(t), pen(pose(t))), 0, bob(t));
  }

  function deco(t) {
    sweep(t, 1, 0.35, -60, 2.8, 4, -0.85);
    const { tip } = axis(pose(t)), p = P(tip[0], tip[1], tip[2]);
    sparkle(t, 6, p[0] + 1, p[1] + bob(t), hx("#9fd8ff"));
    sparkle(t, 28, p[0] + 1, p[1] + bob(t), hx("#9fd8ff"));
    const q = P(12, -20, 20);
    sparkle(t, 40, q[0], q[1] + bob(t));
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
return stat_black_pen_iso;
},
function(){
const stat_pencil_yellow_iso = (() => {
  // 黄色い六角鉛筆　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 40, K = 0.93;
  const Y = ramp("a86408 d48e0c f6bc18 ffd93c fff09a");
  const WOOD = ramp("8a5a30 b07c48 d8a468 f0c890 ffe6bc");
  const LEAD = ramp("1c1a28 2e2c40 44425a 636080 a8a6c4");
  const SV = ramp("55557a 8585a8 b4b4d0 dedeee ffffff");
  const PINK = ramp("9a2c50 c44870 e86a90 ff93b0 ffc4d4");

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
  // 2点を結ぶ丸棒が収まる箱
  const around = (a, b, r) => [0, 1, 2].flatMap(k => [Math.min(a[k], b[k]) - r, Math.max(a[k], b[k]) + r]);

  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  // 視線の軸まわりに回す（画面の中で軽く傾く）
  const turn = (v, a) => {
    const c = Math.cos(a), s = Math.sin(a), k = 0.57735, d = (v[0] + v[1] + v[2]) * k * (1 - c);
    return [v[0] * c + k * (v[2] - v[1]) * s + k * d, v[1] * c + k * (v[0] - v[2]) * s + k * d, v[2] * c + k * (v[1] - v[0]) * s + k * d];
  };
  const axis = k => {
    const d = turn(norm([0.35, -0.65, 0.68]), k * 0.064);
    const n = turn(norm([-0.31, 0.61, 0.73]), k * 0.064);
    const m = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
    return { d, n, m, tip: d.map(v => -v * 31), end: d.map(v => v * 31) };
  };
  // 六角の断面（少し回して3面を見せる）
  const hex = (a, b) => {
    const u = a * 0.966 - b * 0.259, v = a * 0.259 + b * 0.966;
    return Math.max(Math.abs(u), Math.abs(0.5 * u + 0.866 * v), Math.abs(0.5 * u - 0.866 * v));
  };

  // 斜めの長い立体は、軸を区切った小さな箱ごとに計算して軽くする
  const slices = (a, b, r, n) => Array.from({ length: n }, (_, i) => around(a.map((v, k) => v + (b[k] - v) * i / n), a.map((v, k) => v + (b[k] - v) * (i + 1) / n), r));

  function pencil(k) {
    const { d, n, m, tip, end } = axis(k);
    const local = (x, y, z) => {
      const px = x - tip[0], py = y - tip[1], pz = z - tip[2];
      return [px * d[0] + py * d[1] + pz * d[2], px * n[0] + py * n[1] + pz * n[2], px * m[0] + py * m[1] + pz * m[2]];
    };
    return L => {
      // 削った先と黄色い軸
      for (const box of slices(tip, axis(k).d.map(v => v * 17), 7, 5)) solid(L, 1, (x, y, z) => {
        const [s, a, b] = local(x, y, z);
        const cone = Math.sqrt(a * a + b * b) - (0.6 + s * 0.44);
        return Math.max(hex(a, b) - 5.3, cone, -s, s - 47);
      }, box, (x, y, z, nx, ny, nz) => {
        const [s, a, b] = local(x, y, z);
        if (s < 5) return -0.26 * nx + 0.51 * ny + 0.82 * nz > 0.8 ? LEAD[4] : LEAD;
        if (hex(a, b) <= 5.02) return WOOD;
        // 六角の面はむらなく塗り分ける
        const l = -0.26 * nx + 0.51 * ny + 0.82 * nz;
        return Y[l > 0.84 ? 4 : l > 0.5 ? 3 : l > 0.1 ? 2 : 1];
      });
      // 銀の金具
      solid(L, 11, (x, y, z) => {
        const [s, a, b] = local(x, y, z);
        return Math.max(Math.sqrt(a * a + b * b) - 5.9, 46.5 - s, s - 54);
      }, around(axis(k).d.map(v => v * 15), axis(k).d.map(v => v * 23), 7), (x, y, z) => {
        const s = local(x, y, z)[0];
        return (s > 48.4 && s < 49.6) || (s > 51 && s < 52.2) ? SV[1] : SV;
      });
      // ピンクの消しゴム
      solid(L, 12, (x, y, z) => {
        const [s, a, b] = local(x, y, z);
        const q = Math.max(0, s - 58.5);
        return Math.max(Math.sqrt(a * a + b * b) - Math.sqrt(Math.max(0, 30 - q * q * 2.2)), 54 - s, s - 62);
      }, around(axis(k).d.map(v => v * 23), end, 7), PINK);
    };
  }

  const pose = t => Math.round(wave(t, 48) * 2);
  const bob = t => Math.round(wave(t, 24, 1) * 0.9);
  function scene(t) {
    blit(layer("p" + pose(t), pencil(pose(t))), 0, bob(t));
  }

  function deco(t) {
    sweep(t, 1, 0.55, -60, 2.8, 4, -0.85);
    const { tip } = axis(pose(t)), p = P(tip[0], tip[1], tip[2]);
    sparkle(t, 6, p[0] + 1, p[1] + bob(t), hx("#9fd8ff"));
    sparkle(t, 30, p[0] + 1, p[1] + bob(t), hx("#9fd8ff"));
    const q = P(12, -22, 22);
    sparkle(t, 18, q[0], q[1] + bob(t), hx("#ffc4d4"));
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
return stat_pencil_yellow_iso;
},
function(){
const stat_white_eraser_iso = (() => {
  // 白い消しゴム　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 49, K = 1.02;
  const W = ramp("8f8aa8 b6b2cc dbd8ea f7f6fd ffffff");
  const BL = ramp("142a78 1e44ac 2f66da 4f8cf2 9cc4ff");
  const ST = ramp("8a94c0 b4c0e4 dce6fa f8fbff ffffff");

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

  function eraser(k) {
    const a = k * 0.04, ca = Math.cos(a), sa = Math.sin(a);
    // 手前奥の軸まわりに傾けた座標へ戻す
    const lx = (x, z) => x * ca - z * sa, lz = (x, z) => x * sa + z * ca;
    return L => {
      solid(L, 1, (x, y, z) => rbox(lx(x, z), y, lz(x, z) - 9, 20.5, 11, 9, 3.4), [-27, 27, -12, 12, -8, 27], W);
      solid(L, 11, (x, y, z) => rbox(lx(x, z) + 5.5, y, lz(x, z) - 9, 14.5, 11.8, 9.8, 2), [-27, 20, -13, 13, -9, 27], (x, y, z, nx, ny, nz) => {
        const u = lx(x, z), w = lz(x, z);
        if ((u > 1.6 && u < 4.2) || (u > 5.6 && u < 6.9)) return ST;
        if (y > 10 && Math.abs(u + 9) + Math.abs(w - 9) * 1.15 < 6) return Math.abs(u + 9) + Math.abs(w - 9) * 1.15 < 3 ? BL[3] : ST;
        if (nz > 0.8 && Math.abs(u + 9) + Math.abs(y) * 1.1 < 5.5) return ST;
        if (u < -17.6) return BL[1];
        return BL;
      });
      // 消しかす
      for (const [cx, cy, r] of [[17, 17, 1.7], [10, 19, 1.2], [22, 13.5, 1.1]]) {
        solid(L, 12, (x, y, z) => rbox(x - cx, y - cy, z - r, r * 1.5, r, r, r * 0.8), [cx - 3, cx + 3, cy - 2, cy + 2, 0, r * 2], W);
      }
    };
  }

  const pose = t => Math.round(wave(t, 48) * 3);
  function scene(t) {
    blit(layer("p" + pose(t), eraser(pose(t))));
  }

  function deco(t) {
    sweep(t, 1, 0.7, 4, 2.4, 4, 0.7);
    sweep(t, 11, 0.3, 4, 2.4, 4, 0.7);
    const k = pose(t) * 0.04, at = (x, y, z) => P(x * Math.cos(k) + z * Math.sin(k), y, z * Math.cos(k) - x * Math.sin(k));
    const a = at(19, 10, 17), b = at(-18, 10, 18), c = at(20, -9, 17);
    sparkle(t, 5, a[0], a[1], hx("#9cc4ff"));
    sparkle(t, 22, b[0], b[1], hx("#9cc4ff"));
    sparkle(t, 36, c[0], c[1], hx("#9cc4ff"));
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
return stat_white_eraser_iso;
},
function(){
const stat_glue_bottle_iso = (() => {
  // 液体のりボトル　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 61, K = 1;
  const GL = ramp("6f86aa 95b0d2 bfd8ee dfeffb ffffff");
  const LQ = ramp("a8700e cc9418 eab430 ffd052 ffe890");
  const SURF = hx("#ffdc6a"), SURFD = hx("#f2be3a"), SURFE = hx("#fff5c2");
  const OR = ramp("9a3a08 c85608 f07a14 ff9c30 ffc46c");
  // ガラスに当たった点を覚えておき、液面はコマごとに計算する
  const gx = new Float32Array(6400), gy = new Float32Array(6400), gz = new Float32Array(6400);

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

  const girth = z => {
    if (z < 4) return 13.4 + Math.sqrt(Math.max(0, 16 - (4 - z) ** 2)) * 0.65;
    if (z < 28) return 16;
    if (z < 37) return 9 + 7 * Math.sqrt(Math.max(0, 1 - ((z - 28) / 9) ** 2));
    return 9;
  };

  function bottle(L) {
    solid(L, 1, (x, y, z) => Math.max(Math.sqrt(x * x + y * y) - girth(z), -z, z - 40), [-16, 16, -16, 16, 0, 40], (x, y, z, nx, ny, nz, i) => {
      gx[i] = x; gy[i] = y; gz[i] = z;
      return GL;
    });
    // オレンジのふた
    solid(L, 11, (x, y, z) => Math.max(Math.sqrt(x * x + y * y) - 11.6, 39.5 - z, z - 46), [-12, 12, -12, 12, 39.5, 46], (x, y, z, nx, ny, nz) => {
      if (nz > 0.8) return OR;
      return Math.floor((Math.atan2(y, x) + 4) * 7) % 2 ? OR[1] : OR;
    });
    solid(L, 12, (x, y, z) => Math.max(ell(x, y, z - 46, 10.2, 10.2, 9), 46 - z), [-11, 11, -11, 11, 46, 56], (x, y, z, nx, ny, nz) => {
      const h = (Math.floor(x * 0.75 + 20) * 7 + Math.floor(y * 0.75 + 20) * 13 + Math.floor(z * 0.75) * 5) % 9;
      if (h === 0) return OR[1];
      if (h === 4 && nz > 0.4) return OR[4];
      return OR;
    });
  }

  function scene(t) {
    blit(layer("body", bottle));
    // 液体：傾く液面を奥行きから解く
    const a = 0.09 * wave(t, 48), b = 0.06 * wave(t, 24, 1.4), h = 26;
    for (let py = 2; py < N - 2; py++) {
      for (let px = 2; px < N - 2; px++) {
        const i = py * N + px;
        if (scr.id[i] !== 1) continue;
        const x = gx[i], y = gy[i], z = gz[i], r = Math.sqrt(x * x + y * y) || 1;
        const u = (px + 0.5 - OX) / K, v = (py + 0.5 - OY) / K, X = v + u / 2, Y = v - u / 2;
        const s = (h + a * X + b * Y) / (1 - a - b), sx = X + s, sy = Y + s;
        let c = 0;
        if (z <= h + a * x + b * y && z > 2.2 && r > 0) {
          c = shade(LQ, x / r, y / r, z > 30 ? 0.6 : 0, px, py);
        } else if (z > h && sx * sx + sy * sy < 14.6 * 14.6 && s < z) {
          const q2 = sx * sx + sy * sy;
          c = q2 > 13.2 * 13.2 ? (sx + sy > 0 ? SURFE : SURFD) : SURF;
          if (q2 > 60 && q2 < 100 && sy - sx > 7) c = SURFE;
        }
        if (c) { scr.col[i] = c; scr.lin[i] = LQ[0]; }
        // ガラスの映り込み
        const q = Math.atan2(y, x);
        if (Math.abs(q - 1.98) < 0.085 && z > 5 && z < 29) scr.col[i] = WHITE;
        else if (Math.abs(q - 1.68) < 0.05 && z > 17 && z < 27) scr.col[i] = WHITE;
        else if (Math.abs(q + 0.34) < 0.06 && z > 7 && z < 27) scr.col[i] = GL[3];
        else if (z < 2.2 || (z > 37.2 && z < 38.4)) scr.col[i] = z < 2.2 ? GL[1] : GL[4];
      }
    }
  }

  function deco(t) {
    // 液中の泡
    for (const [x, y, off, r] of [[5, 13, 0, 2], [13, 7, 17, 1], [-4, 14, 31, 1]]) {
      const z = 5 + ((t + off) % 48) * 0.4, p = P(x, y, z);
      if (z > 21) continue;
      put(p[0], p[1], WHITE);
      put(p[0] + 1, p[1], LQ[4]); put(p[0], p[1] + 1, LQ[4]);
      if (r > 1) { put(p[0] + 1, p[1] + 1, LQ[2]); put(p[0] - 1, p[1] + 1, LQ[4]); put(p[0] + 2, p[1], LQ[4]); }
    }
    const a = P(-2, 10, 51), b = P(6, 14, 31);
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
return stat_glue_bottle_iso;
},
function(){
const stat_notebook_pink_iso = (() => {
  // ピンクの手帳　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 59, K = 0.96;
  const PK = ramp("8e2f66 bd4c86 e872a8 ff9cc4 ffd4e4");
  const SP = ramp("74245a 9a3470 c45090 e26ea8 f794c2");
  const BAND = ramp("2c0a28 420f3a 5a1a4e 76286a 96408a");
  const PG = ramp("9a8260 c4aa80 e6d2a6 fbecc8 fffaea");
  const GOLD = ramp("8a5608 c08412 eab52a ffd84e fff3a8");
  const ST = hx("#ffe0ee");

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

  function book(L) {
    // 表紙
    solid(L, 5, (x, y, z) => rbox(x, y - 4.9, z - 21, 14.5, 1.5, 21, 1.2), [-15, 15, 3, 7, 0, 42], (x, y, z) => {
      if (y < 6) return x > 13 || z > 40.6 ? SP : PK;
      const u = (x + 2.6) / 6.6, w = (z - 22.5) / 6.6, q = u * u + w * w - 1;
      if (q * q * q - u * u * w * w * w <= 0) return u < -0.25 && w > 0.1 ? GOLD[4] : w < -0.35 || u > 0.55 ? GOLD[1] : GOLD[3];
      const edge = Math.max(Math.abs(x - 0.2) - 11.8, Math.abs(z - 21) - 17.6);
      if (x < -9.6 && x > -11) return SP;
      if (edge > -0.5 && edge < 0.6 && Math.floor(x - y * 0 + z + 60) % 3 !== 0) return ST;
      return PK;
    });
    solid(L, 2, (x, y, z) => rbox(x, y + 5.2, z - 21, 14.5, 1.8, 21, 1.4), [-15, 15, -7.5, -3, 0, 42], PK);
    // 背と小口
    solid(L, 3, (x, y, z) => rbox(x + 13.4, y, z - 21, 2, 7, 21, 1.9), [-16, -11, -7, 7, 0, 42], SP);
    solid(L, 4, (x, y, z) => rbox(x - 0.2, y, z - 20.6, 12.8, 3.6, 20, 0.4), [-13, 13.4, -4, 4, 0, 41], (x, y, z, nx) => {
      const line = Math.floor((y + 10) * 0.9) % 2;
      return nx > 0.7 ? PG[line ? 1 : 2] : line ? PG[2] : PG;
    });
    // ゴムバンド
    solid(L, 12, (x, y, z) => Math.min(rbox(x - 7.6, y - 6.6, z - 21, 1.1, 0.8, 21.6, 0.4), rbox(x - 7.6, y, z - 42.2, 1.1, 7.2, 0.9, 0.4)), [5, 10, -8, 8.5, 0, 43.5], BAND);
  }

  const bob = t => Math.round(wave(t, 48) * 1.2) - 1;
  function scene(t) {
    blit(layer("body", book), 0, bob(t));
  }

  function deco(t) {
    // 金の栞ひも
    const sw = wave(t, 24), dy = bob(t);
    const pts = [P(1, 5, 0), P(2 + sw * 0.9, 6, -4.5), P(2.5 + sw * 2.6, 6.5, -9)];
    for (const p of pts) p[1] += dy;
    cord(pts, GOLD[2], INK, 3);
    const e = pts[2];
    put(e[0], e[1] + 1, GOLD[3]); put(e[0] + 2, e[1] + 1, GOLD[1]); put(e[0] + 1, e[1], INK);
    put(e[0], e[1] + 2, INK); put(e[0] + 2, e[1] + 2, INK);
    sweep(t, 5, 0.35, -10, 2.4, 4, 0.6);
    const a = P(-4, 7.5, 28), b = P(13, 6.4, 40), c = P(-12, -4, 42);
    sparkle(t, 8, a[0], a[1] + dy);
    sparkle(t, 30, b[0], b[1] + dy);
    sparkle(t, 40, c[0], c[1] + dy, hx("#ffc4dc"));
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
return stat_notebook_pink_iso;
},
function(){
const stat_binder_blue_iso = (() => {
  // 青いリングファイル　12fps・48コマ（アイソメ立体）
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
  const OX = 38, OY = 58, K = 1;
  const BL = ramp("10307c 1a48b0 2a6ada 4a92f4 9cccff");
  const BD = ramp("0a2058 10307c 1c429c 2a58bc 4276da");
  const PG = ramp("8a88a8 b4b4d0 dcdeee f8f9ff ffffff");
  const SV = ramp("55557a 8585a8 b4b4d0 dedeee ffffff");
  const YE = ramp("a86408 d48e0c f6bc18 ffd93c fff09a");
  const RE = ramp("8c1830 b82c40 e44c58 ff7880 ffb0b0");
  const RULE = hx("#9ec4ee");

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

  // (hx0, hy0) を軸に angle だけ開いた板の座標。u は軸からの距離、w は厚み方向
  const hinge = (hx0, hy0, angle) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    return [(x, y) => (x - hx0) * c + (y - hy0) * s, (x, y) => -(x - hx0) * s + (y - hy0) * c];
  };
  const reach = (hx0, hy0, len, angle) => [hx0 - 3, hx0 + len * Math.cos(angle) + 5, hy0 - 4, hy0 + len * Math.sin(angle) + 5];

  function back(L) {
    solid(L, 1, (x, y, z) => rbox(x - 1.5, y + 5.4, z - 22, 15.5, 1.6, 22, 1), [-15, 18, -8, -3, 0, 44], (x, y, z) => (z > 2 && z < 42 && x < 14.6 ? BD : BL));
    solid(L, 11, (x, y, z) => rbox(x + 13.2, y + 1.6, z - 22, 2.8, 5.4, 22, 2.2), [-17, -10, -7, 4, 0, 44], (x, y, z) => {
      if (x < -15.2 && Math.abs(z - 9) < 2.2 && Math.abs(y + 1.6) < 2.2) return SV;
      return z > 36 && z < 38 ? BL[4] : BL;
    });
  }

  function pages(curl) {
    return L => {
      [[-3.4, 0.07], [-1.2, 0.17], [0.4, 0.27]].forEach(([y0, angle], j) => {
        const [u, w] = hinge(-12, y0, angle);
        const lift = j === 2 ? curl : 0;
        const bend = (x, y, z) => w(x, y) - lift * Math.max(0, u(x, y) - 16) * Math.max(0, z - 26) * 0.008;
        const [a, b, c, d] = reach(-12, y0, 27, angle);
        solid(L, 12 + j, (x, y, z) => rbox(u(x, y) - 13.2, bend(x, y, z), z - 22, 13.2, 0.75, 20, 0.4), [a, b, c, d + 8, 2, 42], (x, y, z) => {
          const s = u(x, y);
          if (s > 25.4) return PG[1];
          if (s > 9 && s < 23 && Math.floor(z) % 5 === 0 && z > 6 && z < 38) return RULE;
          if (lift > 1 && s > 20 && z > 34) return PG[4];
          return PG;
        });
        // 見出しの付せん
        if (j < 2) {
          const zc = j ? 19 : 31, col = j ? RE : YE;
          solid(L, 16 + j, (x, y, z) => rbox(u(x, y) - 27.4, w(x, y), z - zc, 2, 0.9, 3.6, 0.7), [a, b + 4, c, d + 3, zc - 4, zc + 4], col);
        }
      });
    };
  }

  function front(k) {
    const angle = 0.52 + k * 0.03;
    const [u, w] = hinge(-13, 3, angle);
    return L => {
      const [a, b, c, d] = reach(-13, 3, 28, angle);
      solid(L, 18, (x, y, z) => rbox(u(x, y) - 13.6, w(x, y), z - 22, 13.6, 1.6, 22, 1), [a, b, c, d, 0, 44], (x, y, z) => {
        const s = u(x, y), t = w(x, y);
        if (t > 0.7) {
          // 白い見出しラベル
          if (s > 7 && s < 21 && z > 25 && z < 37) {
            if (s < 8 || s > 20 || z < 26.2 || z > 35.8) return BD[1];
            if (z > 31.5 && z < 33.6) return RE[3];
            if (z > 28 && z < 29) return PG[1];
            return PG[3];
          }
          if (s < 3.4) return BD[3];
          if (s > 3.4 && s < 4.6) return BL[4];
          if (Math.hypot(s - 22, z - 9) < 2.6) return Math.hypot(s - 22, z - 9) < 1.3 ? BD[0] : SV;
        }
        return BL;
      });
    };
  }

  function scene(t) {
    const k = Math.round(wave(t, 48) * 2), curl = Math.round((wave(t, 24, -0.5) + 1) * 1.5);
    blit(layer("back", back));
    blit(layer("pages" + curl, pages(curl)));
    blit(layer("front" + k, front(k)));
  }

  function deco(t) {
    sweep(t, 18, 0.3, -14, 2.4, 4, 0.5);
    const a = P(-14, -1, 44), b = P(14, 5, 38), c = P(9, 15, 34);
    sparkle(t, 8, a[0], a[1], hx("#9cccff"));
    sparkle(t, 24, b[0], b[1]);
    sparkle(t, 38, c[0], c[1], hx("#9cccff"));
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
return stat_binder_blue_iso;
},
function(){
const stat_calculator_mini_iso = (() => {
  // 小さな電卓　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 48, K = 0.97;
  const BODY = ramp("4a4664 6c6988 9693ac c0bed0 e8e7f0");
  const DARK = ramp("1c1a2c 29263c 38344e 4a4664 605c7c");
  const KEY = ramp("7a7898 a8a6c0 d2d0e2 f6f5fc ffffff");
  const ORG = ramp("9a4408 c86208 f08614 ffa834 ffd080");
  const RED = ramp("8c1830 b82c40 e44c58 ff7880 ffb0b0");
  const BLU = ramp("16408c 2260b8 3484e0 5ca8f8 a8d4ff");
  const LIT = ramp("b08000 d8a800 ffd21c fff06a fffcc8");
  const LCD = hx("#a9cfa4"), LCD2 = hx("#c6e4bc"), SEG = hx("#2e4a3c");
  const lcd = []; // 液晶の画素 [番号, 横位置, 縦位置]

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

  const top = y => 6 + (20 - y) * 0.19;
  const XS = [-9.6, -3.2, 3.2, 9.6], YS = [-2.6, 3.4, 9.4, 15.4];
  const PRESS = [6, 9, 3, 12];

  function body(L) {
    solid(L, 1, (x, y, z) => Math.max(rbox(x, y, 0, 15.4, 20.4, 5, 3.4), -z, z - top(y)), [-16, 16, -21, 21, 0, 14], (x, y, z, nx, ny, nz, i) => {
      if (nz > 0.6) {
        if (Math.abs(x) < 12.4 && y > -17.4 && y < -7.6) {
          if (Math.abs(x) < 10.8 && y > -16 && y < -9) {
            lcd.push([i, x + 10.8, y + 16]);
            return x + y < -15 && x + y > -19 ? LCD2 : LCD;
          }
          return DARK[1];
        }
        if (x > 2 && x < 11 && y > -19.4 && y < -18.2) return Math.floor(x) % 2 ? DARK[0] : DARK[3]; // 太陽電池
        if (Math.abs(x) > 14 || Math.abs(y) > 19) return BODY[4];
        return BODY;
      }
      return z < 3 ? BODY[0] : BODY;
    });
  }

  const color = (c, r) => (c === 3 ? ORG : r === 0 ? (c === 0 ? RED : BLU) : c === 2 && r === 3 ? BLU : KEY);
  function key(L, n, id, r) {
    const cx = XS[n % 4], cy = YS[n >> 2];
    solid(L, id, (x, y, z) => rbox(x - cx, y - cy, z - top(y) - 0.4, 2.5, 2.2, 1.7, 1), [cx - 3, cx + 3, cy - 3, cy + 3, top(cy + 3) - 2, top(cy - 3) + 3], r);
  }
  function keys(L) {
    for (let n = 0; n < 16; n++) key(L, n, 10 + n, color(n % 4, n >> 2));
  }

  const pressed = t => (t % 12 < 7 ? PRESS[t / 12 | 0] : -1);
  function scene(t) {
    blit(layer("body", body));
    blit(layer("keys", keys));
    // 打った数字が増えて瞬く
    const count = Math.min(5, 1 + (t / 12 | 0) + (t % 12 > 3 ? 1 : 0));
    for (const [i, u, v] of lcd) {
      if (scr.id[i] !== 1) continue;
      const cell = Math.floor((u - 1) / 3.9), cu = (u - 1) - cell * 3.9;
      if (cell < 5 - count || cell > 4 || u < 1 || v < 1 || v > 6 || cu > 2.9) continue;
      const digit = (cell * 3 + (t / 12 | 0)) % 4;
      const row = Math.floor(v - 1), col = Math.floor(cu);
      const glyph = ["111101101101111", "010110010010111", "111001111100111", "111001111001111"][digit];
      if (glyph[row * 3 + col] === "1" && !(t % 24 > 21)) scr.col[i] = SEG;
    }
    const p = pressed(t);
    if (p >= 0) blit(layer("lit" + p, L => key(L, p, 10 + p, LIT)), 0, -1);
    if (p >= 0) for (let i = 0; i < A; i++) {
      const hit = cache["lit" + p];
      const j = i + N;
      if (j < A && hit.col[j]) { scr.col[i] = hit.col[j]; scr.lin[i] = hit.lin[j]; scr.id[i] = hit.id[j]; scr.dep[i] = hit.dep[j] + 2; }
    }
  }

  function deco(t) {
    const p = pressed(t);
    if (p >= 0) {
      const q = P(XS[p % 4], YS[p >> 2], top(YS[p >> 2]) + 5);
      sparkle(t % 12, 0, q[0] + 2, q[1] - 1);
    }
    sweep(t, 1, 0.4, -4, 2.2, 4, 0.6);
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
return stat_calculator_mini_iso;
},
function(){
const stat_envelope_white_iso = (() => {
  // 白い長封筒　12fps・48コマ（アイソメ立体）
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
  const OX = 40, OY = 64, K = 0.96;
  const PA = ramp("8e8aac b6b3ce dcdaec f0eff9 ffffff");
  const BL = ramp("16408c 2260b8 3484e0 5ca8f8 a8d4ff");
  const FOLD = hx("#b4b0d0"), LIGHT = hx("#f6f5fd"), EDGE = hx("#c8c5de");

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

  function letter(k) {
    const a = k * 0.028, ca = Math.cos(a), sa = Math.sin(a);
    const lx = (x, z) => x * ca - (z - 26) * sa, lz = (x, z) => x * sa + (z - 26) * ca + 26;
    return L => {
      solid(L, 1, (x, y, z) => {
        const u = lx(x, z), w = lz(x, z);
        return rbox(u, y, w - 26, 14, 2.2, 26, 0.8);
      }, [-20, 20, -3, 3, -6, 58], (x, y, z, nx, ny, nz) => {
        const u = lx(x, z), w = lz(x, z), au = Math.abs(u);
        if (ny < 0.6) return nz > 0.6 ? (Math.abs(y) < 0.9 ? PA[1] : PA) : PA;
        // 切手：ぎざぎざの白い縁に青い山
        if (u > -11.5 && u < -2 && w > 30.5 && w < 42) {
          const rim = u < -10.3 || u > -3.2 || w < 31.8 || w > 40.7;
          if (rim) return (Math.floor(u + w + 60) % 2 === 0 && (u < -11 || u > -2.5 || w < 31 || w > 41.5)) ? FOLD : WHITE;
          const hill = w - 32.5 - Math.max(0, 4.8 - Math.abs(u + 6.8) * 1.5);
          if (hill < 0) return w > 35.4 ? WHITE : BL[1];
          return Math.hypot(u + 8.8, w - 38.6) < 1.1 ? WHITE : BL[3];
        }
        // ふたの折り目
        const flap = 44 - (14 - au) * 0.56;
        if (Math.abs(w - flap) < 0.6) return FOLD;
        if (w > flap && w < 50.4) return LIGHT;
        if (w < flap && w > flap - 1.6) return EDGE;
        if (Math.abs(w - 5.5) < 0.55) return FOLD;
        if (Math.abs(u - 2) < 0.6 && w < flap - 1.6 && w > 5.5) return EDGE;
        if (au > 12.4 && au < 13.2 && w < 38) return EDGE;
        return PA;
      });
    };
  }

  const pose = t => Math.round(wave(t, 48) * 3);
  const bob = t => Math.round(wave(t, 24) * 2);
  function scene(t) {
    blit(layer("p" + pose(t), letter(pose(t))), 0, bob(t));
  }

  function deco(t) {
    // 斜めに滑る光沢
    sweep(t, 1, 0.6, -18, 2.6, 5, 0.6);
    sweep(t, 1, 0.4, -26, 2.6, 3, 0.6);
    const a = P(-13, 2, 50), b = P(13, 2, 14);
    sparkle(t, 12, a[0], a[1] + bob(t), hx("#a8d4ff"));
    sparkle(t, 34, b[0], b[1] + bob(t), hx("#a8d4ff"));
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
return stat_envelope_white_iso;
},
function(){
const stat_ink_stamp_pad_iso = (() => {
  // 赤いスタンプ台　12fps・48コマ（アイソメ立体）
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
  const OX = 37, OY = 57, K = 0.92;
  const CASE = ramp("1a1526 28223a 3c3552 575078 8078a6");
  const LID = ramp("120e1c 1a1628 252036 332d4a 463f62");
  const RED = ramp("7c0a1c a8142a d82434 f8424a ff8c86");
  const SV = ramp("55557a 8585a8 b4b4d0 dedeee ffffff");
  const DIM = hx("#5a5282");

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

  function base(L) {
    solid(L, 1, (x, y, z) => rbox(x, y, z - 4.4, 20, 13.4, 4.4, 2.4), [-21, 21, -14, 14, 0, 9], (x, y, z, nx, ny, nz) => {
      if (nz > 0.7) return Math.abs(x) < 17.4 && Math.abs(y) < 11 ? CASE[0] : CASE[3];
      if (z > 3.6 && z < 4.6) return CASE[0];
      return CASE;
    });
    // 赤いインク面
    solid(L, 11, (x, y, z) => rbox(x, y - 0.4, z - 9, 16, 9.4, 1.8, 1.4), [-17, 17, -10, 11, 7, 11], (x, y, z, nx, ny, nz) => {
      if (nz > 0.7 && (Math.floor(x * 0.8 + 30) * 5 + Math.floor(y * 0.9 + 30) * 3) % 13 === 0) return RED[2];
      return RED;
    });
    solid(L, 12, (x, y, z) => rbox(x, y - 13.8, z - 5, 4.4, 1.2, 2, 0.6), [-5, 5, 12, 15.5, 2.5, 7.5], SV);
  }

  function lid(k) {
    const a = (101 + k * 2.6) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    // v はふたの根元からの距離、w は厚み方向
    const v = (y, z) => (y + 13) * c + (z - 9) * s, w = (y, z) => -(y + 13) * s + (z - 9) * c;
    return L => {
      solid(L, 13, (x, y, z) => rbox(x, v(y, z) - 12.6, w(y, z) - 1.9, 20, 12.6, 1.9, 1.5), [-21, 21, -24, -8, 7, 37], (x, y, z) => {
        const d = v(y, z);
        if (w(y, z) > 0.9) return CASE;
        const edge = Math.max(Math.abs(x) - 16.8, Math.abs(d - 12.6) - 9.8);
        if (edge > 0) return edge < 1.1 ? CASE[3] : CASE[1];
        if (Math.abs(x + d * 0.9 - 4) < 1.8) return DIM;
        if (Math.abs(x + d * 0.9 - 8.4) < 0.8) return DIM;
        if ((Math.floor(x + 40) * 7 + Math.floor(d) * 11) % 29 === 0 && d < 6 && Math.abs(x) < 12) return RED[1];
        return LID[2];
      });
      for (const q of [-12, 12]) solid(L, 14, (x, y, z) => rbox(x - q, y + 12.4, z - 9.6, 3.2, 1.8, 1.8, 1), [q - 4, q + 4, -15, -10, 7, 12], SV);
    };
  }

  const pose = t => Math.round(wave(t, 48) * 3);
  function scene(t) {
    blit(layer("lid" + pose(t), lid(pose(t))));
    blit(layer("base", base));
  }

  function deco(t) {
    sweep(t, 11, 0.4, -8, 2, 5, 0.6);
    sweep(t, 11, 0.25, -17, 2, 3, 0.6);
    const a = P(9, 7, 12), b = P(-15, -18, 33), c = P(-9, -4, 11);
    sparkle(t, 10, a[0], a[1], hx("#ffb0a0"));
    sparkle(t, 28, b[0], b[1]);
    sparkle(t, 40, c[0], c[1], hx("#ffb0a0"));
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
return stat_ink_stamp_pad_iso;
},
function(){
const stat_desk_organizer_iso = (() => {
  // ペン立てカップ　12fps・48コマ（アイソメ立体）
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
  const OX = 41, OY = 61, K = 0.95;
  const WD = ramp("5e3212 8a5224 bc7c3c e0a45c f8cc8a");
  const IN = ramp("2a1408 3a1e0c 4c2a12 603818 764820");
  const Y = ramp("a86408 d48e0c f6bc18 ffd93c fff09a");
  const TIP = ramp("8a5a30 b07c48 d8a468 f0c890 ffe6bc");
  const LEAD = ramp("1c1a28 2e2c40 44425a 636080 a8a6c4");
  const RED = ramp("8c1830 b82c40 e44c58 ff7880 ffb0b0");
  const BLU = ramp("16408c 2260b8 3484e0 5ca8f8 a8d4ff");
  const GRN = ramp("0e4a38 16704c 249c64 40c47c 96eaaa");
  const SV = ramp("55557a 8585a8 b4b4d0 dedeee ffffff");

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

  // 点 a から b へ向かう軸の座標：s は根元からの距離、r は軸からの距離
  function rod(a, b) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]);
    for (let i = 0; i < 3; i++) d[i] /= len;
    return {
      len,
      s: (x, y, z) => (x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2],
      r: (x, y, z) => {
        const s = (x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2];
        return Math.hypot(x - a[0] - d[0] * s, y - a[1] - d[1] * s, z - a[2] - d[2] * s);
      }
    };
  }

  function cup(L) {
    solid(L, 11, (x, y, z) => {
      const r = Math.sqrt(x * x + y * y);
      return Math.max(r - 15.6, -z, z - 24, -Math.max(r - 13.2, 4 - z));
    }, [-16, 16, -16, 16, 0, 24], (x, y, z, nx, ny, nz) => {
      const r = Math.sqrt(x * x + y * y);
      if (r < 13.5 && z < 23.5) return IN;
      if (nz > 0.7) return r > 14.9 || r < 13.9 ? WD[2] : WD[4];
      const q = Math.atan2(y, x), grain = z + 1.7 * Math.sin(q * 3 + 1) + 0.6 * Math.sin(q * 9);
      if (z > 2.4 && z < 3.6) return WD[0];
      return Math.abs(grain - 8) < 0.7 || Math.abs(grain - 15) < 0.55 || Math.abs(grain - 20) < 0.5 ? WD[1] : WD;
    });
  }

  function pencil(L) {
    const a = [-4, -4, 5], b = [-12, -8, 50], q = rod(a, b);
    solid(L, 12, (x, y, z) => {
      const s = q.s(x, y, z), w = s > q.len - 8 ? 3.4 - (s - q.len + 8) * 0.38 : 3.4;
      return Math.max(q.r(x, y, z) - w, -s, s - q.len);
    }, around(a, b, 4), (x, y, z) => {
      const s = q.s(x, y, z);
      return s > q.len - 2.8 ? LEAD : s > q.len - 8 ? TIP : Y;
    });
  }

  function ruler(L) {
    const a = [3, -7, 5], b = [5, -10, 53], q = rod(a, b);
    solid(L, 2, (x, y, z) => {
      const s = q.s(x, y, z), u = x - a[0] - (b[0] - a[0]) * s / q.len, v = y - a[1] - (b[1] - a[1]) * s / q.len;
      return rbox(u, v, s - q.len / 2, 4, 1, q.len / 2, 0.6);
    }, [-2, 10, -12, -5, 3, 55], (x, y, z, nx, ny) => {
      const s = q.s(x, y, z), u = x - a[0] - (b[0] - a[0]) * s / q.len;
      if (ny > 0.6 && Math.floor(s) % 4 === 0 && u < (Math.floor(s) % 8 === 0 ? 0.8 : -1)) return WHITE;
      return BLU;
    });
  }

  function pen(L) {
    const a = [4, 3, 5], b = [13, 2, 45], q = rod(a, b);
    solid(L, 13, (x, y, z) => {
      const s = q.s(x, y, z), w = s > q.len - 3 ? 2 : s > q.len - 6 ? 3.4 : 3;
      return Math.max(q.r(x, y, z) - w, -s, s - q.len);
    }, around(a, b, 4), (x, y, z) => {
      const s = q.s(x, y, z);
      return s > q.len - 3 || (s > q.len - 8 && s < q.len - 6) ? SV : RED;
    });
    solid(L, 14, (x, y, z) => cap(x, y, z, [11.4, 5.4, 32], [13, 5, 40], 1, 1), [10, 15, 3, 7, 30, 42], SV);
  }

  function scissors(L) {
    const ring = (x, y, z, cx, cz) => {
      const d = Math.sqrt((x - cx) ** 2 + (z - cz) ** 2) - 4.6, e = y - 7;
      return Math.sqrt(d * d + e * e) - 1.75;
    };
    solid(L, 15, (x, y, z) => Math.min(ring(x, y, z, -9.5, 34), ring(x, y, z, 1, 36), cap(x, y, z, [-7.5, 7, 30], [-4, 6.6, 24], 1.6, 1.6), cap(x, y, z, [-0.4, 7, 31.6], [-4, 6.6, 24], 1.6, 1.6)),
      [-16, 8, 5, 9, 22, 43], GRN);
    solid(L, 16, (x, y, z) => Math.min(cap(x, y, z, [-4, 6.6, 24], [-1, 5.5, 8], 1.9, 0.9), cap(x, y, z, [-4, 6.6, 24], [-7, 5.5, 9], 1.9, 0.9), ell(x + 4, y - 7.6, z - 23.6, 1.5, 1.6, 1.5)),
      [-10, 2, 3, 10, 6, 27], SV);
  }

  // 縁より上だけが、上へ行くほど大きく揺れる
  const lean = (t, phase, amp) => (x, y) => (y < 39 ? Math.round(wave(t, 24, phase) * amp * Math.min(1, (39 - y) / 22)) : 0);
  function scene(t) {
    blit(layer("ruler", ruler), lean(t, 2, 1.4));
    blit(layer("pencil", pencil), lean(t, 0, 2));
    blit(layer("pen", pen), lean(t, 3.6, 2));
    blit(layer("scissors", scissors), lean(t, 5, 1.2));
    blit(layer("cup", cup));
  }

  function deco(t) {
    sweep(t, 11, 0.3, -12, 2.4, 4, 0.3);
    const a = P(1, 9, 41), b = P(13, 2, 45), c = P(-12, -8, 49);
    sparkle(t, 8, a[0], a[1]);
    sparkle(t, 26, b[0] + lean(t, 3.6, 2)(b[0], b[1]), b[1], hx("#ffb0b0"));
    sparkle(t, 40, c[0] + lean(t, 0, 2)(c[0], c[1]), c[1]);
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
return stat_desk_organizer_iso;
}
]);
