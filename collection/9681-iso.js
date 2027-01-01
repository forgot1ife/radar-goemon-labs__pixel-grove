window.pixelBatch("9681-iso",[
function(){
const play_billiard_8ball_iso = (() => {
  // ビリヤードの黒球　12fps・48コマ（2:1アイソメ立体）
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
  const KIND = [null, null, ellipsoid];

  const OX = 40, OY = 65, K = 1;
  const black = ramp("0b0712 140f21 201934 31284c 493d6c"), pearl = ramp("8d86ab b9b4d0 dddbea f4f3fa ffffff");
  const edge = hex("#6a618c"), sheen = hex("#a9a0d8"), bounce = hex("#6d63a0"), band = hex("#7f74b4"), cool = hex("#2c6fb0");
  function scene(t) {
    const a = t / N * TAU, R = 21, k = 3 * Math.sin(a);
    const sweep = -1.5 + Math.max(0, Math.min(1, (t - 14) / 26)) * 3;
    G.shadow(OX + 1.414 * k, OY + 1, 22, 6.5);
    // 画面の横へ転がるので、視線の向きを軸に球ごと回す
    G.turn(G.rot(0.707, 0.707, 0, k * 0.13), [0, 0, R], [0.707 * k, -0.707 * k, 0], () => {
      G.ell([0, 0, R], R, R, R, black, (x, y, z, n) => {
        const spot = (x * 0.806 + y * 0.53 + (z - R) * 0.262) / R;
        const gl = 0.177 * n[0] + 0.663 * n[1] + 0.727 * n[2];
        if (gl > 0.978) return WHITE;
        if (spot > 0.9) return pearl;
        if (spot > 0.868) return edge;
        if (gl > 0.945) return sheen;
        if (0.612 * n[0] + 0.612 * n[1] + 0.5 * n[2] < 0.46 && n[0] > n[1] + 0.15 && n[2] < 0.25) return bounce;
        if (n[2] > 0.1 && Math.abs(n[0] * 0.6 - n[1] * 0.6 + n[2] * 0.5 - sweep) < 0.055) return black[4];
      });
    });
    // 左上の映り込みは光源に合わせて少しずつ滑る
    const d = 0.12 * Math.cos(a), arc = [], arc2 = [];
    for (let i = 0; i <= 8; i++) {
      const g = 2.35 + d + i * 0.11;
      const u = Math.cos(g) * 0.76, w = Math.sin(g) * 0.76, v = Math.sqrt(1 - u * u - w * w);
      const p = q => [0.707 * k - 0.707 * k * 0 + R * (0.707 * u + 0.612 * v - 0.354 * w) * q, -0.707 * k + R * (-0.707 * u + 0.612 * v - 0.354 * w) * q, R + R * (0.866 * w + 0.5 * v) * q];
      if (i > 0 && i < 7) arc.push(p(1.01));
      if (i > 2 && i < 6) arc2.push(p(0.9));
    }
    G.stroke(arc, hex("#e9e6ff"), 2, 0, 6);
    G.stroke(arc2, band, 1, 0, 8);
    G.twinkle(t, 30, 65 + k, 15, hex("#cfe9ff"), cool, true);
    G.twinkle(t, 4, 13, 51, hex("#cfe9ff"), cool);
    G.twinkle(t, 19, 16, 16, sheen, cool);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_billiard_8ball_iso;
},
function(){
const play_pinball_bumper_iso = (() => {
  // ピンボールバンパー　12fps・48コマ（2:1アイソメ立体）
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
  const KIND = [null, frustum, ellipsoid];

  const OX = 40, OY = 60, K = 1;
  const silver = ramp("4a4c72 6a6e98 9a9fc4 c8cde6 f0f2fc"), red = ramp("5a0c22 8d1630 c92838 f24a48 ff9480");
  const hotRed = ramp("a81c30 ee3b40 ff7a62 ffb09a ffe0d0"), yellow = ramp("b85a10 e88a18 ffbc28 ffdd48 fff29a");
  const hotYellow = ramp("f0a020 ffd23c ffec70 fff8b8 ffffff"), steel = ramp("353860 545887 8a90bc c4cbe8 f4f6ff");
  const lampOn = hex("#fff3a0"), lampOff = hex("#b4601c"), glow = hex("#ffd75a"), dim = hex("#5d4a78"), deep = hex("#7a1020");
  function scene(t) {
    const since = Math.min((t - 12 + N) % N, (t - 36 + N) % N), hot = since < 7;
    const push = since < 3 ? -2 : since < 5 ? -1 : 0;
    G.shadow(OX, OY + 2, 28, 13);
    G.cyl(0, 0, 0, 3.5, 19, 18, silver);
    G.cyl(0, 0, 3.5, 4.5, 15.5, 15.5, silver, (x, y, z, n) => n[2] > 0.9 ? (hot ? glow : dim) : undefined);
    G.cyl(0, 0, 4, 13, 11.5, 11.5, red, (x, y, z) => {
      const k = Math.floor((Math.atan2(y, x) + Math.PI) / (Math.PI / 8));
      if (z > 6 && z < 11 && k % 2 === 0) return hot || (k / 2 + Math.floor(t / 6)) % 2 === 0 ? lampOn : lampOff;
    });
    G.group(() => G.cyl(0, 0, 11.5 + push, 14 + push, 13.5, 15.5, silver), true);
    G.lined(() => G.cyl(0, 0, 14 + push, 19 + push, 16.5, 16.5, hot ? hotRed : red, (x, y, z, n) => {
      if (n[2] < 0.9) return z > 17.5 + push ? (hot ? hotYellow : silver) : undefined;
      const r = Math.hypot(x, y), g = (Math.atan2(y, x) / TAU * 8 + 8) % 1;
      if (r > 12 && r < 15.2 && g > 0.3 && g < 0.7) return hot || (Math.floor(Math.atan2(y, x) / TAU * 8 + 8) + Math.floor(t / 4)) % 2 === 0 ? lampOn : lampOff;
      if (r < 11.5) return deep;
    }));
    G.lined(() => G.ell([0, 0, 19 + push], 10.5, 10.5, 6.5, hot ? hotYellow : yellow, (x, y) => {
      // 天面の星（画面で正立する向き）
      const u = (x - y) * 0.707, v = -(x + y - 4) * 0.707;
      const r = Math.hypot(u, v), g = Math.abs(((Math.atan2(u, v) / TAU * 5 + 10.5) % 1) - 0.5) * TAU / 5;
      const c = Math.cos(TAU / 10), s = Math.sin(TAU / 10);
      const inside = (R1, R2) => (R2 * c - R1) * (r * Math.sin(g)) - R2 * s * (r * Math.cos(g) - R1) > 0;
      if (inside(6.2, 2.8)) return hot ? WHITE : red;
      if (inside(8.2, 4.1)) return deep;
    }, 0.975, 1));
    // 銀玉：左右の側面で交互に弾かれ、後ろの高い弧と前の低い弧を回る
    const L = [-5, 20.8, 16], Rr = [20.8, -5, 16];
    const where = f => {
      const s = ((f % N) + N) % N;
      const back = s >= 12 && s < 36, u = back ? (s - 12) / 24 : ((s - 36 + N) % N) / 24;
      const a = back ? L : Rr, b = back ? Rr : L, m = back ? [-31, -31, 36] : [25, 25, 0];
      return [0, 1, 2].map(i => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * m[i] + u * u * b[i]);
    };
    const trail = [];
    for (let lag = 2; lag <= Math.min(6, since); lag++) trail.push(where(t - lag));
    if (trail.length > 1) G.stroke(trail, hex("#aab4e4"), 2, hex("#6a70a8"), 6);
    const b = where(t);
    G.lined(() => G.ell(b, 5.4, 5.4, 5.4, steel, null, 0.93));
    if (hot) {
      const c = G.at(since === (t - 12 + N) % N ? [-4, 16, 17] : [16, -4, 17]);
      if (since < 5) G.spark(c[0], c[1], 5 - since, hex("#ffe45c"), hex("#b8561c"));
      const out = 1 + since;
      for (const [x, y, dx, dy] of [[13, 33, -1, -0.5], [13, 45, -1, 0.4], [66, 33, 1, -0.5], [66, 45, 1, 0.4], [28, 22, -0.4, -1], [52, 22, 0.4, -1]]) {
        G.spark(x + dx * out, y + dy * out, since < 4 ? 2 : 1, hex("#ffd23c"), hex("#8a3a14"));
      }
    }
    G.twinkle(t, 2, 68, 15, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 26, 12, 17, hex("#ff9ccc"), hex("#8c1d54"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_pinball_bumper_iso;
},
function(){
const play_gachapon_capsule_iso = (() => {
  // カプセルトイ玉　12fps・48コマ（2:1アイソメ立体）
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
  let solids = [], glasses = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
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
    solids = []; glasses = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (const p of glasses) each(p, glassPixel);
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
  // 透ける部品：縁と映り込みを描き、奥にある物にはうっすら色を重ねる（出力は不透明）
  function glassPixel(p, i, d) {
    const nv = 0.612 * hn[0] + 0.612 * hn[1] + 0.5 * hn[2];
    const g = p.mat, a = col[i];
    let c = a || g.fill;
    if (nv < g.edge) c = g.rim;
    else if (0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > g.shine) c = WHITE;
    else if (a) {
      const b = g.fill, k = g.mix, j = 1 - k;
      c = (0xff000000 | (((a >> 16 & 255) * j + (b >> 16 & 255) * k) << 16) | (((a >> 8 & 255) * j + (b >> 8 & 255) * k) << 8) | ((a & 255) * j + (b & 255) * k)) >>> 0;
    }
    if (!a) { dep[i] = d; oid[i] = p.id; low[i] = g.rim; }
    col[i] = c;
  }
  G.glass = function(c, rx, ry, rz, mat, cut) {
    push(glasses, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, null, 0);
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
  const KIND = [null, null, ellipsoid, capsule, sheet];

  const OX = 40, OY = 64, K = 1;
  const pink = ramp("7c0f4c ab1a63 dc2f7e fb4f98 ff8fc0"), band = ramp("a8457e d8649c f792c0 ffc4dd fff0f6");
  const clear = { edge: 0.36, rim: hex("#86bce6"), shine: 0.988, fill: hex("#d8f1ff"), mix: 0.2 };
  const starTop = hex("#fffbc4"), starMid = hex("#ffdf3a"), starLit = hex("#fff36e"), starLow = hex("#ffb81e"), starSide = hex("#c8780c"), ink = hex("#4a1c18"), blush = hex("#ff8a5c");
  // 頂点が上を向く五角の星の内側か
  function inStar(u, v, R1, R2) {
    const r = Math.hypot(u, v), g = Math.abs(((Math.atan2(u, v) / TAU * 5 + 10.5) % 1) - 0.5) * TAU / 5;
    const c = Math.cos(TAU / 10), s = Math.sin(TAU / 10);
    return (R2 * c - R1) * (r * Math.sin(g)) - R2 * s * (r * Math.cos(g) - R1) > 0;
  }
  function scene(t) {
    const a = t / N * TAU, R = 21, tilt = 0.24 * Math.sin(a), k = tilt * 12;
    const turn = G.rot(0.707, 0.707, 0, tilt), move = [0.707 * k, -0.707 * k, 0], lit = t % 24 >= 8 && t % 24 < 16;
    G.shadow(OX + 1.414 * k, OY + 2, 21, 6);
    G.turn(turn, [0, 0, R], move, () => {
      G.ell([0, 0, R], R, R, R, pink, null, 0, -1);
      // 合わせ目の帯
      const ring = [];
      for (let i = 0; i <= 28; i++) ring.push([Math.cos(i / 28 * TAU) * (R - 0.2), Math.sin(i / 28 * TAU) * (R - 0.2), R]);
      G.lined(() => G.chain(ring, 1.7, band));
      const bob = 1.2 * Math.sin(a * 2);
      for (const back of [1, 0]) {
        const d = back ? -2.2 : 1;
        G.face([0.707 * d, 0.707 * d, R + 3.5 + bob], [0.707, -0.707, 0], [0, 0, 1], (u, v) => {
          const w = v * 1.1;
          if (!inStar(u, w, 12.5, 6.3)) return null;
          if (back) return starSide;
          return w > 4 ? starTop : w > -3 ? (lit ? starLit : starMid) : starLow;
        }, 14);
      }
      G.stamp([0.8, 0.8, R + 3 + bob], ["wK...wK", "KK...KK", "p.K.K.p", "...K..."], { w: WHITE, K: ink, p: blush }, 6);
      G.glass([0, 0, R], R, R, R, clear, 1);
      const shine = [], shine2 = [];
      for (let i = 0; i <= 10; i++) {
        const g = 1.9 + i * 0.1, u = Math.cos(g) * 0.78, w = Math.sin(g) * 0.78, v = Math.sqrt(1 - u * u - w * w);
        const p = [R * (0.707 * u + 0.612 * v - 0.354 * w), R * (-0.707 * u + 0.612 * v - 0.354 * w), R + R * (0.866 * w + 0.5 * v)];
        if (i < 7) shine.push(p); else if (i > 7) shine2.push(p);
      }
      G.stroke(shine, WHITE, 2, 0, 8);
      G.stroke(shine2, WHITE, 2, 0, 8);
    });
    const c = G.at([move[0], move[1], R + 4]);
    G.twinkle(t, 8, c[0] + 15, c[1] - 9, hex("#fff06a"), hex("#c8741c"));
    G.twinkle(t, 32, c[0] - 16, c[1] - 2, hex("#fff06a"), hex("#c8741c"));
    G.twinkle(t, 0, 66, 15, hex("#ff9ccc"), hex("#a83c74"), true);
    G.twinkle(t, 22, 13, 19, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_gachapon_capsule_iso;
},
function(){
const play_confetti_popper_iso = (() => {
  // パーティーくす玉　12fps・48コマ（2:1アイソメ立体）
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
  const KIND = [null, frustum, ellipsoid];

  const OX = 38, OY = 59, K = 0.88;
  const red = ramp("6a0c2c a01838 d82c44 f8545a ff948c"), gold = ramp("8a4a0c c47814 f4ac20 ffd648 fff29a");
  const dark = hex("#3a0a22"), inner = hex("#66143a"), cord = hex("#fff4e0"), cordEdge = hex("#8a5a50");
  const paper = [["#ffe04a", "#a8641c"], ["#4ad0ff", "#1e5c9c"], ["#7ce85c", "#2a7a3a"], ["#ff7ac8", "#9c2470"], ["#b48cff", "#54329c"]].map(c => c.map(hex));
  function scene(t) {
    const beat = t % 24, kick = beat < 3 ? 3 - beat : 0;
    // 筒の軸（右上向き）と、筒先の位置
    const ax = [0.5, -0.5, 0.707];
    const tip = [-12 - ax[0] * kick, 14 - ax[1] * kick, -ax[2] * kick];
    const at = s => [tip[0] + ax[0] * s, tip[1] + ax[1] * s, tip[2] + ax[2] * s];
    const mouth = at(27);
    const string = [];
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      string.push([tip[0] - 1 + s * 5 + Math.sin(s * 9 + t / N * TAU * 2) * 1.6 * s, tip[1] + 1 + s * 7, tip[2] - s * 5]);
    }
    G.stroke(string, cord, 1, cordEdge);
    G.turn(G.rot(0.707, 0.707, 0, Math.PI / 4), [0, 0, 0], tip, () => {
      G.cyl(0, 0, 0, 27, 1.6, 12, red, (x, y, z, n) => {
        const r = Math.hypot(x, y);
        if (z > 26.9) return r < 6 ? dark : r < 9.4 ? inner : gold;
        if (z > 23.5) return gold;
        if ((Math.atan2(y, x) / TAU * 3 + z / 13 + 3) % 1 < 0.3) return gold;
      });
    });
    G.ell(tip, 2.8, 2.8, 2.8, gold);
    const R = [0.707, -0.707, 0];
    // 紙テープ：破裂のたびに勢いよく伸び、波打つ
    const grow = 1 - Math.pow(1 - Math.min(1, ((t + 7) % 24) / 9), 2), len = 0.66 + 0.34 * grow;
    [[104, 23], [76, 25], [50, 27], [23, 24], [-6, 19]].forEach(([deg, L], k) => {
      const g = deg * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), pts = [];
      for (let i = 0; i <= 22; i++) {
        const q = i / 22, d = L * len * q, w = Math.sin(q * 11 - t / N * TAU * 4 + k * 1.7) * 2.6 * q, fall = 7 * q * q * (k === 0 ? 0.5 : 1);
        pts.push([mouth[0] + R[0] * (c * d - s * w) + 0.35 * k * q, mouth[1] + R[1] * (c * d - s * w) + 0.35 * k * q, mouth[2] + s * d + c * w - fall]);
      }
      G.stroke(pts, paper[k][0], 2, paper[k][1], 30);
    });
    // 紙吹雪
    for (let k = 0; k < 16; k++) {
      const u = ((t / 24 + k * 0.381) % 1), g = (-18 + (k * 53) % 140) * Math.PI / 180;
      const d = 8 + 22 * (1 - (1 - u) * (1 - u)), fall = 11 * u * u;
      const p = [mouth[0] + R[0] * Math.cos(g) * d, mouth[1] + R[1] * Math.cos(g) * d, mouth[2] + Math.sin(g) * d - fall];
      if (u > 0.9) continue;
      const flip = u * 14 + k, c = paper[(k * 2) % 5];
      G.stroke([p, [p[0] + Math.cos(flip), p[1] - Math.cos(flip), p[2] + Math.sin(flip)]], c[0], 2, c[1], 40);
    }
    const m = G.at(mouth);
    if (beat < 6) G.spark(m[0] + 3, m[1] - 3, [3, 5, 6, 5, 3, 2][beat], hex("#ffe45c"), hex("#c8641c"));
    for (const [x, y, lag] of [[20, 22, 2], [61, 14, 9], [68, 57, 15], [43, 12, 19]]) {
      const u = (t + lag * 2) % 24;
      G.spark(x, y - Math.round(u / 8), u < 14 ? 2 + (u > 3 && u < 10 ? 2 : 0) : 1, hex("#ffd648"), hex("#9c5a14"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_confetti_popper_iso;
},
function(){
const med_hospital_bed_iso = (() => {
  // 病院の白いベッド　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 57, K = 0.89;
  const steel = ramp("4a4e76 70769f a2a9cc d3daee ffffff"), linen = ramp("9a98c0 bfc0de dfe1f2 f4f5ff ffffff");
  const blue = ramp("27508e 356cb0 4f94dc 76b8f0 a8d8ff"), aqua = ramp("5b87c4 7fb0e0 a8d8f6 cfeefe eefaff");
  const tire = ramp("201c38 332e50 4a466c 6a668c 8a86a8"), cross = hex("#e8343f"), stitch = hex("#3f7cc4");
  function scene(t) {
    const a = t / 24 * TAU;
    G.shadow(OX, OY + 1, 25, 10);
    const post = (x, y, z, knob) => {
      G.group(() => {
        G.cap([x, y, 5], [x, y, z], 1.5, 1.5, steel);
        if (knob) G.ell([x, y, z + 1], 2.1, 2.1, 1.8, steel, null, 0.95);
      }, true);
      G.lined(() => G.ell([x, y, 2.6], 2.6, 2.6, 2.6, tire));
    };
    const rail = (p, q, r) => G.lined(() => G.cap(p, q, r, r, steel));
    // 頭側の柵と赤十字の札
    post(-21, -12, 27, true);
    rail([-21, -12, 27], [-21, 12, 27], 1.3);
    rail([-21, -12, 20], [-21, 12, 20], 0.9);
    for (const y of [-7, 7]) rail([-21, y, 12], [-21, y, 27], 0.8);
    G.lined(() => G.box(-21, 0, 23.5, 0.8, 6, 5.2, linen, (x, y, z) => {
      const u = Math.abs(y), v = Math.abs(z - 23.6);
      if ((u < 1.5 && v < 4.2) || (u < 4.4 && v < 1.4)) return cross;
    }));
    post(-21, 12, 27, true);
    G.box(0, 0, 10.5, 21.5, 12.5, 1.8, steel);
    G.lined(() => G.box(0, 0, 14.6, 20, 11.4, 2.5, linen, (x, y, z, n) => {
      if (n[2] < 0.5 && z < 13.4) return linen[1];
    }));
    // 奥側の手すり
    for (const x of [-9, -3, 3]) rail([x, -12.2, 12], [x, -12.2, 23.5], 0.8);
    rail([-9, -12.2, 23.5], [3, -12.2, 23.5], 1.1);
    G.lined(() => G.ell([-13.5, -0.5, 18.4], 5.6, 8.6, 3, aqua, null, 0.985));
    // 掛け布団：短冊を並べて、波の傾きがそのまま陰影になるようにする
    const top = x => 19.4 + 1.1 * Math.sin(x * 0.42 - a) + 0.7 * Math.exp(-Math.pow((x - 6) / 9, 2));
    const hem = x => 11.6 + 1.1 * Math.sin(x * 0.55 - a + 1.4);
    G.group(() => {
      for (let x = -4; x < 19.4; x += 1.95) {
        const e = x + 1.95;
        G.prism([[x, hem(x)], [e, hem(e)], [e, top(e)], [x, top(x)]], -11.8, 12.8, blue, (px, py, pz) => {
          if (pz < hem(px) + 1.6 && py > 12) return aqua;
          if (py > 12 && Math.abs(pz - 15.6 - 0.6 * Math.sin(px * 0.42 - a)) < 0.55) return stitch;
          if (Math.abs(py - 2) < 0.6 && pz > 17) return aqua;
        });
      }
    }, true);
    G.lined(() => G.prism([[-7.5, 13], [-4, 13], [-4, top(-4) + 1], [-7.5, top(-4) + 0.6]], -11.8, 13.2, linen));
    post(21, -12, 21, true);
    for (const y of [-6, 0, 6]) rail([21, y, 11], [21, y, 21], 0.8);
    rail([21, -12, 21], [21, 12, 21], 1.3);
    post(21, 12, 21, true);
    G.twinkle(t, 3, 59, 19, hex("#ffe45c"), hex("#c8741c"), true);
    G.twinkle(t, 19, 45, 12, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 34, 67, 34, hex("#ff9ccc"), hex("#a83c74"));
    G.twinkle(t, 27, 14, 58, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_hospital_bed_iso;
},
function(){
const med_tablet_sheet_iso = (() => {
  // 錠剤のアルミシート　12fps・48コマ（2:1アイソメ立体）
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
  let solids = [], glasses = [], under = [], over = [], M = null, T = null, nid = 0, gid = 0, strong = 0;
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
    solids = []; glasses = []; under = []; over = []; M = null; T = null; nid = 0; gid = 0; strong = 0;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    scene(t);
    // 手前の立体から描くと、隠れる部分の計算を省ける
    solids.sort((a, b) => b.far - a.far);
    for (const p of solids) each(p, solidPixel);
    for (const p of glasses) each(p, glassPixel);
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
  // 透ける部品：縁と映り込みを描き、奥にある物にはうっすら色を重ねる（出力は不透明）
  function glassPixel(p, i, d) {
    const nv = 0.612 * hn[0] + 0.612 * hn[1] + 0.5 * hn[2];
    const g = p.mat, a = col[i];
    let c = a || g.fill;
    if (nv < g.edge) c = g.rim;
    else if (0.177 * hn[0] + 0.663 * hn[1] + 0.727 * hn[2] > g.shine) c = WHITE;
    else if (a) {
      const b = g.fill, k = g.mix, j = 1 - k;
      c = (0xff000000 | (((a >> 16 & 255) * j + (b >> 16 & 255) * k) << 16) | (((a >> 8 & 255) * j + (b >> 8 & 255) * k) << 8) | ((a & 255) * j + (b & 255) * k)) >>> 0;
    }
    if (!a) { dep[i] = d; oid[i] = p.id; low[i] = g.rim; }
    col[i] = c;
  }
  G.glass = function(c, rx, ry, rz, mat, cut) {
    push(glasses, { k: 2, M, T, c, e: [rx, ry, rz], cut: cut || 0 }, wp(c), Math.max(rx, ry, rz), mat, null, 0);
  };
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
  // pts は xy 面の凸多角形。z0 から z1 まで立ち上げた板
  G.plate = function(pts, z0, z1, mat, pat, spec) {
    let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    const s = area > 0 ? 1 : -1, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1, a = s * ey / l, b = -s * ex / l;
      pl.push(a, b, 0, a * p[0] + b * p[1]);
    }
    push(solids, { k: 0, M, T, pl }, wp([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat, spec,
      pts.flatMap(q => [wp([q[0], q[1], z0]), wp([q[0], q[1], z1])]));
  };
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
  const KIND = [convex, frustum, ellipsoid];

  const OX = 40, OY = 45, K = 1;
  const foil = ramp("484c74 646a92 858cb4 aab2d4 dde2f6"), pill = ramp("8f8db4 bdbcd8 e2e2f2 fbfbff ffffff");
  const dome = { edge: 0.38, rim: hex("#9aa6d0"), shine: 0.968, fill: hex("#e6eeff"), mix: 0.14 };
  const score = hex("#7f85ad"), emboss = hex("#e4e9fa"), flashA = hex("#ffffff"), flashB = hex("#eef2ff"), holeA = hex("#4e527a"), holeB = hex("#6a648c"), torn = hex("#f4f6ff"), tornEdge = hex("#6a70a0");
  // 角を落とした長方形
  function rounded(a, b, r) {
    const p = [];
    for (const [cx, cy, g] of [[a - r, b - r, 0], [r - a, b - r, 1], [r - a, r - b, 2], [a - r, r - b, 3]]) {
      for (let i = 0; i <= 3; i++) { const w = (g + i / 3) * TAU / 4; p.push([cx + Math.cos(w) * r, cy + Math.sin(w) * r]); }
    }
    return p;
  }
  function scene(t) {
    const lift = t < 12 ? 0 : t < 18 ? Math.sin((t - 12) / 6 * TAU / 4) * 11 : t < 28 ? 11 + Math.sin((t - 18) / 10 * TAU) * 0.8 : t < 36 ? 11 * Math.cos((t - 28) / 8 * TAU / 4) : 0;
    const out = lift > 0.8, sweep = -34 + ((t + 8) % N) * 2.6;
    const rows = [-12.8, 0, 12.8], cols = [-6.5, 6.5];
    // 奥を少し持ち上げて、錠剤の並びが見えるように傾ける
    G.turn(G.rot(0.707, -0.707, 0, -0.24), [0, 0, 0], [0, 0, 0], () => {
      G.lined(() => G.plate(rounded(13.8, 20.6, 3.5), 0, 2.6, foil, (x, y, z, n) => {
        if (n[2] < 0.8) return;
        const d = x + y * 0.45 - sweep;
        if (d > -2.2 && d < 1.2) return flashA;
        if (d >= 1.2 && d < 3) return flashB;
        if ((Math.abs(x) < 0.55 || Math.abs(Math.abs(y) - 6.4) < 0.55) && Math.floor((x + y + 60) / 1.8) % 2 === 0) return score;
        if (Math.abs(x) > 12.3 || Math.abs(y) > 19.1) return emboss;
      }));
      for (const x of cols) for (const y of rows) {
        const pop = x > 0 && y > 0, h = pop ? lift : 0;
        G.lined(() => G.cyl(x, y, 2.4, 3.4, 5.9, 5.4, foil, pop && out ? (px, py) => {
          const r = Math.hypot(px - x, py - y);
          if (r < 3.4) return holeA;
          if (r < 4.6) return holeB;
        } : undefined));
        // 平たい丸錠：側面の厚みと、ゆるく丸い天面、中央の割線
        G.group(() => {
          const face = (px, py, pz, n) => {
            if (n[2] > 0.6 && Math.abs((px - x) - (py - y)) < 0.62) return pill[1];
            if (n[2] > 0.6) return pill[Math.abs(px - x + 1.6) < 1.5 && Math.abs(py - y - 0.4) < 1.5 ? 4 : 3];
          };
          G.cyl(x, y, 3.4 + h, 5.2 + h, 4.5, 4.5, pill, face);
          G.ell([x, y, 5.2 + h], 4.5, 4.5, 0.9, pill, face, 0, 1);
        }, true);
        if (!(pop && out)) G.glass([x, y, 3.4], 5.6, 5.6, 3.5, dome, 1);
      }
      if (out) {
        // 破れたアルミのめくれ
        for (const [dx, dy] of [[-5.4, 1.5], [1, 5.6], [5, -2.5]]) {
          G.stroke([[6.5 + dx * 0.7, 12.8 + dy * 0.7, 3.6], [6.5 + dx * 1.1, 12.8 + dy * 1.1, 5.4]], torn, 1, tornEdge, 20);
        }
      }
    });
    if (t >= 12 && t < 19) {
      const s = t - 12, x = OX - 6, y = OY + 12;
      for (const [dx, dy] of [[-1, -0.2], [-0.8, -0.9], [0.9, 0.4], [0.3, 1], [1, -0.5]]) G.spark(x + dx * (9 + s), y + dy * (7 + s * 0.8), s < 4 ? 2 : 1, hex("#ffe45c"), hex("#b8641c"));
    }
    G.twinkle(t, 34, 66, 20, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 2, 14, 56, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 24, 16, 22, hex("#ff9ccc"), hex("#a83c74"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_tablet_sheet_iso;
},
function(){
const med_gauze_roll_iso = (() => {
  // 白い包帯ロール　12fps・48コマ（2:1アイソメ立体）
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
  const KIND = [convex, frustum];

  const OX = 40, OY = 55, K = 1;
  const cloth = ramp("8e8cb8 b4b4d6 d8d9ee f2f3fd ffffff"), weave = ramp("8280ac a6a6ca c8c9e2 e4e5f4 f6f7ff");
  const spiral = hex("#a3a2c8"), spiralLit = hex("#c4c4e0"), core = hex("#4c466c"), coreRim = hex("#8a86ac"), fray = hex("#b4b4d6");
  function scene(t) {
    const a = t / N * TAU, R = 14.5, cx = -9;
    G.shadow(OX + 2, OY + 3, 29, 9);
    // ロール本体：軸を手前向き（y 軸）に寝かせる
    G.turn(G.rot(1, 0, 0, -TAU / 4), [0, 0, 0], [cx, 0, R], () => {
      G.lined(() => G.cyl(0, 0, -11, 11, R, R, cloth, (x, y, z, n) => {
        const r = Math.hypot(x, y), g = Math.atan2(-y, x);
        if (Math.abs(z) > 10.9) {
          if (r < 3) return core;
          if (r < 4.6) return coreRim;
          const k = ((r - g / TAU * 3.3) / 3.3 + 10) % 1;
          if (k < 0.24) return spiral;
          if (k < 0.4) return spiralLit;
          return cloth[3];
        }
        if (Math.abs(Math.abs(z) - 8.2) < 0.55) return weave;
        if ((Math.floor(z * 0.75 + 20) + Math.floor(g * R * 0.42 + 40)) % 4 === 0) return weave;
      }));
    });
    // ほどけた帯：先へ行くほど持ち上がって揺れる
    const n = 11, end = 22;
    const z = s => 0.2 + s * s * (4.5 + 3.2 * Math.sin(a * 2 - s * 3.2));
    const half = s => 10.6 + 2.4 * s * s;
    G.group(() => {
      for (let i = 0; i < n; i++) {
        const s = i / n, e = (i + 1) / n, x0 = cx + (end - cx) * s, x1 = cx + (end - cx) * e, w = half(e);
        G.prism([[x0, z(s)], [x1, z(e)], [x1, z(e) + 1.5], [x0, z(s) + 1.5]], -w, w, cloth, (x, y) => {
          const d = Math.abs(y);
          if (i === n - 1 && x > x1 - 1.6 && Math.floor((y + 30) / 1.7) % 2 === 0) return fray;
          if (Math.abs(d - w + 2.6) < 0.55) return weave;
          if ((Math.floor(x * 0.75 + 40) + Math.floor(y * 0.75 + 40)) % 4 === 0) return weave;
        });
      }
    }, true);
    // 先端のほつれ糸
    for (const y of [-9, -3, 4, 10]) {
      G.stroke([[end, y, z(1) + 0.8], [end + 2.6, y + Math.sin(a * 2 + y) * 1.2, z(1) + 0.4 + Math.sin(a * 2 + y * 0.6)]], cloth[3], 1, hex("#6a648c"), 3);
    }
    G.twinkle(t, 4, 20, 13, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 18, 60, 22, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 32, 46, 14, hex("#ff9ccc"), hex("#a83c74"));
    G.twinkle(t, 26, 9, 57, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_gauze_roll_iso;
},
function(){
const med_hot_water_bottle_iso = (() => {
  // 赤い湯たんぽ　12fps・48コマ（2:1アイソメ立体）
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
  const KIND = [convex, frustum];

  const OX = 40, OY = 65, K = 0.91;
  const red = ramp("6a0c24 9c1830 cc2c3c ee484c ff8078"), knit = ramp("520a22 7a1028 a42034 c8343e ee6a66");
  const bead = ramp("6a0c24 a01c34 e03c46 ff6a68 ffa49c"), cap = ramp("1c1430 342648 4c3a62 6c5684 9a86ae");
  const gold = ramp("8a4a0c c47814 f4ac20 ffd648 fff29a");
  const warm = hex("#fff2d8"), warmEdge = hex("#e8924a");
  const outline = [[-11, 0], [11, 0], [16.5, 2], [19, 6.5], [19.5, 14], [19.5, 24], [18, 30], [14, 33.5], [7, 36], [-7, 36], [-14, 33.5], [-18, 30], [-19.5, 24], [-19.5, 14], [-19, 6.5], [-16.5, 2]];
  function scene(t) {
    const a = t / N * TAU, sway = 0.07 * Math.sin(a * 2);
    // 正面を左手前へ向け、体全体を左右にゆらす
    const m = G.mul(G.rot(0, 0, 1, -0.56), G.rot(0, 1, 0, sway));
    G.shadow(OX + 1, OY + 1, 25, 8);
    const soften = (x, z, n, depth) => {
      const u = x / 19.5, w = (z - 18) / 18.5, q = Math.sqrt(Math.sqrt(u * u * u * u + w * w * w * w));
      const k = Math.max(0, q - 0.5) * 2.1 * depth;
      if (k > 0) {
        const ox = u / q * k, oz = w / q * k;
        let nx = n[0] + m[0] * ox + m[2] * oz, ny = n[1] + m[3] * ox + m[5] * oz, nz = n[2] + m[6] * ox + m[8] * oz;
        const l = Math.hypot(nx, ny, nz);
        n[0] = nx / l; n[1] = ny / l; n[2] = nz / l;
      }
    };
    // ニット模様：ひし形の溝と、交点の丸い盛り上がり
    const skin = (x, y, z, n) => {
      const face = n[0] * m[1] + n[1] * m[4] > 0.9;
      soften(x, z, n, face ? 1 : 0.45);
      const p = ((x + z) / 8.5 + 20) % 1, q = ((x - z) / 8.5 + 20) % 1;
      if (Math.abs(x) < 16 && z > 3 && z < 32) {
        if (Math.abs(p - 0.5) < 0.13 && Math.abs(q - 0.5) < 0.13) return bead;
        if (p < 0.14 || q < 0.14) return knit;
      }
    };
    G.turn(m, [0, 0, 0], [0, 0, 0], () => {
      G.group(() => {
        G.prism(outline, -5.5, 4.5, red, skin);
        G.prism(outline.map(p => [p[0] * 0.91, 18 + (p[1] - 18) * 0.91]), 4.4, 6.4, red, skin);
      });
      G.lined(() => G.prism([[-8, -2.6], [8, -2.6], [10, 0.6], [-10, 0.6]], -2, 2.4, knit));
      G.lined(() => G.cyl(0, 0, 35.2, 41, 6.4, 5.2, red));
      G.lined(() => G.cyl(0, 0, 40.4, 42.8, 6.8, 6.8, gold));
      G.lined(() => G.cyl(0, 0, 42.6, 46, 4.6, 4.6, cap, (x, y, z, n) => {
        if (n[2] < 0.5 && Math.floor((Math.atan2(y, x) + 4) * 3.4) % 2 === 0) return cap[1];
      }));
      G.lined(() => G.box(0, 0, 47.4, 6, 1.8, 1.6, cap));
    });
    // ほわほわ昇る温もりの光
    for (const [sx, sy, lag] of [[14, 45, 0], [13, 45, 16], [15, 45, 32], [66, 43, 8], [68, 43, 24], [65, 43, 40]]) {
      const u = ((t + lag) % N) / N, x = sx + Math.round(Math.sin(u * TAU * 2 + lag) * 2.6), y = sy - Math.round(u * 30);
      const r = u < 0.15 ? 1 : u < 0.6 ? 2 : u < 0.85 ? 1 : 0;
      G.puff(x, y, r, warm, warmEdge);
    }
    G.twinkle(t, 6, 21, 16, hex("#ffd648"), hex("#b8641c"));
    G.twinkle(t, 30, 60, 14, hex("#ff9ccc"), hex("#a83c74"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_hot_water_bottle_iso;
},
function(){
const med_cotton_balls_iso = (() => {
  // 医療用脱脂綿皿　12fps・48コマ（2:1アイソメ立体）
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
  G.shadow = function(x, y, rx, ry) {
    const c = hex("#4a3a62");
    under.push(() => {
      for (let j = Math.ceil(y - ry); j <= y + ry; j++) {
        const v = (j - y) / (ry + 0.35), s = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let i = Math.ceil(x - s); i <= x + s; i++) soft(i, j, c);
      }
    });
  };
  const KIND = [null, null, ellipsoid, capsule, sheet];

  const OX = 40, OY = 49, K = 1;
  const steel = ramp("4a4e76 70769f a2a9cc cfd6ec f4f6ff"), floor = ramp("5c628c 7c82ac 9aa0c6 bcc4e2 dfe5f8");
  const cotton = ramp("a39ecb c6c2e4 e2e1f4 f8f8ff ffffff"), fiber = ramp("938ec0 b4b0da d0cfec e8e8fa f6f6ff");
  const A = 23, B = 13.5, C = 10;
  // そら豆形のトレーの輪郭。u は画面の横、v は手前方向
  function rim(g, z) {
    const c = Math.cos(g), u = A * c, v = B * Math.sin(g) - C * c * c + C * 0.45;
    return [(u + v) * 0.7071, (v - u) * 0.7071, z];
  }
  function scene(t) {
    const a = t / N * TAU, sweep = -40 + t * 2.6;
    G.shadow(OX, OY + 3, 31, 12);
    // 底
    G.face([0, 0, 2], [1, 0, 0], [0, 1, 0], (x, y) => {
      const u = (x - y) * 0.7071, v = (x + y) * 0.7071, c = u / A;
      if (Math.abs(c) >= 1) return null;
      const h = B * Math.sqrt(1 - c * c), mid = -C * c * c + C * 0.45;
      if (v < mid - h || v > mid + h) return null;
      const d = u * 0.8 + v * 0.9 - sweep;
      if (d > -1.6 && d < 1.2) return WHITE;
      if (d >= 1.2 && d < 3) return floor[4];
      return v < mid - h * 0.45 ? floor[1] : floor[2];
    }, 32);
    // 側面の板と、丸いふち
    const n = 34, lip = [];
    for (let i = 0; i < n; i++) {
      const p = rim(i / n * TAU, 1), q = rim((i + 1) / n * TAU, 1);
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
      G.group(() => G.face(p, [dx / l, dy / l, 0], [0, 0, 1], (u, v) => {
        if (u < -0.35 || u > l + 0.35 || v < 0 || v > 7) return null;
        return v < 1.6 ? steel[0] : v < 3.4 && i % 9 < 4 ? steel[3] : dx + dy > 0 === false ? steel[2] : steel[1];
      }, 9, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 4]));
    }
    for (let i = 0; i <= n; i++) lip.push(rim(i / n * TAU, 7.6));
    G.lined(() => G.chain(lip, 1.5, steel));
    // ふんわりした綿玉：大きな芯のまわりに小さなふくらみ
    const puffs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0.7, 0.7, 0.45], [-0.7, 0.7, 0.45], [0.7, -0.7, 0.45], [-0.7, -0.7, 0.45]];
    [[0.5, -6.5, 0], [-13.5, 2, 2.1], [13, 3, 4.2]].forEach(([u, v, ph], k) => {
      const sway = Math.sin(a * 2 + ph), x = (u + v) * 0.7071 + sway * 0.45, y = (v - u) * 0.7071 - sway * 0.45, z = 9.6 + Math.max(0, Math.sin(a * 2 + ph + 1.6)) * 1.1;
      G.group(() => {
        const flecks = (px, py, pz) => {
          const h = Math.abs(Math.sin(Math.floor((px - x) * 0.9) * 12.9 + Math.floor((py - y) * 0.9) * 78.2 + Math.floor((pz - z) * 0.9) * 37.7 + k) * 437.5) % 1;
          if (h < 0.09) return fiber;
        };
        G.ell([x, y, z], 6.2, 6.2, 5.8, cotton, flecks);
        for (const [i, p] of puffs.entries()) {
          const r = 3.1 + (i * 7 + k * 3) % 3 * 0.35;
          G.ell([x + p[0] * 4.5, y + p[1] * 4.5, z + p[2] * 4.3], r, r, r, cotton, flecks);
        }
      }, true);
    });
    G.twinkle(t, 3, 12, 38, hex("#8ae4ff"), hex("#2c6fb0"), true);
    G.twinkle(t, 19, 64, 24, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 34, 27, 17, hex("#ff9ccc"), hex("#a83c74"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cotton_balls_iso;
},
function(){
const med_health_heart_cross_iso = (() => {
  // 健康ハート十字　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 38, K = 0.93;
  const red = ramp("7c1030 a81c3c d8304c f4525e ff8a86"), white = ramp("b9a9cc d8cfe6 efeaf8 ffffff ffffff");
  const seam = ramp("5a0820 7c1030 a81c3c c8324a e8606a"), glow = ramp("e8607a ff94a4 ffc4cc ffe4e8 ffffff");
  // H は画面の横、N は手前（少し左へ向けて厚みを見せる）
  const HX = 0.83, HY = -0.558, NX = 0.558, NY = 0.83;
  const P = (u, w, d) => [HX * u + NX * d, HY * u + NY * d, w * 1.1547];
  function scene(t) {
    const beat = s => (s >= 0 && s < 6 ? Math.sin(s / 6 * TAU / 2) : 0);
    const b = t % 24, pump = beat(b) * 1 + beat(b - 7) * 0.65, s = 1 + 0.085 * pump;
    G.shadow(OX, 69, 15 + pump * 2, 4);
    // 前面の白十字：画面上で正立させ、横棒だけ面の向きに合わせて少し傾ける
    const paint = (x, y, z, n) => {
      const dx = (x - y) / s, dy = ((x + y) * 0.5 - ZS * z) / s - dx * 0.1 + 3;
      const u = Math.abs(dx), w = Math.abs(dy);
      if ((u < 4.6 && w < 13.6) || (u < 13.6 && w < 4.6)) return dx + dy * 0.6 > 7 ? white[1] : dx + dy < -9 ? white[3] : white[2];
      if ((u < 6.2 && w < 15.2) || (u < 15.2 && w < 6.2)) return pump > 0.45 ? glow[1] : seam[1];
      const gl = 0.177 * n[0] + 0.663 * n[1] + 0.727 * n[2];
      if (gl > 0.991) return WHITE;
      if (gl > 0.968) return glow[0];
    };
    G.group(() => {
      for (const side of [-1, 1]) G.cap(P(side * 9.6 * s, 5.5 * s, 0), P(side * 0.4, -16.5 * s, 0), 12 * s, 1.8, red, paint);
    });
    if (pump > 0.3) {
      const r = Math.round(2 + pump * 2);
      for (const [x, y] of [[10, 30], [70, 30], [13, 50], [67, 50]]) G.spark(x, y, r - 1, hex("#ff8fa8"), hex("#a81c3c"));
    }
    G.twinkle(t, 11, 40, 9, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 30, 66, 16, hex("#ffe45c"), hex("#b8741c"), true);
    G.twinkle(t, 37, 13, 18, hex("#8ae4ff"), hex("#2c6fb0"));
    G.twinkle(t, 19, 63, 61, hex("#8ae4ff"), hex("#2c6fb0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!memo[t]) { render(t); memo[t] = buf.slice(); }
    out.set(memo[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_health_heart_cross_iso;
}
]);
