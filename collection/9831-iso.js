window.pixelBatch("9831-iso",[
function(){
const bld_watchtower_wood_iso = (() => {
  // 木のやぐら塔　12fps・48コマ（アイソメトリック立体）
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

  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 60;
  const LOG = ramp("#b87838", 0.55, "#2c140a"), LOGD = ramp("#8a5428", 0.55, "#2c140a"), PLANK = ramp("#cc9450", 0.52, "#2c140a"), GAP = ramp("#8e5c2a", 0.52, "#2c140a"), ROPE = ramp("#e8d09c", 0.45, "#3a2408");
  const ROOF = ramp("#dca240", 0.55, "#3a1c08"), SEAM = ramp("#a66a20", 0.55, "#3a1c08"), RED = ramp("#ee3440", 0.45, "#560a18"), REDL = ramp("#ff7a6c", 0.3, "#560a18"), GOLD = ramp("#ffd840", 0.5, "#5a3008");
  const LEAF = ramp("#55ac46", 0.5, "#183c26"), IRON = ramp("#8c90ac", 0.55), LAMP = flat("#ffe480", "#2c140a"), LAMPD = flat("#ffb838", "#2c140a");
  const planks = (x, y, z, a, b, c) => (c > 0.9 ? mod(x, 4) < 0.9 : mod(a > 0.9 ? y : x, 7) < 0.9) ? GAP : PLANK;
  function model(t) {
    use("tower", () => {
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod([sx * 13.5, sy * 13.5, 0], [sx * 10, sy * 10, 22], 2.2, LOG);
      // 筋交い
      rod([-12.8, 12.8, 5], [10.6, 10.6, 19], 1.1, LOGD);
      rod([12.8, 12.8, 5], [-10.6, 10.6, 19], 1.1, LOGD);
      rod([12.8, 12.8, 5], [10.6, -10.6, 19], 1.1, LOGD);
      rod([12.8, -12.8, 5], [10.6, 10.6, 19], 1.1, LOGD);
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1]]) ball(sx * 11.6, sy * 11.6, 11.5, 2.5, ROPE);
      // はしご
      for (const x of [-3.5, 3.5]) rod([x, 18.5, 0], [x, 13.5, 22], 0.8, PLANK);
      for (let i = 1; i < 6; i++) { const u = i / 6.2; rod([-3.5, 19 - u * 5.5, u * 22], [3.5, 19 - u * 5.5, u * 22], 0.6, GAP); }
      box(-13, 13, -13, 13, 21, 24.5, PLANK, planks);
      for (const [x, y] of [[-10.5, -10.5], [10.5, -10.5], [-10.5, 10.5], [10.5, 10.5]]) rod([x, y, 24], [x, y, 41], 1.3, LOG);
      for (const v of [-4.5, 4.5]) { box(v - 0.8, v + 0.8, 11, 13, 24, 28.5, LOGD); box(11, 13, v - 0.8, v + 0.8, 24, 28.5, LOGD); }
      for (const v of [-12.6, 12.6]) { box(v - 0.8, v + 0.8, 11, 13, 24, 28.5, LOGD); box(11, 13, v - 0.8, v + 0.8, 24, 28.5, LOGD); }
      box(-13.4, 13.4, 11, 13.4, 27.8, 29.8, PLANK);
      box(11, 13.4, -13.4, 11, 27.8, 29.8, PLANK);
      hull([0, 0, -1, -39.5, 9, 0, 13, 630.5, -9, 0, 13, 630.5, 0, 9, 13, 630.5, 0, -9, 13, 630.5], [-13, 13, -13, 13, 39.5, 48.5], ROOF, (x, y, z, a, b, c) => {
        if (c < 0) return SEAM;
        const u = Math.abs(a) > Math.abs(b) ? y : x;
        return mod(z - 39.5, 3) < 0.9 || mod(u + Math.floor((z - 39.5) / 3) * 2, 5) < 0.8 ? SEAM : ROOF;
      });
      rod([0, 0, 47], [0, 0, 53], 0.8, IRON);
      ball(0, 0, 53.3, 1.3, GOLD);
    });
    grp(() => {
      for (let i = 0; i < 11; i++) {
        const d = 0.8 + i * 0.72, w = Math.sin(t / 24 * TAU * 2 - i * 0.7);
        const lift = w * Math.min(1.3, i * 0.18), h = i < 8 ? 3 : 3 - (i - 7) * 0.5;
        box(d - 0.5, d + 0.5, -d - 0.5, -d + 0.5, 49.8 + lift - h / 2 - 0.5, 49.8 + lift + h / 2 + 0.5, w > 0.4 ? REDL : RED);
      }
    });
    // 吊り灯ろう
    const sw = wave(t, 24) * 1.8;
    rod([12, 12, 22], [12 + sw * 0.6, 12 - sw * 0.6, 18], 0.5, ROPE);
    grp(() => {
      ell(12 + sw, 12 - sw, 15, 2.8, 2.8, 3.4, LAMP, (x, y, z) => mod(t, 12) < 6 && z < 15 ? LAMPD : LAMP);
      cyl(2, 12 + sw, 12 - sw, 17.6, 19, 2.2, 2.2, IRON);
      cyl(2, 12 + sw, 12 - sw, 11, 12.4, 2.2, 2.2, IRON);
    });
    use("ground", () => {
      cyl(2, -13, 18, 0, 10, 4.2, 4.2, LOGD, (x, y, z, a, b, c) => c > 0.9 ? PLANK : Math.abs(z - 2) < 0.8 || Math.abs(z - 8) < 0.8 ? IRON : mod(Math.atan2(y - 18, x + 13) * 4, 2) < 0.4 ? GAP : LOGD);
      for (const [x, y, z, r] of [[16, -10, 2.5, 3.8], [17, -5, 1.6, 2.4], [6, 16, 1.6, 2.4], [-2, -2, 1.5, 3]]) ball(x, y, z, r, LEAF);
    });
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
return bld_watchtower_wood_iso;
},
function(){
const bld_farm_silo_red_iso = (() => {
  // 赤い牧場サイロ　12fps・48コマ（アイソメトリック立体）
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

  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 41, OY = 58;
  const RED = ramp("#d8343e", 0.55), RIB = ramp("#a81e30", 0.55), SILVER = ramp("#c4cee4", 0.52, "#2a2c48"), SEAM = ramp("#96a2c0", 0.52, "#2a2c48"), SHEEN = flat("#ffffff", "#2a2c48"), STONE = ramp("#a8a4b8", 0.48);
  const WHITE_ = ramp("#f6f2ea", 0.34), HAY = ramp("#f0bc38", 0.5, "#4a2808"), STRAW = ramp("#c88c20", 0.5, "#4a2808"), BAND = ramp("#8a4a24", 0.5), FENCE = ramp("#d0944c", 0.55, "#3a1c08"), GRASS = ramp("#62b848", 0.5, "#1f4a2c"), GOLD = ramp("#ffd24a", 0.5, "#4a3410"), IRON = ramp("#eef2fc", 0.45, "#3a1420");
  const CX = -3, CY = -3, R = 14.5;
  const ang = (x, y) => Math.atan2(y - CY, x - CX);
  function body(x, y, z) {
    const a = ang(x, y), u = (a - 1.15) * R;
    if (z < 18 && Math.abs(u) < 6) {
      if (Math.abs(u) > 4.6 || z > 16.4) return WHITE_;
      const q = (z - 4) / 12.4;
      return Math.abs(Math.abs(u) / 4.6 - Math.abs(q * 2 - 1)) < 0.17 ? WHITE_ : RIB;
    }
    if (Math.abs(z - 19) < 1.2 || Math.abs(z - 27.5) < 1.2) return SILVER;
    return mod(a * R, 4.2) < 0.9 ? RIB : RED;
  }
  function onRing(a, r, z) { return [CX + Math.cos(a) * r, CY + Math.sin(a) * r, z]; }
  function model(t) {
    use("silo", () => {
      cyl(2, CX, CY, 0, 3, R + 1.6, R + 1.6, STONE, (x, y, z) => mod(ang(x, y) * R, 6) < 0.9 ? SEAM : STONE);
      cyl(2, CX, CY, 3, 30, R, R, RED, body);
      cyl(2, CX, CY, 30, 33, R + 1.2, R + 1.2, SILVER);
      // 側面のはしご
      const a0 = 0.12, a1 = 0.5;
      for (const a of [a0, a1]) rod(onRing(a, R + 1.4, 3), onRing(a, R + 1.4, 34), 0.7, IRON);
      for (let z = 6; z < 33; z += 4) rod(onRing(a0, R + 1.4, z), onRing(a1, R + 1.4, z), 0.55, IRON);
    });
    const sweep = mod(t, 24) * 2.6 - 31;
    live(() => {
      ell(CX, CY, 33, R, R, 11.5, SILVER, (x, y, z) => {
        const d = x - y - sweep + (z - 33) * 0.7;
        if (d >= 0 && d < 3.2) return SHEEN;
        if (d >= 5 && d < 6.4) return SHEEN;
        return mod(ang(x, y) * 7 / TAU, 1) < 0.11 && z < 43 ? SEAM : SILVER;
      }, 33);
    });
    use("cap", () => {
      cyl(2, CX, CY, 44, 45.5, 3.2, 2.4, SEAM);
      rod([CX, CY, 45], [CX, CY, 46.8], 0.6, SILVER);
    });
    // 風見
    const v = t / 48 * TAU;
    rod([CX - Math.cos(v) * 5, CY - Math.sin(v) * 5, 46.8], [CX + Math.cos(v) * 5, CY + Math.sin(v) * 5, 46.8], 0.6, GOLD);
    ball(CX + Math.cos(v) * 5.4, CY + Math.sin(v) * 5.4, 46.8, 1.3, GOLD);
    use("farm", () => {
      box(9, 17, 6, 14, 0, 8, HAY, (x, y, z, a, b, c) => {
        if (Math.abs((b > 0.9 ? x : c > 0.9 ? x : y) - (b > 0.9 || c > 0.9 ? 11.5 : 8.5)) < 0.9 || (c > 0.9 && Math.abs(x - 14.8) < 0.9) || (b > 0.9 && Math.abs(x - 14.8) < 0.9)) return BAND;
        return mod(x * 3 + y * 5 + z * 7, 11) < 3 ? STRAW : HAY;
      });
      for (const x of [-18, -11.5, -5]) box(x, x + 2.4, 16, 18.4, 0, 9, FENCE);
      box(-18, -2.6, 16.6, 17.8, 3, 4.8, FENCE);
      box(-18, -2.6, 16.6, 17.8, 6.4, 8.2, FENCE);
    });
    const sw = wave(t, 24) * 1.4;
    for (const [x, y] of [[-14, 19], [2, 18], [17, -1], [14, 15]]) {
      grp(() => {
        rod([x, y, 0], [x - 2 + sw, y + 1, 4], 0.7, GRASS);
        rod([x, y, 0], [x + sw, y - 0.5, 5.4], 0.7, GRASS);
        rod([x, y, 0], [x + 2 + sw, y - 1.5, 3.6], 0.7, GRASS);
      });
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
return bld_farm_silo_red_iso;
},
function(){
const bld_ice_cream_stand_iso = (() => {
  // アイス屋さんの屋台　12fps・48コマ（アイソメトリック立体）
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
  const EDGE = "#5a1c40";
  const PINK = ramp("#ff7cac", 0.48, EDGE), ROSE = ramp("#e05a90", 0.48, EDGE), WHITE_ = ramp("#fff4f8", 0.3, EDGE), SHADE = ramp("#ecd4e2", 0.3, EDGE), WOOD = ramp("#f0b870", 0.48, "#4a2418");
  const CONE = ramp("#eaa448", 0.5, "#5a2c0c"), WAFFLE = ramp("#b87028", 0.5, "#5a2c0c"), CREAM = ramp("#fff0d8", 0.28, "#6a3a50"), SWIRL = ramp("#ffc4d8", 0.3, "#6a3a50"), CHERRY = ramp("#f02c48", 0.45, "#560a18");
  const MINT = ramp("#88e4c4", 0.4, "#185444"), CHOCO = ramp("#9a5c34", 0.5, "#2c1408"), LEMON = ramp("#ffe064", 0.4, "#6a4408"), BERRY = ramp("#ff94bc", 0.4, EDGE), METAL = ramp("#c8cce0", 0.5), DARK = ramp("#5a4060", 0.5);
  function counter(x, y, z, a, b) {
    const u = a > 0.9 ? y : x;
    // 正面の丸い絵看板
    if (b > 0.9) {
      const q = Math.hypot(x + 1, z - 7.6);
      if (q < 3.9) {
        if (z < 7.6 && Math.abs(x + 1) < (z - 4) * 0.55) return CONE;
        if (Math.hypot(x + 1, z - 8.8) < 2) return BERRY;
        return WHITE_;
      }
      if (q < 4.9) return ROSE;
    }
    if (z < 4.2) return ROSE;
    return mod(u, 6) < 3 ? PINK : WHITE_;
  }
  function awning(x, y, z, a, b, c) {
    if (c < 0) return ROSE;
    const u = Math.abs(a) > Math.abs(b) ? y : x;
    return mod(u + 2.5, 8) < 4 ? PINK : WHITE_;
  }
  function wheel(x) {
    grp(() => {
      cyl(1, x, 4.6, 12, 14.2, 4.6, 4.6, DARK, (px, py, pz, a, b) => {
        if (b < 0.9) return DARK;
        const q = Math.hypot(px - x, pz - 4.6);
        if (q > 3.2) return DARK;
        if (q < 1.2) return METAL;
        return mod(Math.atan2(pz - 4.6, px - x) * 6 / TAU, 1) < 0.25 ? METAL : WHITE_;
      });
    });
  }
  function model(t) {
    use("stand", () => {
      wheel(-8.5); wheel(6.5);
      box(-12, 10, -12, 12, 3, 13, PINK, counter);
      box(-14, 12, -14, 14, 13, 15.5, WOOD);
      for (const [x, y] of [[-12, -12], [10, -12], [-12, 12], [10, 12]]) box(x - 0.9, x + 0.9, y - 0.9, y + 0.9, 15.5, 30, WHITE_, (px, py, pz) => mod(pz, 5) < 2.4 ? PINK : WHITE_);
      // アイスの入れ物
      for (const [x, y, m] of [[-6, 8, MINT], [3, 8, CHOCO], [7, 0, LEMON], [-2, 0, BERRY]]) {
        cyl(2, x, y, 15.5, 18, 3.6, 3.6, METAL);
        ball(x, y, 19.4, 3.4, m);
      }
      hull([0, 0, -1, -29, 7, 0, 13, 466, -7, 0, 13, 480, 0, 7, 13, 473, 0, -7, 13, 473], [-14.6, 12.6, -13.6, 13.6, 29, 37], PINK, awning);
    });
    // 風にゆれる屋根のフリル
    for (let i = 0; i < 7; i++) {
      const x = -12.8 + i * 3.95, d = Math.sin(t / 24 * TAU - i * 0.9) * 0.9;
      ell(x, 13.4, 28.2 + d, 2.1, 0.9, 2.3, i % 2 ? WHITE_ : PINK);
      const y = -11.8 + i * 3.95;
      ell(12.4, y, 28.2 + Math.sin(t / 24 * TAU + i * 0.9) * 0.9, 0.9, 2.1, 2.3, i % 2 ? SHADE : ROSE);
    }
    // 看板のソフトクリーム
    const sw = wave(t, 24) * 0.13;
    at(ry(sw), [-1, 0, 36], null, () => {
      cyl(2, -1, 0, 35, 44, 0.8, 5.8, CONE, (x, y, z, a, b, c) => c < 0.9 && (mod(Math.atan2(y, x + 1) * 3 + z * 0.55, 2) < 0.4 || mod(Math.atan2(y, x + 1) * 3 - z * 0.55, 2) < 0.4) ? WAFFLE : CONE);
      grp(() => {
        const swirl = (x, y, z) => mod(z + Math.atan2(y, x + 1) * 1.2, 3) < 0.9 ? SWIRL : CREAM;
        ell(-1, 0, 44.6, 6.8, 6.8, 3, CREAM, swirl);
        ell(-1, 0, 47.6, 5.2, 5.2, 2.6, CREAM, swirl);
        ell(-1, 0, 50.2, 3.3, 3.3, 2.2, CREAM);
        cyl(2, -1, 0, 51, 54, 1.8, 0.2, CREAM);
      });
      ball(2.4, 3.8, 46.4, 1.5, CHERRY);
    });
  }
  function overlay(t) {
    twinkle(t, 6, 56, 14, hx("#fff3a0"), hx("#c04a80"));
    twinkle(t, 30, 24, 16, hx("#fff3a0"), hx("#c04a80"));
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
return bld_ice_cream_stand_iso;
},
function(){
const bld_japanese_house_iso = (() => {
  // 瓦屋根の和風民家　12fps・48コマ（アイソメトリック立体）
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
  function scr(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z]; }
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
  const OX = 40, OY = 56;
  const PLASTER = ramp("#fffdf4", 0.2), POST = ramp("#8a5430", 0.52, "#2a1408"), DECK = ramp("#d89854", 0.52, "#2a1408"), DECKL = ramp("#a86c32", 0.52, "#2a1408"), STONE = ramp("#a8a4b8", 0.48), GROUT = ramp("#787490", 0.48);
  const TILE = ramp("#646a84", 0.55, "#141220"), TILED = ramp("#404460", 0.55, "#141220"), TILEL = ramp("#9298b2", 0.5, "#141220"), TRIM = ramp("#e8e6f0", 0.34, "#141220");
  const LATTICE = ramp("#7a4624", 0.5), GLOW = [flat("#ffc454"), flat("#ffd872"), flat("#ffe898")], GLASS = ramp("#9cdcf8", 0.4, "#16406a"), PAPER = ramp("#ff5a5a", 0.4, "#6a1020"), CORD = ramp("#6a6684", 0.4);
  const POT = ramp("#4a78c8", 0.5, "#16244a"), LEAF = ramp("#48a444", 0.52, "#102c1c");
  let glow = GLOW[0];
  function front(x, y, z, a, b) {
    if (b > 0.9) {
      if (x > -11 && x < 2 && z > 5 && z < 20.5) {
        if (x < -10 || x > 1 || z > 19.5 || Math.abs(x + 4.5) < 0.8) return LATTICE;
        return mod(x + 10, 3.2) < 0.9 || mod(z - 5, 4) < 0.9 ? LATTICE : glow;
      }
      if (Math.abs(x) > 12.4 || Math.abs(x - 5.6) < 1.1 || Math.abs(x + 12) < 1.1) return POST;
    }
    if (a > 0.9) {
      if (y > -4 && y < 3 && z > 11 && z < 19) {
        if (y < -3 || y > 2 || z < 12 || z > 18) return LATTICE;
        return mod(y + 4, 2.4) < 0.8 ? LATTICE : glow;
      }
      if (Math.abs(y) > 7.4) return POST;
      if (z < 8) return DECKL;
    }
    return z > 21.4 && z < 23 ? POST : PLASTER;
  }
  // 瓦：流れに沿った丸瓦の筋と軒先の丸い端
  const kawara = (x, y, z, a, b, c) => {
    if (c < 0) return TILED;
    const u = Math.abs(a) > Math.abs(b) ? y : x, q = mod(u, 3.4);
    if (z < 26.4) return Math.abs(q - 1.7) < 1 ? TILEL : TILED;
    return q < 1 ? TILED : q < 2.1 ? TILEL : TILE;
  };
  function model(t) {
    glow = GLOW[Math.floor((1 - Math.cos(t / 24 * TAU)) * 1.25)];
    use("base", () => {
      box(-15, 15, -10, 10, 0, 4.5, STONE, (x, y) => mod(x + y, 7) < 1 ? GROUT : STONE);
      // 縁側
      box(-16, 16, 8, 16, 3.2, 5.4, DECK, (x, y, z, a, b, c) => c > 0.9 ? (mod(y, 2.7) < 0.7 ? DECKL : DECK) : DECKL);
      for (const x of [-14, -5, 5, 14]) box(x - 1.2, x + 1.2, 13, 15.4, 0, 3.2, POST);
      ell(-1, 20, 0.5, 5, 3.4, 2, STONE);
      // 盆栽
      cyl(2, -13.5, 13, 5.4, 8.4, 2.2, 3.2, POT);
      rod([-13.5, 13, 8], [-13, 13, 11], 0.8, POST);
      grp(() => { ball(-15.2, 13, 11, 2, LEAF); ball(-12, 13, 10.8, 1.7, LEAF); ball(-13.4, 13, 12.8, 1.9, LEAF); });
      hull([0, 0, -1, -24, 0, 13, 12, 456, 0, -13, 12, 456, 13, 0, 9, 450, -13, 0, 9, 450], [-18, 18, -12, 12, 24, 38], TILE, kawara);
      box(-10, 10, -1.5, 1.5, 37, 40, TILED, (x, y, z, a, b, c) => c < 0.9 && Math.abs(z - 38.4) < 0.6 ? TRIM : c > 0.9 ? TILEL : TILED);
      for (const x of [-10.5, 10.5]) { grp(() => { ball(x, 0, 39.4, 2.4, TILED); rod([x, 0, 40], [x * 1.12, 0, 43.5], 0.8, TILED); }); }
    });
    live(() => box(-14, 14, -9, 9, 4.5, 26, PLASTER, front));
    // 風鈴
    const a = wave(t, 24) * 2.2, px = 12.5, py = 12.6;
    rod([px, py, 24.5], [px + a * 0.35, py - a * 0.35, 18], 0.4, CORD);
    grp(() => {
      ell(px + a * 0.55, py - a * 0.55, 15.8, 2.7, 2.7, 2.9, GLASS, undefined, 14.6);
    });
    ball(px + a * 0.7, py - a * 0.7, 14, 0.9, PAPER);
    const b = wave(t, 24, -0.9) * 3.4;
    at(rz(-Math.PI / 4 + wave(t, 12) * 0.35), [px + b, py - b, 9], null, () => box(px + b - 1.6, px + b + 1.6, py - b - 0.4, py - b + 0.4, 6.4, 11.6, PAPER, (x, y, z) => Math.abs(z - 9) < 0.7 ? TRIM : PAPER));
  }
  function overlay(t) {
    const a = wave(t, 24) * 2.2, b = wave(t, 24, -0.9) * 3.4;
    seg(scr(12.5 + a * 0.7, 12.6 - a * 0.7, 13.4), scr(12.5 + b, 12.6 - b, 11.8), hx("#6a6684"));
    twinkle(t, 18, 58, 53, hx("#ffffff"), hx("#16406a"));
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
return bld_japanese_house_iso;
},
function(){
const bld_apartment_small_iso = (() => {
  // 小さなアパート　12fps・48コマ（アイソメトリック立体）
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

  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 59;
  const WALL = ramp("#f4d8a4", 0.4), WALLD = ramp("#dcb880", 0.42), BAND = ramp("#b8906c", 0.45), ROOF = ramp("#b07c64", 0.5), ROOFI = ramp("#8a6c68", 0.5), WHITE_ = ramp("#f4f6ff", 0.34, "#3a3e5c");
  const DOOR = ramp("#3c84e0", 0.52), DOORD = ramp("#2a60b0", 0.52), FRAME = ramp("#fff4e0", 0.36), GLOW = [flat("#f0a83c"), flat("#ffd060"), flat("#fff0a8")], KNOB = flat("#ffe04a"), STEEL = ramp("#98a0c0", 0.52, "#2a2c48");
  const LEAF = ramp("#55ac46", 0.5, "#183c26"), RED = ramp("#ff7a90", 0.4, "#7a1c38"), GREEN = ramp("#7cd890", 0.4, "#1f5a34");
  let tick = 0;
  function pane(u, z, z0, k) {
    const v = Math.sin(tick / 48 * TAU * 2 + k * 2.1);
    if (u < 0.9 || u > 4.6 || z < z0 + 1 || z > z0 + 7) return FRAME;
    if (Math.abs(u - 2.75) < 0.5) return FRAME;
    return GLOW[v > 0.4 ? 2 : v > -0.4 ? 1 : 0];
  }
  function front(x, y, z, a, b) {
    if (b > 0.9) {
      for (let i = 0; i < 2; i++) {
        const x0 = i ? -4 : -16, z0 = z > 18 ? 20 : 0, k = i + (z > 18 ? 2 : 0);
        if (x >= x0 && x < x0 + 6 && z < z0 + 13.5) {
          if (x < x0 + 0.9 || x > x0 + 5.1 || z > z0 + 12.4) return FRAME;
          if (Math.hypot(x - x0 - 4.2, z - z0 - 6) < 0.9) return KNOB;
          return z > z0 + 8.5 && z < z0 + 11 && x > x0 + 2 && x < x0 + 4 ? FRAME : Math.abs(x - x0 - 3) < 0.4 ? DOORD : DOOR;
        }
        if (x >= x0 + 6.5 && x < x0 + 11.5 && z > z0 + 5 && z < z0 + 13) return pane(x - x0 - 6.5, z, z0 + 5, k);
        if (x >= x0 + 2 && x < x0 + 4 && z >= z0 + 14.5 && z < z0 + 16.5) return KNOB;
      }
    }
    if (a > 0.9 && y > -8 && y < -2 && z > 25 && z < 33) return y < -7 || y > -3 || z < 26 || z > 32 || Math.abs(y + 5) < 0.5 ? FRAME : GLOW[1];
    return z > 17 && z < 20 ? BAND : a > 0.9 ? WALLD : WALL;
  }
  function model(t) {
    tick = t;
    live(() => box(-18, 8, -10, 8, 0, 36, WALL, front));
    use("frame", () => {
      box(-19, 9, -11, 9, 36, 39.5, ROOF, (x, y, z, a, b, c) => c > 0.9 && x > -17 && x < 7 && y > -9 && y < 7 ? ROOFI : ROOF);
      cyl(2, -11, -4, 39.5, 45, 4.2, 4.2, STEEL, (x, y, z) => Math.abs(z - 42) < 0.6 ? WHITE_ : STEEL);
      rod([2, -6, 39], [2, -6, 48], 0.6, WHITE_);
      for (const z of [43.5, 46.5]) rod([-0.5, -3.5, z], [4.5, -8.5, z], 0.5, WHITE_);
      // 二階の通路と手すり
      box(-19, 8, 8, 12, 17.5, 19.5, BAND, (x, y, z, a, b, c) => c > 0.9 ? WALLD : BAND);
      for (let x = -18.4; x < 8; x += 5.1) box(x - 0.4, x + 0.4, 10.8, 11.6, 19.5, 23.5, WHITE_);
      box(-19, 8, 10.6, 11.8, 23.5, 24.8, WHITE_);
      for (const x of [-18.4, 7.4]) rod([x, 11, 0], [x, 11, 18], 0.8, STEEL);
      // 外階段
      for (let i = 0; i < 8; i++) {
        const y = 13 - i * 2.6, z = (i + 1) * 2.35;
        box(8.5, 15.5, y - 2.6, y, z - 2.3, z, STEEL, (px, py, pz, a, b, c) => c > 0.9 ? WHITE_ : STEEL);
      }
      box(8, 15.5, -11, -7.8, 16.8, 19.2, STEEL);
      rod([15.5, 13, 8], [15.5, -8, 26.5], 0.7, WHITE_);
      rod([15.5, -8, 26.5], [15.5, -11, 26.5], 0.7, WHITE_);
      for (const [y, z] of [[12, 2], [4, 9], [-4, 16], [-10.4, 19]]) rod([15.5, y, z], [15.5, y, z + 8], 0.6, WHITE_);
      for (const [x, y, z, r] of [[-19, 13, 3, 3.2], [-15, 13.5, 2, 2.4], [1, 12, 2, 2.2], [12, -14, 3, 3.6]]) ball(x, y, z, r, LEAF);
    });
    // ベランダの洗濯物
    const sw = wave(t, 24) * 0.9;
    for (const [x, mat, d] of [[-7, RED, sw], [5, GREEN, -sw]]) {
      grp(() => {
        box(x - 1.7, x + 1.7, 11.8, 12.4, 21, 24.6, mat);
        box(x - 1.7 + d, x + 1.7 + d, 11.8, 12.4, 19.4, 21, mat);
      });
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
return bld_apartment_small_iso;
},
function(){
const bld_dog_house_red_iso = (() => {
  // 赤い犬小屋　12fps・48コマ（アイソメトリック立体）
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
  const OX = 39, OY = 57;
  const PLANK = ramp("#d08c48", 0.52, "#2a1408"), GAP = ramp("#94582a", 0.52, "#2a1408"), RIM = ramp("#e8b470", 0.48, "#2a1408"), ROOF = ramp("#dc343c", 0.55, "#3a0a10"), SEAM = ramp("#a01c2c", 0.55, "#3a0a10"), ROOFL = ramp("#ff6a58", 0.45, "#3a0a10");
  const DARK = flat("#241020", "#2a1408"), DARKER = flat("#170a16", "#2a1408"), STRAW = flat("#d8a044", "#2a1408"), STRAWD = flat("#8a5c28", "#2a1408"), BONE = ramp("#fff8ea", 0.34, "#4a3048"), SHINE = flat("#ffff9a", "#9a4a0c");
  const BOWL = ramp("#48a0e8", 0.52, "#142a54"), BOWLL = ramp("#d8f2ff", 0.3, "#142a54"), FOOD = ramp("#b87034", 0.5, "#4a2008"), GRASS = ramp("#68c04c", 0.5, "#1f4a2c"), PETAL = ramp("#ffffff", 0.3, "#1f4a2c"), GOLD = ramp("#ffd23a", 0.45, "#6a3a08");
  let sweep = -99;
  const boards = (z) => mod(z, 5) < 0.9;
  function front(x, y, z, a, b) {
    if (b > 0.9) {
      const door = (r) => Math.abs(x) < r && (z < 11 || Math.hypot(x, z - 11) < r);
      if (door(7.4)) {
        if (z < 3.2) return mod(x * 1.4 + z * 2, 3.4) < 1 ? STRAW : STRAWD;
        return x + z * 0.35 > 1 && door(6.2) ? DARKER : DARK;
      }
      if (door(9.6)) return RIM;
      if (Math.hypot(Math.abs(x) - 11, z - 3) < 0.9 || Math.hypot(Math.abs(x) - 11, z - 17) < 0.9) return GAP;
    }
    return boards(z) ? GAP : PLANK;
  }
  const shingles = (x, y, z, a, b, c) => {
    if (Math.abs(b) > 0.9) return ROOFL;
    if (c < 0) return SEAM;
    const k = (z - 18) / 3.8, row = Math.floor(k);
    return k - row < 0.25 || mod(y + row * 3, 7) < 0.9 ? SEAM : ROOF;
  };
  // 白い骨のプレート（斜めに光が走る）
  const gleam = (x, y, z) => { const d = x + (z - 21) * 0.8 - sweep; return d >= 0 && d < 2.4 ? SHINE : BONE; };
  function model(t) {
    sweep = t % 24 < 12 ? (t % 24) * 1.6 - 9 : -99;
    use("house", () => {
      box(-13, 13, -13, 13, 0, 20, PLANK, front);
      ext(1, -13, 13, [[-13, 20], [13, 20], [0, 33.4]], PLANK, (x, y, z) => boards(z) ? GAP : PLANK);
      ext(1, -15, 13.8, [[-14.6, 20.5], [0, 36.5], [17, 18.5], [17, 15.1], [0, 33], [-14.6, 16.9]], ROOF, shingles);
      box(-1.3, 1.3, -15, 13.8, 35.4, 37.6, SEAM);
    });
    live(() => {
      gid = -5;
      box(-5.4, 3.4, 13, 14.8, 20.6, 22.6, BONE, gleam);
      for (const x of [-6, 4]) for (const z of [19.4, 23.6]) ell(x, 14, z, 1.9, 1.2, 1.9, BONE, gleam);
      gid = 0;
    });
    use("yard", () => {
      // 水色の食器とドッグフード
      cyl(2, 18, 9, 0, 4.4, 6, 5.2, BOWL, (x, y, z, a, b, c) => c > 0.9 ? BOWLL : Math.abs(z - 2.2) < 0.7 ? BOWLL : BOWL, 3.8);
      cyl(2, 18, 9, 0, 2.6, 3.8, 3.8, FOOD);
      for (const [x, y] of [[17, 8], [19.4, 9.4], [17.6, 10.8], [19, 7], [16, 10]]) ball(x, y, 3, 1.4, FOOD);
    });
    const sw = wave(t, 24) * 1.5;
    for (const [x, y] of [[-14, 17], [-17, 12], [12, 17], [16, -9]]) {
      grp(() => {
        rod([x, y, 0], [x - 2 + sw, y + 1, 4.4], 0.7, GRASS);
        rod([x, y, 0], [x + sw, y - 0.6, 6], 0.7, GRASS);
        rod([x, y, 0], [x + 2 + sw, y - 1.8, 4], 0.7, GRASS);
      });
    }
    grp(() => {
      for (let i = 0; i < 5; i++) ball(-15 + sw + Math.cos(i * TAU / 5) * 1.6, 16 + Math.sin(i * TAU / 5) * 1.6, 7.4, 1.2, PETAL);
    });
    ball(-14.4 + sw, 16.6, 8.2, 1.1, GOLD);
  }
  function overlay(t) {
    // 骨プレートの縁取り
    for (let i = N; i < LEN - N; i++) {
      if (W.col[i] && W.id[i] !== -5 && (W.id[i - 1] === -5 && W.col[i - 1] || W.id[i + 1] === -5 && W.col[i + 1] || W.id[i - N] === -5 && W.col[i - N] || W.id[i + N] === -5 && W.col[i + N])) out[i] = hx("#5a2c18");
    }
    const p = scr(4.5, 15, 23);
    twinkle(t, 9, p[0], p[1], hx("#fff3a0"), hx("#9a4a0c"), 24);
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
return bld_dog_house_red_iso;
},
function(){
const veh_green_sedan_iso = (() => {
  // 緑のファミリーカー　12fps・48コマ（アイソメトリック立体）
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
  const OX = 40, OY = 50;
  const EDGE = "#0e3a26";
  const BODY = ramp("#36b862", 0.54, EDGE), BODYD = ramp("#1f8a48", 0.54, EDGE), BODYL = ramp("#8ce4a0", 0.4, EDGE);
  const GLASS = ramp("#68b8f0", 0.5, EDGE), GLARE = flat("#e8faff", EDGE), SILVER = ramp("#d4d9ea", 0.5, "#2a2c44"), DARK = ramp("#3a3450", 0.5), TIRE = ramp("#4a4460", 0.55), RIM = ramp("#e4e8f6", 0.4), RIMD = ramp("#7c809c", 0.5);
  const LAMP = flat("#fff080", EDGE), TAIL = ramp("#f0444c", 0.4), DUST = ramp("#eeeae2", 0.24, "#8c89a6"), ROAD = flat("#8c89a6"), SHADOW = flat("#9c99b8");
  ROAD.ol = 0; SHADOW.ol = 0;
  const arch = (c) => [[c - 7.2, 5], [c - 6.6, 9.6], [c - 4.2, 12.4], [c, 13.4], [c + 4.2, 12.4], [c + 6.6, 9.6], [c + 7.2, 5]];
  function glass(u, z) { return mod(u - z, 13) < 1.6 ? GLARE : GLASS; }
  function lower(x, y, z, a, b) {
    if (b > 0.9) {
      if (Math.abs(x + 1) < 0.5 && z < 15 || Math.abs(x - 9.5) < 0.5 && z > 13 && z < 15) return BODYD;
      if (z > 12.4 && z < 13.6 && (x > 1 && x < 4.6 || x > -11 && x < -7.4)) return SILVER;
      if (z < 7.4) return BODYD;
    }
    if (a > 0.5) {
      if (Math.abs(y) > 4.6 && Math.abs(y) < 9 && z > 8.8 && z < 13) return LAMP;
      if (Math.abs(y) < 3.6 && z > 7.6 && z < 11.6) return mod(z, 2) < 1 ? DARK : SILVER;
    }
    return BODY;
  }
  function cabin(x, y, z, a, b, c) {
    if (c > 0.9) return BODYL;
    const inZ = z > 17 && z < 23.4;
    if (Math.abs(b) > 0.9) {
      if (inZ && x > -15 + (z - 15) * 0.5 + 2 && x < 13 - (z - 15) * 0.8 - 1.8 && Math.abs(x + 1.6) > 0.9) return glass(x, z);
    } else if (z > 16.6 && z < 23.8 && Math.abs(y) < 7.6) return glass(y, z);
    return BODY;
  }
  function wheel(x, y0, y1, ang) {
    cyl(1, x, 6, y0, y1, 6, 6, TIRE, (px, py, pz, a, b) => {
      if (b < 0.9) return TIRE;
      const q = Math.hypot(px - x, pz - 6);
      if (q > 3.9) return TIRE;
      if (q < 1.3) return DARK;
      return mod((Math.atan2(pz - 6, px - x) - ang) / (TAU / 4), 1) < 0.45 ? RIM : RIMD;
    });
  }
  function model(t) {
    const k = Math.round(Math.abs(Math.sin(t * Math.PI / 8)) * 1.6);
    use("shadow", () => ext(2, -0.6, 0, [[-20, -11], [20, -11], [23, -7], [23, 7], [20, 12.4], [-20, 12.4], [-23, 7], [-23, -7]], SHADOW));
    // 流れる路面の白線と砂ぼこり
    for (let i = 0; i < 3; i++) {
      const x = 18 - mod(t * 2 + i * 16, 48) * 0.7;
      box(x - 3, x + 3, 15.6, 17, -0.6, 0, ROAD);
    }
    for (let i = 0; i < 3; i++) {
      const u = mod(t + i * 8, 24) / 24;
      ball(-23 - u * 4, 5 - i * 3, 3 + u * 5, 2.8 - u * 1.7, DUST);
    }
    const ang = -t / 48 * TAU * 3;
    for (const x of [-12.5, 12.5]) { wheel(x, -11.6, -7.6, ang); wheel(x, 7.8, 11.8, ang); }
    use("body", () => {
      box(-19, 19, -7, 7, 5, 13, DARK);
      ext(1, -10.6, 10.6, [[-21, 5], ...arch(-12.5), ...arch(12.5), [20.6, 5], [21.6, 9], [21, 13.4], [13, 15.6], [-18.6, 16.2], [-21.2, 13]], BODY, lower);
      ext(1, -9.4, 9.4, [[-15, 15.4], [-10, 25.4], [4.6, 25.4], [13.4, 15]], BODY, cabin);
      box(19.4, 22.2, -10.8, 10.8, 4.8, 8, SILVER);
      box(-22.2, -19.8, -10.8, 10.8, 4.8, 8, SILVER);
      box(-21.6, -20.4, 5, 9.4, 10, 14, TAIL);
      grp(() => ell(9.6, 11.2, 17, 1.8, 1.6, 1.5, BODYL));
    }, 0, -k, k);
  }
  function overlay(t) {
    twinkle(t, 6, 37, 26, hx("#ffffff"), hx("#17723c"));
    twinkle(t, 30, 66, 52, hx("#ffffff"), hx("#17723c"));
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
return veh_green_sedan_iso;
},
function(){
const veh_white_minivan_iso = (() => {
  // 白いミニバン　12fps・48コマ（アイソメトリック立体）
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
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 53;
  const EDGE = "#262a48";
  const WHITE_ = ramp("#f2f4fc", 0.34, EDGE), LINE = ramp("#a4a8c8", 0.4, EDGE), BLUE = ramp("#5ca8ec", 0.45, EDGE);
  const GLASS = ramp("#5c9cdc", 0.52, EDGE), GLARE = flat("#e4f8ff", EDGE), SILVER = ramp("#c8cee2", 0.5, EDGE), DARK = ramp("#4a4866", 0.5, EDGE), TIRE = ramp("#4a4460", 0.55), RIM = ramp("#eef2fc", 0.4), RIMD = ramp("#868aa8", 0.5);
  const LAMP = [flat("#ffd840", "#6a4a08"), flat("#fffcd0", "#6a4a08")], TAIL = ramp("#f0444c", 0.4), ROAD = flat("#8c89a6"), SHADOW = flat("#9c99b8");
  const BAG = ramp("#e0603c", 0.5, "#3a1410"), STRAP = ramp("#f8cc60", 0.45, "#3a1410"), CASE = ramp("#34a884", 0.5, "#0c342c");
  ROAD.ol = 0; SHADOW.ol = 0;
  let lamp = LAMP[0];
  const arch = (c) => [[c - 7.2, 5], [c - 6.6, 9.6], [c - 4.2, 12.4], [c, 13.4], [c + 4.2, 12.4], [c + 6.6, 9.6], [c + 7.2, 5]];
  function glass(u, z) { return mod(u - z, 12) < 1.6 ? GLARE : GLASS; }
  function body(x, y, z, a, b, c) {
    if (c > 0.9) return WHITE_;
    if (b > 0.9) {
      if (z > 18 && z < 25) {
        if (x > -19 && x < -11) return glass(x, z);
        if (x > -8.6 && x < 2.4) return glass(x, z);
        if (x > 4.8 && x < 13 - (z - 17.5) * 0.62 - 1.6) return glass(x, z);
      }
      // スライドドアの溝とレール
      if ((Math.abs(x + 10) < 0.5 || Math.abs(x - 3.6) < 0.5) && z < 26) return LINE;
      if (Math.abs(z - 16.4) < 0.5 && x < -10) return LINE;
      if (Math.abs(z - 15.6) < 0.7 && (x > -8 && x < -4.6 || x > 5 && x < 8.4)) return DARK;
    } else if (a > 0.3 && z > 18 && z < 26 && Math.abs(y) < 8.6) return glass(y, z);
    if (a > 0.5 && z < 15.5) {
      if (Math.abs(y) > 4.8 && z > 10 && z < 13.8) return lamp;
      if (Math.abs(y) < 3.8 && z > 8 && z < 12) return mod(z, 2) < 1 ? DARK : SILVER;
    }
    if (z > 11.4 && z < 13.4) return BLUE;
    return WHITE_;
  }
  function wheel(x, y0, y1, ang) {
    cyl(1, x, 6, y0, y1, 6, 6, TIRE, (px, py, pz, a, b) => {
      if (b < 0.9) return TIRE;
      const q = Math.hypot(px - x, pz - 6);
      if (q > 3.9) return TIRE;
      if (q < 1.3) return RIM;
      return mod((Math.atan2(pz - 6, px - x) - ang) / (TAU / 5), 1) < 0.45 ? RIM : RIMD;
    });
  }
  function model(t) {
    const k = t % 12 < 6 ? 0 : 1;
    lamp = LAMP[t % 24 < 10 ? 1 : 0];
    use("shadow", () => ext(2, -0.6, 0, [[-20, -11], [20, -11], [23, -7], [23, 7], [20, 12.4], [-20, 12.4], [-23, 7], [-23, -7]], SHADOW));
    for (let i = 0; i < 3; i++) {
      const x = 18 - mod(t + i * 16, 48) * 0.7;
      box(x - 3, x + 3, 15.6, 17, -0.6, 0, ROAD);
    }
    const ang = -t / 48 * TAU * 2.4;
    for (const x of [-12.5, 12.5]) { wheel(x, -11.4, -7.4, ang); wheel(x, 7.8, 11.8, ang); }
    // 灯りの状態ごとに車体を1枚ずつ用意する
    use(lamp === LAMP[1] ? "lit" : "body", () => {
      box(-19, 19, -7, 7, 5, 13, DARK);
      ext(1, -10.6, 10.6, [[-21, 5], ...arch(-12.5), ...arch(12.5), [20.8, 5], [22, 10], [20.6, 15.6], [13, 17.5], [7, 27], [-18.6, 27], [-21, 25], [-21.6, 9]], WHITE_, body);
      box(19.6, 22.4, -10.8, 10.8, 4.8, 8, SILVER);
      box(-22.2, -19.8, -10.8, 10.8, 4.8, 8, SILVER);
      box(-22, -20.6, 6.4, 10.2, 15, 22, TAIL);
      grp(() => ell(11.4, 11.4, 18.4, 1.8, 1.6, 1.8, WHITE_));
      // ルーフキャリアと旅行かばん
      for (const y of [-7.5, 7.5]) box(-17, 5, y - 0.6, y + 0.6, 28, 29, SILVER);
      for (const x of [-15, 3]) for (const y of [-7.5, 7.5]) box(x - 0.6, x + 0.6, y - 0.6, y + 0.6, 27, 28, DARK);
      box(-16, -6, -6.4, 6.4, 29, 34, BAG, (x) => Math.abs(x + 13.4) < 0.9 || Math.abs(x + 8.6) < 0.9 ? STRAP : BAG);
      box(-4, 4, -5, 6, 29, 32.6, CASE, (x, y) => Math.abs(y - 0.5) < 0.9 ? STRAP : CASE);
    }, 0, -k, k);
  }
  function overlay(t) {
    if (t % 24 < 10) {
      const p = scr(22, 6.6, 12);
      spark(p[0] + 1, p[1], [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][t % 24], hx("#fff48c"), hx("#b8860c"));
    }
    twinkle(t, 14, 30, 33, hx("#ffffff"), hx("#3a74b8"));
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
return veh_white_minivan_iso;
},
function(){
const veh_red_sports_car_iso = (() => {
  // 赤いスポーツカー　12fps・48コマ（アイソメトリック立体）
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
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 48;
  const EDGE = "#2c040c";
  const RED = ramp("#ec2c3c", 0.56, EDGE), REDD = ramp("#a81428", 0.56, EDGE), STRIPE = ramp("#fff0ec", 0.3, EDGE);
  const GLASS = ramp("#4c88cc", 0.55, EDGE), GLARE = flat("#d8f4ff", EDGE), SILVER = ramp("#d8def0", 0.52, "#2a2c44"), DARK = ramp("#3c2038", 0.5, EDGE), TIRE = ramp("#463c58", 0.55), RIM = ramp("#f4f6ff", 0.4), RIMD = ramp("#6c708c", 0.5);
  const LAMP = flat("#fff48c", EDGE), TAIL = flat("#ffa030", EDGE), ROAD = flat("#8c89a6"), SHADOW = flat("#9c99b8");
  ROAD.ol = 0; SHADOW.ol = 0;
  const arch = (c) => [[c - 7, 4.6], [c - 6.4, 9], [c - 4, 11.6], [c, 12.5], [c + 4, 11.6], [c + 6.4, 9], [c + 7, 4.6]];
  function lower(x, y, z, a, b, c) {
    if (a > 0.5) {
      if (Math.abs(y) > 4.4 && Math.abs(y) < 9.8 && z > 6.8 && z < 10.8) return LAMP;
      if (Math.abs(y) < 3.6 && z < 8) return DARK;
    }
    if (c > 0.6) return Math.abs(Math.abs(y) - 2.4) < 1.1 ? STRIPE : RED;
    if (b > 0.9) {
      if (x > -6.5 && x < -2.5 && z > 7 && z < 11.6 && x + 6.5 > (11.6 - z) * 0.7) return mod(z, 2) < 1 ? DARK : REDD;
      if (Math.abs(x - 5.5) < 0.5 && z > 6 || Math.abs(x + 1) < 0.5 && z > 6) return REDD;
      if (z > 11 && z < 12.2 && x > 0 && x < 3.4) return SILVER;
      if (z < 6.6) return DARK;
    }
    return RED;
  }
  function cabin(x, y, z, a, b, c) {
    if (c > 0.9) return Math.abs(Math.abs(y) - 2.4) < 1.1 ? STRIPE : RED;
    const g = mod(y + x - z, 13) < 1.6 ? GLARE : GLASS;
    if (Math.abs(b) > 0.9) return z > 15 && z < 19.4 && x > -11 + (z - 14) * 0.95 + 2 && x < 12.4 - (z - 14) * 1.5 - 1.8 && Math.abs(x + 0.6) > 0.8 ? g : RED;
    return Math.abs(y) < 6.6 && z > 14.6 && z < 20 ? g : RED;
  }
  function wheel(x, y0, y1, ang) {
    cyl(1, x, 5.8, y0, y1, 5.8, 5.8, TIRE, (px, py, pz, a, b) => {
      if (b < 0.9) return TIRE;
      const q = Math.hypot(px - x, pz - 5.8);
      if (q > 4.1) return TIRE;
      if (q < 1.2) return DARK;
      if (q > 3.1) return RIM;
      return mod((Math.atan2(pz - 5.8, px - x) - ang) / (TAU / 5), 1) < 0.42 ? RIM : RIMD;
    });
  }
  function model(t) {
    const k = t % 8 < 4 ? 1 : 0;
    use("shadow", () => ext(2, -0.6, 0, [[-20, -11.5], [20, -11.5], [23.5, -7], [23.5, 7], [20, 13], [-20, 13], [-23, 7], [-23, -7]], SHADOW));
    for (let i = 0; i < 3; i++) {
      const x = 18 - mod(t * 3 + i * 16, 48) * 0.7;
      box(x - 4, x + 4, 15.8, 17, -0.6, 0, ROAD);
    }
    const ang = -t / 48 * TAU * 3.2;
    for (const x of [-12.8, 12.8]) { wheel(x, -12, -8, ang); wheel(x, 8.2, 12.4, ang); }
    use("body", () => {
      box(-19, 16, -7, 7, 4.8, 10.6, DARK);
      gid = -7;
      ext(1, -11, 11, [[-21, 4.6], ...arch(-12.8), ...arch(12.8), [21, 4.2], [23, 7], [20.4, 10.4], [9, 13.8], [-7, 14.4], [-20, 14.8], [-21.6, 11]], RED, lower);
      ext(1, -8.4, 8.4, [[-11, 14], [-5, 20.8], [2.4, 20.8], [12.4, 13.4]], RED, cabin);
      gid = 0;
      // リアウイング
      for (const y of [-7, 7]) box(-19.4, -17.4, y - 0.8, y + 0.8, 14, 19.4, REDD);
      gid = -7;
      box(-22, -16.4, -11.4, 11.4, 19.2, 21.4, RED, (x, y, z, a, b, c) => c > 0.9 && x > -17.8 ? STRIPE : RED);
      gid = 0;
      box(-22, -20.6, 5.6, 9.6, 10.4, 13, TAIL);
      box(-22.8, -20.4, 2, 5, 5, 7, SILVER);
      grp(() => ell(8.6, 10.8, 15.6, 2, 1.6, 1.4, REDD));
    }, 0, -k, k);
  }
  // 車体を走る光の筋と後ろへ流れる風
  function overlay(t) {
    const sweep = (t % 24) * 5 - 14;
    for (let i = 0; i < LEN; i++) {
      if (W.id[i] !== -7 || !W.col[i]) continue;
      const d = (i % N) + ((i / N) | 0) * 0.8 - sweep - 16;
      if (d >= 0 && d < 3) out[i] = hx("#ffe4d8");
      else if (d >= 5 && d < 6.4) out[i] = hx("#ffac98");
    }
    // 進行方向と同じ2:1の傾きの風の筋（車体のない画素だけに描く）
    for (const [x, y, len, off] of [[10, 13, 13, 0], [20, 7, 13, 5], [8, 21, 7, 9]]) {
      const u = mod(t + off, 12) / 12, x0 = x - u * 5, y0 = y - u * 2.5;
      for (let j = 0; j < len * (1 - u * 0.5); j++) {
        const px = Math.round(x0 + j), py = Math.round(y0 + j * 0.5), i = py * N + px;
        if (px >= 2 && py >= 2 && !out[i]) out[i] = hx(u < 0.5 ? "#5c98e4" : "#8cc4fa");
      }
    }
    twinkle(t, 15, 62, 40, hx("#ffffff"), hx("#a81024"), 24);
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
return veh_red_sports_car_iso;
},
function(){
const veh_dump_truck_yellow_iso = (() => {
  // 黄色いダンプカー　12fps・48コマ（アイソメトリック立体）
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
  function mod(a, b) { return ((a % b) + b) % b; }
  const OX = 40, OY = 53;
  const EDGE = "#3a2004";
  const YEL = ramp("#ffc824", 0.52, EDGE), YELD = ramp("#d8940c", 0.52, EDGE), INNER = ramp("#8a6418", 0.55, EDGE);
  const GLASS = ramp("#6cbcf4", 0.52, EDGE), GLARE = flat("#e8faff", EDGE), DARK = ramp("#4a4660", 0.55, "#16121f"), SILVER = ramp("#c4c8dc", 0.52, "#1e2038"), TIRE = ramp("#463f5a", 0.55, "#16121f"), HUB = ramp("#ffd040", 0.52, "#16121f"), HUBD = ramp("#a8700c", 0.52, "#16121f");
  const ROCK = [ramp("#b8b4c6", 0.52, "#2e2a40"), ramp("#928c9e", 0.52, "#2e2a40"), ramp("#cfc6b8", 0.5, "#2e2a40")];
  const LAMP = flat("#fff6b0", "#6a4a08"), BEACON = [flat("#ff8c1c", "#5a2404"), flat("#ffe060", "#5a2404")], TAIL = flat("#f03c44", "#4a0a10"), SMOKE = ramp("#dcdae8", 0.28, "#6a668a"), ROAD = flat("#8c89a6"), SHADOW = flat("#9c99b8");
  ROAD.ol = 0; SHADOW.ol = 0;
  function cab(x, y, z, a, b, c) {
    if (c > 0.9) return YEL;
    const g = mod(x + y - z, 12) < 1.6 ? GLARE : GLASS;
    if (b > 0.9) {
      if (z > 20 && z < 26.6 && x > 8 && x < 15.4 - Math.max(0, z - 21) * 0.28) return g;
      if (Math.abs(x - 7.4) < 0.5 && z < 27 || Math.abs(x - 17) < 0.5 && z < 20) return YELD;
      if (z > 16.6 && z < 18 && x > 8.6 && x < 12) return SILVER;
    } else if (a > 0.3 && z > 20.6 && z < 27.4 && Math.abs(y) < 8) return g;
    if (a > 0.9 && z < 19) {
      if (Math.abs(y) > 4.8 && z > 13.6 && z < 17.4) return LAMP;
      if (Math.abs(y) < 3.8 && z > 12 && z < 18) return mod(z, 2) < 1 ? DARK : SILVER;
    }
    return YEL;
  }
  function tray(x, y, z, a, b, c) {
    if (c > 0.9) return Math.abs(y) < 9 && x > -19 && x < 3.4 ? INNER : YEL;
    if (b > 0.9 && z > 15 && z < 23.6 && x > -17 && x < 2.4) return mod(x + 17, 6.4) < 2 ? YEL : mod(x + 17, 6.4) < 3 ? INNER : YELD;
    return YEL;
  }
  function wheel(x, y0, y1, ang) {
    cyl(1, x, 6.8, y0, y1, 6.8, 6.8, TIRE, (px, py, pz, a, b) => {
      const q = Math.hypot(px - x, pz - 6.8), r = mod((Math.atan2(pz - 6.8, px - x) - ang) / (TAU / 5), 1);
      if (b < 0.9) return TIRE;
      if (q > 5.6) return r < 0.5 ? TIRE : DARK;
      if (q > 3.6) return TIRE;
      if (q < 1.2) return SILVER;
      return r < 0.45 ? HUB : HUBD;
    });
  }
  function model(t) {
    const lift = Math.round(1 - Math.cos(t / 24 * TAU));
    const jolt = t % 12 < 6 ? 0 : 1;
    use("shadow", () => ext(2, -0.6, 0, [[-20, -11], [20, -11], [23, -7], [23, 7], [20, 13], [-20, 13], [-22, 7], [-22, -7]], SHADOW));
    for (let i = 0; i < 3; i++) {
      const x = 17 - mod(t + i * 16, 48) * 0.68;
      box(x - 3, x + 3, 15.6, 17, -0.6, 0, ROAD);
    }
    const ang = -t / 48 * TAU * 2.4;
    for (const x of [-14.6, -0.8, 14.4]) { wheel(x, -11.8, -7.2, ang); wheel(x, 7.6, 12.2, ang); }
    use("chassis", () => {
      box(-20, 20, -7, 7, 7, 12, DARK);
      cyl(1, -7.6, 10, -8, 10.6, 2.6, 2.6, SILVER);
    });
    use("cab", () => {
      ext(1, -10.4, 10.4, [[6, 10.5], [21, 10.5], [21, 19.6], [17.4, 21], [15, 29.4], [6, 29.4]], YEL, cab);
      box(20, 23, -10.8, 10.8, 6.5, 11.4, YEL, (x, y, z) => mod(y + z, 5) < 2.5 ? DARK : YEL);
      for (const y of [8.4, -8.4]) box(12.6, 16.4, y - 2.6, y + 2.6, 11.6, 13.2, DARK);
      box(8.6, 13, -3, 3, 29.4, 30.6, DARK);
    }, 0, -jolt, jolt);
    // 荷台と砂利
    use("bed", () => {
      box(-16, 1, -8, 8, 11, 14, DARK);
      ext(1, -11.2, 11.2, [[-17.6, 13.4], [2.4, 13.4], [4.6, 25], [-21, 25]], YEL, tray);
      box(-21.4, 5, 9.4, 11.6, 24.4, 26.8, YEL);
      box(-21.4, -19.2, -11.4, 11.6, 24.4, 26.8, YEL);
      box(2.8, 5, -11.4, 9.4, 24.4, 29, YEL);
      box(-21.4, 2.8, -11.6, -9.4, 24.4, 26.8, YEL);
      const pile = [[-16, -5, 26, 3.6], [-9, -6, 27, 3.8], [-2, -5, 26, 3.4], [-16, 4, 26, 3.4], [-9, 2, 29.4, 4.2], [-2.4, 3, 27, 3.8], [-12, -1, 29, 3.8], [-5, -2, 29.6, 3.6], [-9, 7, 25.6, 2.8], [-14, 1, 27, 3], [1, 1, 25.6, 2.6], [-5, 6, 26, 2.8]];
      pile.forEach(([x, y, z, r], i) => ell(x, y, z, r, r, r * 0.82, ROCK[i % 3]));
      box(-19.4, -17.8, 5.4, 9.6, 14.6, 17.6, TAIL);
    }, 0, -lift, lift);
    // 排気筒と煙
    cyl(2, 4.4, -12.6, 12, 35 + jolt, 1.5, 1.5, SILVER);
    for (let i = 0; i < 2; i++) {
      const u = mod(t + i * 12, 24) / 24;
      ball(4.4 - u * 6, -12.6 + u, 37 + u * 3.6, 1.3 + u * 1.3, SMOKE);
    }
    ell(10.8, 0, 31.4 + jolt, 2.4, 2.4, 2.6, BEACON[t % 12 < 6 ? 0 : 1], undefined, 30.6 + jolt);
  }
  function overlay(t) {
    if (t % 12 >= 6) {
      const p = scr(10.8, 0, 33);
      for (const d of [-1, 1]) { dot(p[0] + d * 5, p[1] - 1, hx("#ffc43c")); dot(p[0] + d * 6, p[1] - 2, hx("#ffc43c")); }
    }
    twinkle(t, 20, 60, 35, hx("#ffffff"), hx("#b8860c"));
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
return veh_dump_truck_yellow_iso;
}
]);
