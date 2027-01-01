window.pixelBatch("9511-iso",[
function(){
const gui_trophy_rank_iso = (() => {
  // 大会トロフィー　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 59;
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff3a8");
  const DEEP = R("#4a220c #7a3e0c #b0700f #d99a1e #ffcc44");
  const WOOD = R("#2a1420 #4a2226 #713a2c #9a5a38 #c4895a");
  const RED = R("#52081e #8c1430 #c9243a #f25050 #ffa090");
  const RIM = C("#7a3c10");

  function scene(t) {
    const hop = t >= 30 && t < 36 ? [1, 2, 3, 3, 2, 1][t - 30] : 0;
    const s = (t + 40) % 48;
    const sweep = s < 16 ? -1.6 + s * 0.3 : -9;
    const shine = (p, lv) => {
      const a = Math.atan2(p[1], p[0]) - Math.PI / 4 + (p[2] - 30) * 0.035;
      if (Math.abs(a - sweep) < 0.17) return GOLD[4];
      if (a > -0.95 && a < -0.68) return GOLD[Math.min(4, lv + 2)];
      return undefined;
    };

    // 木の台座と金の銘板
    obj(() => box(-12, 12, -12, 12, 0, 8, WOOD, (p, lv) => {
      const [x, y, z] = p;
      if (z > 6.4) return z > 7.9 ? (Math.max(Math.abs(x), Math.abs(y)) > 10 ? GOLD[3] : WOOD[3]) : GOLD[Math.min(4, lv + 1)];
      const u = y > 11.9 ? x : y;
      if (Math.abs(u) < 7 && z > 1.6 && z < 5.6) return Math.abs(u) > 5.8 || z > 4.8 || z < 2.4 ? GOLD[1] : GOLD[3];
      return undefined;
    }));
    for (const x of [-3, 0, 3]) dot([x, 12.2, 3.5], GOLD[0], 2);

    at([0, 0, hop], null, () => {
      obj(() => {
        lathe([[10, 8], [9.6, 9.6], [6, 11.5], [3.4, 13.5], [3, 17]], GOLD, shine);
        lathe([[3, 17], [5.2, 18.4], [3.2, 20]], GOLD, shine);
      });
      // 左右の持ち手
      for (const k of [-1, 1]) {
        const e = [0.707 * k, -0.707 * k];
        const path = [];
        for (let i = 0; i <= 16; i++) {
          const a = i / 16 * Math.PI * 1.25 - Math.PI * 0.5;
          const r = 14.5 + Math.cos(a) * 8, z = 33 - Math.sin(a) * 9;
          path.push([e[0] * r, e[1] * r, z]);
        }
        obj(() => pipe(path, 2, GOLD, null, 9), 2);
      }
      obj(() => {
        lathe([[0, 19], [5, 19.6], [10, 22.5], [13.2, 27], [14.6, 33], [15, 39], [15.2, 40]], GOLD, (p, lv) => {
          if (p[2] > 36.4 && p[2] < 37.6) return GOLD[0];
          return shine(p, lv);
        }, 36);
        lathe([[15.2, 40], [16.6, 41], [16.6, 43], [15.6, 44]], GOLD, (p, lv) => GOLD[Math.min(4, lv + 1)], 36);
        lathe([[15.6, 44], [13.6, 44]], GOLD, () => GOLD[4], 36);
        lathe([[13.6, 44], [0, 44]], DEEP, (p, lv) => Math.hypot(p[0] + 2.5, p[1] + 2.5) > 12.4 ? DEEP[3] : p[0] + p[1] < -5 ? DEEP[0] : DEEP[1], 36);
      });
      // 正面の赤い星
      at([14.9 * 0.707, 14.9 * 0.707, 32.5], rz(-Math.PI / 4), () => obj(() => {
        panel([star2(0, 0, 6.4, 2.9)], -1, 0.6, RED, GOLD, (p, lv) => p[1] > 0.5 ? (p[0] * 0.8 + p[2] < 0 ? RED[2] : RED[3]) : undefined);
        dot([-0.8, 1, 1], WHITE, 3);
      }, 0.5));
    });

    [[11, 46, 0, 0], [68, 12, 1, 2.1], [68, 52, 0, 4.2]].forEach(([x, y, big, ph]) => {
      spark(x, y, 2 + big + (1.8 + big * 0.5) * Math.sin(t / 24 * TAU + ph), GOLD[3], RIM);
    });
    if (s >= 4 && s < 12) spark(30, 17 - hop, [1, 2, 3, 4, 3, 2, 2, 1][s - 4], GOLD[4], RIM);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_trophy_rank_iso;
},
function(){
const gui_book_encyclopedia_iso = (() => {
  // 図鑑アイコン　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 39; OY = 54;
  const BLUE = R("#101c58 #1a3088 #274cbc #3c74e4 #86b8ff");
  const PAGE = R("#8a7460 #bfa888 #e6d6b6 #fff4da #ffffff");
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff3a8");
  const TAPE = R("#6a6c96 #9ea4c8 #d4daee #f6f8ff #ffffff");
  const RIM = C("#7a3c10");

  function scene(t) {
    const open = 0.05 + 0.2 * (0.5 - 0.5 * Math.cos((t + 8) / 48 * TAU));
    const sway = Math.sin(t / 24 * TAU) * 0.13;
    const bob = Math.round(Math.sin(t / 48 * TAU));

    at([0, 0, bob], rz(-0.3), () => {
      // 白いしおりひも
      at([6, 1.6, 3], ry(sway), () => obj(() => {
        panel([[[-3.6, 2], [3.6, 2], [3.6, -15], [0, -11], [-3.6, -15]]], -1, 0.8, TAPE);
        stroke([[-1.8, 1, 0], [-1.8, 1, -11]], WHITE, 3);
        stroke([[1.8, 1, 0], [1.8, 1, -11]], TAPE[2], 3);
      }));
      // 裏表紙・紙の束・背
      obj(() => panel([round2(-18, 0, 18, 41, 2)], -7, -4, BLUE));
      obj(() => box(-15, 16, -4, 3.2, 1.8, 39.6, PAGE, (p, lv) => {
        const [x, y, z] = p;
        if (z > 39.5) return Math.floor(y * 1.15 + 20) % 2 ? PAGE[1] : PAGE[3];
        if (x > 15.9) return Math.floor(y * 1.15 + 20) % 2 ? PAGE[1] : PAGE[2];
        return PAGE[2];
      }));
      obj(() => box(-18, -14, -7, 6.6, 0, 41, BLUE, (p, lv) => {
        const z = p[2];
        if ((z > 5 && z < 8) || (z > 33 && z < 36)) return GOLD[Math.min(4, lv + 1)];
        return undefined;
      }));
      // 表紙（背を軸にわずかに開く）
      at([-14, 3.4, 0], rz(open), () => {
        obj(() => {
          panel([round2(0, 0, 32, 41, 2)], 0, 3.2, BLUE, BLUE, (p, lv) => {
            const [u, w, v] = p;
            if (w < 3.1) return undefined;
            const edge = Math.min(u - 3, 29 - u, v - 3, 38 - v);
            if (edge >= 0 && edge < 1.2) return v > 20 ? GOLD[3] : GOLD[2];
            if ((32 - u) + (41 - v) < 9 || (32 - u) + v < 9) return (32 - u) + Math.min(v, 41 - v) > 7.4 ? GOLD[0] : GOLD[3];
            if (u < 1.6) return BLUE[1];
            return u + (41 - v) < 22 ? BLUE[3] : BLUE[2];
          });
        });
        obj(() => {
          panel([ring2(16.5, 21, 11, 24)], 3.2, 3.8, GOLD, GOLD, (p, lv) => Math.hypot(p[0] - 16.5, p[2] - 21) < 9 && p[1] > 3.7 ? BLUE[1] : undefined);
          panel([star2(16.5, 21, 9.6, 4)], 3.8, 5.4, GOLD, GOLD, (p, lv) => {
            if (p[1] < 5.3) return undefined;
            const a = Math.atan2(p[2] - 21, p[0] - 16.5) - Math.PI / 2;
            return Math.floor((a / (Math.PI / 5) + 20) % 2) ? GOLD[4] : GOLD[2];
          });
          dot([15.5, 6, 23], WHITE, 3); dot([15.5, 6, 22], WHITE, 3); dot([16.5, 6, 23], WHITE, 3);
        }, 0.3);
      });
    });

    const tw = (t + 34) % 48;
    if (tw < 12) spark(48, 27 + bob, [1, 2, 3, 4, 5, 4, 4, 3, 2, 2, 1, 1][tw], GOLD[3], RIM);
    spark(68, 14, 2.8 * Math.sin(t / 24 * TAU), GOLD[3], RIM);
    spark(11, 63, 2.6 * Math.sin(t / 24 * TAU + Math.PI), GOLD[3], RIM);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_book_encyclopedia_iso;
},
function(){
const gui_chat_guild_iso = (() => {
  // ギルド会話印　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40;
  const BLUE = R("#16246c #2444a8 #3a74dc #58a2fa #b8e2ff");
  const YELLOW = R("#7a3a08 #c4740f #f4ac20 #ffd238 #fff4ac");
  const WHITER = R("#7480b4 #aab6dc #e2e8fa #ffffff #ffffff");
  const BROWN = R("#3a1808 #602c08 #8a4a0c #b06a14 #e09a30");

  function scene(t) {
    const bubble = (cu, cv, depth, side, ramp, dots, time) => {
      const on = time < 18;
      const wobble = on ? Math.sin(time / 18 * Math.PI * 3) * (1 - time / 18) : 0;
      const hop = time < 10 ? Math.round(3 * Math.sin(Math.PI * time / 10)) : 0;
      const a = 15.5 * (1 + 0.1 * wobble), b = 11 * (1 - 0.12 * wobble);
      const outline = grow => {
        const p = [];
        const at2 = q => {
          const c = Math.cos(q), s = Math.sin(q);
          return [Math.sign(c) * Math.pow(Math.abs(c), 0.55) * (a + grow), Math.sign(s) * Math.pow(Math.abs(s), 0.55) * (b + grow)];
        };
        const from = side < 0 ? 3.75 : 4.95, to = side < 0 ? 4.47 : 5.67;
        let tail = false;
        for (let i = 0; i < 36; i++) {
          const q = i / 36 * TAU;
          if (q >= from && q <= to) {
            if (!tail) { p.push(at2(from), [side * (a * 0.8), -(b + 6 + grow)], at2(to)); tail = true; }
          } else p.push(at2(q));
        }
        return p;
      };
      at([0, 0, 0], null, () => at([cu, depth, cv + hop], null, () => {
        obj(() => {
          panel([outline(0)], -4, 2, ramp, ramp);
          panel([outline(-1.8)], 2, 3.6, ramp, ramp, (p, lv) => {
            if (p[1] < 3.5) return undefined;
            return p[2] > b * 0.35 && p[0] < a * 0.3 ? ramp[3] : p[2] < -b * 0.45 ? ramp[1] : ramp[2];
          });
          stroke([[-a * 0.72, 3.8, b * 0.34], [-a * 0.66, 3.8, b * 0.56], [-a * 0.46, 3.8, b * 0.66], [-a * 0.2, 3.8, b * 0.68]], ramp[4], 3);
        });
        for (let i = 0; i < 3; i++) {
          const k = (t + 24 - i * 3) % 16;
          const jump = k < 6 ? [1, 2, 3, 3, 2, 1][k] : 0;
          obj(() => orb([(i - 1) * 8.4, 3.8, jump - 0.5], [2.9, 2.2, 2.9], dots), 1);
        }
        if (on && time < 12) {
          const r = 1 + time / 10;
          for (const [du, dv] of [[1, 0.1], [0.75, 0.75], [0.15, 1]]) {
            const u = side * (a - 2) + side * du * r, v = b - 2 + dv * r;
            stroke([[u, 3, v], [u + side * du * 3, 3, v + dv * 3]], ramp[1], 99);
            const s = scr([u, 3, v]), e = scr([u + side * du * 3, 3, v + dv * 3]);
            for (let n = 0; n <= 3; n++) over.push([Math.round(s[0] + (e[0] - s[0]) * n / 3), Math.round(s[1] + (e[1] - s[1]) * n / 3), 0, ramp[1], 0]);
          }
        }
      }));
    };

    at([0, 0, 0], rz(-0.28), () => {
      bubble(-7, 8.5, -7, -1, BLUE, WHITER, t);
      bubble(7, -7, 5, 1, YELLOW, BROWN, (t + 24) % 48);
    });
    spark(65, 14, 2.8 * Math.sin(t / 24 * TAU), YELLOW[3], YELLOW[0]);
    spark(12, 62, 2.8 * Math.sin(t / 24 * TAU + Math.PI), BLUE[3], BLUE[0]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_chat_guild_iso;
},
function(){
const gui_settings_gear_ui_iso = (() => {
  // オプション歯車　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40;
  const SILVER = R("#333a60 #56628c #828db4 #b4c0de #f4f8ff");
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff3a8");
  const RIM = C("#7a3c10");
  const SILVER_SIDE = R("#262b4a #373f66 #4e5882 #6b76a2 #8c97c0");
  const GOLD_SIDE = R("#4a220c #6e3410 #95520f #bd7a16 #e2a428");

  const teeth = (n, outer, inner, angle) => {
    const p = [], step = TAU / n;
    for (let k = 0; k < n; k++) {
      for (const [d, r] of [[-0.34, inner], [-0.19, outer], [0.19, outer], [0.34, inner], [0.5, inner]]) {
        const a = angle + (k + d) * step;
        p.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
    }
    return p;
  };
  const circle = (r, angle = 0, dist = 0, n = 16) => ring2(Math.cos(angle) * dist, Math.sin(angle) * dist, r, n);

  function gear(u, v, n, outer, inner, angle, spokes, ramp, sides) {
    at([u, 0, v], null, () => {
      const holes = [circle(spokes.bore)];
      // 肉抜きのくぼみ（回転が見えるよう表面に濃く描く）
      const pocket = (x, z) => {
        for (let i = 0; i < spokes.count; i++) {
          const a = angle + i * TAU / spokes.count;
          const du = x - Math.cos(a) * spokes.dist, dv = z - Math.sin(a) * spokes.dist;
          if (Math.hypot(du, dv) < spokes.size) return du - dv < -spokes.size * 0.45 ? sides[0] : -du + dv < -spokes.size * 0.6 ? ramp[3] : sides[1];
        }
        return 0;
      };
      obj(() => {
        const loops = [teeth(n, outer, inner, angle)].concat(holes);
        panel(loops, -3.5, 3.5, ramp, sides, (p, lv) => {
          if (p[1] < 3.4) return sides[lv];
          const sunk = pocket(p[0], p[2]);
          if (sunk) return sunk;
          const d = Math.hypot(p[0], p[2]);
          if (d > inner - 2.6 && d < inner - 1.2) return ramp[1];
          return d < inner - 2.6 ? ramp[2] : ramp[3];
        });
        for (let i = 0; i < loops[0].length; i++) {
          const a = loops[0][i], b = loops[0][(i + 1) % loops[0].length];
          if (-a[0] - b[0] + a[1] + b[1] > 8) stroke([[a[0] * 0.97, 3.6, a[1] * 0.97], [b[0] * 0.97, 3.6, b[1] * 0.97]], ramp[4], 1.5);
        }
      });
      obj(() => {
        panel([circle(spokes.bore + 2.6, 0, 0, 24), circle(spokes.bore)], 3.5, 5.8, ramp, ramp, (p, lv) => {
          if (p[1] < 5.7) return undefined;
          return -p[0] + p[2] > 1 ? ramp[4] : -p[0] + p[2] > -3 ? ramp[3] : ramp[2];
        });
        const k = spokes.bore + 1.3;
        for (let i = 0; i < spokes.count; i++) {
          const a = angle + (i + 0.5) * TAU / spokes.count;
          dot([Math.cos(a) * k, 6.2, Math.sin(a) * k], ramp[0], 2);
        }
      }, 0.5);
    });
  }

  function scene(t) {
    const spin = t / 48 * TAU / 3;
    const phi = Math.PI / 4;
    at([0, 0, 0], rz(-0.26), () => {
      gear(-6.3, -6.3, 12, 19.5, 15.2, phi + spin, { bore: 4, count: 6, size: 2.6, dist: 10.6 }, SILVER, SILVER_SIDE);
      gear(13.4, 13.4, 8, 13.2, 9.1, phi + Math.PI + Math.PI / 8 - spin * 1.5, { bore: 2.6, count: 4, size: 1.7, dist: 6.6 }, GOLD, GOLD_SIDE);
    });
    const g = (t + 30) % 48;
    if (g < 12) spark(21, 31, [1, 2, 3, 4, 5, 4, 3, 3, 2, 2, 1, 1][g], SILVER[3], SILVER[0]);
    spark(66, 57, 3 * Math.sin(t / 24 * TAU), GOLD[3], RIM);
    spark(14, 12, 2.6 * Math.sin(t / 24 * TAU + Math.PI), SILVER[3], SILVER[0]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_settings_gear_ui_iso;
},
function(){
const gui_pause_button_iso = (() => {
  // 一時停止ボタン　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40;
  const RIMS = R("#1c2350 #33407a #56669f #8b9cca #d2dcf6");
  const BLUE = R("#132468 #2142a6 #3170de #529ffa #b6e0ff");
  const BAR = R("#6c80ba #a0b4e0 #d8e4fc #ffffff #ffffff");
  const GLINT = C("#8ad8ff");

  function scene(t) {
    let dz = 0;
    if (t >= 10 && t < 22) dz = [-1.5, -3, -3.5, -3, -1.5, 0.8, 1.8, 1.2, 0.4, -0.4, 0, 0][t - 10];
    const sweep = -30 + ((t + 30) % 48) * 3.4;

    at([0, 0, -1], turn(-1, 1, 0, 0.5), () => at([0, 0, 0], rz(-Math.PI / 4), () => {
      // 外側の受け皿
      obj(() => {
        lathe([[0, -10], [21.5, -10], [24, -7.5], [24, -1.5], [22.4, 0.4]], RIMS, null, 44);
        lathe([[22.4, 0.4], [20, 0.4]], RIMS, p => p[0] + p[1] < -6 ? RIMS[4] : RIMS[3], 44);
        lathe([[20, 0.4], [20, -2]], RIMS, null, 44, true);
        lathe([[20, -2], [0, -2]], RIMS, () => RIMS[0], 44);
      });
      at([0, 0, dz], null, () => {
        // ふくらんだ青いボタン
        obj(() => lathe([[18.6, -3], [18.6, 3.6], [17.4, 5.6], [14, 6.8], [8, 7.4], [0, 7.6]], BLUE, (p, lv) => {
          const r = Math.hypot(p[0], p[1]);
          if (r > 17.6 && p[2] > 3) return p[0] + p[1] < -4 ? BLUE[4] : p[0] + p[1] > 12 ? BLUE[1] : BLUE[3];
          if (p[2] > 5.4) return p[0] * 0.7 + p[1] > 9 ? BLUE[1] : BLUE[2];
          return undefined;
        }, 44));
        const arc = [];
        for (let i = 0; i <= 10; i++) { const a = 3.45 + i * 0.115; arc.push([Math.cos(a) * 14.6, Math.sin(a) * 14.6, 7.2]); }
        obj(() => { stroke(arc, BLUE[4], 4); stroke(arc.slice(3, 8).map(p => [p[0] * 1.07, p[1] * 1.07, p[2]]), WHITE, 4); });
        // 二本の白い縦棒
        for (const x of [-6, 6]) {
          obj(() => slab([round2(x - 3.6, -10.5, x + 3.6, 10.5, 2.4)], 6.5, 11, BAR, BAR, (p, lv) => {
            if (p[2] < 10.9) return undefined;
            const d = p[0] + p[1] * 0.6 - sweep;
            if (d > 0 && d < 3.2) return GLINT;
            return p[0] - x > 1.6 ? BAR[1] : p[0] - x < -1.6 ? BAR[3] : BAR[2];
          }), 1.5);
        }
      });
    }));

    if (t >= 14 && t < 22) {
      const k = t - 14;
      for (const [x, y] of [[11, 14], [69, 14], [10, 62], [70, 62]]) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][k], BLUE[3], BLUE[0]);
    } else {
      spark(10, 13, 2.6 * Math.sin(t / 24 * TAU), BLUE[3], BLUE[0]);
      spark(69, 66, 2.6 * Math.sin(t / 24 * TAU + Math.PI), BLUE[3], BLUE[0]);
    }
    if (t >= 34 && t < 42) spark(49, 25, [1, 2, 3, 4, 3, 2, 2, 1][t - 34], GLINT, BLUE[1]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_pause_button_iso;
},
function(){
const gui_play_triangle_iso = (() => {
  // ゲーム開始ボタン　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40;
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff3a8");
  const GREEN = R("#07341c #0e5c2c #1c9438 #36c440 #b4f66c");
  const ICON = R("#7cc48c #b8ecbc #e6fce0 #ffffff #ffffff");
  const RIM = C("#7a3c10");

  function scene(t) {
    const u = t % 24;
    const beat = [0, 0.8, 1.5, 0.9, 0, -0.5, 0, 0.6, 1.1, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][u];
    const sweep = u >= 10 && u < 22 ? -18 + (u - 10) * 3.4 : -99;

    // 広がる波紋
    if (u >= 2 && u < 18) {
      const g = (u - 2) / 16, rr = 32 + g * 2.8;
      for (let i = 0; i < 180; i++) {
        const a = i / 180 * TAU;
        if (((i / 180 * 16) % 1) > 0.78 - g * 0.55) continue;
        mote(40 + Math.cos(a) * rr, 40 + Math.sin(a) * rr * 0.93, g < 0.45 ? GREEN[3] : GREEN[2]);
      }
    }

    at([0, 0, -1], turn(-1, 1, 0, 0.5), () => at([0, 0, 0], rz(-Math.PI / 4), () => {
      // 金の台座と8個の鋲
      obj(() => {
        lathe([[0, -11], [19, -11], [22.6, -7], [22.6, -3.5], [21, -1.6]], GOLD, null, 40);
        lathe([[21, -1.6], [17.5, -1.6]], GOLD, p => p[0] + p[1] < -5 ? GOLD[4] : GOLD[3], 40);
        lathe([[17.5, -1.6], [0, -1.6]], GOLD, () => GOLD[0], 40);
      });
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + Math.PI / 8;
        obj(() => orb([Math.cos(a) * 19.4, Math.sin(a) * 19.4, -1], [1.7, 1.7, 1.7], GOLD), 0.5);
      }
      const k = 1 + beat * 0.045;
      at([0, 0, beat * 1.2], null, () => {
        obj(() => lathe([[16.8 * k, -2], [16.8 * k, 3], [15.4 * k, 6], [12 * k, 8.2], [6, 9.2], [0, 9.5]], GREEN, (p, lv) => {
          const r = Math.hypot(p[0], p[1]);
          if (p[2] > 7.6) return p[0] * 0.7 + p[1] > 6 ? GREEN[1] : GREEN[2];
          if (r > 15.6 * k && p[0] + p[1] < -6) return GREEN[4];
          return undefined;
        }, 40));
        const arc = [];
        for (let i = 0; i <= 10; i++) { const a = 3.35 + i * 0.13; arc.push([Math.cos(a) * 12.8 * k, Math.sin(a) * 12.8 * k, 8.4]); }
        obj(() => { stroke(arc, GREEN[4], 4); stroke(arc.slice(3, 8).map(p => [p[0] * 1.08, p[1] * 1.08, p[2]]), WHITE, 4); });
        // 白い再生三角
        const tri = [[-6.6, -9.8], [-4.8, -11], [11, -1.4], [11, 1.4], [-4.8, 11], [-6.6, 9.8]].map(p => [p[0] * k, p[1] * k]);
        obj(() => slab([tri], 8, 13, ICON, ICON, (p, lv) => {
          if (p[2] < 12.9) return ICON[p[1] > 3 ? 0 : 1];
          const d = p[0] + p[1] * 0.6 - sweep;
          if (d > 0 && d < 3.4) return GOLD[4];
          return p[1] > 4 ? ICON[2] : ICON[3];
        }), 1.5);
      });
    }));

    if (u >= 9 && u < 18) spark(58, 41, [1, 2, 3, 4, 4, 3, 2, 2, 1][u - 9], GOLD[3], RIM);
    spark(10, 11, 1.3 + 2 * Math.sin(t / 24 * TAU + 1), GOLD[3], RIM);
    spark(68, 67, 1.3 + 2 * Math.sin(t / 24 * TAU + 4), GOLD[3], RIM);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_play_triangle_iso;
},
function(){
const fx_explosion_cartoon_iso = (() => {
  // 丸い爆発煙　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 43; PERIOD = 24;
  const SMOKE = R("#6c5a74 #9c8ea6 #cbc2d4 #efebf3 #ffffff");
  const FIRE = [C("#9e1c22"), C("#d63a1c"), C("#f8701a"), C("#ffac22"), C("#ffe04a"), C("#fffbdc")];
  const DARK = R("#24101c #44202a #6a3228 #9a4c28 #d07a34");
  const EMBER = C("#5a1220"), DUSK = C("#46345a");

  // 画面の中心に近いほど熱い色（白→黄→橙→赤）。ゆらぎを足して炎のむらを作る
  const flame = (heat, c) => (p, lv) => {
    const d = Math.hypot(p[0] - p[1], (p[0] + p[1]) * 0.5 - p[2] + 1)
      + Math.sin(p[0] * 0.55 + c * 0.9) * Math.sin(p[2] * 0.6 - c * 0.7) * 2.6 - heat - (lv - 2) * 1.1;
    return FIRE[d < 5 ? 5 : d < 9 ? 4 : d < 13 ? 3 : d < 18.5 ? 2 : d < 24 ? 1 : 0];
  };
  const DIRS = [[1, 0, 0.1], [0.62, 0.8, 0.45], [-0.2, 1, 0.05], [-0.85, 0.5, 0.55], [-1, -0.15, 0.05], [-0.55, -0.85, 0.5], [0.15, -1, 0.1], [0.8, -0.6, 0.6], [0, 0, 1], [0.7, 0.7, -0.15], [-0.6, 0.6, -0.2], [0.6, -0.6, -0.2]];

  function scene(t) {
    const c = (t + 7) % 24;
    const grow = ease((c + 1) / 7);
    const fade = c < 11 ? 0 : ease((c - 11) / 8);
    const heat = (1 - fade) * 1.5 - fade * 6;

    // 地面に広がる衝撃の輪
    if (c < 17) {
      const r = 7 + c * 1;
      for (let i = 0; i < 150; i++) {
        const a = i / 150 * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (c > 10 && i % 6 > 2) continue;
        const sx = 40 + x - y, sy = 56 + (x + y) * 0.5;
        mote(sx, sy, c < 9 ? FIRE[3] : FIRE[2]);
        if (c < 12) mote(sx, sy + 1, FIRE[1]);
      }
    }

    // ギザギザの爆風（四方八方の円すい）
    if (c < 13) {
      const len = 9 + 16 * grow - (c > 8 ? (c - 8) * 1.5 : 0);
      obj(() => DIRS.forEach((d, i) => {
        const v = unit(d), l = len * (i % 3 === 0 ? 1.08 : i % 3 === 1 ? 0.9 : 1);
        const from = 4 + (c > 8 ? (c - 8) * 2.2 : 0);
        pipe([0, 0.34, 0.67, 1].map(k => { const s = from + (l - from) * k; return [v[0] * s, v[1] * s, v[2] * s]; }), f => (1 - f) * 6 + 0.2, FIRE[3], flame(heat, c), 7);
      }), 3, EMBER);
    }
    // 中心の炎の玉
    const core = c < 13 ? 5 + 6.8 * grow : 11.8 - (c - 12) * 1.6;
    if (core > 2) {
      obj(() => {
        orb([0, 0, 1], [core, core, core], FIRE[3], flame(heat, c));
        DIRS.forEach((d, i) => {
          if (i % 2) return;
          const v = unit(d), k = core * 0.85, r = core * 0.46;
          orb([v[0] * k, v[1] * k, v[2] * k + 1], [r, r, r], FIRE[2], flame(heat, c));
        });
      }, 4, EMBER);
    }
    // 白煙
    if (c >= 4) {
      const age = (c - 4) / 20;
      const dist = 11 + 6.5 * (1 - (1 - age) * (1 - age));
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + 0.55, r = 7 * Math.sin(Math.PI * clamp(age * 0.84 + 0.17, 0, 1)) * (i % 2 ? 0.82 : 1);
        if (r < 1.4) continue;
        const nearSide = Math.cos(a) + Math.sin(a) > 0;
        const x = Math.cos(a) * dist, y = Math.sin(a) * dist, z = (nearSide ? -10 : 1) + age * (i % 2 ? 13 : 6);
        obj(() => {
          orb([x, y, z], [r, r, r], SMOKE);
          orb([x + r * 0.55, y - r * 0.4, z - r * 0.2], [r * 0.68, r * 0.68, r * 0.68], SMOKE);
          orb([x - r * 0.45, y + r * 0.45, z - r * 0.25], [r * 0.66, r * 0.66, r * 0.66], SMOKE);
          orb([x - r * 0.15, y - r * 0.15, z + r * 0.75], [r * 0.6, r * 0.6, r * 0.6], SMOKE);
        }, 2.5, DUSK);
      }
    }
    if (c >= 11 && c < 22) {
      const k = (c - 11) / 11, r = 8.5 * Math.sin(Math.PI * (0.18 + k * 0.82));
      if (r > 1.4) obj(() => { orb([0, 0, 6 + k * 12], [r, r, r * 0.85], SMOKE); orb([-r * 0.6, r * 0.4, 3 + k * 9], [r * 0.7, r * 0.7, r * 0.65], SMOKE); }, 2.5, DUSK);
    }
    // 飛び散る破片（立方体の岩）
    if (c >= 3 && c < 20) {
      [2.35, 3.3, 4.5, 5.6, 1.45].forEach((a, i) => {
        const d = 13 + c * (1.1 + (i % 3) * 0.12), z = c * (2 + (i % 2) * 0.9) - c * c * 0.14 + 3;
        const s = c > 14 ? 1.2 : 1.8;
        const k = Math.min(1, 21 / d);
        at([Math.cos(a) * d * k, Math.sin(a) * d * k, z], turn(1, 1, 0, 0.5 * Math.sin(c * 0.8 + i)), () => obj(() => box(-s, s, -s, s, -s, s, DARK), 1, EMBER));
      });
    }
    if (c >= 1 && c < 14) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.6, d = 17 + c * 1.45;
        const x = 40 + Math.cos(a) * Math.min(33, d), y = 40 + Math.sin(a) * Math.min(30, d * 0.9);
        spark(x, y, c < 7 ? 2 : 1, FIRE[3], EMBER);
      }
    }
    if (c < 3) spark(40, 42, [8, 7, 5][c], FIRE[4], EMBER);
    if (c >= 21) spark(40, 42, c - 19, FIRE[4], EMBER);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_explosion_cartoon_iso;
},
function(){
const fx_slash_blue_iso = (() => {
  // 蒼い一閃斬撃　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40; PERIOD = 24;
  const ICE = [C("#14307c"), C("#1f5cc4"), C("#2ea2f0"), C("#62d8ff"), C("#c4f4ff"), C("#ffffff")];
  const GEM = R("#1f4ca8 #2e86dc #52c4ff #a8eaff #ffffff");
  const EDGE = C("#101c54");

  const E1 = unit([1, -1, 0]), E2 = unit([-0.36, -0.36, 0.86]), NORM = unit(cross(E2, E1));
  const P = (a, r, off = 0) => [ // off は法線方向（正が手前）
    -E1[0] * 5.5 - E2[0] * 8 + E1[0] * Math.cos(a) * r + E2[0] * Math.sin(a) * r + NORM[0] * off,
    -E1[1] * 5.5 - E2[1] * 8 + E1[1] * Math.cos(a) * r + E2[1] * Math.sin(a) * r + NORM[1] * off,
    -E1[2] * 5.5 - E2[2] * 8 + E1[2] * Math.cos(a) * r + E2[2] * Math.sin(a) * r + NORM[2] * off
  ];
  const angle = s => 2.3 - s * 2.95;

  // 三日月の帯。from..to の区間だけを、外周から内側へ色を変えて張る
  function crescent(rad, wide, from, to, off, bands) {
    if (to - from < 0.04) return;
    const width = k => wide * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(k, 1.25))), 0.8);
    for (const [b0, b1, color] of bands) {
      sheet((a, b) => {
        const s = from + (to - from) * a, w = width(a);
        return P(angle(s), rad - w * (b0 + (b1 - b0) * b), off);
      }, 26, 1, color);
    }
  }
  function shard(p, r, spin) {
    at(p, turn(0.4, 0.3, 1, spin), () => obj(() => {
      const top = [0, 0, r * 1.7], low = [0, 0, -r * 1.7];
      const ring = [[r, 0, 0], [0, r, 0], [-r, 0, 0], [0, -r, 0]];
      for (let i = 0; i < 4; i++) {
        const a = ring[i], b = ring[(i + 1) % 4], n = [a[0] + b[0], a[1] + b[1], 0];
        face([[a, b, top]], [n[0], n[1], r * 0.6], GEM);
        face([[a, b, low]], [n[0], n[1], -r * 0.6], GEM);
      }
    }, 1, EDGE));
  }

  function scene(t) {
    const c = (t + 7) % 24;
    const head = ease((c + 1) / 7);
    const tail = ease((c - 9) / 12);
    const thin = 1 - tail * 0.45;

    obj(() => crescent(28, 15.5 * thin, tail, head, -3.2, [[0.05, 1.05, ICE[0]]]), 3, EDGE);
    obj(() => crescent(28, 15.5 * thin, tail, head, 0, [[0, 0.14, ICE[3]], [0.14, 0.4, ICE[5]], [0.4, 0.56, ICE[4]], [0.56, 0.74, ICE[3]], [0.74, 0.88, ICE[2]], [0.88, 1, ICE[1]]]), 3, EDGE);
    obj(() => crescent(31, 2.4, Math.max(0.14, tail + 0.14), head * 0.84, 0, [[0, 1, ICE[3]]]), 3, EDGE);
    obj(() => crescent(12.5, 3, Math.max(0.26, tail + 0.2), head * 0.74, 1, [[0, 0.5, ICE[4]], [0.5, 1, ICE[2]]]), 3, EDGE);
    if (head - tail > 0.5) {
      for (let k = 0; k < 4; k++) {
        const s = tail + (head - tail) * (0.3 + k * 0.13), r = 22.5 - (k % 2) * 3;
        stroke([P(angle(s), r, 0.4), P(angle(s + 0.05), r, 0.4), P(angle(s + 0.1), r, 0.4)], k % 2 ? ICE[2] : ICE[5], 2);
      }
    }

    const age = (c + 24 - 7) % 24;
    for (let i = 0; i < 6; i++) {
      const s = 0.2 + i * 0.13, speed = 0.45 + (i * 5 % 4) * 0.14;
      const r = 28 + (i % 2 ? -1 : 1) * Math.min(3, age * speed) - (i % 2 ? 13 : 2.5);
      const size = age < 5 ? 2.1 : age < 14 ? 2.4 - (age - 5) * 0.12 : 1.3;
      if (age > 18 && i % 2) continue;
      const p = P(angle(s + age * 0.006), r, 4);
      shard([p[0], p[1], p[2] - age * age * 0.012], size, age * 0.4 + i);
    }

    if (c >= 5 && c < 13) {
      const size = [4, 7, 8, 7, 5, 4, 3, 2][c - 5];
      const s = scr(P(angle(0.58), 25, 1));
      spark(s[0], s[1], size, ICE[3], ICE[1]);
    }
    if (c < 6) {
      const s = scr(P(angle(Math.max(0.04, head)), 25, 1));
      spark(s[0], s[1], 2 + (c % 3), ICE[3], EDGE);
    }
    spark(14, 63, c % 8 < 4 ? 2 : 1, ICE[3], EDGE);
    if (c % 12 < 6) spark(66, 14, 1 + (c % 6 < 3 ? 1 : 0), ICE[3], EDGE);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_slash_blue_iso;
},
function(){
const fx_slash_red_iso = (() => {
  // 深紅の交差斬り　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 40; PERIOD = 24;
  const BLOOD = [C("#5a0618"), C("#a80c28"), C("#ee2434"), C("#ff8c86"), C("#ffffff")];
  const FIRE = [C("#e8481c"), C("#ff9422"), C("#ffd23c"), C("#fff6c0")];
  const EDGE = C("#3a0414"), HOT = R("#a80c28 #ee2434 #ff9422 #ffd23c #fff6c0");

  // 立体の平面内を走る紡錘形の斬撃。flat は平面の法線
  function blade(a, b, flat, bend, from, to, wide, edge = EDGE) {
    if (to - from < 0.05) return;
    const dir = unit(sub(b, a)), side = unit(cross(flat, dir));
    const point = (s, q, off) => {
      const w = wide * Math.pow(Math.max(0, Math.sin(Math.PI * clamp((s - from) / (to - from), 0, 1))), 0.7);
      const k = bend * Math.sin(Math.PI * s) + q * w;
      return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * s + side[i] * k + flat[i] * off);
    };
    const band = (q0, q1, color, off) => sheet((u, v) => point(from + (to - from) * u, q0 + (q1 - q0) * v, off), 18, 1, color);
    obj(() => band(-1, 1, BLOOD[1], -1.6), 3, edge);
    obj(() => {
      band(-1, -0.62, BLOOD[2], 0);
      band(-0.62, -0.34, BLOOD[3], 0);
      band(-0.34, 0.3, BLOOD[4], 0);
      band(0.3, 0.6, BLOOD[3], 0);
      band(0.6, 1, BLOOD[1], 0);
    }, 3, edge);
  }

  function scene(t) {
    const c = (t + 11) % 24;
    const h1 = ease((c - 1) / 4), t1 = ease((c - 15) / 7);
    const h2 = ease((c - 5) / 4), t2 = ease((c - 17) / 7);
    const flare = k => c === k ? 1.4 : 0;

    // 1本目は左面の向き、2本目は右面の向きの平面に置き、立体のX字にする
    blade([-28, 0, 20], [28, 0, -20], [0, 1, 0], -3, t1, h1, 6.4 * (1 - t1 * 0.4) + flare(5));
    blade([0, -28, 20], [0, 28, -20], [1, 0, 0], 3, t2, h2, 6.4 * (1 - t2 * 0.4) + flare(9));
    blade([-18, 3, 27], [20, 3, 1], [0, 1, 0], -2, Math.max(0.1, t1), h1 * 0.9, 2);
    blade([3, -18, 27], [3, 20, 1], [1, 0, 0], 2, Math.max(0.1, t2), h2 * 0.9, 2);

    const age = (c + 24 - 8) % 24;
    if (age < 17) {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU + (i % 2 ? 0.2 : -0.1), d = Math.min(21, 7 + age * (i % 2 ? 1.25 : 1)), z = (i % 3 - 1) * age * 0.7 + 3 - age * age * 0.03;
        const s = age < 8 ? 1.5 : 1;
        at([Math.cos(a) * d, Math.sin(a) * d, z], turn(1, 1, i % 3, age * 0.6 + i), () => obj(() => box(-s, s, -s, s, -s, s, HOT), 1, EDGE));
      }
    }
    if (c >= 7 && c < 15) {
      const size = [10, 15, 16, 14, 11, 8, 6, 4][c - 7];
      const burst = (r, inner, color, w) => {
        const p = star2(0, 0, r, r * inner, 8, c * 0.08).map((q, i) => {
          const k = i % 4 === 2 ? 0.7 : 1;
          return [q[0] * k, q[1] * k];
        });
        at([w * 0.707, w * 0.707, 0], rz(-Math.PI / 4), () => obj(() => panel([p], 0, 0.6, color, color), 3, BLOOD[0]));
      };
      burst(size, 0.36, FIRE[0], 6);
      burst(size * 0.76, 0.4, FIRE[1], 7);
      burst(size * 0.52, 0.46, FIRE[2], 8);
      burst(size * 0.3, 0.6, FIRE[3], 9);
    }
    if (c >= 3 && c < 8) spark(64, 62, c - 2, FIRE[2], EDGE);
    if (c >= 9 && c < 15) spark(14, 62, 15 - c, FIRE[2], EDGE);
    spark(40, 10, c % 6 < 3 ? 2 : 1, FIRE[2], EDGE);
    if (c < 2 || c >= 20) spark(40, 40, c < 2 ? 4 - c : c - 18, BLOOD[2], BLOOD[0]);
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_slash_red_iso;
},
function(){
const fx_magic_circle_blue_iso = (() => {
  // 蒼い魔法陣　12fps（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) * 0.5 - z（手前ほど x + y + z が大きい）
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), ink = new Uint32Array(N * N), rim = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), gap = new Float32Array(N * N), oid = new Int16Array(N * N);
  const cache = [], over = [], under = [];
  let OX = 40, OY = 48, PERIOD = 48;
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = [0, 0, 0];
  let cur = 1, curGap = 3, curRim = 0, count = 1;

  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const R = list => list.split(" ").map(C);
  const K = C("#251728"), WHITE = C("#ffffff");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗の5段階
  function level(x, y, z) {
    const l = x * -0.256 + y * 0.512 + z * 0.82;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  const world = p => { const q = apply(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; };
  const local = (x, y, z) => {
    x -= T[0]; y -= T[1]; z -= T[2];
    return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z];
  };
  function turn(ax, ay, az, a) {
    const [x, y, z] = unit([ax, ay, az]), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const rx = a => turn(1, 0, 0, a), ry = a => turn(0, 1, 0, a), rz = a => turn(0, 0, 1, a);
  function at(pos, rot, draw) {
    const m = M, t = T;
    T = world(pos);
    if (rot) {
      const o = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(m[r * 3] * rot[c] + m[r * 3 + 1] * rot[3 + c] + m[r * 3 + 2] * rot[6 + c]);
      M = o;
    }
    draw();
    M = m; T = t;
  }
  // 部品の区切り。g は手前の部品に境目線を付ける奥行き差、edge は外周の線の色（0 で線なし）
  function obj(draw, g = 3, edge = curRim) {
    const a = cur, b = curGap, c = curRim;
    cur = ++count; curGap = g; curRim = edge;
    draw();
    cur = a; curGap = b; curRim = c;
  }
  function plot(i, depth, m, lv) {
    dep[i] = depth; oid[i] = cur; gap[i] = curGap; rim[i] = curRim;
    if (typeof m === "number") { col[i] = m; ink[i] = curRim || K; }
    else { col[i] = m[lv]; ink[i] = m[0]; }
  }
  // 平面の多角形（loops の2本目以降は穴）。pat は色か階調を返し、0 なら抜く
  function face(loops, n, mat, pat, two) {
    let [nx, ny, nz] = unit(apply(M, n));
    let den = nx + ny + nz;
    if (two && den < 0) { nx = -nx; ny = -ny; nz = -nz; den = -den; }
    if (den < 0.02) return;
    const edges = [];
    let top = 1e9, bottom = -1e9, near = -1e9, far = 1e9, d = null;
    for (const loop of loops) {
      const pts = [];
      for (const p of loop) {
        const w = world(p), x = OX + w[0] - w[1], y = OY + (w[0] + w[1]) * 0.5 - w[2], z = w[0] + w[1] + w[2];
        if (z > near) near = z;
        if (z < far) far = z;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (d === null) d = nx * w[0] + ny * w[1] + nz * w[2];
        pts.push(x, y);
      }
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length;
        if (pts[i + 1] !== pts[j + 1]) edges.push(pts[i], pts[i + 1], pts[j], pts[j + 1]);
      }
    }
    const lv = level(nx, ny, nz);
    for (let y = Math.max(2, Math.ceil(top - 0.5)); y <= Math.min(N - 3, bottom - 0.5); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < edges.length; i += 4) {
        if ((edges[i + 1] <= yc) !== (edges[i + 3] <= yc)) xs.push(edges[i] + (yc - edges[i + 1]) * (edges[i + 2] - edges[i]) / (edges[i + 3] - edges[i + 1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.max(2, Math.ceil(xs[k] - 0.5)); x <= N - 3 && x + 0.5 < xs[k + 1]; x++) {
          const sx = x + 0.5 - OX, sy = yc - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
          const s = (d - nx * X - ny * Y) / den, depth = clamp(X + Y + 3 * s, far, near), i = y * N + x;
          if (depth <= dep[i]) continue;
          let m = mat;
          if (pat) {
            m = pat(local(X + s, Y + s, s), lv);
            if (m === 0) continue;
            if (!m) m = mat;
          }
          plot(i, depth, m, lv);
        }
      }
    }
  }
  // 楕円体（画面の1点ごとに視線との交点を解く）
  function orb(c, r, mat, pat) {
    const w = world(c), big = Math.max(r[0], r[1], r[2]);
    const bx = OX + w[0] - w[1], by = OY + (w[0] + w[1]) * 0.5 - w[2];
    const lx = M[0] + M[3] + M[6], ly = M[1] + M[4] + M[7], lz = M[2] + M[5] + M[8];
    const dx = lx / r[0], dy = ly / r[1], dz = lz / r[2], A = dx * dx + dy * dy + dz * dz;
    for (let y = Math.max(2, Math.floor(by - big * 1.25 - 1)); y <= Math.min(N - 3, by + big * 1.25 + 1); y++) {
      for (let x = Math.max(2, Math.floor(bx - big * 1.42 - 1)); x <= Math.min(N - 3, bx + big * 1.42 + 1); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx * 0.5, Y = sy - sx * 0.5;
        const o = local(X, Y, 0);
        const ux = (o[0] - c[0]) / r[0], uy = (o[1] - c[1]) / r[1], uz = (o[2] - c[2]) / r[2];
        const B = ux * dx + uy * dy + uz * dz, D = B * B - A * (ux * ux + uy * uy + uz * uz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A, depth = X + Y + 3 * s, i = y * N + x;
        if (depth <= dep[i]) continue;
        const n = unit(apply(M, [(ux + s * dx) / r[0], (uy + s * dy) / r[1], (uz + s * dz) / r[2]]));
        const lv = level(n[0], n[1], n[2]);
        let m = mat;
        if (pat) {
          m = pat([o[0] + s * lx, o[1] + s * ly, o[2] + s * lz], lv);
          if (m === 0) continue;
          if (!m) m = mat;
        }
        plot(i, depth, m, lv);
      }
    }
  }
  // z軸まわりの回転体。profile は [半径, 高さ] を下の中心から外周、上の中心へ。inside で内側の面を描く
  function lathe(profile, mat, pat, seg = 28, inside = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [r0, z0] = profile[k], [r1, z1] = profile[k + 1];
      const nr = (z1 - z0) * (inside ? -1 : 1), nz = (r0 - r1) * (inside ? -1 : 1);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * TAU, b = (i + 1) / seg * TAU, m = (a + b) / 2;
        face([[[r0 * Math.cos(a), r0 * Math.sin(a), z0], [r0 * Math.cos(b), r0 * Math.sin(b), z0], [r1 * Math.cos(b), r1 * Math.sin(b), z1], [r1 * Math.cos(a), r1 * Math.sin(a), z1]]], [nr * Math.cos(m), nr * Math.sin(m), nz], mat, pat);
      }
    }
  }
  // 側面の壁を張る。map は平面上の点と厚みから立体座標を作る
  function walls(loops, w0, w1, map, mat, pat) {
    loops.forEach((loop, h) => {
      let area = 0;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        area += a[0] * b[1] - b[0] * a[1];
      }
      const sign = (area > 0 ? 1 : -1) * (h ? -1 : 1);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        const n = map([(b[1] - a[1]) * sign, (a[0] - b[0]) * sign], 0);
        face([[map(a, w0), map(b, w0), map(b, w1), map(a, w1)]], n, mat, pat);
      }
    });
  }
  // 立てた板（u は横、v は高さ、w は手前への厚み）
  function panel(loops, w0, w1, mat, side = mat, pat) {
    const map = (p, w) => [p[0], w, p[1]];
    face(loops.map(l => l.map(p => map(p, w1))), [0, 1, 0], mat, pat);
    face(loops.map(l => l.map(p => map(p, w0))), [0, -1, 0], mat, pat);
    walls(loops, w0, w1, map, side, pat);
  }
  // 寝かせた板（xy の形を z0 から z1 まで積む）
  function slab(loops, z0, z1, mat, side = mat, pat) {
    const map = (p, z) => [p[0], p[1], z];
    face(loops.map(l => l.map(p => map(p, z1))), [0, 0, 1], mat, pat);
    face(loops.map(l => l.map(p => map(p, z0))), [0, 0, -1], mat, pat);
    walls(loops, z0, z1, map, side, pat);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    slab([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], z0, z1, mat, mat, pat);
  }
  // 曲面。fn(a, b) が立体座標を返す
  function sheet(fn, na, nb, mat, pat) {
    let prev = null;
    for (let i = 0; i <= na; i++) {
      const row = [];
      for (let j = 0; j <= nb; j++) row.push(fn(i / na, j / nb));
      if (prev) {
        for (let j = 0; j < nb; j++) {
          const a = prev[j], b = row[j], c = row[j + 1], d = prev[j + 1];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), mat, pat, true);
        }
      }
      prev = row;
    }
  }
  // 点列に沿った丸い管。radius は数値か fn(0..1)
  function pipe(path, radius, mat, pat, sides = 9) {
    const rad = typeof radius === "function" ? radius : () => radius;
    let u = [1, 0, 0], prev = null;
    for (let i = 0; i < path.length; i++) {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      let v = [u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k];
      if (Math.hypot(v[0], v[1], v[2]) < 0.3) v = cross(t, [0, 0, 1]);
      u = unit(v);
      const q = cross(t, u), r = rad(i / (path.length - 1)), dirs = [], ring = [];
      for (let j = 0; j < sides; j++) {
        const a = j / sides * TAU, c = Math.cos(a), s = Math.sin(a);
        const d = [u[0] * c + q[0] * s, u[1] * c + q[1] * s, u[2] * c + q[2] * s];
        dirs.push(d);
        ring.push([path[i][0] + d[0] * r, path[i][1] + d[1] * r, path[i][2] + d[2] * r]);
      }
      if (prev) {
        for (let j = 0; j < sides; j++) {
          const m = (j + 1) % sides;
          face([[prev[j], prev[m], ring[m], ring[j]]], [dirs[j][0] + dirs[m][0], dirs[j][1] + dirs[m][1], dirs[j][2] + dirs[m][2]], mat, pat);
        }
      }
      prev = ring;
    }
    for (const i of [0, path.length - 1]) {
      const r = rad(i ? 1 : 0);
      if (r > 0.5) orb(path[i], [r, r, r], mat, pat);
    }
  }
  const scr = p => { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2], w[0] + w[1] + w[2]]; };
  // 表面に置く点と線（手前の部品には隠れる）
  function dot(p, color, bias = 1.5) {
    const s = scr(p), x = Math.floor(s[0]), y = Math.floor(s[1]), i = y * N + x;
    if (x > 1 && x < N - 2 && y > 1 && y < N - 2 && col[i] && dep[i] <= s[2] + bias) col[i] = color;
  }
  function stroke(pts, color, bias) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], s = scr(a), e = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
      for (let i = 0; i <= n; i++) dot([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n], color, bias);
    }
  }
  // 画面に直接置く光。spark は手前、mote は背景側（空いた所だけ）
  function spark(x, y, size, tip, edge = K) {
    if (size >= 0.5) over.push([Math.round(x), Math.round(y), Math.round(size), tip, edge]);
  }
  function mote(x, y, color) { under.push([Math.round(x), Math.round(y), color]); }
  function flush() {
    for (let i = N; i < N * N - N; i++) {
      let c = col[i];
      if (c) {
        for (const o of [-1, 1, -N, N]) {
          const j = i + o;
          if (col[j] && oid[j] !== oid[i] && dep[j] - dep[i] > gap[j]) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else {
        for (const o of [-1, 1, -N, N]) {
          if (col[i + o] && rim[i + o]) { buf[i] = rim[i + o]; break; }
        }
      }
    }
    const put = (x, y, c, keep) => {
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1 && c && !(keep && buf[y * N + x])) buf[y * N + x] = c;
    };
    for (const [x, y, c] of under) put(x, y, c, true);
    for (const [x, y, size, tip, edge] of over) {
      const pts = [[0, 0, size ? WHITE : tip]];
      for (let k = 1; k <= size; k++) {
        const c = k === size && size > 1 ? tip : WHITE;
        pts.push([-k, 0, c], [k, 0, c], [0, -k, c], [0, k, c]);
      }
      if (size >= 3) pts.push([-1, -1, tip], [1, -1, tip], [-1, 1, tip], [1, 1, tip]);
      if (edge) for (const [a, b] of pts) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a + c, y + b + d, edge);
      for (const [a, b, c] of pts) put(x + a, y + b, c);
    }
  }
  // 平面の形
  function ring2(cx, cy, r, n = 20, ry = r) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  function round2(x0, y0, x1, y1, r) {
    const p = [];
    [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([x, y, q]) => {
      for (let i = 0; i <= 4; i++) {
        const a = (q + i / 4) * Math.PI / 2;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      }
    });
    return p;
  }
  function star2(cx, cy, r, inner, n = 5, rot = Math.PI / 2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, d = i % 2 ? inner : r;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  OX = 40; OY = 51;
  const DEEP = C("#1b3f9e"), CYAN = C("#45bcff"), PALE = C("#a8ecff"), MIST = C("#7ab4f4");
  const GEM = R("#1d48a4 #2a7cdc #4cc0ff #a4e8ff #ffffff");

  // 地面（z = 0）の点。線は画面上で1ドットずつ結び、周りに濃い縁を付けて光らせる
  const ground = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, 0];
  const core = new Map();
  function line3(a, b, color) {
    const s = scr(a), e = scr(b), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(s[0] + (e[0] - s[0]) * i / n), y = Math.floor(s[1] + (e[1] - s[1]) * i / n);
      core.set(y * N + x, color);
    }
  }
  function circle3(r, color, from = 0, to = TAU, n = 72) {
    for (let i = 0; i < n; i++) line3(ground(from + (to - from) * i / n, r), ground(from + (to - from) * (i + 1) / n, r), color);
  }
  const put = (i, color) => plot(i, 2 * (Math.floor(i / N) + 0.5 - OY), color, 0);

  function scene(t) {
    const spin = t / 48 * TAU / 6;
    const pulse = 0.5 + 0.5 * Math.sin(t / 16 * TAU);
    core.clear();

    circle3(23.8, CYAN);
    circle3(17, CYAN);
    circle3(5.5 + pulse, CYAN);
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 3; i++) {
        const a = spin - Math.PI / 2 + k * Math.PI / 3 + i * TAU / 3;
        line3(ground(a, 16.6), ground(a + TAU / 3, 16.6), CYAN);
      }
    }
    // 二重円の間を回る文字印（4ドット幅の隙間を空けて並べる）
    for (let i = 0; i < 12; i++) {
      const a = -spin * 1.5 + i * TAU / 12, kind = i % 3;
      const lit = (i + Math.floor(t / 4)) % 3 === 0 ? PALE : CYAN;
      if (kind === 0) line3(ground(a, 19.3), ground(a, 21.7), lit);
      else if (kind === 1) line3(ground(a - 0.07, 20.5), ground(a + 0.07, 20.5), lit);
      else { line3(ground(a - 0.06, 21.3), ground(a, 19.5), lit); line3(ground(a, 19.5), ground(a + 0.06, 21.3), lit); }
    }

    obj(() => {
      for (let y = 2; y < N - 2; y++) {
        for (let x = 2; x < N - 2; x++) {
          const i = y * N + x;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, gx = sy + sx / 2, gy = sy - sx / 2, r = Math.hypot(gx, gy);
          if (core.has(i)) put(i, core.get(i));
          else if (core.has(i - N) || (r > 22.8 && (core.has(i - 1) || core.has(i + 1) || core.has(i + N)))) put(i, DEEP);
          else if (r < 16 && (x + y * 2) % 4 === 0 && r < 8 + 7 * pulse) put(i, MIST);
        }
      }
    }, 0, 0);

    // 魔法陣の上に浮かぶ結晶
    const lift = 17 + Math.round(Math.sin(t / 48 * TAU) * 2);
    at([0, 0, lift], rz(t / 48 * Math.PI / 2 + 0.25), () => obj(() => {
      const top = [0, 0, 11], low = [0, 0, -10], w = 6.2;
      const ring = [[w, 0, 0], [0, w, 0], [-w, 0, 0], [0, -w, 0]];
      for (let i = 0; i < 4; i++) {
        const a = ring[i], b = ring[(i + 1) % 4], n = [a[0] + b[0], a[1] + b[1], 0];
        face([[a, b, top]], [n[0], n[1], w * w / 11], GEM);
        face([[a, b, low]], [n[0], n[1], -w * w / 10], GEM);
      }
      stroke([[w, 0, 0], top, [0, w, 0]], PALE, 2);
    }, 1, DEEP));
    for (let i = 0; i < 3; i++) {
      const a = t / 48 * TAU + i * TAU / 3, p = [Math.cos(a) * 12, Math.sin(a) * 12, lift + Math.sin(a * 2) * 2];
      obj(() => orb(p, [1.8, 1.8, 1.8], GEM), 1, DEEP);
    }

    // 立ちのぼる光の柱と粒
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + 0.3, s = scr(ground(a, 24.6));
      const h = 7 + Math.round(5 * Math.sin(t / 24 * TAU + i * 2.2));
      for (let j = 2; j < h; j++) {
        if (j > h * 0.55 && (j + t) % 2) continue;
        mote(s[0], s[1] - j, j < h * 0.35 ? CYAN : MIST);
      }
    }
    for (let i = 0; i < 8; i++) {
      const age = (t + i * 6) % 48;
      if (age > 40) continue;
      const a = i * 2.399, r = 9 + (i * 7) % 15;
      const s = scr([Math.cos(a) * r, Math.sin(a) * r, age * 0.85]);
      const size = age < 4 ? 1 : age < 26 ? (i % 3 === 0 ? 3 : 2) : 1;
      spark(s[0] + Math.sin(age / 5 + i) * 1.6, Math.max(6, s[1]), size, CYAN, DEEP);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    if (!cache[t]) {
      col.fill(0); dep.fill(-1e9); buf.fill(0);
      over.length = 0; under.length = 0;
      M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0];
      cur = 1; count = 1; curGap = 3; curRim = K;
      scene(t);
      flush();
      cache[t] = buf.slice();
    }
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_magic_circle_blue_iso;
}
]);
