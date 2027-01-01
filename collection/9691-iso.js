window.pixelBatch("9691-iso",[
function(){
const body_happy_mouth_iso = (() => {
  // にっこり笑顔の口　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  function convex(p, ox, oy, oz, dx, dy, dz) {
    const P = p.pl;
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hn[0] = P[bi]; hn[1] = P[bi + 1]; hn[2] = P[bi + 2];
    return true;
  }
  G.box = function(cx, cy, cz, a, b, c, mat, pat, spec) {
    push(solids, { k: 0, M, T, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] },
      wp([cx, cy, cz]), Math.hypot(a, b, c), mat, pat, spec,
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => wp([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)])));
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 点列を丸棒でつなぐ。r1 を指定すると先細り
  G.chain = function(pts, r, mat, pat, r1) {
    const n = pts.length - 1, e = r1 === undefined ? r : r1;
    G.group(() => { for (let i = 0; i < n; i++) G.cap(pts[i], pts[i + 1], r + (e - r) * i / n, r + (e - r) * (i + 1) / n, mat, pat); });
  };
  // O を原点に U,V 方向へ広がる平らな面。fn(u,v) が色を返した場所だけ描く
  function sheet(p, ox, oy, oz, dx, dy, dz) {
    const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
    if (Math.abs(den) < 1e-6) return false;
    const s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
    const x = ox + s * dx - o[0], y = oy + s * dy - o[1], z = oz + s * dz - o[2], U = p.U, V = p.V;
    const m = p.fn(x * U[0] + y * U[1] + z * U[2], x * V[0] + y * V[1] + z * V[2]);
    if (m === null) return false;
    hs = s; hm = m; hn[0] = n[0]; hn[1] = n[1]; hn[2] = n[2];
    return true;
  }
  G.face = function(O, U, V, fn, radius, center, pat) {
    const o = wp(O), u = M ? mv(M, U) : U, v = M ? mv(M, V) : V;
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(n[0], n[1], n[2]) * (n[0] + n[1] + KD * n[2] < 0 ? -1 : 1);
    n = [n[0] / l, n[1] / l, n[2] / l];
    push(solids, { k: 4, o, U: u, V: v, n, fn }, center ? wp(center) : o, radius, null, pat, 0);
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 画面上に置く小さな光の玉（湯気や光の粒）
  G.puff = function(x, y, r, c, edge) {
    over.push(() => {
      for (const pass of [edge, c]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j > r * r + r * 0.6) continue;
        if (pass === c) put(x + i, y + j, c);
        else { soft(x + i - 1, y + j, edge); soft(x + i + 1, y + j, edge); soft(x + i, y + j - 1, edge); soft(x + i, y + j + 1, edge); }
      }
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [convex, null, ellipsoid, capsule, sheet];

  const OX = 40, OY = 38, K = 1;
  const lip = ramp("8c2448 b83a5c e0586e ff7f86 ffb0a8"), tooth = ramp("a9a0cc cfc9e6 ece9f8 ffffff ffffff");
  const tongue = ramp("8c2448 c8446a ee6488 ff8aa6 ffc0cc"), dimple = hex("#c8506a");
  const deepA = hex("#2e0618"), deepB = hex("#4a0a24"), deepC = hex("#68143a"), gum = hex("#d85878");
  // 口の面は少し左手前を向ける
  const YAW = -0.5;
  function scene(t) {
    const a = t / N * TAU, hop = Math.abs(Math.sin(a * 2)), lift = hop * 3.4 - 1.4, open = 1 + 0.13 * Math.sin(a * 4 - 1.3);
    const m = G.rot(0, 0, 1, YAW);
    G.shadow(OX + 1, 66, 20 - hop * 4, 4.5);
    const W = 19.5;
    const top = u => 9.5 - 4.2 * (1 - (u / W) * (u / W));
    const bot = u => 9.5 - 26 * open * Math.pow(Math.max(0, 1 - (u / W) * (u / W)), 0.72);
    G.turn(m, [0, 0, 0], [0, 0, lift], () => {
      // 口の中
      G.face([0, -1.5, 0], [1, 0, 0], [0, 0, 1], (u, v) => {
        if (Math.abs(u) > W || v > top(u) || v < bot(u)) return null;
        return v > top(u) - 9 ? deepA : v > bot(u) + 9 ? deepB : deepC;
      }, 30);
      // 舌
      G.lined(() => G.ell([0, 0.2, bot(0) + 4.6], 11, 3.2, 4.8, tongue, (x, y, z) => {
        if (Math.abs(x) < 0.6 && z > bot(0) + 5) return tongue[1];
      }, 0.98));
      // 歯を一本ずつ箱で立てる
      for (let i = 0; i < 6; i++) {
        const u = -13.5 + i * 5.4, z = top(u) - 3.8, h = i === 0 || i === 5 ? 2.6 : 3.7;
        G.lined(() => G.box(u, 0.4, z + (3.7 - h) * 0.6, 2.55, 1.5, h, tooth));
      }
      const up = [], low = [];
      for (let i = 0; i <= 18; i++) {
        const u = -W + i / 18 * W * 2;
        up.push([u, 1.2, top(u)]);
        low.push([u, 1.2, bot(u)]);
      }
      G.lined(() => G.chain(up, 2.7, lip));
      G.lined(() => G.chain(low, 3.3, lip));
      for (const s of [-1, 1]) {
        G.lined(() => G.ell([s * W, 1.2, 9.6], 3.4, 3.4, 3.4, lip, null, 0.97));
        G.stroke([[s * 23.6, 1, 15.5], [s * 25.8, 1, 11.5], [s * 25.8, 1, 8], [s * 23.8, 1, 4]], dimple, 1, 0, 20);
      }
      G.stroke([[-10, 4.6, bot(-10) + 0.8], [-6, 4.6, bot(-6) + 0.9]], lip[4], 2, 0, 8);
    });
    // ぽよんと跳ねる光の粒
    [[13, 18, 0, "#ffe45c", "#b8741c"], [66, 15, 2.1, "#8ae4ff", "#2c6fb0"], [68, 58, 4, "#ff9ccc", "#a83c74"], [12, 56, 5.2, "#ffe45c", "#b8741c"]].forEach(([x, y, k, c, e]) => {
      const j = Math.abs(Math.sin(a * 2 + k));
      G.puff(x, y - Math.round(j * 5), j > 0.6 ? 2 : 1, hex(c), hex(e));
    });
    G.twinkle(t, 4, 40, 11, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 28, 25, 14, hex("#ff9ccc"), hex("#a83c74"));
    G.twinkle(t, 16, 55, 13, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_happy_mouth_iso;
},
function(){
const body_peace_hand_iso = (() => {
  // ピースサインの手　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // 軸が z の円柱・円すい台。r0 は下、r1 は上の半径
  function frustum(p, ox, oy, oz, dx, dy, dz) {
    const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
    const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-6) {
      za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
    } else if (oz < q[2] || oz > q[3]) return false;
    const lo = Math.max(sa, za);
    if (sb >= zb) {
      if (zb < lo) return false;
      hs = zb; hn[0] = 0; hn[1] = 0; hn[2] = dz > 0 ? 1 : -1;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const x = ux + sb * dx, y = uy + sb * dy, r = q[4] + k * (oz + sb * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
      hn[0] = x / l; hn[1] = y / l; hn[2] = -k * r / l;
    }
    return true;
  }
  G.cyl = function(cx, cy, z0, z1, r0, r1, mat, pat, spec) {
    push(solids, { k: 1, M, T, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] },
      wp([cx, cy, (z0 + z1) / 2]), Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, spec);
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  const KIND = [null, frustum, ellipsoid, capsule];

  const OX = 40, OY = 39, K = 0.85;
  const skin = ramp("9a4a48 c46a58 e89070 fdb48c ffd8b8"), nail = ramp("c87878 e8a0a0 ffc8c4 ffe4e0 ffffff");
  const blue = ramp("1c2c78 2a48b0 3f6ee0 6c9cff a8c8ff"), cuff = ramp("9a98c0 bfc0de dfe1f2 f4f5ff ffffff");
  const crease = hex("#c46a58");
  // u は画面の横、w は上、d は手前
  const HX = 0.83, HY = -0.558, NX = 0.558, NY = 0.83;
  const P = (u, w, d) => [HX * u + NX * d, HY * u + NY * d, w * 1.1547];
  function scene(t) {
    const a = t / 16 * TAU, wag = Math.sin(a) * 1.9, bob = Math.sin(t / N * TAU * 2) * 0.9;
    const Q = (u, w, d) => P(u, w + bob, d);
    G.lined(() => G.cyl(P(0, 0, 0)[0], P(0, 0, 0)[1], (-25.5 + bob) * 1.1547, (-19 + bob) * 1.1547, 10.4, 10.4, blue));
    G.lined(() => G.cyl(0, 0, (-19.4 + bob) * 1.1547, (-16.6 + bob) * 1.1547, 9.6, 9.6, cuff));
    G.group(() => {
      G.cap(Q(0, -16, 0), Q(0, -9, 0), 8, 9, skin);
      G.cap(Q(-4.5, -9, 0), Q(-5.5, -1, 0), 7.2, 6, skin);
      G.cap(Q(3, -9, 0), Q(3.5, -1.5, 0), 7.6, 6.2, skin);
      G.cap(Q(4, -10, 0), Q(8.5, -4, 0.5), 6, 4.6, skin);
    });
    // 立てた二本指
    const finger = (u0, w0, u1, w1, r0, r1) => {
      G.group(() => {
        const um = (u0 + u1) / 2, wm = (w0 + w1) / 2;
        G.cap(Q(u0, w0, 1), Q(um, wm, 1), r0, (r0 + r1) / 2, skin);
        G.cap(Q(um, wm, 1), Q(u1, w1, 1), (r0 + r1) / 2, r1, skin);
      }, true);
      const dx = u1 - u0, dy = w1 - w0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, r = (r0 + r1) / 2;
      for (const f of [0.52, 0.76]) {
        const u = u0 + dx * f, w = w0 + dy * f;
        G.stroke([Q(u - uy * r * 0.55, w + ux * r * 0.55, 1 + r), Q(u, w - 0.3, 1.3 + r), Q(u + uy * r * 0.55, w - ux * r * 0.55, 1 + r)], crease, 1, 0, 6);
      }
      G.lined(() => G.ell(Q(u1 - ux * 0.6, w1 - uy * 0.6, 1 + r1 * 0.86), 2, 2, 2.6, nail));
    };
    finger(-5, -1, -11 + wag, 21, 4.7, 3.9);
    finger(3, -0.5, 8.5 + wag, 22, 4.9, 4.1);
    // 折りたたんだ薬指と小指
    for (const [u, w, r] of [[8.5, -1.5, 3.9], [13, -5, 3.4]]) {
      G.group(() => {
        G.cap(Q(u - 2, w - 4, 2), Q(u, w + 2, 5.5), r, r, skin);
        G.cap(Q(u, w + 2, 5.5), Q(u - 0.6, w - 4, 8), r, r - 0.5, skin);
      }, true);
    }
    // 手前を横切る親指
    G.group(() => {
      G.cap(Q(-8.5, -10, 2), Q(-4.5, -5, 8), 5, 4.4, skin);
      G.cap(Q(-4.5, -5, 8), Q(5.5, -4, 10.5), 4.4, 3.4, skin);
    }, true);
    G.lined(() => G.ell(Q(5, -3.4, 13.4), 2.4, 2.4, 1.8, nail));
    G.twinkle(t % 24, 0, 16, 18 + Math.round(-wag), hex("#ffe45c"), hex("#a8561c"), true);
    G.twinkle((t + 12) % 24, 0, 63, 20, hex("#ffe45c"), hex("#a8561c"), true);
    G.twinkle(t, 18, 40, 10, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 6, 64, 45, hex("#ff9ccc"), hex("#8c1d54"));
    G.twinkle(t, 34, 16, 42, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_peace_hand_iso;
},
function(){
const body_ok_hand_iso = (() => {
  // オッケーサイン　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // 軸が z の円柱・円すい台。r0 は下、r1 は上の半径
  function frustum(p, ox, oy, oz, dx, dy, dz) {
    const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
    const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-6) {
      za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
    } else if (oz < q[2] || oz > q[3]) return false;
    const lo = Math.max(sa, za);
    if (sb >= zb) {
      if (zb < lo) return false;
      hs = zb; hn[0] = 0; hn[1] = 0; hn[2] = dz > 0 ? 1 : -1;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const x = ux + sb * dx, y = uy + sb * dy, r = q[4] + k * (oz + sb * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
      hn[0] = x / l; hn[1] = y / l; hn[2] = -k * r / l;
    }
    return true;
  }
  G.cyl = function(cx, cy, z0, z1, r0, r1, mat, pat, spec) {
    push(solids, { k: 1, M, T, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] },
      wp([cx, cy, (z0 + z1) / 2]), Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, spec);
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 点列を丸棒でつなぐ。r1 を指定すると先細り
  G.chain = function(pts, r, mat, pat, r1) {
    const n = pts.length - 1, e = r1 === undefined ? r : r1;
    G.group(() => { for (let i = 0; i < n; i++) G.cap(pts[i], pts[i + 1], r + (e - r) * i / n, r + (e - r) * (i + 1) / n, mat, pat); });
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  const KIND = [null, frustum, ellipsoid, capsule];

  const OX = 40, OY = 40, K = 0.87;
  const skin = ramp("9a4a48 c46a58 e89070 fdb48c ffd8b8"), nail = ramp("c87878 e8a0a0 ffc8c4 ffe4e0 ffffff");
  const green = ramp("0f4a40 186a54 249070 3cbc8c 7ce4b8"), cuff = ramp("9a98c0 bfc0de dfe1f2 f4f5ff ffffff");
  const crease = hex("#c46a58"), gleam = hex("#fff0b0");
  const HX = 0.83, HY = -0.558, NX = 0.558, NY = 0.83;
  const P = (u, w, d) => [HX * u + NX * d, HY * u + NY * d, w * 1.1547];
  function scene(t) {
    const a = t / N * TAU, bob = Math.abs(Math.sin(a * 2)) * 2.4 - 1;
    const Q = (u, w, d) => P(u, w + bob, d);
    G.lined(() => G.cyl(P(3, 0, 0)[0], P(3, 0, 0)[1], (-27 + bob) * 1.1547, (-19.5 + bob) * 1.1547, 10, 10, green));
    G.lined(() => G.cyl(P(3, 0, 0)[0], P(3, 0, 0)[1], (-20 + bob) * 1.1547, (-17.2 + bob) * 1.1547, 9.2, 9.2, cuff));
    G.group(() => {
      G.cap(Q(3, -17, 0), Q(3, -10, 0), 7.6, 9, skin);
      G.cap(Q(1, -11, 0), Q(-1, -3, 0), 8, 6.5, skin);
      G.cap(Q(5, -10, 0), Q(8, -3, 0), 7.6, 5.6, skin);
    });
    // 立てた三本指を扇形に開く
    const fan = Math.sin(a * 2 - 0.8) * 0.8;
    for (const [u0, w0, u1, w1, r] of [[2.5, -3, 1.5, 20.5, 4.3], [7, -3.5, 11.5, 18, 4.1], [10, -7, 19, 10, 3.6]]) {
      G.group(() => {
        G.cap(Q(u0, w0, -1), Q(u1 + fan, w1, -1), r, r - 0.6, skin);
      }, true);
      const dx = u1 + fan - u0, dy = w1 - w0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
      for (const f of [0.5, 0.74]) {
        const u = u0 + dx * f, w = w0 + dy * f;
        G.stroke([Q(u - uy * r * 0.5, w + ux * r * 0.5, -1 + r), Q(u + uy * r * 0.5, w - ux * r * 0.5, -1 + r)], crease, 1, 0, 6);
      }
      G.lined(() => G.ell(Q(u1 + fan - ux * 0.5, w1 - uy * 0.5, -1.4 + r * 0.8), 1.8, 1.8, 2.3, nail));
    }
    // 親指と人差し指でつくる輪
    const cu = -9.5, cw = 3.5, R = 8.6;
    const on = (deg, d) => Q(cu + Math.cos(deg * TAU / 360) * R, cw + Math.sin(deg * TAU / 360) * R, d);
    const index = [Q(0, -2, 1)], thumb = [Q(-2, -13, 2)];
    for (let g = 20; g <= 200; g += 20) index.push(on(g, 3));
    for (let g = 312; g >= 208; g -= 20.8) thumb.push(on(g, 3.6));
    G.lined(() => G.chain(index, 4.2, skin, null, 3.3));
    G.lined(() => G.chain(thumb, 5, skin, null, 3.4));
    // 輪を一周する光
    const run = (t % 24) / 24 * 360;
    const trail = [];
    for (let i = 0; i <= 4; i++) trail.push(on(120 - run + i * 9, 7.6));
    G.stroke(trail, gleam, 2, 0, 10);
    const c = G.at(Q(cu, cw, 3));
    G.twinkle(t, 10, c[0], c[1], hex("#ffe45c"), hex("#a8561c"), true);
    G.twinkle(t, 30, 64, 18, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 2, 17, 17, hex("#ff9ccc"), hex("#8c1d54"));
    G.twinkle(t, 22, 64, 52, hex("#ffe45c"), hex("#a8561c"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_ok_hand_iso;
},
function(){
const body_fist_bump_iso = (() => {
  // グーの握りこぶし　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // 軸が z の円柱・円すい台。r0 は下、r1 は上の半径
  function frustum(p, ox, oy, oz, dx, dy, dz) {
    const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
    const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-6) {
      za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
      if (za > zb) { const v = za; za = zb; zb = v; }
    } else if (oz < q[2] || oz > q[3]) return false;
    const lo = Math.max(sa, za);
    if (sb >= zb) {
      if (zb < lo) return false;
      hs = zb; hn[0] = 0; hn[1] = 0; hn[2] = dz > 0 ? 1 : -1;
    } else {
      if (sb < lo) return false;
      hs = sb;
      const x = ux + sb * dx, y = uy + sb * dy, r = q[4] + k * (oz + sb * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
      hn[0] = x / l; hn[1] = y / l; hn[2] = -k * r / l;
    }
    return true;
  }
  G.cyl = function(cx, cy, z0, z1, r0, r1, mat, pat, spec) {
    push(solids, { k: 1, M, T, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] },
      wp([cx, cy, (z0 + z1) / 2]), Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, spec);
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 画面上の太さ2の短い線（衝撃線・風）
  G.streak = function(x0, y0, x1, y1, c, edge) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), px = [];
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        px.push(x, y, x + 1, y, x, y + 1, x + 1, y + 1);
      }
      for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [null, frustum, ellipsoid, capsule];

  const OX = 35, OY = 45, K = 0.94;
  const skin = ramp("9a4a48 c46a58 e89070 fdb48c ffd8b8"), nail = ramp("c87878 e8a0a0 ffc8c4 ffe4e0 ffffff");
  const red = ramp("6a0c24 9c1830 d42e3e f4584c ff9480"), cuff = ramp("9a98c0 bfc0de dfe1f2 f4f5ff ffffff");
  const crease = hex("#c46a58"), shine = hex("#ffd8b8");
  // こぶしは左手前を向く（局所 y が正面）
  const YAW = -0.08;
  function scene(t) {
    const punch = t < 6 ? 0 : t < 11 ? Math.sin((t - 6) / 5 * TAU / 4) : t < 16 ? 1 : t < 26 ? 0.5 + 0.5 * Math.cos((t - 16) / 10 * TAU / 2) : 0;
    const breath = Math.sin(t / 24 * TAU) * 0.6;
    const m = G.rot(0, 0, 1, YAW), d = punch * 6 - 1.5;
    const move = [-Math.sin(YAW) * d, Math.cos(YAW) * d, breath];
    // 手首の袖口は腕の軸に沿った円筒
    G.turn(G.mul(m, G.rot(1, 0, 0, -TAU / 4)), [0, 0, 0], move, () => {
      G.lined(() => G.cyl(0, 1, -26, -16.5, 11, 10.4, red));
      G.lined(() => G.cyl(0, 1, -16.6, -13.4, 9.8, 9.8, cuff));
    });
    G.turn(m, [0, 0, 0], move, () => {
      // 手首と袖は奥へ伸びる
      G.group(() => {
        G.cap([0, -13, -1], [0, -4, -0.5], 8.6, 10, skin);
        G.cap([-7, -3, 0], [7, -3, 0], 9.4, 9.4, skin);
        G.cap([-7, -2, -4], [7, -2, -4], 7.6, 7.6, skin);
      });
      // 正面に並ぶ四本の指（付け根の節と折った指）
      for (let i = 0; i < 4; i++) {
        const x = -11.4 + i * 7.6, r = i === 0 ? 3.7 : 4.1, z = i === 0 ? -1 : i === 3 ? -0.5 : 0;
        G.group(() => {
          G.cap([x, 0, 8 + z], [x, 6, 7.6 + z], r, r, skin);
          G.cap([x, 6, 7.6 + z], [x, 7.6, -3.5], r, r - 0.3, skin);
        }, true);
        G.stroke([[x - 2, 11.4, 2.4 + z], [x + 2, 11.4, 2.4 + z]], crease, 1, 0, 4);
        G.stroke([[x - 1.2, 8.4, 10.8 + z], [x + 0.8, 8.4, 10.8 + z]], shine, 2, 0, 5);
      }
      // 指の下を横切る親指
      G.group(() => {
        G.cap([15.5, -2, -3], [11, 7, -8], 5.4, 4.7, skin);
        G.cap([11, 7, -8], [-2.5, 9, -8.6], 4.7, 3.8, skin);
      }, true);
      G.lined(() => G.ell([-1.8, 11.6, -8], 2.6, 1.6, 2, nail));
    });
    G.shadow(30 - punch * 5, 69 + punch * 2, 19, 4);
    if (t >= 10 && t < 20) {
      const s = t - 10, hitx = 23, hity = 49;
      if (s < 6) {
        for (const [dx, dy] of [[-1, -0.55], [-1, 0.2], [-0.7, 0.9], [0.05, 1.1], [-0.6, -1.05]]) {
          const r0 = 15 + s * 1.2, r1 = r0 + 5 - s * 0.6;
          G.streak(hitx + dx * r0, hity + dy * r0 * 0.9, hitx + dx * r1, hity + dy * r1 * 0.9, hex("#ffe45c"), hex("#b8561c"));
        }
      }
      G.spark(13, 36, s < 4 ? 2 + s : 8 - s, hex("#ffd648"), hex("#b8561c"));
    }
    G.twinkle(t, 27, 15, 22, hex("#ffe45c"), hex("#a8561c"), true);
    G.twinkle(t, 34, 63, 58, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 42, 24, 62, hex("#ff9ccc"), hex("#8c1d54"));
    G.twinkle(t, 2, 36, 11, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_fist_bump_iso;
},
function(){
const body_nose_breathe_iso = (() => {
  // すーっと息を吸う　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 画面上に置く小さな光の玉（湯気や光の粒）
  G.puff = function(x, y, r, c, edge) {
    over.push(() => {
      for (const pass of [edge, c]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j > r * r + r * 0.6) continue;
        if (pass === c) put(x + i, y + j, c);
        else { soft(x + i - 1, y + j, edge); soft(x + i + 1, y + j, edge); soft(x + i, y + j - 1, edge); soft(x + i, y + j + 1, edge); }
      }
    });
  };
  // 画面上の太さ2の短い線（衝撃線・風）
  G.streak = function(x0, y0, x1, y1, c, edge) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), px = [];
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        px.push(x, y, x + 1, y, x, y + 1, x + 1, y + 1);
      }
      for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 表面に貼る小さなドット絵（目・口など）。手前の立体には隠れる
  G.stamp = function(p, rows, pal, tol) {
    const s = screen(wp(p));
    over.push(() => {
      const w = rows[0].length, h = rows.length, x0 = Math.round(s[0]) - (w >> 1), y0 = Math.round(s[1]) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], at = (y0 + j) * S + x0 + i;
        if (ch !== "." && col[at] && dep[at] <= s[2] + (tol === undefined ? 3 : tol)) put(x0 + i, y0 + j, pal[ch]);
      }
    });
  };
  const KIND = [null, null, ellipsoid, capsule];

  const OX = 30, OY = 40, K = 0.89;
  const lock = ramp("220e1a 381826 562a32 7a3e38 9a5a48"), skin = ramp("9a4a48 c46a58 e89070 fdb48c ffd8b8"), hair = ramp("2a1220 4a2030 6e3438 944c40 bc7052");
  const collar = ramp("0f4a40 186a54 249070 3cbc8c 7ce4b8"), lipc = ramp("8c2c44 b84458 e06870 f88c8c ffb8b0");
  const ink = hex("#4a1c28"), brow = hex("#5a2a30"), blush = hex("#ff8a80"), ear = hex("#c46a58");
  const air = hex("#8ae4ff"), airLit = hex("#e4fbff"), airEdge = hex("#2c78bc");
  // 横顔は画面の右を向く（局所 x が鼻の向き、y が手前）
  const YAW = -0.42, S0 = 0.93;
  function scene(t) {
    const a = t / N * TAU, breathe = Math.sin(a * 2 - 1.2);
    const m = G.mul(G.rot(0, 0, 1, YAW), G.rot(0, 1, 0, -0.045 * breathe - 0.02));
    const V = (x, z, y) => [x * S0, (y || 0) * S0, z * S0 * 1.1547];
    const E = (x, z, y, rx, ry, rz, mat, pat) => G.ell(V(x, z, y), rx * S0, ry * S0, rz * S0 * 1.1547, mat, pat);
    const C = (p, q, r0, r1, mat, pat) => G.cap(p, q, r0 * S0, r1 * S0, mat, pat);
    G.turn(m, [-6, 0, -20], [0, 0, breathe * 0.5], () => {
      G.lined(() => C(V(-8, -28), V(-7.5, -24), 12, 11.4, collar));
      G.group(() => {
        C(V(-7, -24), V(-5.5, -10), 7.4, 7.8, skin);
        E(-4, 4, 0, 14, 10, 14.5, skin);
        E(0, -8, 0, 10.5, 8.5, 9, skin);
        E(3.5, -15.5, 0, 6.4, 5.8, 4.6, skin);
        C(V(8, 3, 1), V(14.8, -5, 1), 1.9, 2.8, skin);
        C(V(9, -10, 1), V(10.8, -11, 1), 2.1, 2, lipc);
        C(V(8, -13.8, 1), V(9.8, -13.8, 1), 1.9, 2, lipc);
      });
      // 髪は後ろから頭頂までを包む
      G.lined(() => E(-6, 6, 0, 16, 11.8, 15.6, hair, (x, y, z) => {
        const dx = x / S0 + 6, dz = z / S0 / 1.1547 - 6;
        if (dx * 0.8 - dz * 0.9 > -2.5 && !(dz > 9.5 && dx < 9)) return null;
        if ((Math.floor((dx + dz * 0.6) * 0.34 + 20) % 3) === 0 && dz > -2) return lock;
      }));
      G.group(() => { C(V(2, 16.5, 7), V(9, 11.5, 6), 3.4, 1.6, hair); C(V(-2, 18, 8), V(4, 15.5, 8), 3.6, 2.6, hair); });
      // 耳
      G.lined(() => E(-5.5, -1.5, 11, 3.2, 2.2, 4.2, skin, (x, y, z) => {
        const u = x / S0 + 5.2, w = z / S0 / 1.1547 + 1.5;
        if (u * u * 0.6 + w * w * 0.3 < 2.4) return ear;
      }));
      G.stamp(V(7.5, 1, 9.5), ["K.....K", ".KKKKK.", "..K.K.."], { K: ink }, 9);
      G.stroke([V(3.5, 6.4, 10), V(6.5, 7.4, 10), V(10, 6.4, 8)], brow, 2, 0, 9);
      G.stamp(V(4.5, -5, 10), [".ppp.", "ppppp", ".ppp."], { p: blush }, 9);
      G.stamp(V(12.8, -7.2, 3.4), ["KK", ".K"], { K: ink }, 6);
    });
    // 鼻へ吸い込まれる清らかな風
    const goal = V(16.5, -8.5, 3);
    const gx = G.at([m[0] * goal[0] + m[1] * goal[1], m[3] * goal[0] + m[4] * goal[1], goal[2]]);
    [[36, -13, 0, 1], [36, 2, 0.37, -1], [32, -23, 0.7, 1]].forEach(([sx, sy, ph, bend], k) => {
      const path = q => {
        const x = gx[0] + 1 + (1 - q) * sx, y = gx[1] + (1 - q) * sy + Math.sin(q * 8 + k * 2) * 3.6 * (1 - q) * bend;
        return [Math.min(73, x), y];
      };
      const head = ((t / 24 + ph) % 1) * 1.7, tail = head - 0.72;
      let prev = null;
      for (let i = 0; i <= 26; i++) {
        const q = i / 26;
        if (q < tail || q > Math.min(1, head)) { prev = null; continue; }
        const p = path(q);
        if (prev) G.streak(prev[0], prev[1], p[0], p[1], head - q < 0.14 ? airLit : air, airEdge);
        prev = p;
      }
    });
    const puff = ((t + 6) % 24) / 24;
    G.puff(Math.round(70 - puff * 16), Math.round(gx[1] - 14 + puff * 10), puff < 0.5 ? 1 : 0, airLit, airEdge);
    G.twinkle(t, 8, 66, 20, hex("#8ae4ff"), airEdge, true);
    G.twinkle(t, 32, 68, 60, hex("#8ae4ff"), airEdge, true);
    G.twinkle(t, 20, 57, 13, hex("#ffe45c"), hex("#b8741c"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_nose_breathe_iso;
},
function(){
const body_bone_clean_iso = (() => {
  // 健康な白い骨　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [null, null, null, capsule];

  const OX = 40, OY = 39, K = 0.92;
  const bone = ramp("8e86ac bcb4cc e4ddd8 fbf7ee ffffff"), mark = ramp("827a9e aaa2bc d0c8c8 ece6dc f8f6f0");
  const gleam = hex("#ffffff"), edgeLit = hex("#e8f4ff");
  // 画面の左下から右上へ向かう軸と、それに直交する幅の方向
  const CS = 0.766, SN = 0.643;
  const along = (s, w, d) => [0.707 * (CS * s - SN * w) + 0.707 * d, -0.707 * (CS * s - SN * w) + 0.707 * d, (SN * s + CS * w) * 1.1547];
  function scene(t) {
    const a = t / N * TAU, rock = 0.13 * Math.sin(a * 2), float = Math.sin(a * 2 + 1.5) * 1.2;
    const sweep = -34 + Math.max(0, Math.min(1, (t - 8) / 22)) * 68;
    G.shadow(OX + 2, 69, 20 - float * 1.5, 4.5);
    const paint = (x, y, z) => {
      const s = (CS * 0.707) * (x - y) + SN * z / 1.1547, d = s - sweep + ((x - y) * -SN * 0.707 + z / 1.1547 * CS) * 0.5;
      if (Math.abs(d) < 2.2) return gleam;
      if (d >= 2.2 && d < 4) return edgeLit;
    };
    G.turn(G.rot(0.707, 0.707, 0, rock), [0, 0, 0], [0, 0, float], () => {
      G.group(() => {
        G.cap(along(-14, 0, 0), along(0, 0, 0), 6.4, 5.2, bone, paint);
        G.cap(along(0, 0, 0), along(14, 0, 0), 5.2, 6.4, bone, paint);
      });
      for (const end of [-1, 1]) {
        for (const side of [-1, 1]) {
          G.group(() => {
            G.cap(along(end * 12, side * 2, 0), along(end * 17.5, side * 6.2, 0), 5.6, 7.3, bone, paint);
          });
        }
      }
      // 軸の小さな質感
      G.stroke([along(-7, -1.6, 6), along(-2, -1.8, 5.6)], mark[2], 1, 0, 10);
      G.stroke([along(3, 1.8, 5.6), along(6, 1.9, 5.8)], mark[2], 1, 0, 10);
    });
    G.twinkle(t, 6, 18, 19, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 20, 64, 46, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 32, 33, 13, hex("#ff9ccc"), hex("#a83c74"));
    G.twinkle(t, 40, 55, 62, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_bone_clean_iso;
},
function(){
const sci_magnet_u_shape_iso = (() => {
  // U字磁石　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  function convex(p, ox, oy, oz, dx, dy, dz) {
    const P = p.pl;
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hn[0] = P[bi]; hn[1] = P[bi + 1]; hn[2] = P[bi + 2];
    return true;
  }
  G.box = function(cx, cy, cz, a, b, c, mat, pat, spec) {
    push(solids, { k: 0, M, T, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] },
      wp([cx, cy, cz]), Math.hypot(a, b, c), mat, pat, spec,
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => wp([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)])));
  };
  // pts は xz 面の凸多角形。y0 から y1 まで押し出した柱
  G.prism = function(pts, y0, y1, mat, pat, spec) {
    let area = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]);
    }
    const s = area > 0 ? 1 : -1, pl = [0, 1, 0, y1, 0, -1, 0, -y0];
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1, a = s * ez / l, c = -s * ex / l;
      pl.push(a, 0, c, a * p[0] + c * p[1]);
    }
    push(solids, { k: 0, M, T, pl }, wp([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat, spec,
      pts.flatMap(q => [wp([q[0], y0, q[1]]), wp([q[0], y1, q[1]])]));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [convex];

  const OX = 40, OY = 46, K = 0.87;
  const red = ramp("6a0f2a a01a34 d42e3e f4584c ff9480"), blue = ramp("141a5c 23329c 3458d4 5a8cf4 9cc4ff");
  const tip = ramp("5a5e86 8a90b4 bcc4e0 e4e9fa ffffff");
  const field = hex("#ffffff"), fieldEdge = hex("#5a6cc8"), spark = hex("#ffe45c"), sparkEdge = hex("#b8641c");
  const R = 21, r = 9.5, TOP = 19;
  function scene(t) {
    const a = t / N * TAU, bob = Math.sin(a * 2) * 1.3;
    const m = G.rot(0, 0, 1, -0.55);
    G.shadow(OX + 1, 71, 20 - bob, 3);
    const at = (x, z, y) => [m[0] * x + m[1] * (y || 0), m[3] * x + m[4] * (y || 0), z + bob];
    // 左半分は赤、右半分は青。先端は銀の磁極
    const paint = (x, y, z, n) => {
      const base = x < 0 ? red : blue;
      if (z > TOP - 8) return tip;
      if (z > TOP - 9.2) return base[0];
      if (y > 4.9) {
        const d = Math.hypot(x, Math.min(0, z));
        if (d > r + 2 && d < r + 4 && (z < 0 || Math.abs(x) > 1) && z < TOP - 11) return base[x < 0 ? 4 : 3];
      }
      return base;
    };
    G.turn(m, [0, 0, 0], [0, 0, bob], () => {
      G.group(() => {
        for (const s of [-1, 1]) G.box(s * (R + r) / 2, 0, TOP / 2, (R - r) / 2, 5, TOP / 2, red, paint);
        const n = 14;
        for (let i = 0; i < n; i++) {
          const g = Math.PI + i / n * Math.PI, h = Math.PI + (i + 1) / n * Math.PI;
          G.prism([[r * Math.cos(g), r * Math.sin(g)], [R * Math.cos(g), R * Math.sin(g)], [R * Math.cos(h), R * Math.sin(h)], [r * Math.cos(h), r * Math.sin(h)]], -5, 5, red, paint);
        }
      });
    });
    // 磁力線：赤い極から青い極へ白い点が流れる
    const cx = (R + r) / 2;
    [[cx - 1.5, 4.5], [cx + 0.5, 10.5], [cx + 2.5, 16.5]].forEach(([w, h], k) => {
      let seg = [];
      for (let i = 0; i <= 30; i++) {
        const u = i / 30, g = Math.PI * (1 - u);
        const x = Math.cos(g) * w * (1 + 0.1 * k * Math.sin(g)), z = TOP + 2.2 + Math.pow(Math.sin(g), 0.8) * h + Math.sin(u * 14 + a * 3 + k) * 0.5;
        if (((i - t * 1 + k * 3 + 300) % 8) < 5) seg.push(at(x, z, 0));
        else { if (seg.length > 1) G.stroke(seg, field, k === 0 ? 2 : 1, fieldEdge, 20); seg = []; }
      }
      if (seg.length > 1) G.stroke(seg, field, k === 0 ? 2 : 1, fieldEdge, 20);
    });
    // 磁極のあいだで散る火花
    if (t % 8 < 4) {
      const pts = [], flip = t % 16 < 8 ? 1 : -1;
      for (let i = 0; i <= 6; i++) pts.push(at(-r + 1 + i * (r - 1) / 3, TOP - 3 + (i % 2 ? 2.2 : -1.4) * flip * (i > 0 && i < 6 ? 1 : 0), 2));
      G.stroke(pts, spark, 1, sparkEdge, 20);
    }
    for (const [s, lag] of [[-1, 0], [1, 8]]) {
      const p = G.at(at(s * cx, TOP + 1.5, 3));
      const u = (t + lag) % 16;
      if (u < 8) G.spark(p[0], p[1] - 2, [1, 2, 3, 3, 2, 2, 1, 1][u], spark, sparkEdge);
    }
    G.twinkle(t, 12, 15, 50, hex("#ff9ccc"), hex("#a83c74"));
    G.twinkle(t, 34, 66, 48, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_magnet_u_shape_iso;
},
function(){
const sci_magnifying_leaf_iso = (() => {
  // ルーペと葉っぱ　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 点列を丸棒でつなぐ。r1 を指定すると先細り
  G.chain = function(pts, r, mat, pat, r1) {
    const n = pts.length - 1, e = r1 === undefined ? r : r1;
    G.group(() => { for (let i = 0; i < n; i++) G.cap(pts[i], pts[i + 1], r + (e - r) * i / n, r + (e - r) * (i + 1) / n, mat, pat); });
  };
  // O を原点に U,V 方向へ広がる平らな面。fn(u,v) が色を返した場所だけ描く
  function sheet(p, ox, oy, oz, dx, dy, dz) {
    const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
    if (Math.abs(den) < 1e-6) return false;
    const s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
    const x = ox + s * dx - o[0], y = oy + s * dy - o[1], z = oz + s * dz - o[2], U = p.U, V = p.V;
    const m = p.fn(x * U[0] + y * U[1] + z * U[2], x * V[0] + y * V[1] + z * V[2]);
    if (m === null) return false;
    hs = s; hm = m; hn[0] = n[0]; hn[1] = n[1]; hn[2] = n[2];
    return true;
  }
  G.face = function(O, U, V, fn, radius, center, pat) {
    const o = wp(O), u = M ? mv(M, U) : U, v = M ? mv(M, V) : V;
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(n[0], n[1], n[2]) * (n[0] + n[1] + KD * n[2] < 0 ? -1 : 1);
    n = [n[0] / l, n[1] / l, n[2] / l];
    push(solids, { k: 4, o, U: u, V: v, n, fn }, center ? wp(center) : o, radius, null, pat, 0);
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [null, null, null, capsule, sheet];

  const OX = 41, OY = 45, K = 0.86;
  const leafA = ramp("1f6a30 2e8c34 4cb038 74cc42 a6e458"), rim = ramp("5a5e86 8a90b4 bcc4e0 e4e9fa ffffff");
  const wood = ramp("3c1a12 6a3018 9c4e22 c87630 eaa24c");
  const midrib = hex("#dcf68a"), midLow = hex("#a6d050"), vein = hex("#b4e060"), dark = hex("#1f6a30"), mesh = hex("#8cd048");
  const glassA = hex("#c2e8f8"), glassB = hex("#def5ff"), shineC = hex("#ffffff"), inner = hex("#4a7890"), stemC = hex("#6aa030"), stemEdge = hex("#1c3a1c");
  // 葉の中脈は画面の右上へ向かう
  const LX = 0.5, LY = -0.866, L = 46;
  function leaf(x, y, zoom) {
    const s = x * LX + y * LY + L / 2, b = x * -LY + y * LX;
    const q = s / L;
    if (q < 0 || q > 1) return null;
    let w = 15.5 * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.78)), 0.85) + 0.6;
    if ((s + Math.abs(b) * 0.5) % 6 < 1.8) w += 0.9;
    const ab = Math.abs(b);
    if (ab > w) return null;
    if (ab < 1.25 - q * 0.6) return b < 0 ? midrib : midLow;
    const off = s - ab * 0.95, near = ((off % 8.5) + 8.5) % 8.5;
    if (near < (zoom ? 1.3 : 1) && ab < w * 0.86 && off > 2) return b < 0 ? midrib : vein;
    if (zoom) {
      if (near < 2.1 && ab < w * 0.86 && off > 2) return dark;
      const twig = (((s + ab * 0.3) % 3.6) + 3.6) % 3.6;
      if (twig < 0.6 && ab < w - 2) return mesh;
    }
    if (ab > w - 1.4) return leafA[1];
    return leafA[b < 0 ? (near > 6 ? 2 : 3) : (near > 6 ? 1 : 2)];
  }
  function scene(t) {
    const a = t / N * TAU, drift = 2.6 * Math.sin(a), lift = 1.2 * Math.sin(a * 2);
    G.shadow(OX + 2, OY + 7, 24, 9);
    // 葉は地面に置いた薄い一枚
    G.face([0, 0, 0], [1, 0, 0], [0, 1, 0], (x, y) => leaf(x, y, false), 26);
    const s0 = -L / 2;
    G.stroke([[LX * (s0 + 1), LY * (s0 + 1), 0.4], [LX * (s0 - 5), LY * (s0 - 5), 0.6], [LX * (s0 - 8) + 2.2, LY * (s0 - 8) + 1.2, 0.8]], stemC, 2, stemEdge);
    // ルーペ：少し手前に傾けたレンズ。下の葉を視線に沿って拡大する
    // 視線の先に葉の上半分が来るよう、葉の点から手前上へ持ち上げた位置に置く
    const h = 13 + lift, C = [LX * (3 + drift) + h / KD, LY * (3 + drift) + h / KD, h], R = 14;
    const nx = 0.36, ny = 0.46, nz = 0.811, hl = Math.hypot(nx, ny);
    const U = [ny / hl, -nx / hl, 0];
    const V = [ny * U[2] - nz * U[1], nz * U[0] - nx * U[2], nx * U[1] - ny * U[0]];
    const on = (g, r, d) => [0, 1, 2].map(i => C[i] + (U[i] * Math.cos(g) + V[i] * Math.sin(g)) * r + [nx, ny, nz][i] * (d || 0));
    const g0x = C[0] - C[2] / KD, g0y = C[1] - C[2] / KD;
    G.face(C, U, V, (u, v) => {
      const r = Math.hypot(u, v);
      if (r > R) return null;
      const px = C[0] + U[0] * u + V[0] * v, py = C[1] + U[1] * u + V[1] * v, pz = C[2] + U[2] * u + V[2] * v;
      const gx = g0x + (px - pz / KD - g0x) / 1.55, gy = g0y + (py - pz / KD - g0y) / 1.55;
      if (r > R - 2.3) return inner;
      const c = leaf(gx, gy, true);
      if (c !== null) return c;
      return u + v > 3 ? glassA : glassB;
    }, R + 1);
    const ring = [];
    for (let i = 0; i <= 28; i++) ring.push(on(i / 28 * TAU, R));
    G.lined(() => G.chain(ring, 2.2, rim));
    // 取っ手は右手前の下へ
    const g = 0.5, from = on(g, R + 0.5);
    const step = d => [from[0] + 0.78 * d, from[1] + 0.2 * d, from[2] - 0.45 * d];
    G.lined(() => G.cap(step(0), step(5), 2.5, 2.7, rim));
    G.lined(() => G.cap(step(5.6), step(15), 3.2, 3.8, wood));
    const shine = [], shine2 = [];
    for (let i = 0; i <= 6; i++) shine.push(on(-3.6 + i * 0.16, R - 4.4, 0.2));
    for (let i = 0; i <= 2; i++) shine2.push(on(-2.35 + i * 0.14, R - 4.4, 0.2));
    G.stroke(shine, shineC, 2, 0, 30);
    G.stroke(shine2, shineC, 2, 0, 30);
    G.twinkle(t, 8, 63, 17, hex("#ffe45c"), hex("#a8561c"), true);
    G.twinkle(t, 24, 16, 22, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 38, 30, 65, hex("#ffe45c"), hex("#a8561c"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_magnifying_leaf_iso;
},
function(){
const sci_solar_panel_mini_iso = (() => {
  // ミニ太陽光パネル　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  function convex(p, ox, oy, oz, dx, dy, dz) {
    const P = p.pl;
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hn[0] = P[bi]; hn[1] = P[bi + 1]; hn[2] = P[bi + 2];
    return true;
  }
  G.box = function(cx, cy, cz, a, b, c, mat, pat, spec) {
    push(solids, { k: 0, M, T, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] },
      wp([cx, cy, cz]), Math.hypot(a, b, c), mat, pat, spec,
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => wp([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)])));
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 画面上の太さ2の短い線（衝撃線・風）
  G.streak = function(x0, y0, x1, y1, c, edge) {
    over.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), px = [];
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        px.push(x, y, x + 1, y, x, y + 1, x + 1, y + 1);
      }
      for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 表面に貼る小さなドット絵（目・口など）。手前の立体には隠れる
  G.stamp = function(p, rows, pal, tol) {
    const s = screen(wp(p));
    over.push(() => {
      const w = rows[0].length, h = rows.length, x0 = Math.round(s[0]) - (w >> 1), y0 = Math.round(s[1]) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], at = (y0 + j) * S + x0 + i;
        if (ch !== "." && col[at] && dep[at] <= s[2] + (tol === undefined ? 3 : tol)) put(x0 + i, y0 + j, pal[ch]);
      }
    });
  };
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [convex, null, ellipsoid, capsule];

  const OX = 47, OY = 65, K = 0.92;
  const cell = ramp("0f1c5c 1a2e8c 2848c0 3c6ce8 6c9cff"), frame = ramp("4a4e76 70769f a2a9cc d3daee ffffff");
  const sun = ramp("e88a18 ffb428 ffd648 ffec70 fff8c0"), base = ramp("332e50 4a466c 6a668c 8a86a8 b4b0cc");
  const line = hex("#8fb4f4"), flashA = hex("#e4fbff"), flashB = hex("#62d0ff"), glint = hex("#4a80ec");
  const beam = hex("#fff06a"), beamEdge = hex("#e08a1c"), ink = hex("#8a3c0c"), blush = hex("#ff8a4c");
  function scene(t) {
    const a = t / N * TAU, sweep = -38 + ((t + 6) % 24) * 3.3, pulse = t % 24 < 12 ? 1 : 0;
    G.shadow(OX + 1, OY + 2, 19, 7);
    G.lined(() => G.box(0, -2, 1.5, 8.5, 7, 1.6, base));
    G.lined(() => G.cap([0, -5, 3], [0, -4, 14], 2.4, 2.2, frame));
    G.lined(() => G.cap([0, 2, 3], [0, -4, 10], 1.3, 1.3, frame));
    // パネル：左手前の上を向けて傾ける
    G.turn(G.rot(1, 0, 0, -0.76), [0, 0, 0], [0, -1, 14], () => {
      G.lined(() => G.box(0, 0, 0, 16.5, 12.5, 1.6, frame, (x, y, z, n) => {
        if (z < 1.55) return;
        if (Math.abs(x) > 14.9 || Math.abs(y) > 10.9) return;
        const d = x + y * 0.9 - sweep;
        const gx = (x + 14.9) % 7.45, gy = (y + 10.9) % 7.27;
        const grid = Math.abs(gx - 3.72) > 3.2 || Math.abs(gy - 3.63) > 3.1;
        if (d > -1.8 && d < 1.2) return grid ? WHITE : flashA;
        if (d >= 1.2 && d < 3.6) return grid ? flashA : flashB;
        if (grid) return line;
        if (gx + gy > 4.6 && gx + gy < 6) return glint;
        return cell[gx + gy < 5.3 ? 3 : 2];
      }));
    });
    // 太陽
    const S0 = [-14, 16, 42];
    G.lined(() => G.ell(S0, 6.8, 6.8, 6.8, sun, null, 0.95));
    const c = G.at(S0);
    G.stamp(S0, ["K...K", ".....", "p.KKp"], { K: ink, p: blush }, 16);
    for (let i = 0; i < 8; i++) {
      const g = i / 8 * TAU + a / 2, r0 = 11.5, r1 = 12.8 + ((i + Math.floor(t / 6)) % 2) * 1.6;
      G.streak(c[0] + Math.cos(g) * r0 - 0.5, c[1] + Math.sin(g) * r0 - 0.5, c[0] + Math.cos(g) * r1 - 0.5, c[1] + Math.sin(g) * r1 - 0.5, beam, beamEdge);
    }
    // 降り注ぐ光の筋
    [[42, 34, 0], [33, 45, 5], [52, 27, 9]].forEach(([x1, y1, lag]) => {
      for (let k = 0; k < 3; k++) {
        const u = (((t + lag) / 12 + k / 3) % 1), v = Math.min(1, u + 0.16);
        const x = c[0] + (x1 - c[0]) * u, y = c[1] + (y1 - c[1]) * u;
        if (u > 0.38) G.streak(x, y, c[0] + (x1 - c[0]) * v, c[1] + (y1 - c[1]) * v, beam, beamEdge);
      }
    });
    if (pulse) G.spark(60, 42, t % 24 < 6 ? 3 : 2, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 14, 67, 17, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 34, 14, 58, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_solar_panel_mini_iso;
},
function(){
const sci_rocket_orbit_iso = (() => {
  // 惑星と軌道衛星　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ（仰角30度の正投影）。画面の各点から視線を飛ばし、立体との交点と面の向きで明暗を決める
  const S = 80, N = 48, ZS = 1.2247, KD = 0.8165, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S), low = new Uint32Array(S * S), buf = new Uint32Array(S * S);
  const dep = new Float32Array(S * S), oid = new Int16Array(S * S), hard = new Uint8Array(S * S);
  const memo = [], hn = [0, 0, 0];
  let solids = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
  let hs = 0, hx = 0, hy = 0, hz = 0, hm = null;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(c => hex("#" + c)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function wp(p) { if (!M) return p; const q = mv(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pts と pr は画面上の描画範囲を絞るための代表点と半径
  function push(list, p, bc, br, mat, pat, spec, pts, pr) {
    p.id = gid || ++nid; p.mat = mat; p.pat = pat; p.spec = spec || 0; p.line = strong;
    p.far = bc[0] + bc[1] + KD * bc[2] + br * 1.634;
    const r = (pts ? pr || 0 : br) * 1.4143 * K + 1;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of pts || [bc]) {
      const s = screen(q);
      x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r);
    }
    p.xa = Math.max(2, Math.floor(x0)); p.xb = Math.min(S - 3, Math.ceil(x1)); p.ya = Math.max(2, Math.floor(y0)); p.yb = Math.min(S - 3, Math.ceil(y1));
    list.push(p);
    return p;
  }
  function screen(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - ZS * p[2]), p[0] + p[1] + KD * p[2]]; }

  const G = {
    at(p) { const s = screen(wp(p)); return [Math.round(s[0]), Math.round(s[1]), s[2]]; },
    group(fn, line) { const g = gid, s = strong; gid = g || ++nid; if (line) strong = 1; fn(); gid = g; strong = s; },
    lined(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = KD;
    const m = p.M;
    if (m) {
      const t = p.T, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6] * KD; dy = m[1] + m[4] + m[7] * KD; dz = m[2] + m[5] + m[8] * KD;
    }
    if (!KIND[p.k](p, ox, oy, oz, dx, dy, dz)) return false;
    hx = ox + hs * dx; hy = oy + hs * dy; hz = oz + hs * dz;
    if (m) {
      const a = hn[0], b = hn[1], c = hn[2];
      hn[0] = m[0] * a + m[1] * b + m[2] * c; hn[1] = m[3] * a + m[4] * b + m[5] * c; hn[2] = m[6] * a + m[7] * b + m[8] * c;
    }
    return true;
  }

  function each(p, fn) {
    const far = p.far, xb = p.xb, yb = p.yb;
    for (let y = p.ya; y <= yb; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = p.xa; x <= xb; x++) {
        const i = y * S + x;
        if (dep[i] >= far) continue;
        const dx = (x + 0.5 - OX) / K, X0 = dy + dx * 0.5, Y0 = dy - dx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const d = X0 + Y0 + hs * (2 + KD * KD);
        if (d > dep[i]) fn(p, i, d);
      }
    }
  }

  function solidPixel(p, i, d) {
    let m = p.k === 4 ? hm : p.mat;
    if (p.pat) { const r = p.pat(hx, hy, hz, hn); if (r === null) return; if (r !== undefined) m = r; }
    let c = m;
    if (typeof m !== "number") {
      const l = -0.3 * hn[0] + 0.55 * hn[1] + 0.78 * hn[2];
      c = m[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
      if (p.spec && 0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > p.spec) c = WHITE;
    }
    col[i] = c; dep[i] = d; oid[i] = p.id; hard[i] = p.line; low[i] = typeof m === "number" ? OUT : m[0];
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) buf[y * S + x] = c; }
  function soft(x, y, c) { if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2 && !buf[y * S + x]) buf[y * S + x] = c; }

  function render(t) {
    solids = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - S : i + S;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 7)) { c = low[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const f of under) f();
    for (const f of over) f();
  }
  function convex(p, ox, oy, oz, dx, dy, dz) {
    const P = p.pl;
    let lo = -1e9, hi = 1e9, bi = -1;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hn[0] = P[bi]; hn[1] = P[bi + 1]; hn[2] = P[bi + 2];
    return true;
  }
  G.box = function(cx, cy, cz, a, b, c, mat, pat, spec) {
    push(solids, { k: 0, M, T, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] },
      wp([cx, cy, cz]), Math.hypot(a, b, c), mat, pat, spec,
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => wp([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)])));
  };
  // cut が 1 なら上半分、-1 なら下半分だけ残す（切り口からは内側の壁が見える）
  function ellipsoid(p, ox, oy, oz, dx, dy, dz) {
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], u = dx / e[0], v = dy / e[1], w = dz / e[2];
    const A = u * u + v * v + w * w, B = x * u + y * v + z * w, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let s = (-B + sq) / A, side = 1;
    if (p.cut && (z + s * w) * p.cut < 0) {
      s = (-B - sq) / A; side = -1;
      if ((z + s * w) * p.cut < 0) return false;
    }
    const a = (x + s * u) / e[0], b = (y + s * v) / e[1], d = (z + s * w) / e[2], l = side * Math.hypot(a, b, d) || 1;
    hs = s; hn[0] = a / l; hn[1] = b / l; hn[2] = d / l;
    return true;
  }
  G.ell = function(c, rx, ry, rz, mat, pat, spec, cut) {
    push(solids, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, pat, spec);
  };
  // 両端の半径が違う丸棒（指・ひも・取っ手）
  function capsule(p, ox, oy, oz) {
    const a = p.a, b = p.b, ra = p.ra, rb = p.rb, K = 0.612372, R = -K, Z = -0.5;
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
    const oax = ox + 120 - a[0], oay = oy + 120 - a[1], oaz = oz + 120 * KD - a[2];
    const obx = oax - bax, oby = oay - bay, obz = oaz - baz, rr = ra - rb;
    const m0 = bax * bax + bay * bay + baz * baz, m1 = bax * oax + bay * oay + baz * oaz, m2 = R * bax + R * bay + Z * baz;
    const m3 = R * oax + R * oay + Z * oaz, m5 = oax * oax + oay * oay + oaz * oaz, m6 = R * obx + R * oby + Z * obz, m7 = obx * obx + oby * oby + obz * obz;
    const d2 = m0 - rr * rr, k2 = d2 - m2 * m2, k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + 2 * m1 * rr * ra - m0 * ra * ra;
    const h = k1 * k1 - k0 * k2;
    let t = 1e9, nx = 0, ny = 0, nz = 0;
    if (h >= 0 && k2 > 1e-6) {
      const v = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + v * m2;
      if (y > 0 && y < d2) { t = v; nx = d2 * (oax + v * R) - bax * y; ny = d2 * (oay + v * R) - bay * y; nz = d2 * (oaz + v * Z) - baz * y; }
    }
    if (t > 1e8) {
      const h1 = m3 * m3 - m5 + ra * ra, h2 = m6 * m6 - m7 + rb * rb;
      if (h1 > 0) { t = -m3 - Math.sqrt(h1); nx = oax + t * R; ny = oay + t * R; nz = oaz + t * Z; }
      if (h2 > 0) { const v = -m6 - Math.sqrt(h2); if (v < t) { t = v; nx = obx + v * R; ny = oby + v * R; nz = obz + v * Z; } }
      if (t > 1e8) return false;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    hs = 120 - t * K; hn[0] = nx / l; hn[1] = ny / l; hn[2] = nz / l;
    return true;
  }
  G.cap = function(a, b, ra, rb, mat, pat, spec) {
    const p = wp(a), q = wp(b);
    push(solids, { k: 3, a: p, b: q, ra, rb }, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2 + Math.max(ra, rb), mat, pat, spec, [p, q], Math.max(ra, rb));
  };
  // 軸 ax まわりに a だけ回し、pivot を中心に置いて move だけずらして fn を描く
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  G.rot = rot;
  G.mul = function(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  };
  G.turn = function(m, pivot, move, fn) {
    const q = mv(m, pivot);
    M = m; T = [pivot[0] + move[0] - q[0], pivot[1] + move[1] - q[1], pivot[2] + move[2] - q[2]];
    fn();
    M = null; T = null;
  };
  G.spark = function(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    over.push(() => {
      const px = [[x, y, WHITE]];
      for (let k = 1; k <= r; k++) {
        const v = k < r ? WHITE : c;
        px.push([x - k, y, v], [x + k, y, v], [x, y - k, v], [x, y + k, v]);
      }
      if (r > 2) px.push([x - 1, y - 1, c], [x + 1, y - 1, c], [x - 1, y + 1, c], [x + 1, y + 1, c]);
      for (const p of px) { soft(p[0] - 1, p[1], edge); soft(p[0] + 1, p[1], edge); soft(p[0], p[1] - 1, edge); soft(p[0], p[1] + 1, edge); }
      for (const p of px) put(p[0], p[1], p[2]);
    });
  };
  // at の時刻から8コマかけて光る
  G.twinkle = function(t, at, x, y, c, edge, big) {
    const k = (t - at + N) % N;
    if (k < 9) G.spark(x, y, [1, 2, 3, 3, 4, 3, 2, 2, 1][k] - (big ? 0 : 1), c, edge);
  };
  // 立体の位置関係を保つ線。w は太さ、edge を指定すると縁取りする
  G.stroke = function(pts, c, w, edge, tol) {
    const q = pts.map(p => screen(wp(p)));
    over.push(() => {
      const px = [];
      for (let s = 1; s < q.length; s++) {
        const a = q[s - 1], b = q[s], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n - (w - 1) / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - (w - 1) / 2);
          const d = a[2] + (b[2] - a[2]) * k / n + (tol === undefined ? 1.5 : tol);
          for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
            const at = (y + j) * S + x + i;
            if (!col[at] || dep[at] <= d) px.push(x + i, y + j);
          }
        }
      }
      if (edge) for (let k = 0; k < px.length; k += 2) {
        soft(px[k] - 1, px[k + 1], edge); soft(px[k] + 1, px[k + 1], edge); soft(px[k], px[k + 1] - 1, edge); soft(px[k], px[k + 1] + 1, edge);
      }
      for (let k = 0; k < px.length; k += 2) put(px[k], px[k + 1], c);
    });
  };
  // 画面上に置く小さな光の玉（湯気や光の粒）
  G.puff = function(x, y, r, c, edge) {
    over.push(() => {
      for (const pass of [edge, c]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j > r * r + r * 0.6) continue;
        if (pass === c) put(x + i, y + j, c);
        else { soft(x + i - 1, y + j, edge); soft(x + i + 1, y + j, edge); soft(x + i, y + j - 1, edge); soft(x + i, y + j + 1, edge); }
      }
    });
  };
  const KIND = [convex, null, ellipsoid, capsule];

  const OX = 40, OY = 40, K = 0.86;
  const sea = ramp("0f2a6c 1a46a8 2a6cd8 44a0f0 8cd4ff"), land = ramp("155a34 1f7a3c 35a044 5cc450 9ae470");
  const cloud = ramp("7ca0d8 a8c8f0 d4e8fc f4fbff ffffff"), hull = ramp("5a5e86 8a90b4 bcc4e0 e4e9fa ffffff");
  const foil = ramp("8a4a0c c47814 f4ac20 ffd648 fff29a"), wing = ramp("141a5c 23329c 3458d4 5a8cf4 9cc4ff");
  const air = hex("#a4e8ff"), path = hex("#ffffff"), pathEdge = hex("#5a6cb8"), grid = hex("#9cc4ff");
  const R = 15, ORB = 22.5;
  // 大陸：経度・緯度・大きさ
  const lands = [[0.2, 0.55, 0.55], [0.75, 0.3, 0.42], [0.5, -0.35, 0.36], [2.4, 0.15, 0.62], [2.9, -0.45, 0.4], [4.4, 0.5, 0.52], [5.0, 0.0, 0.34], [4.2, -0.8, 0.42]];
  function scene(t) {
    const a = t / N * TAU;
    G.lined(() => G.ell([0, 0, 0], R, R, R, sea, (x, y, z, n) => {
      if (0.612 * n[0] + 0.612 * n[1] + 0.5 * n[2] < 0.26) return air;
      const lat = Math.asin(Math.max(-1, Math.min(1, n[2]))), lon = Math.atan2(n[1], n[0]) - a;
      const c = Math.cos(lat);
      if (Math.abs(lat) > 1.12) return cloud;
      const cl = Math.sin((lon - a) * 3 + lat * 5) + Math.sin(lat * 11 + (lon - a) * 2);
      if (cl > 1.55) return cloud;
      for (const [lo, la, size] of lands) {
        const d = Math.acos(Math.max(-1, Math.min(1, Math.sin(lat) * Math.sin(la) + c * Math.cos(la) * Math.cos(lon - lo))));
        if (d < size + 0.13 * Math.sin(lon * 7 + lat * 9) + 0.06 * Math.sin(lat * 17)) return land;
      }
    }, 0.982));
    // 斜めに傾いた楕円軌道（手前は地球の前、奥は後ろを通る）
    const tilt = 0.5, ux = 0.707 * Math.cos(tilt), uy = -0.707 * Math.cos(tilt), uz = Math.sin(tilt);
    const orbit = g => [ux * Math.cos(g) * ORB + 0.707 * Math.sin(g) * ORB, uy * Math.cos(g) * ORB + 0.707 * Math.sin(g) * ORB, uz * Math.cos(g) * ORB];
    const pts = [];
    for (let i = 0; i <= 72; i++) pts.push(orbit(i / 72 * TAU));
    G.stroke(pts, path, 1, pathEdge, 0.5);
    const now = a + 0.9, p = orbit(now);
    const tail = [];
    for (let i = 3; i <= 11; i++) tail.push(orbit(now - i * 0.055));
    G.stroke(tail, air, 2, pathEdge, 0.5);
    // 衛星：金色の胴体、青い太陽電池の翼、パラボラと細いアンテナ
    G.turn(G.rot(0, 0, 1, -TAU / 8), [0, 0, 0], p, () => {
      G.lined(() => G.cap([-6.5, 0, 0], [6.5, 0, 0], 0.7, 0.7, hull));
      for (const s of [-1, 1]) {
        G.lined(() => G.box(s * 6.2, 0, 0, 2.7, 0.8, 3.1, wing, (x, y, z) => {
          if (Math.abs(x - s * 6.2) < 0.45 || Math.abs(z) < 0.45) return grid;
        }));
      }
      G.lined(() => G.box(0, 0, 0, 2.8, 2.8, 3.2, foil, (x, y, z) => {
        if (z > 1.6 && z < 3.15) return hull;
      }));
      G.lined(() => G.ell([0, 1, 4.8], 2.6, 2.6, 1.3, hull));
      G.stroke([[0, 0, 5.5], [0, 0, 8.4]], hull[3], 1, pathEdge, 3);
    });
    const s = G.at([p[0], p[1], p[2] + 8.4]);
    if (t % 12 < 6) G.puff(s[0], s[1] - 1, 1, hex("#ff9480"), hex("#a01a34"));
    G.twinkle(t, 2, 14, 16, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 16, 67, 60, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 28, 62, 13, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 40, 17, 63, hex("#ff9ccc"), hex("#a83c74"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_rocket_orbit_iso;
}
]);
