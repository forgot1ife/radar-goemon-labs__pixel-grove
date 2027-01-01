window.pixelBatch("9501-iso",[
function(){
const ui_mic_voice_iso = (() => {
  // 音声マイク　12fps（2:1アイソメ立体）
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
  OY = 60;
  const BLUE = R("#172563 #2647a8 #3776dc #5aa8fb #c9ecff");
  const PULSE = R("#1c3480 #2e62cc #459cf2 #7accff #e4f8ff");
  const SILVER = R("#3a4368 #66759e #97a9c9 #cbdaee #ffffff");
  const DARK = R("#141a33 #1f2746 #2e3a62 #46558a #7a8bbc");
  const WAVE = R("#1c62b4 #2b93e6 #45c2ff #93e4ff #e6fbff");

  function scene(t) {
    const beat = Math.pow(0.5 + 0.5 * Math.sin(t / 12 * TAU), 2);
    const bob = Math.round(Math.sin(t / 48 * TAU) * 1.2);
    const E = [0.707, -0.707, 0];

    obj(() => {
      lathe([[0, 0], [12, 0], [13, 2], [11.5, 4], [7, 5.5], [0, 6]], BLUE, null, 32);
      stroke([0.35, 0.7, 1.05, 1.4, 1.75, 2.1].map(a => [Math.cos(a) * 11.6, Math.sin(a) * 11.6, 4]), BLUE[4], 2);
    });
    obj(() => lathe([[0, 5], [4.6, 5], [4.6, 8], [2.6, 9], [2.6, 19]], SILVER, null, 20));

    obj(() => {
      const arc = [];
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI + i / 20 * Math.PI, c = Math.cos(a) * 13.5;
        arc.push([E[0] * c, E[1] * c, 32 + bob + Math.sin(a) * (13.5 + bob)]);
      }
      pipe(arc, 1.8, SILVER);
      for (const k of [-1, 1]) orb([E[0] * 13.5 * k, E[1] * 13.5 * k, 33 + bob], [2.9, 2.9, 2.9], BLUE);
    });

    obj(() => at([0, 0, bob], null, () => {
      const swell = beat * 0.6;
      const r = 10 + swell;
      lathe([[0, 21], [5, 22], [r * 0.86, 25], [r, 29], [r, 33], [r, 35], [r, 44], [r * 0.93, 48], [r * 0.7, 51.4], [r * 0.4, 53.4], [0, 54.4 + swell]], BLUE, (p, lv) => {
        const z = p[2];
        if (z > 31.5 && z < 34.5) return SILVER[z > 33.2 ? Math.min(4, lv + 1) : lv];
        if (z > 37) {
          const a = Math.atan2(p[1], p[0]);
          if ((z - 37) % 4 < 1.6) return DARK[lv];
          if (Math.abs(((a * 7 / Math.PI) % 2 + 2) % 2 - 1) < 0.14) return SILVER[Math.max(0, lv - 1)];
          return beat > 0.6 ? PULSE[lv] : BLUE[lv];
        }
        return BLUE[lv];
      }, 32);
      const led = [r * 0.71, r * 0.71, 27];
      for (const [dx, dz] of [[0, 0], [1, -0.5], [-1, 0.5], [0, -1]]) dot([led[0] + dx * 0.7, led[1] - dx * 0.7, led[2] + dz], beat > 0.5 ? WHITE : WAVE[3], 4);
      stroke([[-1.5, 10.2, 29], [-1.5, 10.2, 45], [-1.3, 9, 49]], BLUE[4], 3);
      stroke([[-3, 9.8, 39], [-3, 9.8, 45]], WHITE, 3);
    }));

    // 左右に広がる水平の音波（立体の円弧）
    for (let k = 0; k < 2; k++) {
      const u = ((t + 8 + k * 12) % 24) / 24;
      const rad = 16.5 + u * 8.5, span = 0.5 + u * 0.22;
      const thick = 1.75 * Math.sin(Math.PI * (0.12 + u * 0.82));
      if (thick < 0.6) continue;
      for (const mid of [-Math.PI / 4, Math.PI * 0.75]) {
        const arc = [];
        for (let i = 0; i <= 14; i++) {
          const a = mid - span + i / 14 * span * 2;
          arc.push([Math.cos(a) * rad, Math.sin(a) * rad, 39 + bob + Math.sin(t / 12 * TAU + i * 0.45) * 0.7]);
        }
        obj(() => pipe(arc, f => thick * (0.45 + 0.55 * Math.sin(Math.PI * f)), u < 0.55 ? WAVE : BLUE, null, 7));
      }
    }
    if (beat > 0.55) {
      const s = beat > 0.85 ? 3 : 2;
      spark(14, 12, s, WAVE[2]);
      spark(66, 16, s - 1, WAVE[2]);
    } else {
      spark(13, 56, 1, WAVE[2]);
      spark(68, 54, 1, WAVE[2]);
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
return ui_mic_voice_iso;
},
function(){
const ui_eye_preview_iso = (() => {
  // プレビュー目玉　12fps（2:1アイソメ立体）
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
  OX = 40; OY = 43;
  const BLUE = R("#162a60 #2650a8 #3b7ddc #66b4fb #c6ecff");
  const BALL = R("#5d719f #93a9d2 #cbdaf0 #f1f6ff #ffffff");
  const SIDE = R("#0d1a40 #172f6a #224692 #3261b8 #5c92e2");
  const PUPIL = C("#121126"), IRIS0 = C("#102a66"), IRIS1 = C("#1a56bc"), IRIS2 = C("#2a92ee"), IRIS3 = C("#66d2ff"), IRIS4 = C("#c2f4ff"), SHADE = C("#8294c0"), GLOW = C("#a6f2ff");

  function scene(t) {
    let open = 1;
    if (t >= 20 && t < 31) open = [0.74, 0.4, 0.12, 0, 0, 0.1, 0.42, 0.78, 1.08, 1.04, 1.02][t - 20];
    const bob = Math.round(Math.sin(t / 48 * TAU) * 1.2);
    const look = t < 18 ? Math.round(Math.sin(t / 18 * TAU) * 2) : 0;
    const top = (u, w, h) => h * Math.pow(Math.max(0, 1 - (u / w) * (u / w)), 0.72);
    const almond = (w, ht, hb) => {
      const p = [];
      for (let i = 0; i <= 18; i++) { const u = -w + w * i / 9; p.push([u, top(u, w, ht)]); }
      for (let i = 17; i >= 1; i--) { const u = -w + w * i / 9; p.push([u, -top(u, w, hb)]); }
      return p;
    };
    const iw = 20.5, it = 14 * open, ib = 11.5 * open;
    const inside = (u, v, pad = 0) => Math.abs(u) < iw && v < top(u, iw, it) - pad && v > -top(u, iw, ib) + pad;

    at([0, 0, bob], rz(-0.3), () => {
      if (open <= 0.08) {
        const arch = u => Math.pow(Math.max(0, 1 - (u / 26) * (u / 26)), 0.8);
        const low = u => 1 - 11 * arch(u), high = u => 1 + 8 * arch(u);
        obj(() => {
          const lid = [];
          for (let i = 0; i <= 16; i++) { const u = -26 + i * 3.25; lid.push([u, high(u)]); }
          for (let i = 15; i >= 1; i--) { const u = -26 + i * 3.25; lid.push([u, low(u)]); }
          panel([lid], -0.5, 4, BLUE, SIDE, (p, lv) => {
            if (p[1] < 3.9) return undefined;
            const d = p[2] - low(p[0]);
            if (d < 2.4) return BLUE[1];
            return p[2] > high(p[0]) - 3 && p[0] < 9 ? BLUE[4] : p[0] < -4 ? BLUE[3] : BLUE[2];
          });
          const line = [];
          for (let i = 0; i <= 16; i++) { const u = -23 + i * 46 / 16; line.push([u, 4.6, low(u) + 4]); }
          stroke(line, K, 6);
          stroke(line.map(p => [p[0], p[1], p[2] + 1.8]), BLUE[4], 6);
        });
        for (const [u, len] of [[-14, 6], [0, 7], [14, 6]]) {
          const base = low(u), out = Math.sign(u);
          obj(() => pipe([[u, 2, base + 1], [u * 1.07 + out * 0.3, 2, base - len * 0.45], [u * 1.16 + out * 1.4, 2, base - len * 0.82], [u * 1.24 + out * 3.4, 2, base - len]], f => 1.7 - f, BLUE, null, 7));
        }
        return;
      }
      // まぶた（厚みのある青い縁）
      obj(() => {
        const outer = almond(26, 6 + 13.5 * open, 5.5 + 10.5 * open);
        panel([outer, almond(iw, it, ib)], -0.5, 4, BLUE, SIDE, (p, lv) => {
          if (p[1] < 3.9) return undefined;
          const edgeTop = top(p[0], 26, 6 + 13.5 * open);
          if (p[2] > edgeTop - 1.8 && p[0] < 9) return BLUE[4];
          return p[2] > 0 ? (p[0] < -4 ? BLUE[3] : BLUE[2]) : (p[0] > 6 ? BLUE[1] : BLUE[2]);
        });
      });
      for (const [u, len] of [[-13, 6], [0, 7], [13, 6]]) {
        const base = top(u, 26, 6 + 13.5 * open), out = Math.sign(u);
        obj(() => pipe([[u, 2, base - 1], [u * 1.07 + out * 0.3, 2, base + len * 0.45], [u * 1.16 + out * 1.4, 2, base + len * 0.82], [u * 1.24 + out * 3.4, 2, base + len]], f => 1.7 - f, BLUE, null, 7));
      }
      // 白目は丸い眼球として立体に
      obj(() => orb([0, -7, 0], [24, 10.5, 19], BALL, (p, lv) => {
        if (!inside(p[0], p[2])) return 0;
        if (p[2] > top(p[0], iw, it) - 2.6) return SHADE;
        return BALL[Math.min(4, lv + 1)];
      }), 3);
      obj(() => orb([look, 0, -0.5], [10.6, 5, 10.6], BLUE, p => {
        if (!inside(p[0], p[2])) return 0;
        const du = p[0] - look, dv = p[2] + 0.5, d = Math.hypot(du, dv) / 10.6;
        if (d > 0.86) return IRIS0;
        if (d < 0.46) return PUPIL;
        if (p[2] > top(p[0], iw, it) - 2.8) return IRIS0;
        const low = -dv / 10.6 + du * 0.02;
        if (low > 0.45 && d < 0.78) return IRIS4;
        if (low > 0.1) return IRIS3;
        return Math.floor((Math.atan2(dv, du) + Math.PI) * 4.8) % 2 ? IRIS2 : IRIS1;
      }), 0.5);
      // 瞳の光
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) < 4 && inside(look - 4 + i * 0.8, 4 + j)) dot([look - 4 + i * 0.8, 5.5, 3.6 + j], WHITE, 7);
      }
      for (const [du, dv] of [[3.6, -3.4], [4.4, -3.4], [3.6, -4.4], [4.4, -4.4]]) if (inside(look + du, dv)) dot([look + du, 4.6, dv], GLOW, 7);
      // まばたき直後の斜めの光
      if (t >= 28 && t < 38) {
        const s = -18 + (t - 28) * 4;
        for (let v = -9; v <= 11; v++) {
          const u = s + v * 0.55;
          if (inside(u, v, 1)) { dot([u, 5.5, v], WHITE, 9); dot([u + 1, 5.5, v], GLOW, 9); }
        }
      }
    });

    if (t >= 30 && t < 40) {
      const s = [2, 3, 4, 5, 5, 4, 3, 2, 2, 1][t - 30];
      spark(64, 14, s, C("#ffd94a"));
      spark(14, 66, s - 2, BLUE[3]);
    } else if (t >= 6 && t < 16) {
      spark(14, 16, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t - 6], GLOW);
    } else {
      spark(65, 15, 1, BLUE[3]);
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
return ui_eye_preview_iso;
},
function(){
const gui_sword_battle_iso = (() => {
  // 戦闘開始アイコン　12fps（2:1アイソメ立体）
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
  const STEEL = R("#35405f #5a6b94 #8fa5c9 #cfe0f7 #ffffff");
  const GOLD = R("#6b3a10 #a96716 #e3a127 #ffd652 #fff6c0");
  const RED = R("#4c1226 #81223a #bd3a4e #ea6c74 #ffb4ae");
  const NAVY = R("#142552 #213f86 #3766c2 #669df0 #bfdcff");
  const GEMR = C("#ff5c70"), GEMB = C("#5ac8ff"), YEL = C("#ffe25e"), ORG = C("#ff8a24");

  function sword(pos, phi, grip, gem, gleam) {
    at(pos, ry(-phi), () => at([-9, 0, 0], null, () => {
      // 刃：中央の稜線が盛り上がる菱形断面
      obj(() => {
        const blade = [[-6, -4.4], [31, -3.8], [40, 0], [31, 3.8], [-6, 4.4]];
        const map = (p, w) => [p[0], w, p[1]];
        walls([blade], -2, 0, map, STEEL);
        const shine = (p, lv) => Math.abs(p[0] - gleam) < 2.4 ? WHITE : undefined;
        for (const k of [1, -1]) {
          const a = [-6, 0, 4.4 * k], b = [31, 0, 3.8 * k], c = [31, 2.2, 0], d = [-6, 2.8, 0], e = [40, 0, 0];
          face([[a, b, c, d]], cross(sub(c, a), sub(d, b)), STEEL, shine, true);
          face([[b, e, c]], cross(sub(e, b), sub(c, b)), STEEL, shine, true);
        }
        stroke([[-5, 2.9, 0], [30, 2.3, 0]], STEEL[0], 3);
      });
      // 柄
      obj(() => pipe([[-20, 0, 0], [-16, 0, 0], [-12, 0, 0], [-8, 0, 0]], 2.1, grip, (p, lv) => Math.floor((p[0] + 40) / 2) % 2 ? grip[Math.max(0, lv - 1)] : grip[Math.min(4, lv + 1)]));
      obj(() => {
        orb([-22, 0, 0], [3.3, 3.3, 3.3], GOLD);
        dot([-22, 3.4, 0.5], gem, 3); dot([-23, 3.4, 0.5], gem, 3); dot([-22, 3.4, 1.5], WHITE, 3);
      });
      // 鍔
      obj(() => {
        panel([[[-9, -4], [-10, -9], [-8, -11], [-6, -9.5], [-5.5, -4], [-5.5, 4], [-6, 9.5], [-8, 11], [-10, 9], [-9, 4]]], -1.5, 2.5, GOLD);
        orb([-7.8, 3.6, 0], [2.6, 2, 2.6], gem === GEMR ? RED : NAVY);
        dot([-8.6, 6, 0.8], WHITE, 3);
      });
    }));
  }

  function scene(t) {
    const hit = t < 12 ? 1 - t / 12 : 0;
    const spread = t >= 30 && t < 42 ? ease((t - 30) / 10) : t >= 42 ? 1 - Math.pow((t - 42) / 6, 2) : 0;
    const shake = t < 6 ? (t % 2 ? -1 : 1) * (1 - t / 6) * 1.6 : 0;
    const gleam = t >= 16 && t < 28 ? -8 + (t - 16) * 3.6 : -99;
    const a = 0.84 + spread * 0.09;
    at([0, 0, 0], rz(-0.25), () => {
      sword([spread * 4.5 + shake, -3.5, spread], Math.PI - a, NAVY, GEMB, gleam - 2);
      sword([-spread * 4.5 - shake, 3.5, spread], a, RED, GEMR, gleam);
    });

    if (hit > 0) {
      const r = Math.round(3 + hit * 5);
      spark(40, 39, r, hit > 0.5 ? YEL : ORG, ORG);
      const d = 14 + (1 - hit) * 17;
      [[-1, -0.55], [1, -0.55], [-0.15, -1], [0.2, -1], [-1, 0.25], [1, 0.2], [0, 1]].forEach(([dx, dy], i) => {
        const x = 40 + dx * d * (i % 2 ? 1 : 0.82), y = 39 + dy * d * 0.9 + (1 - hit) * (1 - hit) * 7;
        spark(x, y, hit > 0.6 ? 2 : 1, i % 2 ? YEL : ORG, C("#7a2a10"));
      });
    } else if (t >= 30 && t < 44) {
      spark(12, 33, 1, YEL); spark(68, 45, 1, YEL);
    } else if (t >= 46) {
      spark(40, 39, 3, YEL, ORG);
    }
    if (t >= 20 && t < 29) spark(61, 13, [1, 2, 3, 4, 3, 3, 2, 1, 1][t - 20], STEEL[3]);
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
return gui_sword_battle_iso;
},
function(){
const gui_shield_defense_iso = (() => {
  // 防御ガード印　12fps（2:1アイソメ立体）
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
  OX = 40; OY = 39;
  const SILVER = R("#3b466b #63749d #96aacb #cddcf0 #ffffff");
  const BLUE = R("#10205a #18348a #2554bc #3f7ee6 #8cc4ff");
  const DEEP = R("#0c1846 #122870 #1c429c #2e64cc #66a4f4");
  const GOLD = R("#6b3a10 #a96716 #e3a127 #ffd652 #fff6c0");
  const CYAN = R("#1466b8 #2493e4 #48c8ff #a4ecff #ffffff");

  const HW = 21;
  const half = v => v >= 6 ? HW : HW * Math.max(0, 1 - Math.pow((6 - v) / 34, 1.8));
  const crest = u => 22 + 5 * Math.pow(Math.max(0, 1 - Math.abs(u) / HW), 0.7);
  const bulge = u => 6 * (1 - (u / 24) * (u / 24));

  function scene(t) {
    const brace = t >= 6 && t < 22 ? Math.sin((t - 6) / 16 * Math.PI) : 0;
    const bob = Math.sin(t / 48 * TAU) * 0.8;
    const sweep = t >= 8 && t < 30 ? -36 + (t - 8) * 3.6 : -999;
    const gleam = (u, v) => Math.abs(u + v * 0.55 - sweep) < 2.6;

    at([brace * 1.5, brace * 3.5, Math.round(bob)], rz(-0.34), () => {
      const line = [];
      for (let i = 0; i <= 14; i++) { const u = -HW + i * HW / 7; line.push([u, crest(u)]); }
      for (let i = 1; i <= 17; i++) { const v = crest(HW) - i * (crest(HW) + 28) / 17; line.push([half(v), v]); }
      for (let i = 16; i >= 1; i--) { const v = crest(HW) - i * (crest(HW) + 28) / 17; line.push([-half(v), v]); }

      // 盾の厚み（側面の壁）
      obj(() => {
        for (let i = 0; i < line.length; i++) {
          const a = line[i], b = line[(i + 1) % line.length];
          face([[[a[0], bulge(a[0]) - 6, a[1]], [b[0], bulge(b[0]) - 6, b[1]], [b[0], bulge(b[0]), b[1]], [a[0], bulge(a[0]), a[1]]]], [a[1] - b[1], 0, b[0] - a[0]], SILVER);
        }
      });
      // 丸くふくらんだ表面と紋章
      obj(() => sheet((a, b) => {
        const k = b * 2 - 1, v = -28 + a * (crest(k * HW) + 28), u = k * half(v);
        return [u, bulge(u), v];
      }, 22, 16, BLUE, (p, lv) => {
        const u = p[0], v = p[2];
        const cross1 = (Math.abs(u) < 3 && v > -18 && v < 20) || (Math.abs(v - 6) < 3 && Math.abs(u) < 15);
        const cross2 = (Math.abs(u) < 4.3 && v > -19.5 && v < 21.5) || (Math.abs(v - 6) < 4.3 && Math.abs(u) < 16.5);
        if (cross1) return gleam(u, v) ? WHITE : SILVER[Math.min(4, lv + 1)];
        if (cross2) return DEEP[0];
        if (gleam(u, v)) return CYAN[Math.min(4, lv + 1)];
        return u < 0 ? BLUE[lv] : DEEP[lv];
      }));
      // 銀の縁
      obj(() => {
        const rim = line.concat([line[0]]).map(([u, v]) => [u, bulge(u) + 0.8, v]);
        pipe(rim, 2.3, SILVER, (p, lv) => gleam(p[0], p[2]) ? WHITE : SILVER[Math.min(4, lv + 1)], 8);
      });
      // 中央の金の鋲と青い宝玉
      obj(() => {
        orb([0, 6, 6], [6.4, 3.6, 6.4], GOLD);
        orb([0, 9, 6], [3.2, 2.2, 3.2], CYAN);
        dot([-1.2, 11.5, 7.4], WHITE, 3); dot([-0.2, 11.5, 7.8], WHITE, 3);
      });
      for (const [u, v] of [[-16, 17], [16, 17], [0, -21]]) obj(() => orb([u, bulge(u) + 0.4, v], [2, 1.6, 2], GOLD));

      // 守護の光
      if (t >= 8 && t < 28) {
        const p = (t - 8) / 20, out = 2.6 + p * 3.2;
        for (const k of [-1, 1]) {
          const arc = [];
          for (let i = 0; i <= 12; i++) {
            const v = -14 + i * 3;
            arc.push([k * (half(v) + out), -2, v]);
          }
          obj(() => pipe(arc, f => 1.7 * Math.sin(Math.PI * (0.08 + f * 0.84)) * (1 - p * 0.6), CYAN, null, 7), 3, DEEP[1]);
        }
      }
    });

    if (t >= 24 && t < 34) spark(61, 12, [1, 2, 3, 4, 5, 4, 3, 2, 1, 1][t - 24], CYAN[2]);
    const tw = (t + 4) % 24;
    if (tw < 10) spark(13, 62, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][tw], CYAN[2]);
    if (t < 8 || t >= 36) spark(66, 58, 1, CYAN[2]);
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
return gui_shield_defense_iso;
},
function(){
const gui_boot_escape_iso = (() => {
  // 逃走ダッシュ印　12fps（2:1アイソメ立体）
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
  OX = 45; OY = 56; PERIOD = 24;
  const BLUE = R("#142258 #22429a #356ed4 #59a2fa #bfe4ff");
  const SOLE = R("#1f1626 #35263a #503a4e #73586a #a58c9c");
  const CREAM = R("#7d6a70 #b4a096 #e6d8c2 #fff6e4 #ffffff");
  const GOLD = R("#6b3a10 #a96716 #e3a127 #ffd652 #fff6c0");
  const FEATHER = R("#2e4a8c #4f7cc8 #7db4f2 #b8defd #f2fbff");
  const WIND = R("#6a7fb2 #93a9d8 #c4d6fa #eef5ff #ffffff");

  function scene(t) {
    const ph = t / 24 * TAU;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const lean = 0.09 + Math.sin(ph) * 0.07;
    const flap = Math.sin(ph * 2 + 0.6) * 0.15;
    const yaw = rz(-0.3);

    // 後ろへ流れる三本の疾走ライン
    at([0, 0, 0], yaw, () => {
      [[8, -3, -11, 10, 0], [5, 4, -13, 8.5, 0.33], [2, 11, -14, 8.5, 0.66]].forEach(([y, z, end, len, shift]) => {
        const u = (t / 12 + shift) % 1;
        const x1 = end - u * 4, l = len * (0.72 + 0.28 * Math.sin(Math.PI * u));
        obj(() => pipe([[x1 - l, y, z], [x1 - l * 0.5, y, z], [x1, y, z]], f => 0.5 + f * 1.25, WIND, null, 7), 3, WIND[0]);
      });
    });

    const wing = a => at([-6, 10, 17], ry(a), () => {
      // 段になった羽根（外側の風切り羽と内側の小羽）
      obj(() => {
        panel([[[3, 6], [-3, 15], [-11, 20], [-19, 22], [-14, 15], [-20, 11], [-13, 8], [-17, 3], [-10, 1], [-4, -3], [2, -3]]], 0, 1.8, FEATHER);
        stroke([[-3, 2, 6], [-10, 2, 14], [-17, 2, 20]], FEATHER[1], 2);
        stroke([[-4, 2, 3], [-10, 2, 8], [-18, 2, 11]], FEATHER[1], 2);
        stroke([[-4, 2, 0], [-9, 2, 2], [-15, 2, 3]], FEATHER[1], 2);
      }, 1.5);
      obj(() => panel([[[3, 5], [-3, 11], [-11, 14], [-8, 9], [-11, 6], [-6, 4], [-9, 0], [-1, -2]]], 1.8, 3.4, WIND), 1.2);
      obj(() => orb([1, 4, 1.5], [3.2, 2, 3.2], GOLD), 1.5);
    });

    at([0, 0, bob], yaw, () => at([0, 0, 0], ry(lean), () => {
      // 靴底とかかと
      obj(() => {
        const sole = [[-12, -5], [-9, -8.5], [0, -8.5], [11, -9.5], [17.5, -8], [20.5, -3.5], [20.5, 3.5], [17.5, 8], [11, 9.5], [0, 8.5], [-9, 8.5], [-12, 5]];
        slab([sole], 0, 3.6, SOLE, SOLE, p => p[2] > 2.6 ? CREAM[2] : undefined);
        box(-11.5, -3, -7.5, 7.5, -2.5, 0, SOLE);
      });
      // 甲とつま先
      obj(() => {
        orb([8.6, 0, 6], [12, 8.8, 8], BLUE, p => p[2] < 3.4 ? 0 : undefined);
        orb([-2, 0, 9], [9.4, 9, 9], BLUE, p => p[2] < 3.4 ? 0 : undefined);
        for (const x of [6.5, 10, 13.5]) {
          const line = [];
          for (let i = -4; i <= 4; i++) {
            const y = i * 1.1, k = 1 - Math.pow((x - 9) / 12.5, 2) - Math.pow(y / 8.8, 2);
            line.push([x, y, 6.3 + 8 * Math.sqrt(Math.max(0, k))]);
          }
          stroke(line, WHITE, 3);
          stroke(line.map(p => [p[0] + 1, p[1], p[2] - 0.4]), BLUE[1], 3);
        }
        stroke([[16, 5.6, 9], [18.5, 3, 9.5], [19.8, 0, 9]], BLUE[4], 3);
      });
      // すね部分
      obj(() => at([-3, 0, 0], null, () => lathe([[8.2, 9], [7.9, 17], [8.4, 23], [9.2, 30]], BLUE, null, 24)));
      obj(() => at([-3, 0, 0], null, () => lathe([[8.6, 16.5], [9.4, 17], [9.4, 20.5], [8.6, 21]], GOLD, null, 24)), 1.5);
      // 折り返し
      obj(() => at([-3, 0, 0], null, () => {
        lathe([[9.2, 27], [11, 28.5], [11.4, 34], [10, 35.6]], CREAM, null, 24);
        lathe([[10, 35.6], [6.4, 35.6]], GOLD, null, 24);
        lathe([[6.4, 35.6], [0, 35.6]], BLUE, () => BLUE[0], 24);
      }));
      obj(() => {
        box(1, 6.5, 7.6, 10.6, 15.6, 22, GOLD);
        dot([3.5, 10.8, 18.5], BLUE[0], 3); dot([3.5, 10.8, 19.5], BLUE[0], 3); dot([2.5, 10.8, 19], BLUE[0], 3); dot([4.5, 10.8, 19], BLUE[0], 3);
      }, 1.5);
      wing(flap);
    }));

    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 6) % 12) / 12;
      const x = -11 - u * 6, y = 7 - i * 4, z = -1 + u * 2, r = 2.5 * (1 - u * 0.7);
      if (r > 0.9) at([0, 0, 0], yaw, () => obj(() => orb([x, y, z], [r, r, r * 0.85], WIND), 3, WIND[0]));
    }
    if (t % 12 < 6) spark(66, 18, [1, 2, 3, 3, 2, 1][t % 12], C("#59c8ff"));
    else spark(68, 36, 1, C("#59c8ff"));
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
return gui_boot_escape_iso;
},
function(){
const gui_crown_victory_iso = (() => {
  // 勝利の王冠　12fps（2:1アイソメ立体）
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
  const GOLD = R("#6e3410 #a96214 #e2991f #ffd040 #fff3a4");
  const INNER = R("#4a1e14 #6e3410 #9a5812 #c47e18 #e8aa30");
  const RED = R("#480a22 #7e1230 #c01e3a #ee4650 #ff9a8c");
  const BLUE = R("#14246a #1f48b0 #2f7ce8 #62b8ff #d0efff");
  const HALO = C("#ffd84a"), HALO2 = C("#ffee9c"), EDGE = C("#7a3c0e");

  const radius = z => 16.5 + z * 0.17;
  const wall = a => {
    let d = ((a - Math.PI / 4) / (Math.PI / 3)) % 1;
    d = Math.abs(d < 0 ? d + 1 : d);
    d = Math.min(d, 1 - d) * 2;
    return 11 + 14 * Math.pow(1 - d, 1.35);
  };
  const around = (a, z, r = radius(z)) => [Math.cos(a) * r, Math.sin(a) * r, z];

  function scene(t) {
    const bob = Math.round(Math.sin(t / 48 * TAU) * 2);

    // 後ろの光輪と回る光の筋（背景側）
    const cy = 37 + bob;
    for (let y = 3; y < 77; y++) {
      for (let x = 3; x < 77; x++) {
        const dx = x + 0.5 - 40, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
        const ray = ((Math.atan2(dy, dx) / TAU * 12 + t / 24) % 1 + 1) % 1;
        if (d >= 30.2 && d < 31.6) mote(x, y, HALO);
        else if (d >= 31.6 && d < 33.4 && (x + y) % 2 === 0) mote(x, y, HALO2);
        else if (d > 24 && d < 29 && ray < 0.34 && (x + y) % 2 === 0) mote(x, y, d < 26.5 ? HALO : HALO2);
      }
    }

    at([0, 0, bob], null, () => {
      obj(() => orb([0, 0, 5], [15, 15, 14], RED, p => p[2] < 4 ? 0 : undefined));
      obj(() => {
        const n = 48;
        for (let i = 0; i < n; i++) {
          const a = Math.PI / 4 + i / n * TAU, b = Math.PI / 4 + (i + 1) / n * TAU, m = (a + b) / 2;
          const facing = Math.cos(m) + Math.sin(m) > 0.17;
          const ha = wall(a), hb = wall(b);
          face([[around(a, 0), around(b, 0), around(b, hb), around(a, ha)]], [Math.cos(m), Math.sin(m), -0.17], facing ? GOLD : INNER, (p, lv) => {
            if (!facing) return undefined;
            if (p[2] < 2.2) return GOLD[Math.max(0, lv - 1)];
            if (p[2] < 4) return GOLD[Math.min(4, lv + 2)];
            if (p[2] > 9 && p[2] < 10.4) return GOLD[0];
            return undefined;
          }, true);
          stroke([around(a, ha), around(b, hb)], facing ? GOLD[4] : GOLD[2], 1.5);
        }
      });
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 4 + i * Math.PI / 3, p = around(a, 26.4, radius(25));
        obj(() => {
          orb(p, [2.9, 2.9, 2.9], GOLD);
          if (i !== 3) dot([p[0] - 0.4, p[1] + 1.4, p[2] + 2], WHITE, 4);
        });
      }
      for (const k of [-1, 1]) {
        const p = around(Math.PI / 4 + k * Math.PI / 3, 6.6, radius(6.6) + 0.4);
        obj(() => { orb(p, [2.5, 2.5, 3], BLUE); dot([p[0], p[1] + 1, p[2] + 1.6], WHITE, 4); });
      }
      // 正面の赤い宝石と台座
      const g = around(Math.PI / 4, 6.6, radius(6.6));
      at(g, rz(-Math.PI / 4), () => {
        obj(() => panel([ring2(0, 0, 6.6, 12, 7.2)], -1, 1, GOLD));
        obj(() => {
          orb([0, 1, 0], [4.8, 3.4, 5.6], RED);
          dot([-2, 4.4, 2.4], WHITE, 3); dot([-1, 4.6, 2.4], WHITE, 3); dot([-2, 4.4, 1.4], WHITE, 3); dot([2, 4, -2.6], RED[4], 3);
        });
      });
    });

    [[10, 14, 0], [68, 16, 1.9], [11, 62, 3.6], [69, 58, 5]].forEach(([x, y, ph]) => {
      spark(x, y, 1.6 + 1.9 * Math.sin(t / 24 * TAU + ph), GOLD[3], EDGE);
    });
    if (t >= 20 && t < 30) spark(45, 45 + bob, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][t - 20], GOLD[4], RED[0]);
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
return gui_crown_victory_iso;
},
function(){
const gui_chest_reward_iso = (() => {
  // 報酬の宝箱印　12fps（2:1アイソメ立体）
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
  OX = 40; OY = 57;
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff1a0");
  const TRIM = R("#4e240e #7a420e #a96214 #d8921e #ffd25a");
  const RED = R("#52081e #8c1430 #c9243a #f25050 #ffa090");
  const GLOW = [C("#ffa228"), C("#ffc83e"), C("#ffe56a"), C("#fff6b4"), C("#ffffff")];

  function scene(t) {
    const u = t % 24;
    const hop = u >= 3 && u < 13 ? Math.round(4 * Math.sin(Math.PI * (u - 3) / 10)) : 0;
    const open = 0.5 + (hop / 4) * 0.14 + Math.sin(t / 12 * TAU) * 0.025;

    // 中からあふれる光の筋（背景側）
    [-166, -143, -118, -92, -66, -40, -16].forEach((deg, i) => {
      const a = deg * Math.PI / 180, len = 33 + 2.6 * Math.sin(t / 12 * TAU + i * 2.1);
      for (let d = 12; d < len; d += 0.7) {
        const w = 0.6 + d * 0.06;
        for (let q = -w; q <= w; q += 0.7) {
          const x = Math.round(41 + Math.cos(a) * d - Math.sin(a) * q), y = Math.round(38 - hop + Math.sin(a) * d * 0.95 + Math.cos(a) * q);
          if (x < 3 || y < 3 || x > 76 || y > 76 || (d > len - 6 && (x + y) % 2)) continue;
          mote(x, y, Math.abs(q) < w * 0.4 ? GLOW[2] : GLOW[1]);
        }
      }
    });

    at([0, 0, hop], null, () => {
      obj(() => box(-18, 18, -12, 12, 0, 17, GOLD, (p, lv) => {
        const [x, y, z] = p;
        if (z > 16.9) {
          if (Math.abs(x) > 15.6 || Math.abs(y) > 9.8) return TRIM[4];
          const d = Math.hypot(x / 15, y / 10);
          return d < 0.45 ? GLOW[4] : d < 0.7 ? GLOW[3] : d < 0.95 ? GLOW[2] : GLOW[1];
        }
        const front = y > 11.9, along = front ? x : y, edge = front ? 18 : 12;
        if (Math.abs(along) < 3.6) return RED[Math.min(4, along < -1.6 ? lv + 1 : lv)];
        if (Math.abs(along) < 4.6) return RED[0];
        if (Math.abs(along) > edge - 4) return Math.abs(along) > edge - 3 ? TRIM[Math.min(4, lv + 1)] : TRIM[0];
        if (z > 13.6) return z > 14.8 ? GOLD[Math.min(4, lv + 1)] : GOLD[0];
        if (z < 3) return z < 2 ? TRIM[lv] : GOLD[Math.min(4, lv + 1)];
        if (z > 5 && z < 11.6 && Math.abs(along) > 6 && Math.abs(along) < edge - 6) return GOLD[Math.max(0, lv - 1)];
        return GOLD[lv];
      }));
      for (const x of [-16, 16]) for (const z of [3.5, 14]) dot([x, 12.2, z], WHITE, 2);
      for (const y of [-10, 10]) for (const z of [3.5, 14]) dot([18.2, y, z], GOLD[4], 2);
      // 錠前の飾り
      obj(() => {
        box(-5, 5, 12, 14, 7, 15, GOLD);
        for (const [dx, dz] of [[0, 12], [-1, 12], [1, 12], [0, 13], [0, 11], [0, 10], [0, 9]]) dot([dx, 14.1, dz], K, 2);
      });

      // ふた（奥のちょうつがいで開くかまぼこ型）
      at([0, -12, 17.5], rx(open), () => {
        const arc = a => [12 - 12 * Math.cos(a), 9.5 * Math.sin(a)];
        obj(() => {
          sheet((a, b) => { const [y, z] = arc(a * Math.PI); return [-18 + 36 * b, y, z]; }, 12, 12, GOLD, (p, lv) => {
            const [x, y] = p, side = Math.abs(x);
            if (side < 3.6) return RED[Math.min(4, x < -1.6 ? lv + 1 : lv)];
            if (side < 4.6) return RED[0];
            if (side > 14) return side > 15 ? TRIM[Math.min(4, lv + 1)] : TRIM[0];
            if (y > 21.6 || y < 2.4) return GOLD[Math.min(4, lv + 1)];
            if (Math.abs(y - 12) < 0.8) return GOLD[0];
            return GOLD[lv];
          });
          for (const x of [-18, 18]) {
            const half = [];
            for (let i = 0; i <= 12; i++) { const [y, z] = arc(i / 12 * Math.PI); half.push([x, y, z]); }
            face([half], [Math.sign(x), 0, 0], GOLD, p => Math.hypot((p[1] - 12) / 12, p[2] / 9.5) > 0.72 ? TRIM[2] : undefined);
          }
          stroke([[-18, 24, 0], [18, 24, 0]], GOLD[4], 2);
        });
        // 赤いリボン結び
        for (const k of [-1, 1]) {
          const loop = [];
          for (let i = 0; i <= 18; i++) {
            const a = i / 18 * TAU;
            loop.push([k * (6 - 5.6 * Math.cos(a)), 12 + Math.sin(a) * 2.4, 12.2 + Math.sin(a) * 4 + (1 - Math.cos(a)) * 1.2]);
          }
          obj(() => pipe(loop, 1.8, RED, null, 7), 2);
        }
        obj(() => orb([0, 12, 11.5], [3, 3, 3], RED), 2);
      });
    });

    for (let i = 0; i < 5; i++) {
      const p = (t + i * 10) % 24;
      const x = 40 + (i - 2) * 11 + Math.sin(p / 3 + i) * 2, y = 30 - p * (0.9 + (i % 3) * 0.18);
      if (p > 2 && p < 20) spark(x, Math.max(6, y), p < 7 ? 1 : p < 14 ? 2 : 1, GLOW[1], C("#7a3c10"));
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
return gui_chest_reward_iso;
},
function(){
const gui_key_unlock_iso = (() => {
  // ステージ解放鍵　12fps（2:1アイソメ立体）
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
  OX = 40; OY = 62;
  const GOLD = R("#6e3410 #a96214 #e2991f #ffcc3a #fff1a0");
  const PLATE = R("#8a4a12 #c47e18 #f4b42c #ffdc54 #fff8c4");
  const STEEL = R("#35405f #5c6c96 #8ea2c6 #cddcf4 #ffffff");
  const GLOW = [C("#ffb020"), C("#ffe25e"), C("#fff8c8")];
  const RIM = C("#7a3c10");

  function scene(t) {
    const p = (t + 21) % 48;
    let lift = 0;
    if (p >= 10 && p < 14) lift = [3.5, 7, 9, 8][p - 10];
    else if (p >= 14 && p < 38) lift = p === 16 || p === 17 ? 9 : 8;
    else if (p >= 38 && p < 43) lift = [6, 5, 3, 2, 1][p - 38];
    const swing = p >= 11 && p < 38 ? ease((p - 11) / 7) : p >= 38 && p < 41 ? 1 - ease((p - 37) / 4) : 0;
    const shake = p >= 4 && p < 10 ? (p % 2 ? 1 : -1) : 0;
    const bump = p === 10 || p === 43 ? -1 : 0;
    const open = lift >= 6;

    if (open) {
      for (let y = 4; y < 62; y++) {
        for (let x = 3; x < 77; x++) {
          const dx = x - 38, dy = y - 34, d = Math.hypot(dx, dy);
          const a = ((Math.atan2(dy, dx) / TAU * 14 - t / 24) % 1 + 1) % 1;
          if (d > 25 && d < 35 && a < 0.3 && (x + y) % 2 === 0) mote(x, y, d < 30 ? GLOW[1] : GLOW[0]);
        }
      }
    }

    at([shake, 0, bump], rz(-0.26), () => {
      // U字の金具（右の脚を軸に持ち上がって回る）
      obj(() => at([11, 0, 24 + lift * 0.85], ry(swing * 0.3), () => at([0, 0, -24], null, () => {
        const path = [];
        for (let v = 22; v <= 33; v += 2.75) path.push([0, 0, v]);
        for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI; path.push([-11 + 11 * Math.cos(a), 0, 33 + 11 * Math.sin(a)]); }
        for (let v = 30.5; v >= 22; v -= 2.75) path.push([-22, 0, v]);
        pipe(path, 3.5, STEEL, null, 12);
        stroke([[-21, 3.6, 34], [-19, 3.6, 39], [-15, 3.6, 43]], WHITE, 2.5);
      })));
      obj(() => {
        panel([round2(-19, 0, 19, 26, 6)], -7, 6, GOLD);
        stroke([[-13, 6, 25.6], [13, 6, 25.6]], GOLD[4], 2);
      });
      obj(() => {
        panel([round2(-14.5, 3.5, 14.5, 22.5, 4)], 6, 8, PLATE, GOLD, (q, lv) => {
          if (q[1] < 7.9) return undefined;
          const s = q[0] + q[2] * 0.8 - (t % 24) * 3 + 30;
          return (s > 0 && s < 3.5) || (s > 6 && s < 8) ? PLATE[Math.min(4, lv + 2)] : undefined;
        });
      });
      // 鍵穴
      obj(() => {
        const hole = K;
        face([ring2(0, 15.5, 4.2, 14).map(q => [q[0], 8.3, q[1]])], [0, 1, 0], hole);
        face([[[-1.6, 8.35, 14], [1.6, 8.35, 14], [3.2, 8.35, 6.6], [-3.2, 8.35, 6.6]]], [0, 1, 0], K);
        if (open) { dot([0, 8.5, 15.5], GLOW[2], 2); dot([-1, 8.5, 15.5], GLOW[1], 2); dot([0, 8.5, 14.5], GLOW[1], 2); }
      }, 0.4);
      for (const [u, v] of [[-11.5, 6.5], [11.5, 6.5], [-11.5, 19.5], [11.5, 19.5]]) obj(() => { orb([u, 8, v], [1.6, 1.3, 1.6], GOLD); dot([u - 0.4, 9.4, v + 0.6], WHITE, 2); }, 0.5);
    });

    if (p >= 10 && p < 32) {
      const q = (p - 10) / 22, reach = 1 - (1 - q) * (1 - q);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.25, far = i % 2 ? 0.75 : 1;
        const x = 37 + Math.cos(a) * (23 + 11 * reach) * far, y = 34 + Math.sin(a) * (23 + 9 * reach) * far + q * q * 5;
        spark(clamp(x, 6, 73), clamp(y, 7, 73), (i % 2 ? 2 : 3) * (1 - q) + 0.4, i % 3 ? GLOW[1] : GLOW[0], RIM);
      }
    }
    if (p >= 10 && p < 17) spark(23, 33, [4, 6, 7, 6, 4, 3, 2][p - 10], GLOW[1], RIM);
    if (open) {
      spark(10, 17, 1.5 + 1.6 * Math.sin(p * Math.PI / 6), GLOW[1], RIM);
      spark(68, 26, 1.5 + 1.6 * Math.sin(p * Math.PI / 6 + 2), GLOW[1], RIM);
      spark(68, 66, 1.2 + 1.4 * Math.sin(p * Math.PI / 6 + 4), GLOW[1], RIM);
    } else {
      spark(67, 14, 1, GLOW[1], RIM);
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
return gui_key_unlock_iso;
},
function(){
const gui_hourglass_timer_iso = (() => {
  // 制限時間砂時計　12fps（2:1アイソメ立体）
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
  const RED = R("#56081e #8c1430 #c82438 #ee4c4a #ff9c8a");
  const GOLD = R("#7a3c10 #b86e16 #eaa624 #ffd650 #fff4b0");
  const GLASS = R("#3c5898 #5576b8 #759ad4 #a2c2ee #d8edff");
  const SAND = R("#9a7c54 #c4a878 #e8d6ac #fff2d4 #ffffff");
  const RIM = C("#7a3c10");

  const glass = z => {
    const a = Math.abs(z);
    return a < 13 ? 1.6 + 8.8 * ease((a - 0.5) / 11) : 10.4 - (a - 13) * 0.24;
  };
  const profile = (z0, z1, shrink = 0, steps = 10) => {
    const p = [];
    for (let i = 0; i <= steps; i++) { const z = z0 + (z1 - z0) * i / steps; p.push([Math.max(0.6, glass(z) - shrink), z]); }
    return p;
  };

  function scene(t) {
    const p = (t + 14) % 48;
    const flip = p < 38 ? 0 : ease((p - 37) / 11);
    const prog = p < 38 ? p / 38 : 1;
    const beat = t % 12 < 3 ? 0.9 : 0;
    const topH = 14 * Math.pow(1 - prog, 0.6), botH = 13.5 * Math.pow(prog, 0.6);

    at([0, 0, 0], turn(1, -1, 0, flip * Math.PI), () => {
      // 上下の赤い台座と金の輪
      for (const k of [-1, 1]) {
        obj(() => at([0, 0, k * 22.5], null, () => {
          const r = 14.2 + beat;
          lathe([[0, -2], [r - 1, -2], [r, -0.8], [r, 0.9], [r - 1.3, 2.2], [0, 2.2]], RED, null, 32);
          lathe([[r + 0.15, -0.6], [r + 0.15, 0.6]], GOLD, null, 32);
          lathe([[0, 2.3], [5.4, 2.3]], GOLD, null, 20);
        }));
      }
      // ガラスの奥の面
      obj(() => lathe(profile(-20.4, 20.4, 0, 30), GLASS, (q, lv) => {
        const a = Math.atan2(q[1], q[0]) * 180 / Math.PI;
        return a < -150 || a > 140 ? GLASS[3] : a < -100 ? GLASS[2] : GLASS[1];
      }, 32, true), 3);
      // 砂
      if (topH > 0.8) {
        obj(() => {
          const body = profile(0.8, topH, 1.2, 8), r = body[body.length - 1][0];
          const dip = Math.min(2.4, topH * 0.4);
          lathe(body.concat([[r * 0.55, topH - dip * 0.5], [0, topH - dip]]), SAND, (q, lv) => (Math.floor(q[0] * 1.7 + 40) * 7 + Math.floor(q[2] * 1.3 + 40) * 5) % 13 === 0 ? SAND[1] : undefined, 28);
        }, 2);
      }
      if (botH > 0.8) {
        obj(() => {
          const h = -20.4 + botH, rest = profile(-20.4, Math.min(-2, -20.4 + botH * 0.62), 1.2, 7);
          const r = rest[rest.length - 1][0], z = rest[rest.length - 1][1];
          lathe([[0, -20.4]].concat(rest, [[r * 0.5, (z + h) / 2 + 1], [0, h + 1.5]]), SAND, (q, lv) => (Math.floor(q[0] * 1.5 + 40) * 5 + Math.floor(q[1] * 1.9 + 40) * 7) % 11 === 0 ? SAND[1] : undefined, 28);
        }, 2);
      }
      // 落ちる砂
      if (p > 0 && p < 36) {
        for (let z = 0; z > -20 + botH; z -= 1) if (((Math.floor(-z) - t * 2) % 5 + 5) % 5 !== 0) dot([0.3, 0.3, z], SAND[3], 16);
      }
      // ガラスの輪郭と照り返し
      const edge = a => profile(-20.4, 20.4, 0, 30).map(([r, z]) => [Math.cos(a) * r, Math.sin(a) * r, z]);
      stroke(edge(Math.PI * 0.75), GLASS[4], 9);
      stroke(edge(-Math.PI * 0.25), GLASS[0], 9);
      stroke(edge(Math.PI * 0.55).slice(3, 13), WHITE, 6);
      stroke(edge(Math.PI * 0.55).slice(18, 27), WHITE, 6);
      stroke(edge(Math.PI * 0.05).slice(20, 26), GLASS[4], 6);
      obj(() => lathe([[3.4, -1.1], [3.8, 0], [3.4, 1.1]], GOLD, null, 16), 1);
      // 支柱
      for (const a of [Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75]) {
        const x = Math.cos(a) * 12.2, y = Math.sin(a) * 12.2;
        obj(() => {
          pipe([[x, y, -21], [x, y, -10], [x, y, 0], [x, y, 10], [x, y, 21]], 1.5, RED, null, 8);
          orb([x, y, 0], [2.3, 2.3, 2.2], GOLD);
        }, 2);
      }
    });

    if (p < 38) {
      spark(10, 30, 2.6 * Math.sin(t / 24 * TAU), GOLD[3], RIM);
      spark(70, 48, 2.6 * Math.sin(t / 24 * TAU + Math.PI), GOLD[3], RIM);
    } else {
      for (let i = 0; i < 2; i++) {
        for (let k = 0; k < 10; k++) {
          const a = flip * Math.PI + i * Math.PI - 0.5 - k * 0.085;
          const x = Math.round(40 + Math.cos(a) * 30), y = Math.round(40 + Math.sin(a) * 31);
          mote(x, y, k < 5 ? GOLD[3] : GOLD[2]);
          if (k < 5) mote(x, y + 1, RIM);
        }
      }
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
return gui_hourglass_timer_iso;
},
function(){
const gui_dice_random_iso = (() => {
  // ランダム決定印　12fps（2:1アイソメ立体）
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
  const BONE = R("#6e6a94 #a8a8c8 #d6d8ea #f2f4fc #ffffff");
  const PIP = R("#141430 #22244e #343870 #4c5490 #7a84c0");
  const RED = R("#5a0a22 #92102e #cc2238 #f04a52 #ff9c9c");
  const GOLD = R("#8a4a10 #d8901c #ffc834 #ffe66a #fff8c8");
  const CYAN = C("#59c8ff"), RIM = C("#1e2a6c"), EDGE = C("#7a3c10");

  const H = 14.5, B = H - 3.2;
  const FACES = [
    { axis: 2, sign: 1, pips: [[0, 0]] },
    { axis: 1, sign: 1, pips: [[-0.42, 0.42], [0.42, -0.42]] },
    { axis: 0, sign: 1, pips: [[-0.45, 0.45], [0, 0], [0.45, -0.45]] },
    { axis: 0, sign: -1, pips: [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]] },
    { axis: 1, sign: -1, pips: [[-0.45, -0.45], [0.45, -0.45], [0, 0], [-0.45, 0.45], [0.45, 0.45]] },
    { axis: 2, sign: -1, pips: [[-0.45, -0.5], [0.45, -0.5], [-0.45, 0], [0.45, 0], [-0.45, 0.5], [0.45, 0.5]] }
  ];
  const put = (axis, s, a, b) => axis === 0 ? [s, a, b] : axis === 1 ? [a, s, b] : [a, b, s];

  function die(glow) {
    // 面取りした立方体：6面・12の面取り辺・8つの角
    obj(() => {
      FACES.forEach(f => {
        const s = f.sign * H, n = put(f.axis, f.sign, 0, 0);
        face([[put(f.axis, s, -B, -B), put(f.axis, s, B, -B), put(f.axis, s, B, B), put(f.axis, s, -B, B)]], n, BONE);
      });
      for (let axis = 0; axis < 3; axis++) {
        const u = (axis + 1) % 3, v = (axis + 2) % 3;
        for (const su of [-1, 1]) for (const sv of [-1, 1]) {
          const q = (w, pu, pv) => { const p = [0, 0, 0]; p[axis] = w; p[u] = pu; p[v] = pv; return p; };
          const n = q(0, su, sv);
          face([[q(-B, su * H, sv * B), q(B, su * H, sv * B), q(B, su * B, sv * H), q(-B, su * B, sv * H)]], n, BONE);
        }
      }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        face([[[x * H, y * B, z * B], [x * B, y * H, z * B], [x * B, y * B, z * H]]], [x, y, z], BONE);
      }
    });
    FACES.forEach((f, k) => {
      const s = f.sign * (H + 0.35), n = put(f.axis, f.sign, 0, 0);
      const big = f.pips.length === 1 ? 5.6 : f.pips.length > 4 ? 2.4 : 3;
      for (const [pa, pb] of f.pips) {
        const a = pa * H * (f.axis === 2 ? 1 : 1), b = pb * H;
        const loop = rr => ring2(a, b, rr, 14).map(q => put(f.axis, s, q[0], q[1]));
        obj(() => {
          face([loop(big)], n, glow ? GOLD : f.pips.length === 1 ? RED : PIP);
          if (f.pips.length === 1) face([ring2(a - 1.2, b - 1.2, 1.8, 10).map(q => put(f.axis, s + f.sign * 0.2, q[0], q[1]))], n, glow ? WHITE : RED[4]);
        }, 0.2);
      }
    });
  }

  function scene(t) {
    const spin = t >= 12 && t < 36 ? ease((t - 12) / 24) : 0;
    const glow = t >= 36 && t < 46;
    const bob = Math.round(Math.sin(t / 48 * TAU) * 2);
    const orbit = [0, 1, 2].map(i => t / 48 * TAU + i * TAU / 3 + 0.5);
    const star = (a, behind) => {
      const x = 40 + Math.cos(a) * 30, y = 41 + Math.sin(a) * 15 - Math.cos(a) * 8;
      if ((Math.sin(a) < 0) !== behind) return;
      for (let k = 4; k >= 1; k--) {
        const b = a - k * 0.11;
        const px = Math.round(40 + Math.cos(b) * 30), py = Math.round(41 + Math.sin(b) * 15 - Math.cos(b) * 8);
        if (behind) mote(px, py, k < 3 ? GOLD[2] : GOLD[1]);
        else over.push([px, py, 0, GOLD[k < 3 ? 2 : 1], 0]);
      }
      if (behind) {
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) mote(Math.round(x) + dx, Math.round(y) + dy, Math.abs(dx) + Math.abs(dy) < 2 ? GOLD[4] : GOLD[1]);
      } else spark(x, y, 3, GOLD[2], EDGE);
    };
    for (const a of orbit) { star(a, true); star(a, false); }

    at([0, 0, bob], turn(0.45, 0.2, 1, spin * TAU), () => die(glow));

    if (glow || t < 8) {
      const u = t < 8 ? t : t - 36;
      const size = [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][u];
      spark(12, 16, size, CYAN, RIM);
      spark(68, 62, size - 1, CYAN, RIM);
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
return gui_dice_random_iso;
}
]);
