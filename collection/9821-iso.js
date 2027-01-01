window.pixelBatch("9821-iso",[
function(){
const fx_coin_shower_iso = (() => {
  // 降り注ぐ金貨　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 55;
  const GOLD = ramp("#f8bc1e", 0.55, "#5c2a08"), FACE = ramp("#e89a10", 0.5, "#5c2a08"), STAMP = ramp("#fff0a0", 0.25, "#5c2a08"), EDGE = ramp("#c87a0c", 0.55, "#5c2a08");
  // 画面の(sx, sy)に見える3D位置（dは手前への寄せ）
  function place(sx, sy, d) { const h = (sx - OX) / 2; return [h + d, d - h, OY + d - sy]; }
  // 面の模様：外周の縁、くぼみ、中央の星形
  function face(u, v, r) {
    const q = Math.hypot(u, v) / r;
    if (q > 0.72) return GOLD;
    const a = Math.atan2(u, v), k = Math.abs(mod(a, TAU / 5) - TAU / 10) / (TAU / 10);
    if (q < 0.24 + 0.3 * k) return STAMP;
    return q > 0.6 ? EDGE : FACE;
  }
  function coin(sx, sy, d, r, spin) {
    const p = place(sx, sy, d);
    at(rz(spin), p, null, () => cyl(1, p[0], p[2], p[1] - 1.5, p[1] + 1.5, r, r, EDGE, (x, y, z, a, b) => Math.abs(b) > 0.9 ? face(x - p[0], z - p[2], r) : (Math.floor((x + z) * 0.8) & 1) ? EDGE : GOLD));
  }
  // 着地した金貨の山（平置き）
  function flatCoin(x, y, z) {
    cyl(2, x, y, z, z + 3, 7, 7, EDGE, (px, py, pz, a, b, c) => c > 0.9 ? face(px - x, py - y, 7) : GOLD);
  }
  const FALL = [[17, 0, 7.5, 2], [31, 13, 6.5, -6], [46, 5, 8, 4], [61, 17, 7, 0], [23, 19, 6, -3], [54, 10, 6, -5], [39, 21, 7, 6]];
  function model(t) {
    use("pile", () => {
      for (const [x, y, z] of [[-9, 2, 0], [2, -9, 0], [-1, 0, 0], [9, -1, 0], [0, 10, 0], [10, 9, 0], [-2, -1, 3], [6, 5, 3], [2, 2, 6]]) flatCoin(x + 3, y + 3, z);
    });
    FALL.forEach(([sx, ph, r, d], i) => {
      const u = mod(t + ph, 24) / 24;
      if (u > 0.9) return;
      const grow = Math.min(1, 0.55 + u * 4);
      coin(sx, 13 + u * 44, 14 + d, r * grow, t / 48 * Math.PI * 4 + i * 1.1);
    });
  }
  function overlay(t) {
    FALL.forEach(([sx, ph]) => {
      const u = mod(t + ph, 24) / 24;
      if (u > 0.9) spark(sx, 58, u > 0.95 ? 2 : 3, hx("#ffe45c"), hx("#8a4a08"));
      else if (u > 0.2) for (let k = 0; k < 2; k++) dot(sx - 2 + k * 5, 13 + u * 44 - 11 - k * 2, hx("#ffd84a"));
    });
    for (const [x, y, at0] of [[9, 40, 4], [71, 33, 20], [25, 62, 30], [55, 66, 40], [39, 8, 14]]) twinkle(t, at0, x, y, hx("#ffe45c"), hx("#9a5a0c"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_coin_shower_iso;
},
function(){
const fx_star_burst_yellow_iso = (() => {
  // 黄色い星弾け　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function seg(a, b, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c);
  }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 42;
  const LIGHT = ramp("#ffe640", 0.4, "#8a4a08"), MID = ramp("#ffc81e", 0.45, "#8a4a08"), SIDE = ramp("#f09210", 0.5, "#8a4a08"), GLINT = flat("#fffbd0", "#8a4a08");
  function place(sx, sy, d) { const h = (sx - OX) / 2; return [h + d, d - h, OY + d - sy]; }
  // 厚みのある五芒星。面は中心から稜線で2色に割る
  function star(sx, sy, d, R, spin, thick) {
    if (R < 2) return;
    const p = place(sx, sy, d), pts = [];
    for (let i = 0; i < 10; i++) {
      const a = spin + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R;
      pts.push([p[0] + Math.sin(a) * r, p[2] + Math.cos(a) * r]);
    }
    at(rz(-0.55), p, null, () => ext(1, p[1] - thick / 2, p[1] + thick / 2, pts, SIDE, (x, y, z, a, b) => {
      if (b < 0.9) return SIDE;
      const u = x - p[0], v = z - p[2];
      if (R > 7 && Math.hypot(u + R * 0.18, v - R * 0.16) < R * 0.13) return GLINT;
      return mod(Math.atan2(u, v) - spin, TAU / 5) < TAU / 10 ? MID : LIGHT;
    }));
  }
  function model(t) {
    const u0 = mod(t + 10, 24);
    const pop = u0 < 5 ? 9 + u0 * 1.5 : u0 < 9 ? 15 - (u0 - 4) * 0.7 : 11.5 + Math.sin((u0 - 9) / 15 * TAU) * 0.8;
    star(40, 42, 16, pop, wave(t, 24) * 0.2, 5);
    for (const [off, n, base, reach, R] of [[0, 5, 0.32, 17.5, 7], [12, 6, 0, 17, 4.6]]) {
      const u = mod(u0 + off, 24) / 24;
      const ease = 1 - (1 - u) * (1 - u);
      const size = R * (u < 0.25 ? 0.55 + u * 1.8 : 1 - Math.max(0, u - 0.65) * 1.9);
      for (let k = 0; k < n; k++) {
        const q = base + k * TAU / n + u * 0.3;
        const dist = 8 + ease * reach;
        star(40 + Math.sin(q) * dist * 1.05, 42 - Math.cos(q) * dist, off ? 4 : 10, size, u * TAU * 0.4 + k, 3);
      }
    }
  }
  function overlay(t) {
    const u0 = mod(t + 10, 24);
    if (u0 < 6) {
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + TAU / 16, a = 16 + u0 * 2.2, b = a + 6 - u0;
        const p = [40 + Math.sin(q) * a, 42 - Math.cos(q) * a], e = [40 + Math.sin(q) * b, 42 - Math.cos(q) * b];
        seg([p[0] + 1, p[1]], [e[0] + 1, e[1]], hx("#c47a0a"));
        seg(p, e, hx("#fff6a0"));
      }
    }
    for (const [x, y, at0] of [[11, 13, 2], [68, 18, 14], [13, 66, 26], [66, 64, 36]]) twinkle(t, at0, x, y, hx("#ffe45c"), hx("#a8640a"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_star_burst_yellow_iso;
},
function(){
const fx_sleep_bubble_iso = (() => {
  // ふくらむ鼻ちょうちん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 45;
  const EDGE = "#27548f";
  const RIM = flat("#62b4ee", EDGE), DEEP = flat("#4a92da", EDGE), MID = flat("#96d8fa", EDGE), PALE = flat("#c4ecff", EDGE), CLEAR = flat("#e4f8ff", EDGE), SHINE = flat("#ffffff", EDGE), BACK = flat("#f2fcff", EDGE);
  function place(sx, sy, d) { const h = (sx - OX) / 2; return [h + d, d - h, OY + d - sy]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  const VIEW = unit([1, 1, 1]), LEFT = unit([-1, 1, 0]), UP = unit([-1, -1, 2]);
  function dir(v, l, u) { return unit([0, 1, 2].map(i => VIEW[i] * v + LEFT[i] * l + UP[i] * u)); }
  const H1 = dir(0.75, 0.42, 0.5), H2 = dir(0.8, 0.6, 0.08), H3 = dir(0.55, -0.6, -0.6);
  function dotp(a, x, y, z) { return a[0] * x + a[1] * y + a[2] * z; }
  // 透ける泡：縁ほど濃く、中ほど淡く。左上に窓の映り込み、右下に照り返し
  function skin(x, y, z, a, b, c) {
    const f = dotp(VIEW, a, b, c), under = dotp(UP, a, b, c) < 0.1 && dotp(LEFT, a, b, c) < 0.3;
    if (dotp(H1, a, b, c) > 0.962 || dotp(H2, a, b, c) > 0.992) return SHINE;
    const r = dotp(H3, a, b, c);
    if (r > 0.9 && r < 0.965 && f > 0.3) return BACK;
    if (f < 0.36) return under ? DEEP : RIM;
    if (f < 0.6) return under ? RIM : MID;
    if (f < 0.8) return under ? MID : PALE;
    return CLEAR;
  }
  const ZF = hx("#f4f6ff"), ZS = hx("#a9b0ee"), ZE = hx("#3d4690");
  // 左面の傾きに沿った厚みのあるZ（w は横幅の画素数）
  function zed(x, y, w) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w);
    const cells = [];
    for (let i = 0; i < w; i++) cells.push([i, 0], [i, 1], [i, w - 1], [i, w]);
    for (let j = 2; j < w - 1; j++) cells.push([w - j, j], [w - j - 1, j]);
    const put = (dx, dy, c) => { for (const [i, j] of cells) dot(x + i + dx, y + j + (i >> 2) + dy, c); };
    for (const [dx, dy] of [[-1, 0], [0, -1], [0, 1], [1, 1], [2, -1], [2, 0], [1, -2]]) put(dx, dy, ZE);
    put(1, -1, ZS);
    put(0, 0, ZF);
  }
  function model(t) {
    const b = (1 - Math.cos(t / 48 * TAU)) / 2;
    const r = 15.5 + 6 * b, wob = wave(t, 16) * 0.6;
    const sx = 11 + 0.74 * (r + 8.5), sy = 71 - 0.68 * (r + 8.5);
    const c = place(sx, sy, 0);
    grp(() => {
      for (let i = 0; i <= 10; i++) {
        const k = i / 10;
        const p = place(10 + (sx - r * 0.66 - 10) * k, 71 + (sy + r * 0.64 - 71) * k, 1);
        ball(p[0], p[1], p[2], 1.3 + k * k * 3.6, MID, (x, y, z, a, n, m) => dotp(H1, a, n, m) > 0.9 ? CLEAR : dotp(VIEW, a, n, m) < 0.5 ? RIM : MID);
      }
      ell(c[0], c[1], c[2], r + wob * 0.3, r + wob * 0.3, r - wob, MID, skin);
    });
  }
  function overlay(t) {
    for (let k = 0; k < 3; k++) {
      const u = mod(t + k * 16 + 4, 48) / 48;
      zed(42 + u * 21, 25 - u * 17, 6 + Math.floor(u * 3));
    }
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sleep_bubble_iso;
},
function(){
const fx_dizzy_stars_iso = (() => {
  // 気絶の回転星　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function scr(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z]; }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 31;
  const LIGHT = ramp("#ffe640", 0.4, "#6e3606"), MID = ramp("#ffbe1a", 0.48, "#6e3606"), SIDE = ramp("#ee8c0c", 0.5, "#6e3606"), GLINT = flat("#fffbd0", "#6e3606");
  const RING = ramp("#f0f2ff", 0.34, "#5b5f99"), SWIRL = ramp("#d4c8ff", 0.45, "#3f2f75"), CORE = ramp("#ffffff", 0.3, "#3f2f75");
  const R = 16.8;
  function star(p, size, spin) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = spin + i * Math.PI / 5, r = i % 2 ? size * 0.5 : size;
      pts.push([p[0] + Math.sin(a) * r, p[2] + Math.cos(a) * r]);
    }
    at(rz(-0.6), p, null, () => ext(1, p[1] - 2, p[1] + 2, pts, SIDE, (x, y, z, a, b) => {
      if (b < 0.9) return SIDE;
      const u = x - p[0], v = z - p[2];
      if (Math.hypot(u + size * 0.18, v - size * 0.16) < size * 0.13) return GLINT;
      return mod(Math.atan2(u, v) - spin, TAU / 5) < TAU / 10 ? MID : LIGHT;
    }));
  }
  function angle(t, k) { return t / 24 * TAU + k * TAU / 3 + 0.35; }
  function model(t) {
    use("orbit", () => cyl(2, 0, 0, -1, 1, R + 1, R + 1, RING, null, R - 1));
    for (let k = 0; k < 3; k++) {
      const a = angle(t, k);
      star([Math.cos(a) * R, Math.sin(a) * R, 1 + wave(t, 12, k * 2) * 1.2], 8, wave(t, 24, k * 2.1) * 0.6);
    }
    // 下で回る目回しの渦
    grp(() => {
      const spin = -t / 24 * TAU;
      for (let i = 0; i <= 80; i++) {
        const u = i / 80, a = u * TAU * 2.1 + spin;
        ball(Math.cos(a) * u * 13, Math.sin(a) * u * 13, -21 + (1 - u) * 2, 1.1 + (1 - u) * 0.6, u < 0.4 ? CORE : SWIRL);
      }
    });
  }
  function overlay(t) {
    for (let k = 0; k < 3; k++) {
      for (let j = 1; j <= 3; j++) {
        const a = angle(t, k) - 0.42 - j * 0.15;
        const p = scr(Math.cos(a) * R, Math.sin(a) * R, 3 + (j % 2) * 2);
        dot(p[0], p[1], hx(j < 3 ? "#fff3a0" : "#ffc81e"));
      }
    }
    for (const [x, y, at0] of [[11, 12, 0], [40, 7, 12], [69, 14, 24], [13, 55, 36], [67, 56, 6]]) twinkle(t, at0, x, y, hx("#fff3a0"), hx("#5b4a9a"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dizzy_stars_iso;
},
function(){
const fx_water_rings_iso = (() => {
  // 広がる水面波紋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 47;
  const EDGE = "#16406a";
  const FOAM = flat("#ffffff", EDGE), SKY = flat("#a8e6ff", EDGE), BLUE = flat("#5cc0f4", EDGE), SEA = ramp("#3a98e0", 0.5, EDGE), DROP = ramp("#5cbcf2", 0.45, EDGE), LIT = flat("#e8f9ff", EDGE);
  // 水面を広がる輪。上面は内側ほど白い
  function ring(u) {
    const r = 5.5 + u * 18.5, w = 5.6 - u * 2.4, h = 3.4 - u * 2.2;
    const cut = u > 0.74 ? (u - 0.74) * 3 : 0;
    cyl(2, 0, 0, -0.6, h, r, r, SEA, (x, y, z, a, b, c) => {
      if (cut && mod(Math.atan2(y, x) / TAU * 10 + 0.3, 1) < cut) return null;
      if (c < 0.9) return SEA;
      const q = (Math.hypot(x, y) - (r - w)) / w;
      return q < 0.34 ? FOAM : q < 0.64 ? SKY : BLUE;
    }, Math.max(0.5, r - w));
  }
  function model(t) {
    const tt = mod(t + 6, 48);
    for (let k = 0; k < 2; k++) grp(() => ring(mod(tt + k * 24, 48) / 48));
    const d = mod(tt, 24);
    const skin = (x, y, z, a, b, c) => a * -0.25 + b * 0.35 + c * 0.9 > 0.9 ? LIT : DROP;
    if (d >= 13) {
      const v = (d - 13) / 11, z = 34 - v * v * 31;
      grp(() => {
        ball(0, 0, z, 4.4, DROP, skin);
        cyl(2, 0, 0, z + 1.6, z + 10, 4.1, 0.2, DROP, skin);
      });
    } else {
      const v = d / 13, h = Math.sin(Math.min(1, v * 1.5) * Math.PI);
      if (h > 0.08) grp(() => {
        cyl(2, 0, 0, 0, 11 * h, 4.5, 1, DROP, skin);
        ball(0, 0, 11 * h + 2, 2.6 * (1 - v) + 0.8, DROP, skin);
      });
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.5, s = 3 + v * 11;
        ball(Math.cos(a) * s, Math.sin(a) * s, Math.sin(v * Math.PI * 0.92) * (9 + (i % 2) * 6) + 1, 2 - v * 0.7, DROP, skin);
      }
    }
  }
  function overlay(t) {
    for (const [x, y, at0] of [[13, 31, 3], [66, 60, 19], [61, 28, 35]]) twinkle(t, at0, x, y, hx("#a8e6ff"), hx("#1c4c86"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_water_rings_iso;
},
function(){
const fx_cherry_petals_iso = (() => {
  // 舞い散る桜吹雪　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 40;
  const EDGE = "#8e2a55";
  const FRONT = ramp("#ffbcd6", 0.3, EDGE), HEART = ramp("#ff8fb6", 0.34, EDGE), BACK = ramp("#f27aa8", 0.36, EDGE), VEIN = ramp("#ffdcea", 0.25, EDGE);
  function place(sx, sy, d) { const h = (sx - OX) / 2; return [h + d, d - h, OY + d - sy]; }
  // 面が手前を向く基準の姿勢
  const FACING = mul(rz(Math.PI / 4), ry(0.955));
  const SHAPE = [[-8, 0], [-5.5, -3.6], [-1.5, -5.8], [3.5, -5.9], [8, -3.2], [5, 0], [8, 3.2], [3.5, 5.9], [-1.5, 5.8], [-5.5, 3.6]];
  function petal(sx, sy, d, k, spin, flip) {
    if (k < 0.15) return;
    const p = place(sx, sy, d);
    const pts = SHAPE.map(q => [p[0] + q[0] * k, p[1] + q[1] * k]);
    at(mul(FACING, mul(rz(spin), rx(flip))), p, null, () => ext(2, p[2] - 0.7, p[2] + 0.7, pts, HEART, (x, y, z, a, b, c) => {
      const u = (x - p[0]) / k, v = (y - p[1]) / k;
      if (c < -0.9) return u < -2.5 ? HEART : BACK;
      if (u < -3.6) return HEART;
      if (Math.abs(v) < 0.75 && u < 1.5) return VEIN;
      return FRONT;
    }));
  }
  // [出発x, 出発y, 到着x, 到着y, 位相, 大きさ]
  const PATH = [[22, 13, 67, 52, 0.5, 1.12], [13, 25, 55, 67, 0.16, 1], [13, 44, 43, 67, 0.72, 0.92], [42, 12, 67, 36, 0.34, 0.95], [14, 13, 66, 66, 0.9, 1.14]];
  function model(t) {
    PATH.forEach(([x0, y0, x1, y1, ph, size], i) => {
      const u = mod(t / 48 + ph, 1), q = t / 48 * TAU;
      const k = size * Math.min(1, 0.25 + u * 6, 0.25 + (1 - u) * 6);
      const sway = Math.sin(u * TAU * 2 + i * 1.7) * 2.4;
      // 裏返る瞬間は素早く、面を見せる時間は長く
      const h = q * (i % 2 ? 1 : 2) + i * 1.3;
      petal(x0 + (x1 - x0) * u + sway * 0.7, y0 + (y1 - y0) * u - sway * 0.7, i * 3, k,
        Math.sin(q * 2 + i * 1.9) * 0.7, h - 0.46 * Math.sin(h * 2));
    });
    for (let i = 0; i < 4; i++) {
      const u = mod(t / 48 + i * 0.27 + 0.1, 1);
      const x0 = [9, 30, 55, 9][i], y0 = [32, 48, 9, 55][i];
      petal(x0 + u * 16, y0 + u * 15, -10, 0.46 * Math.min(1, 0.4 + u * 5, 0.4 + (1 - u) * 5), i * 1.4 + t / 48 * TAU, Math.sin(t / 48 * TAU * 2 + i) * 0.8);
    }
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_cherry_petals_iso;
},
function(){
const bld_red_roof_house_iso = (() => {
  // 赤い屋根の小さな家　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 凸多面体：[nx, ny, nz, d] の並び（n・p <= d）
  function hull(pl, bb, mat, pat) { add(0, bb, mat, pat, { pl }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    hull([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat, pat);
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 60;
  const WALL = ramp("#f6f1ee", 0.34), TRIM = ramp("#b8794a"), ROOF = ramp("#dc3a40", 0.55), SEAM = ramp("#a81e34", 0.55), STONE = ramp("#a9a4ba", 0.45), GROUT = ramp("#86809c", 0.45);
  const DOOR = ramp("#3a80de", 0.5), DOORD = ramp("#2a5cae", 0.5), GLASS = ramp("#72c2f4", 0.45), GLEAM = flat("#eafaff"), BRICK = ramp("#c8704a"), MORTAR = ramp("#8e4432"), DARK = flat("#3a2436");
  const SMOKE = ramp("#eceef8", 0.24, "#6a668a"), LEAF = ramp("#55ac46", 0.5, "#183c26"), PINK = ramp("#ff7c9c", 0.35), YELLOW = ramp("#ffdc48", 0.35);
  const stone = (x, y, z) => (z < 2 ? mod(x + y + 2, 6) : mod(x + y + 5, 6)) < 1 || Math.abs(z - 2) < 0.5 ? GROUT : STONE;
  // 瓦の段と縦の継ぎ目
  const tiles = (x, y, z, a, b, c) => {
    if (Math.abs(a) > 0.9 || c < 0) return SEAM;
    const k = (z - 20) / 3.4, row = Math.floor(k);
    return k - row < 0.27 || mod(x + row * 2.5, 5) < 0.9 ? SEAM : ROOF;
  };
  function front(x, y, z, a, b) {
    if (b > 0.9) {
      // 丸い天井のドア
      const inDoor = (r) => x > 5 - r && x < 5 + r && (z < 11 || Math.hypot(x - 5, z - 11) < r);
      if (inDoor(3.9)) {
        if (Math.hypot(x - 7.3, z - 9) < 1) return YELLOW;
        if (Math.hypot(x - 5, z - 11.2) < 1.6) return GLASS;
        return Math.abs(x - 5) < 0.6 ? DOORD : DOOR;
      }
      if (inDoor(5.2)) return TRIM;
      // 十字の桟の入った窓
      if (x > -12 && x < -2 && z > 8 && z < 18) {
        if (x < -10.8 || x > -3.2 || z < 9.2 || z > 16.8) return TRIM;
        if (Math.abs(x + 7) < 0.6 || Math.abs(z - 13) < 0.6) return TRIM;
        return x + z < 3.4 && x + z > 1.6 ? GLEAM : GLASS;
      }
      return WALL;
    }
    if (a > 0.9 && z > 9 && z < 17 && y > -6 && y < 4) {
      if (y < -4.8 || y > 2.8 || z < 10.2 || z > 15.8) return TRIM;
      return Math.abs(y + 1) < 0.6 ? TRIM : GLASS;
    }
    return WALL;
  }
  function gable(x, y, z, a) {
    if (a > 0.9) {
      const q = Math.hypot(y, z - 26);
      if (q < 3.2) return Math.abs(y) < 0.6 || Math.abs(z - 26) < 0.6 ? TRIM : y < -0.5 && z > 26 ? GLEAM : GLASS;
      if (q < 4.6) return TRIM;
    }
    return WALL;
  }
  function flower(x, y, z, mat) { ball(x, y, z, 1.3, mat); }
  function model(t) {
    use("house", () => {
      box(-16, 16, -12, 12, 0, 4, STONE, stone);
      box(-15, 15, -11, 11, 4, 22, WALL, front);
      ext(0, -15, 15, [[-11, 22], [11, 22], [0, 34]], WALL, gable);
      ext(0, -16.4, 16.4, [[-12.8, 21], [0, 37], [12.8, 21], [12.8, 18.5], [0, 34.5], [-12.8, 18.5]], ROOF, tiles);
      box(-16.4, 16.4, -1.2, 1.2, 36, 38, SEAM);
      box(-11, -5, 2, 8, 24, 38, BRICK, (x, y, z) => mod(z, 3) < 0.8 || mod(x + y + (Math.floor(z / 3) % 2) * 2, 5) < 0.8 ? MORTAR : BRICK);
      box(-12, -4, 1, 9, 38, 40.5, STONE, (x, y, z, a, b, c) => c > 0.9 && Math.abs(x + 8) < 2.6 && Math.abs(y - 5) < 2.6 ? DARK : STONE);
      box(0, 10, 11, 15, 0, 2, STONE);
      box(-12.5, -1.5, 11, 13.5, 5.5, 8, TRIM);
    });
    use("garden", () => {
      for (const [x, y, z, r] of [[16, -10, 3, 3.8], [16, -6, 2, 2.6], [-16, 12, 3, 3.6], [-13, 14, 2, 2.4]]) ball(x, y, z, r, LEAF);
    });
    const sway = Math.round(wave(t, 24));
    [-10.5, -7, -3.5].forEach((x, i) => {
      flower(x + sway * 0.6, 13, 9.6, i === 1 ? YELLOW : PINK);
      ball(x + 1.6, 12.5, 8.6, 1.2, LEAF);
    });
    for (let k = 0; k < 3; k++) {
      const u = mod(t + k * 16, 48) / 48;
      const r = 1.6 + Math.sin(u * Math.PI * 0.85) * 2;
      ball(-8 - u * 9 + wave(t, 24, k * 2) * 0.8, 5 + u * 2, 43 + u * 4.5, r, SMOKE);
    }
  }
  function overlay(t) {
    twinkle(t, 12, 21, 46, hx("#ffffff"), hx("#2458aa"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_red_roof_house_iso;
},
function(){
const bld_blue_roof_house_iso = (() => {
  // 青い屋根の小さな家　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 凸多面体：[nx, ny, nz, d] の並び（n・p <= d）
  function hull(pl, bb, mat, pat) { add(0, bb, mat, pat, { pl }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    hull([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat, pat);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }
  // 2点を結ぶ丸棒
  function rod(p, q, r, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
    const R = mul(rz(Math.atan2(d[1], d[0])), ry(Math.acos(d[2] / L)));
    at(R, [0, 0, 0], p, () => cyl(2, 0, 0, 0, L, r, r, mat, pat));
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function scr(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z]; }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 59;
  const WALL = ramp("#ffeab8", 0.36), TRIM = ramp("#ffffff", 0.3), WOOD = ramp("#b87440"), ROOF = ramp("#3d88e4", 0.55), SEAM = ramp("#2458a8", 0.55), STONE = ramp("#aaa6bc", 0.45), GROUT = ramp("#86809c", 0.45);
  const DOOR = ramp("#d08a48", 0.5), DOORD = ramp("#8e5228", 0.5), GLASS = ramp("#72c2f4", 0.45), GLEAM = flat("#eafaff"), LAMP = [flat("#ffd860"), flat("#ffe88a"), flat("#fff4bc")];
  const LEAF = ramp("#55ac46", 0.5, "#183c26"), RED = ramp("#ff5c70", 0.4), PINK = ramp("#ff9cc4", 0.34), YELLOW = ramp("#ffdc48", 0.35), GULL = ramp("#ffffff", 0.3, "#3a3a60"), GREY = ramp("#9aa2c4", 0.45, "#3a3a60"), BEAK = ramp("#ffa424", 0.4, "#6a2c0a");
  let glow = LAMP[0];
  const tiles = (x, y, z, a, b, c) => {
    if (Math.abs(b) > 0.9) return TRIM;
    if (c < 0) return SEAM;
    const k = (z - 19) / 3.4, row = Math.floor(k);
    return k - row < 0.27 || mod(y + row * 2.5, 5) < 0.9 ? SEAM : ROOF;
  };
  function lit(u, z, u0, u1, z0, z1) {
    if (u < u0 + 1.2 || u > u1 - 1.2 || z < z0 + 1.2 || z > z1 - 1.2) return WOOD;
    if (Math.abs(u - (u0 + u1) / 2) < 0.6 || Math.abs(z - (z0 + z1) / 2) < 0.6) return WOOD;
    return glow;
  }
  function walls(x, y, z, a, b) {
    if (b > 0.9) {
      if (x > 2 && x < 10 && z < 15.5) {
        if (x < 3.2 || x > 8.8 || z > 14.3) return TRIM;
        if (Math.hypot(x - 7.6, z - 8) < 1) return YELLOW;
        if (Math.hypot(x - 6, z - 11) < 1.7) return GLASS;
        return Math.abs(x - 6) < 0.5 ? DOORD : DOOR;
      }
      if (x > -10 && x < -1 && z > 8 && z < 17) return lit(x, z, -10, -1, 8, 17);
    }
    if (a > 0.9 && z > 7 && z < 15) {
      if (y > -11 && y < -3) return lit(y, z, -11, -3, 7, 15);
      if (y > 2 && y < 10) return lit(y, z, 2, 10, 7, 15);
    }
    return WALL;
  }
  function gable(x, y, z, a, b) {
    if (b > 0.9) {
      const q = Math.hypot(x, z - 25.5);
      if (q < 3) return Math.abs(x) < 0.6 || Math.abs(z - 25.5) < 0.6 ? WOOD : glow;
      if (q < 4.4) return TRIM;
    }
    return WALL;
  }
  function model(t) {
    glow = LAMP[Math.floor((1 - Math.cos(t / 24 * TAU)) * 1.25)];
    use("body", () => {
      box(-13, 13, -15, 15, 0, 3, STONE, (x, y, z) => mod(x + y + 3, 6) < 1 ? GROUT : STONE);
      ext(1, -16.5, 16.5, [[-13.2, 21], [0, 36], [15, 19], [15, 16.5], [0, 33.5], [-13.2, 18.5]], ROOF, tiles);
      box(-1.2, 1.2, -16.5, 16.5, 35, 37, SEAM);
      box(3, 10, 14, 17, 0, 1.8, STONE);
    });
    live(() => {
      box(-12, 12, -14, 14, 3, 21, WALL, walls);
      ext(1, -14, 14, [[-12, 21], [12, 21], [0, 33.5]], WALL, gable);
    });
    use("boxes", () => {
      box(-10.5, -0.5, 14, 16.5, 5, 7.5, WOOD);
      box(12, 14.5, -11.5, -2.5, 4, 6.5, WOOD);
      box(12, 14.5, 1.5, 10.5, 4, 6.5, WOOD);
      for (const [x, y, z, r] of [[12.5, 15, 3, 3.2], [-13, 15.5, 3, 3], [13.5, -15, 3, 3]]) ball(x, y, z, r, LEAF);
    });
    const sw = wave(t, 24) * 0.9;
    const colors = [RED, YELLOW, PINK];
    for (let i = 0; i < 3; i++) {
      ball(-9 + i * 3.4 + sw, 16, 9, 1.4, colors[i]);
      ball(-7.6 + i * 3.4, 15.6, 7.8, 1.1, LEAF);
      for (const y0 of [-10, 3]) ball(14, y0 + i * 3.2 + sw, 8, 1.3, colors[(i + 1) % 3]);
    }
    // 屋根にとまるカモメ
    const bob = Math.floor(t / 12) % 2, peck = t >= 30 && t < 38 ? 2 : 0;
    rod([0, 0, 36], [0, 0, 40], 0.7, BEAK);
    grp(() => {
      ell(0, -1, 41 + bob * 0.6, 2.8, 4.2, 2.8, GULL);
      ell(0, -5, 41.5 + bob * 0.6, 1.6, 2.4, 1.2, GREY);
    });
    grp(() => ball(0, 3, 44 + bob - peck, 2.4, GULL));
    ball(0.4, 6, 43.6 + bob - peck, 1.2, BEAK);
  }
  function overlay(t) {
    const p = scr(1.8, 4.2, 45.2 + Math.floor(t / 12) % 2 - (t >= 30 && t < 38 ? 2 : 0));
    dot(p[0], p[1], OUT);
    twinkle(t, 20, 66, 20, hx("#ffffff"), hx("#2458a8"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_blue_roof_house_iso;
},
function(){
const bld_wooden_windmill_iso = (() => {
  // 木造の水車小屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 凸多面体：[nx, ny, nz, d] の並び（n・p <= d）
  function hull(pl, bb, mat, pat) { add(0, bb, mat, pat, { pl }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    hull([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat, pat);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  // 多角形の押し出し（へこみ可）。ax=0: 点は[y,z] / ax=1: [x,z] / ax=2: [x,y]
  function ext(ax, c0, c1, pts, mat, pat) {
    let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
    }
    const poly = area < 0 ? pts.slice().reverse() : pts;
    const bb = ax === 2 ? [a0, a1, b0, b1, c0, c1] : ax === 1 ? [a0, a1, c0, c1, b0, b1] : [c0, c1, a0, a1, b0, b1];
    add(3, bb, mat, pat, { ax, c0, c1, poly });
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 41, OY = 56;
  const PLANK = ramp("#b06c34", 0.52), GAP = ramp("#78421e", 0.52), BEAM = ramp("#7c4a28", 0.52, "#2c140a"), ROOF = ramp("#6a9c44", 0.55), MOSS = ramp("#44702e", 0.55), STONE = ramp("#a8a4b8", 0.48), GROUT = ramp("#7c7892", 0.48);
  const RIMC = ramp("#e4a850", 0.52, "#2c140a"), SPOKE = ramp("#9a5a2a", 0.52, "#2c140a");
  const WATER = ramp("#48aaee", 0.45, "#16396c"), RIPPLE = ramp("#9adcff", 0.25, "#16396c"), FOAM = ramp("#e8faff", 0.2, "#2468b8"), IRON = ramp("#b4b6cc", 0.55), LAMP = flat("#ffd860"), LAMPD = flat("#ffb838"), DARK = flat("#3c2028"), WHEEL = ramp("#cc8840", 0.55, "#2c140a");
  const SMOKE = ramp("#eceef8", 0.24, "#6a668a");
  const LEAF = ramp("#55ac46", 0.5, "#183c26");
  const HX = -8, HZ = 12;
  const planks = (x, y, z, a, b) => {
    const u = Math.abs(a) > 0.9 ? y : x;
    return mod(u, 4) < 0.9 ? GAP : PLANK;
  };
  function endWall(x, y, z, a, b) {
    if (a > 0.9) {
      if (y > -12 && y < -4 && z < 14) {
        if (y < -10.8 || y > -5.2 || z > 12.8) return BEAM;
        return Math.hypot(y + 6.6, z - 6.5) < 1 ? LAMP : mod(y, 2.6) < 0.7 ? GAP : DARK;
      }
      if (y > -2 && y < 1.6 && z > 7 && z < 14) return y < -1 || y > 0.8 || z < 8 || z > 13 ? BEAM : LAMPD;
    }
    if (z > 20.5) return BEAM;
    return planks(x, y, z, a, b);
  }
  const shingles = (x, y, z, a, b, c) => {
    if (Math.abs(a) > 0.9 || c < 0) return MOSS;
    const k = (z - 20) / 3.2, row = Math.floor(k);
    return k - row < 0.28 || mod(x + row * 3, 6) < 0.9 ? MOSS : ROOF;
  };
  function model(t) {
    use("cabin", () => {
      box(-13, 13, -16, 1, 0, 4, STONE, (x, y, z) => mod(x + y, 6) < 1 || Math.abs(z - 2) < 0.4 ? GROUT : STONE);
      box(-12, 12, -15, 0, 4, 22, PLANK, endWall);
      ext(0, -12, 12, [[-15, 22], [0, 22], [-7.5, 31]], PLANK, (x, y, z, a) => a > 0.9 && Math.hypot(y + 7.5, z - 25) < 2.6 ? (Math.hypot(y + 7.5, z - 25) < 1.5 ? LAMP : BEAM) : planks(x, y, z, a, 0));
      ext(0, -14, 14, [[-17, 20.5], [-7.5, 34], [2, 20.5], [2, 18], [-7.5, 31.5], [-17, 18]], ROOF, shingles);
      box(-14, 14, -8.5, -6.5, 33, 35, MOSS);
      box(-7, -2, -12, -8, 27, 33, STONE, (x, y, z) => mod(z, 3) < 0.8 ? GROUT : STONE);
      box(-8, -1, -13, -7, 33, 35, GROUT);
    });
    // 水路と石の縁
    live(() => {
      box(-18, 12, 1, 13, -2, 1.5, WATER, (x, y, z, a, b, c) => {
        if (c < 0.9) return WATER;
        if (Math.abs(x - HX + 9) < 2.4 && mod(x * 2 + y + t, 6) < 3) return FOAM;
        return mod(x + t * 0.5 + Math.floor(y / 2.5) * 5, 12) < 3.5 && mod(y, 2.5) < 1.2 ? RIPPLE : WATER;
      });
    });
    use("banks", () => {
      box(-19, 12, 13, 15.5, -2, 2.5, STONE, (x, y, z, a, b, c) => mod(x + (c > 0.9 ? 0 : 3), 6) < 0.9 ? GROUT : STONE);
      box(12, 14.5, 1, 15.5, -2, 2.5, STONE, (x, y) => mod(y, 6) < 0.9 ? GROUT : STONE);
      for (const [x, y, z, r] of [[14, -12, 2.5, 3.6], [15, -7, 1.8, 2.6], [10, 9, 3, 2]]) ball(x, y, z, r, LEAF);
    });
    // 回る水車（手前の輪と奥の輪、その間に水受けの板）
    use("rims", () => {
      grp(() => cyl(1, HX, HZ, 3, 4.5, 12.5, 12.5, BEAM, null, 10));
      grp(() => cyl(1, HX, HZ, 8, 10, 12.5, 12.5, RIMC, null, 10));
    });
    const turn = t / 48 * Math.PI;
    grp(() => {
      for (let k = 0; k < 8; k++) at(ry(turn + k * Math.PI / 4), [HX, 0, HZ], null, () => box(HX, HX + 10.5, 8.2, 9.6, HZ - 0.8, HZ + 0.8, SPOKE));
    });
    for (let k = 0; k < 12; k++) at(ry(turn + k * Math.PI / 6), [HX, 0, HZ], null, () => box(HX + 12, HX + 15.5, 3, 10.2, HZ - 1, HZ + 1, SPOKE));
    cyl(1, HX, HZ, 2, 11.5, 2.8, 2.8, IRON, (x, y, z, a, b) => b > 0.9 && Math.hypot(x - HX, z - HZ) < 1.2 ? DARK : IRON);
    // 煙突の煙
    for (let k = 0; k < 2; k++) {
      const u = mod(t + k * 24, 48) / 48;
      ball(-4.5 - u * 6, -10 - u, 36.5 + u * 4, 1.2 + Math.sin(u * Math.PI * 0.9) * 1.4, SMOKE);
    }
    // しぶき
    for (let i = 0; i < 6; i++) {
      const u = mod(t + i * 2, 12) / 12, dir = i % 2 ? 1 : -1;
      ball(HX - 7 + dir * u * (3 + i * 0.6), 10 + (i % 3), 2 + Math.sin(u * Math.PI) * (3 + (i % 3) * 2), u < 0.6 ? 1.4 : 1, FOAM);
    }
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_wooden_windmill_iso;
},
function(){
const bld_stone_castle_mini_iso = (() => {
  // 白いお城　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める
  const N = 80, LEN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.52, edge = "#251728") {
    const b = rgb(h), D = [50, 18, 66], L = [255, 249, 226];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
    r.ln = pack(mix(b, D, 0.6));
    r.ol = hx(edge);
    return r;
  }
  function flat(h, edge) { const r = ramp(h, 0.5, edge); r.fill(hx(h)); return r; }

  function layer() {
    return { col: new Uint32Array(LEN), dep: new Float32Array(LEN).fill(-1e9), id: new Int32Array(LEN), ln: new Uint32Array(LEN), ol: new Uint32Array(LEN), hi: new Uint32Array(LEN), face: new Uint8Array(LEN) };
  }
  const W = layer(), cache = {};
  let list = [], M = null, V = null, nid = 1, gid = 0;

  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function tf(m, x, y, z) { return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
  // pivot を中心に R で回し、move だけずらした座標で fn の立体を置く
  function at(R, pivot, move, fn) {
    const pm = M, pv = V, m = move || [0, 0, 0], q = tf(R, pivot[0], pivot[1], pivot[2]);
    let t = [pivot[0] + m[0] - q[0], pivot[1] + m[1] - q[1], pivot[2] + m[2] - q[2]];
    if (pm) { const w = tf(pm, t[0], t[1], t[2]); t = [w[0] + pv[0], w[1] + pv[1], w[2] + pv[2]]; R = mul(pm, R); }
    M = R; V = t; fn(); M = pm; V = pv;
  }
  function grp(fn) { const g = gid; gid = g || nid++; fn(); gid = g; }

  function add(k, bb, mat, pat, o) {
    o.k = k; o.mat = mat; o.pat = pat; o.M = M; o.V = V; o.id = gid || nid++;
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = bb[i & 1], y = bb[2 + ((i >> 1) & 1)], z = bb[4 + ((i >> 2) & 1)];
      if (M) { const w = tf(M, x, y, z); x = w[0] + V[0]; y = w[1] + V[1]; z = w[2] + V[2]; }
      const sx = OX + x - y, sy = OY + (x + y) * 0.5 - z;
      ax = Math.min(ax, sx); bx = Math.max(bx, sx); ay = Math.min(ay, sy); by = Math.max(by, sy);
    }
    o.sb = [Math.max(2, Math.floor(ax) - 1), Math.max(2, Math.floor(ay) - 1), Math.min(N - 3, Math.ceil(bx)), Math.min(N - 3, Math.ceil(by))];
    list.push(o);
  }
  // 凸多面体：[nx, ny, nz, d] の並び（n・p <= d）
  function hull(pl, bb, mat, pat) { add(0, bb, mat, pat, { pl }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    hull([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, x1, y0, y1, z0, z1], mat, pat);
  }
  // 軸 ax(0=x, 1=y, 2=z) 向きの円柱・円すい台。ri を指定すると輪になる
  function cyl(ax, ca, cb, c0, c1, r0, r1, mat, pat, ri) {
    const R = Math.max(r0, r1), A = [ca - R, ca + R], B = [cb - R, cb + R], C = [c0, c1];
    const bb = ax === 2 ? [...A, ...B, ...C] : ax === 1 ? [...A, ...C, ...B] : [...C, ...A, ...B];
    add(1, bb, mat, pat, { ax, q: [ca, cb, c0, c1, r0, (r1 - r0) / (c1 - c0), ri || 0] });
  }
  function ell(x, y, z, a, b, c, mat, pat, zmin = -1e9) {
    add(2, [x - a, x + a, y - b, y + b, Math.max(z - c, zmin), z + c], mat, pat, { c: [x, y, z], e: [a, b, c], zm: zmin });
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  // 2点を結ぶ丸棒
  function rod(p, q, r, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
    const R = mul(rz(Math.atan2(d[1], d[0])), ry(Math.acos(d[2] / L)));
    at(R, [0, 0, 0], p, () => cyl(2, 0, 0, 0, L, r, r, mat, pat));
  }

  let nx = 0, ny = 0, nz = 0;
  function inside(P, a, b) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > b) !== (P[j][1] > b) && a < P[i][0] + (b - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) c = !c;
    }
    return c;
  }
  // 手前側の交点の位置を返す（当たらなければ NaN）
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return NaN;
        if (hi < lo) return NaN;
      }
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      nx = P[bi] / l; ny = P[bi + 1] / l; nz = P[bi + 2] / l;
      return hi;
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return NaN;
      const s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zm) return NaN;
      const u = (x + s * ex) / e[0], v = (y + s * ey) / e[1], w = (z + s * ez) / e[2], l = Math.hypot(u, v, w);
      nx = u / l; ny = v / l; nz = w / l;
      return s;
    }
    const ax = p.ax;
    const oa = ax === 0 ? oy : ox, ob = ax === 2 ? oy : oz, oc = ax === 0 ? ox : ax === 1 ? oy : oz;
    const da = ax === 0 ? dy : dx, db = ax === 2 ? dy : dz, dc = ax === 0 ? dx : ax === 1 ? dy : dz;
    let s = -1e9, a = 0, b = 0, c = 0;
    if (p.k === 1) {
      const q = p.q, ua = oa - q[0], ub = ob - q[1], k = q[5], w0 = q[4] + k * (oc - q[2]);
      const A = da * da + db * db - k * k * dc * dc, B = ua * da + ub * db - k * dc * w0, D = B * B - A * (ua * ua + ub * ub - w0 * w0);
      if (D < 0 || A < 1e-9) return NaN;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dc) > 1e-9) { za = (q[2] - oc) / dc; zb = (q[3] - oc) / dc; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oc < q[2] || oc > q[3]) return NaN;
      const lo = Math.max((-B - sq) / A, za);
      s = Math.min((-B + sq) / A, zb);
      if (s < lo) return NaN;
      let wall = false;
      if (q[6]) {
        const Bi = ua * da + ub * db, Ai = da * da + db * db, Di = Bi * Bi - Ai * (ua * ua + ub * ub - q[6] * q[6]);
        if (Di > 0) {
          const ia = (-Bi - Math.sqrt(Di)) / Ai, ib = (-Bi + Math.sqrt(Di)) / Ai;
          if (s > ia && s <= ib) { s = ia; wall = true; if (s < lo) return NaN; }
        }
      }
      if (wall) { const l = Math.hypot(ua + s * da, ub + s * db) || 1; a = -(ua + s * da) / l; b = -(ub + s * db) / l; }
      else if (s >= zb - 1e-9) c = dc > 0 ? 1 : -1;
      else {
        const u = ua + s * da, v = ub + s * db, r = w0 + k * s * dc, l = Math.hypot(u, v, k * r) || 1;
        a = u / l; b = v / l; c = -k * r / l;
      }
    } else {
      const P = p.poly;
      if (Math.abs(dc) > 1e-9) {
        for (let side = 0; side < 2; side++) {
          const t = ((side ? p.c1 : p.c0) - oc) / dc;
          if (t > s && inside(P, oa + t * da, ob + t * db)) { s = t; c = side ? 1 : -1; }
        }
      }
      for (let i = 0; i < P.length; i++) {
        const u = P[i], v = P[(i + 1) % P.length], ex = v[0] - u[0], ey = v[1] - u[1];
        const den = ey * da - ex * db;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = (ey * (u[0] - oa) - ex * (u[1] - ob)) / den;
        if (t <= s) continue;
        const z = oc + t * dc;
        if (z < p.c0 || z > p.c1) continue;
        const f = ((oa + t * da - u[0]) * ex + (ob + t * db - u[1]) * ey) / (ex * ex + ey * ey);
        if (f < 0 || f > 1) continue;
        const l = Math.hypot(ex, ey);
        s = t; a = ey / l; b = -ex / l; c = 0;
      }
      if (s <= -1e9) return NaN;
    }
    if (ax === 2) { nx = a; ny = b; nz = c; }
    else if (ax === 1) { nx = a; ny = c; nz = b; }
    else { nx = c; ny = a; nz = b; }
    return s;
  }

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.239, LY = 0.557, LZ = 0.795;
  function raster(L) {
    for (const p of list) {
      const m = p.M, v = p.V, sb = p.sb;
      const dx = m ? m[0] + m[3] + m[6] : 1, dy = m ? m[1] + m[4] + m[7] : 1, dz = m ? m[2] + m[5] + m[8] : 1;
      for (let y = sb[1]; y <= sb[3]; y++) {
        for (let x = sb[0]; x <= sb[2]; x++) {
          const X = x + 0.5 - OX, Y = y + 0.5 - OY, i = y * N + x;
          let ox = Y + X * 0.5, oy = Y - X * 0.5, oz = 0;
          const sum = ox + oy;
          if (m) {
            const a = ox - v[0], b = oy - v[1], c = -v[2];
            ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
          }
          const s = hit(p, ox, oy, oz, dx, dy, dz);
          if (s !== s) continue;
          const d = sum + 3 * s;
          if (d <= L.dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + s * dx, oy + s * dy, oz + s * dz, nx, ny, nz); if (!r) continue; }
          let wx = nx, wy = ny, wz = nz;
          if (m) { wx = m[0] * nx + m[1] * ny + m[2] * nz; wy = m[3] * nx + m[4] * ny + m[5] * nz; wz = m[6] * nx + m[7] * ny + m[8] * nz; }
          const l = wx * LX + wy * LY + wz * LZ;
          const k = l > 0.97 ? 4 : l > 0.68 ? 3 : l > 0.22 ? 2 : l > -0.45 ? 1 : 0;
          L.dep[i] = d; L.col[i] = r[k]; L.id[i] = p.id; L.ln[i] = r.ln; L.ol[i] = r.ol; L.hi[i] = r[k < 4 ? k + 1 : 4]; L.face[i] = wz > 0.9 ? 1 : 0;
        }
      }
    }
  }
  function paint(L, build) { const prev = list; list = []; build(); raster(L); list = prev; }
  function live(build) { paint(W, build); }
  // 動かない立体は一度だけ描いて使い回す（sx, sy は画面上のずらし量、dz は奥行き補正）
  function use(key, build, sx = 0, sy = 0, dz = 0) {
    let L = cache[key];
    if (!L) { L = cache[key] = layer(); paint(L, build); }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!L.col[i]) continue;
        const tx = x + sx, ty = y + sy;
        if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) continue;
        const j = ty * N + tx, d = L.dep[i] + dz;
        if (d <= W.dep[j]) continue;
        W.dep[j] = d; W.col[j] = L.col[i]; W.id[j] = L.id[i]; W.ln[j] = L.ln[i]; W.ol[j] = L.ol[i]; W.hi[j] = L.hi[i]; W.face[j] = L.face[i];
      }
    }
  }
  const NB = [-1, 1, -N, N];
  // 立体の境目の線、上面の縁の光、外周の1px輪郭
  function post() {
    out.fill(0);
    const col = W.col, id = W.id, dep = W.dep;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (W.face[i] && col[i + N] && !W.face[i + N] && id[i + N] === id[i]) c = W.hi[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + 3.6) { c = W.ln[j]; break; }
          }
          out[i] = c;
        } else {
          for (let k = 0; k < 4; k++) {
            const j = i + NB[k];
            if (col[j]) { out[i] = W.ol[j]; break; }
          }
        }
      }
    }
  }

  // 画面座標への直接描画（光のきらめきや細い線）
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) out[y * N + x] = c;
  }
  function spark(x, y, r, c = hx("#ffe66d"), edge = OUT) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    if (edge) {
      for (let k = -r - 1; k <= r + 1; k++) {
        const t = Math.abs(k) > r ? 0 : 1;
        dot(x + k, y - t, edge); dot(x + k, y + t, edge); dot(x - t, y + k, edge); dot(x + t, y + k, edge);
      }
    }
    for (let k = -r; k <= r; k++) { dot(x + k, y, Math.abs(k) === r ? c : WHITE); dot(x, y + k, Math.abs(k) === r ? c : WHITE); }
  }
  // at から8コマだけ瞬く
  function twinkle(t, atF, x, y, c, edge, period = 48) {
    const k = ((t - atF) % period + period) % period;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 1, 1][k], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 61;
  const STONE = ramp("#eceef6", 0.4), LINE = ramp("#c2c4da", 0.42), ROOF = ramp("#3c7ce0", 0.55, "#14244c"), SEAM = ramp("#2a56a8", 0.55, "#14244c"), GOLD = ramp("#ffd040", 0.5, "#5a3008");
  const WOOD = ramp("#a4662e", 0.5), WOODD = ramp("#6a3c1c", 0.5), HOLE = flat("#34406a"), LAMP = flat("#ffd860"), GRASS = ramp("#6cc04c", 0.5, "#1c4028"), RED = ramp("#ee3440", 0.45, "#560a18"), REDL = ramp("#ff7a6c", 0.3, "#560a18");
  const brick = (u, z) => mod(z, 4) < 0.8 || mod(u + (Math.floor(z / 4) % 2) * 3, 6) < 0.8;
  const wallPat = (x, y, z, a, b, c) => c > 0.9 ? STONE : brick(Math.abs(a) > Math.abs(b) ? y : x, z) ? LINE : STONE;
  function tower(cx, cy, r, h, rh, slit) {
    cyl(2, cx, cy, 2, h, r, r, STONE, (x, y, z, a, b, c) => {
      const ang = Math.atan2(y - cy, x - cx);
      const u = (ang - slit) * r;
      if (c < 0.9 && z > h - 11 && z < h - 4 && Math.abs(u) < 1.4) return Math.abs(u) < 0.9 && z < h - 5 ? (z < h - 8 ? LAMP : HOLE) : LINE;
      return c < 0.9 && brick(ang * r, z) ? LINE : STONE;
    });
    cyl(2, cx, cy, h - 2.5, h, r + 1.2, r + 1.2, STONE);
    cyl(2, cx, cy, h, h + rh, r + 2, 0.3, ROOF, (x, y, z) => mod(z - h, 3.5) < 0.9 ? SEAM : ROOF);
    ball(cx, cy, h + rh, 1.2, GOLD);
  }
  function flag(x, y, z, t, ph) {
    rod([x, y, z], [x, y, z + 8], 0.6, GOLD);
    grp(() => {
      for (let i = 0; i < 7; i++) {
        const d = 0.8 + i * 0.75, w = Math.sin(t / 24 * TAU * 2 - i * 0.9 + ph);
        const lift = w * Math.min(1, i * 0.2), h = i < 5 ? 2.4 : 1.6;
        box(x + d - 0.5, x + d + 0.5, y - d - 0.5, y - d + 0.5, z + 5.5 + lift - h / 2, z + 5.5 + lift + h / 2 + 0.6, w > 0.4 ? REDL : RED);
      }
    });
  }
  function model(t) {
    use("castle", () => {
      box(-13, 13, -13, 13, 0, 2, GRASS, (x, y, z, a, b, c) => c > 0.9 && x > -4 && x < 4 && y > 11 ? LINE : GRASS);
      tower(-7, -7, 7, 26, 13, Math.PI / 4);
      box(-11, 11, 7, 11, 2, 16, STONE, (x, y, z, a, b, c) => {
        if (b > 0.9) {
          const gate = (r) => x > -r && x < r && (z < 9 || Math.hypot(x, z - 9) < r);
          if (gate(3.6)) return mod(x + 10, 2.6) < 0.7 || Math.abs(z - 6) < 0.6 ? WOODD : WOOD;
          if (gate(5)) return LINE;
        }
        return wallPat(x, y, z, a, b, c);
      });
      box(7, 11, -11, 11, 2, 16, STONE, (x, y, z, a, b, c) => a > 0.9 && z > 7 && z < 12 && (Math.abs(y - 4) < 1.2 || Math.abs(y + 3) < 1.2) ? HOLE : wallPat(x, y, z, a, b, c));
      for (let i = 0; i < 4; i++) {
        box(-7 + i * 5, -4 + i * 5, 8, 11.5, 16, 19.5, STONE);
        box(8, 11.5, -7 + i * 5, -4 + i * 5, 16, 19.5, STONE);
      }
      tower(-11, 11, 5.6, 23, 12, Math.PI * 0.35);
      tower(11, -11, 5.6, 23, 12, Math.PI * 0.15);
      cyl(1, 0, 13, 11, 12, 2.4, 2.4, GOLD, (x, y, z) => Math.hypot(x, z - 13) < 1.1 ? RED : GOLD);
    });
    flag(-7, -7, 39, t, 0);
    flag(-11, 11, 35, t, 2);
    flag(11, -11, 35, t, 4);
  }
  function overlay(t) {
    for (const [x, y, at0] of [[16, 30, 4], [45, 14, 20], [65, 31, 36]]) twinkle(t, at0, x, y, hx("#ffffff"), hx("#2c59b0"));
  }

  return function(frame = 0) {
    W.col.fill(0);
    W.dep.fill(-1e9);
    const t = mod(Math.floor(frame), 48);
    live(() => model(t));
    post();
    if (typeof overlay === "function") overlay(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_castle_mini_iso;
}
]);
