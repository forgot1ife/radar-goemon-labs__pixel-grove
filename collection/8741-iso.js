window.pixelBatch("8741-iso",[
function(){
const sci_sea_urchin_cleavage_iso = (() => {
  // 球体が二・四・八へ割れるウニ卵の初期発生　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 47, mx: 0, my: -3 };
  const glass = ramp("#a8d4ec", 0.45), agar = ramp("#d5eef6", 0.22), yolk = ramp("#f6c24a", 0.46), furrow = ramp("#c2731e", 0.4), spot = ramp("#e89a2c", 0.4), nucleus = ramp("#ffe49a", 0.25);
  function fixed(G) {
    G.tube(0, 0, -5, -1, 22, 23, 2, -3.5, glass, (x, y) => (Math.hypot(x, y) < 20.5 ? agar : glass));
  }
  const S1 = [[0, 0, 12]], S2 = [[-5.6, 5.6, 9.5], [5.6, -5.6, 9.5]];
  const S4 = [[-9, 0, 7.6], [0, -9, 7.6], [0, 9, 7.6], [9, 0, 7.6]];
  const S8 = [[-7.6, 0, 6], [0, -7.6, 6], [0, 7.6, 6], [7.6, 0, 6], [-7.6, 0, 16.5], [0, -7.6, 16.5], [0, 7.6, 16.5], [7.6, 0, 16.5]];
  const STAGES = [[S4, 7.8, [0, 0, 1, 1]], [S8, 6.2, [0, 1, 2, 3, 0, 1, 2, 3]], [S1, 12, [0, 0, 0, 0, 0, 0, 0, 0]], [S2, 9.8, [0, 0]]];
  function moving(G, t) {
    const q0 = (t + 8) % 48, k = Math.floor(q0 / 12), f = q0 % 12, cur = STAGES[k], prev = STAGES[(k + 3) % 4];
    const u = Math.min(1, (f + 1) / 8), e = u * u * (3 - 2 * u);
    const list2 = cur[0].map((p, i) => {
      const from = k === 2 ? prev[0][i % prev[0].length] : prev[0][cur[2][i]];
      const q = k === 2 ? [p, from] : [from, p];
      if (k === 2) return [p[0], p[1], p[2], cur[1] * (0.84 + 0.16 * e)];
      return [q[0][0] + (q[1][0] - q[0][0]) * e, q[0][1] + (q[1][1] - q[0][1]) * e, q[0][2] + (q[1][2] - q[0][2]) * e, prev[1] + (cur[1] - prev[1]) * e];
    });
    const cells = k === 2 ? [list2[0]] : list2;
    cells.forEach((c, n) => {
      const r = c[3];
      G.with({ gl: true, line: true }, () => G.ball(c[0], c[1], c[2], r, yolk, (x, y, z) => {
        const own = Math.hypot(x - c[0], y - c[1], z - c[2]);
        for (let m = 0; m < cells.length; m++) {
          if (m === n) continue;
          const o = cells[m];
          const gap = Math.hypot(x - o[0], y - o[1], z - o[2]) - own;
          if (gap < -0.6) return null;
          if (gap < 0.55) return furrow;
        }
        const h = Math.hypot(x - c[0] - r * 0.5, y - c[1] - r * 0.5, z - c[2] - r * 0.62);
        if (h < r * 0.3) return nucleus;
        return (Math.floor(x * 1.3 + 90) * 7 + Math.floor(y * 1.3 + 90) * 13 + Math.floor(z * 1.3 + 90) * 5) % 29 === 0 ? spot : yolk;
      }));
    });
    for (let i = 0; i < 40; i++) {
      const g = i / 40 * Math.PI * 2;
      if (i % 13 < 4) G.at([Math.cos(g) * 22, Math.sin(g) * 22, -0.5], WHITE);
    }
    if (f < 6) G.twinkle(f, 0, 40 + (k % 2 ? 18 : -18), 22, hex("#ffd24a"), 12);
    G.twinkle(t, 18, 66, 40, hex("#8fd6ff"), 24);
    return { sweep: (t % 24) * 9 - 10 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_sea_urchin_cleavage_iso;
},
function(){
const terr_lava_hornito_chimney_iso = (() => {
  // 溶岩原に立つ小さな煙突状の噴気岩丘　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 57, k: 0.909, mx: 1, my: -1 };
  const rock = ramp("#4d4252", 0.55), rockB = ramp("#5f5060", 0.55), crust = ramp("#3a3242", 0.5), rust = ramp("#8a4636", 0.55), smoke = ramp("#d5d2dc", 0.36), smokeD = ramp("#aaa6b8", 0.4);
  const lava = [flat("#c8261c"), flat("#ff5a1a"), flat("#ff9a1e"), flat("#ffd83c")];
  const speck = (x, y, z) => (Math.floor(x * 0.7 + 90) * 17 + Math.floor(y * 0.7 + 90) * 31 + Math.floor(z * 0.8 + 90) * 13) % 11;
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, glow = 1 + Math.sin(a * 2);
    G.prism(-5, 0, [[-12, -19], [10, -18], [19, -8], [18, 12], [7, 18], [-10, 19], [-18, 8], [-19, -10]], crust, (x, y, z, ux, uy, uz) => {
      if (uz < 0.9) return z > -1.6 ? rock : (Math.abs((x + y) % 11) < 1.2 && z > -4 ? lava[glow > 1 ? 1 : 0] : crust);
      const r = Math.hypot(x, y), g = Math.atan2(y, x);
      for (let i = 0; i < 6; i++) {
        const d = Math.atan2(Math.sin(g - i * 1.05 - 0.5), Math.cos(g - i * 1.05 - 0.5)) * r + Math.sin(r * 0.9 + i) * 1.5;
        if (r > 11 && r < 19 - (i % 3) && Math.abs(d) < 0.9) return lava[(Math.floor(r - t / 3 + 60) % 5 < 2 ? 2 : 1)];
      }
      return speck(x, y, z) < 2 ? rock : crust;
    });
    const tex = m => (x, y, z) => { const s = speck(x, y, z); return s === 0 ? rust : s < 4 ? crust : m; };
    const blobs = [[0, 0, 2, 13, 6], [-7, 4, 1, 7, 4.5], [7, -5, 1, 6.5, 4], [6, 6, 2, 6, 4], [1, -1, 8, 10, 5], [-1, 1, 13, 8.6, 4.6], [1, 0, 18, 7.6, 4.2], [-0.5, 0.5, 22.5, 6.8, 4], [0, 0, 26.5, 6.2, 3.6]];
    blobs.forEach((b, i) => G.ball(b[0], b[1], b[2], b[3], i % 2 ? rock : rockB, tex(i % 2 ? rock : rockB), b[3], b[4]));
    for (let i = 0; i < 9; i++) {
      const g = i * 2.2, h = 6 + (i * 5) % 19, r = 10.5 - h * 0.22;
      G.ball(Math.cos(g) * r, Math.sin(g) * r, h, 3, i % 2 ? crust : rock, null, 3, 2.3);
    }
    G.tube(0, 0, 26, 33, 7.2, 5.8, 2.2, 30.5, rock, (x, y, z) => (Math.hypot(x, y) < 4 && z < 32 ? lava[z < 30.8 ? (glow > 1.2 ? 3 : 2) : 0] : (speck(x, y, z) < 3 ? rockB : rock)));
    const drip = 9 + Math.round(glow * 2.5);
    G.chain([[3.4, 4.4, 32.5], [4.6, 5.4, 30], [5.4, 6, 30 - drip * 0.5], [6.4, 6.8, 30 - drip]], 1.5, 1.2, lava[1]);
    G.ball(6.4, 6.8, 30 - drip, 1.7, lava[2]);
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48, z = 34 + k * 19, x = Math.sin(k * 6 + i) * 2.4 + k * 3, y = -k * 4;
      const r = k < 0.75 ? 1.8 + k * 3.6 : Math.max(0.6, 4.5 - (k - 0.75) * 15);
      G.group(() => G.ball(x, y, z, r, k < 0.5 ? smoke : smokeD));
    }
    for (let i = 0; i < 7; i++) {
      const k = ((t * 2 + i * 14) % 48) / 48, g = i * 2.4;
      if (k > 0.8) continue;
      const p = [Math.cos(g) * k * 17, Math.sin(g) * k * 17, 33 + Math.sin(k * Math.PI) * 11 - k * k * 14];
      G.at(p, hex(k < 0.35 ? "#ffd83c" : "#ff6a1e"));
      if (k < 0.5) G.at(p, hex("#ff9a1e"), 0, 1);
    }
    return {};
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_lava_hornito_chimney_iso;
},
function(){
const bg_venice_bookshop_gondola_iso = (() => {
  // 古い本が山積みになった運河沿い書店の小景　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 49, k: 0.897, mx: 0, my: 4 };
  const brick = ramp("#b4573c", 0.5), mortar = ramp("#d9a27e", 0.4), stone = ramp("#cfc3b0", 0.42), water = ramp("#2c8a9c", 0.55), waveL = ramp("#8fd8d4", 0.25), wood = ramp("#6e3b26", 0.55), woodL = ramp("#a8673a"), gilt = ramp("#e8b648"), page = ramp("#fbf3dc", 0.3), text = ramp("#b7a486", 0.3), sky = ramp("#9ed4f2", 0.2), house = ramp("#e8a25a", 0.3), roof = ramp("#c4543c"), door = ramp("#2f6a52");
  const books = ["#c83a3c", "#2f62b4", "#2f8a54", "#e0a82c", "#7a4298", "#d06a2c", "#2e8c96", "#8a2a48"].map(h => ramp(h, 0.5));
  function bricks(u, z) {
    const row = Math.floor((z + 40) / 3.4);
    if (((z + 40) % 3.4) < 0.9 || ((u + row * 3.3 + 80) % 7) < 0.9) return mortar;
    return (row * 7 + Math.floor((u + row * 3.3 + 80) / 7) * 5) % 9 < 2 ? roof : brick;
  }
  function fixed(G) {
    G.with({ edge: true }, () => {
      G.box(-20, -17, -5, -17, 18, 33, brick, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9 || z > 31) return stone;
        if (uy > 0.9) return bricks(x, z);
        const dy = y + 1, top = 22 + Math.sqrt(Math.max(0, 81 - dy * dy)) * 0.7;
        if (Math.abs(dy) < 11 && z < top + 2.2 && z > 0) {
          if (Math.abs(dy) > 8.6 || z > top) return stone;
          const h = 14 + (dy > 2 ? 4 : dy > -4 ? 0 : 7);
          if (z < 7) return z % 3 < 1 ? waveL : water;
          if (z < h) return Math.abs(((dy + 20) % 4) - 2) < 0.8 && Math.abs(z - h + 4) < 1.6 ? wood : house;
          return z < h + 2 ? roof : sky;
        }
        return bricks(y, z);
      });
      G.box(-17, -20, -5, 18, -17, 33, brick, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9 || z > 31) return stone;
        if (ux > 0.9) return bricks(y, z);
        const dx = x - 1;
        if (Math.abs(dx) < 8 && z > 13 && z < 29) {
          if (Math.abs(dx) > 6.2 || z > 27 || z < 15) return wood;
          if (Math.abs(dx) < 0.8 || Math.abs(z - 21) < 0.8) return door;
          return (dx + z) % 11 < 2 ? page : gilt;
        }
        return bricks(x, z);
      });
      G.box(-17, -17, -5, -14, 18, 1.5, stone);
      G.box(-14, -17, -5, 18, -14, 1.5, stone);
    });
  }
  const along = (u, v, z) => [u * 0.707 + v * 0.707 + 2, -u * 0.707 + v * 0.707 + 2, z];
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, bob = Math.round(Math.sin(a * 2) * 0.8);
    G.box(-14, -14, -5, 18, 18, -1, water, (x, y, z, ux, uy, uz) => {
      if (uz < 0.9) return water;
      const s = (x + y + Math.sin((x - y) * 0.4 + a * 2) * 2 + t / 4 + 80) % 8, u = (x - y + t / 3 + 90) % 11;
      return s < 1.2 && u < 6 ? waveL : water;
    });
    const hullPts = [[-22, 0], [-16, -5], [-6, -7.5], [8, -7.5], [17, -5], [22, 0], [17, 5], [8, 7.5], [-6, 7.5], [-16, 5]].map(p => along(p[0], p[1], 0).slice(0, 2));
    G.with({ edge: true, line: true }, () => G.prism(-1, 6 + bob, hullPts, wood, (x, y, z, ux, uy, uz) => {
      if (uz > 0.9) return woodL;
      return z > 4.4 + bob ? gilt : z > 1.4 + bob && z < 2.6 + bob ? woodL : wood;
    }));
    for (const s of [-1, 1]) G.chain([along(s * 19, 0, 5 + bob), along(s * 23, 0, 9 + bob), along(s * 24, 0, 13 + bob), along(s * 22.5, 0, 15 + bob)], 2, 1, s > 0 ? wood : gilt);
    const piles = [[-12, 0, 4], [-1, -1, 6], [10, 0, 3]];
    piles.forEach((p, n) => {
      const c = along(p[0], p[1], 0);
      for (let i = 0; i < p[2]; i++) {
        const m = books[(n * 3 + i) % books.length], z = 6 + i * 2.7 + bob, o = ((n + i) % 3 - 1) * 0.8;
        G.with({ edge: true, line: true }, () => G.box(c[0] - 4 + o, c[1] - 3.8, z, c[0] + 4 + o, c[1] + 3.8, z + 2.8, m, (x, y, zz, ux, uy, uz) => {
          if (ux > 0.9) return zz > z + 0.7 && zz < z + 1.9 ? page : m;
          if (uy > 0.9) return Math.abs(x - c[0] - o) < 0.6 ? gilt : m;
          return m;
        }));
      }
    });
    const c = along(-4, -2, 0), z = 24 + bob;
    const leaf = (ang, m) => {
      const U = [Math.cos(ang) * 0.75, -Math.cos(ang) * 0.75, Math.sin(ang) * 1.1];
      G.plate([c[0], c[1], z], U, [0.66, 0.66, 0], [[0, -5], [9, -5], [9, 5], [0, 5]], m, (u, v) => (u < 0.9 ? text : u > 1.8 && u < 7.6 && ((v + 40) % 2.6) < 0.9 ? text : m));
    };
    G.with({ line: true }, () => {
      leaf(0.42, page);
      leaf(Math.PI - 0.42, page);
      const k = t % 24;
      if (k < 14) leaf(0.42 + (Math.PI - 0.84) * (1 - Math.cos(k / 13 * Math.PI)) / 2, page);
    });
    G.group(() => G.box(c[0] - 4, c[1] - 4, 21 + bob, c[0] + 4, c[1] + 4, 23 + bob, books[0]));
    for (const g of [[4, 16], [16, 4], [-8, 14], [15, -8]]) {
      if ((t + g[0] * 3 + 96) % 16 < 7) { G.at([g[0], g[1], -1], WHITE, 0, 0, true); G.at([g[0], g[1], -1], waveL[3], 1, 0, true); G.at([g[0], g[1], -1], waveL[3], -1, 0, true); }
    }
    return {};
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_venice_bookshop_gondola_iso;
},
function(){
const sport_kendo_shinai_bag_iso = (() => {
  // 藍染めに桜紋が映える剣道の竹刀袋　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 38, oy: 61, k: 0.921, mx: 1, my: -1 };
  const indigo = ramp("#27468c", 0.55), indigoL = ramp("#3f66ae", 0.5), indigoD = ramp("#1b2f62", 0.5), cord = ramp("#e0333f", 0.5), leather = ramp("#f0e2c4", 0.4), cap = ramp("#c89a64"), tsuba = ramp("#8a5530"), matw = ramp("#b88a52", 0.5), matl = ramp("#dcc184", 0.4);
  const petal = hex("#ffb4c8"), petalD = hex("#e8708e"), core = hex("#ffe48a");
  const A = [-4, 14, 4], B = [4, -12, 36], D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  const at = (u, side) => [A[0] + D[0] * u + (side || 0) * 0.94, A[1] + D[1] * u + (side || 0) * 0.34, A[2] + D[2] * u];
  const L2 = D[0] * D[0] + D[1] * D[1] + D[2] * D[2];
  const along = (x, y, z) => ((x - A[0]) * D[0] + (y - A[1]) * D[1] + (z - A[2]) * D[2]) / L2;
  function fixed(G) {
    G.with({ edge: true }, () => G.box(-11, 7, -3, 5, 22, 0, matw, (x, y, z, ux, uy, uz) => (uz > 0.9 && x > -9 && x < 3 && y > 9 && y < 20 ? (Math.floor(y) % 3 ? matl : matw) : matw)));
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2;
    G.with({ gl: true, line: true }, () => {
      for (const s of [-3.4, 3.4]) {
        const top = s < 0 ? 1.3 : 1.22;
        G.group(() => {
          G.rod(at(0.95, s), at(top, s * 1.25), 2.5, 2.5, leather, (x, y, z) => ((along(x, y, z) * 40) % 3 < 0.7 ? cap : leather));
          G.ball(...at(top, s * 1.25), 2.7, cap);
          G.rod(at(1.07, s * 1.08), at(1.1, s * 1.1), 3.8, 3.8, tsuba);
        });
      }
      G.group(() => {
        G.ball(...at(0.02), 6.3, indigo);
        G.rod(at(0.02), at(0.98), 6.3, 7, indigo, (x, y, z) => {
          const u = along(x, y, z);
          if (u < 0.09) return indigoD;
          return (Math.floor((x - y) * 0.9 + 90) % 6 === 0) ? indigoD : indigo;
        });
      });
      G.rod(at(0.82), at(1.0), 7.5, 7.3, indigoL, (x, y, z) => (along(x, y, z) < 0.845 ? indigoD : indigoL));
      G.rod(at(0.74), at(0.8), 7.7, 7.7, cord);
    });
    const bloom = ["..P..", "PPQPP", ".QYQ.", ".PQP.", ".P.P."];
    const small = [".P.", "PYP", ".Q."];
    const pal = { P: petal, Q: petalD, Y: core };
    for (const f of [[0.2, 1.5, bloom], [0.45, -2.5, bloom], [0.6, 2.8, small], [0.31, -3.6, small]]) {
      const p = at(f[0], f[1]);
      G.stamp([p[0] + 4, p[1] + 4, p[2] + 2.4], f[2], pal);
    }
    const knot = [at(0.77)[0] + 4.8, at(0.77)[1] + 4.8, at(0.77)[2] + 2];
    G.with({ line: true }, () => {
      for (const s of [-1, 1]) {
        const sw = Math.sin(a * 2 + s) * 2.2;
        const end = [knot[0] + 2 + s * 4 + sw * 0.6, knot[1] + 2 - s * 2 - sw * 0.6, knot[2] - 13 - s * 2];
        G.chain([knot, [knot[0] + s * 3 + 1, knot[1] + 1 - s, knot[2] - 6], end], 1.1, 1.1, cord);
        G.rod([end[0], end[1], end[2] - 5.5], end, 2.3, 1.2, cord);
        G.rod([end[0], end[1], end[2] - 0.8], [end[0], end[1], end[2] + 0.6], 1.6, 1.6, core === 0 ? cord : leather);
        G.chain([knot, [knot[0] + s * 4, knot[1] - s * 4, knot[2] + 2], [knot[0] + s * 1.5, knot[1] - s * 1.5, knot[2] - 1]], 1.1, 1.1, cord);
      }
      G.ball(knot[0] + 1, knot[1] + 1, knot[2], 2.2, cord);
    });
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48, x = 68 - k * 14 - i * 4 + Math.sin(k * 9 + i) * 3, y = 26 + k * 44;
      const s = [[0, 0], [1, 0], [0, 1], [-1, 0]];
      for (const d of s) G.dot(Math.round(x + d[0]), Math.round(y + d[1]), d[1] ? petalD : petal);
    }
    G.twinkle(t, 12, 58, 10, hex("#ffd86a"));
    return { sweep: (t % 48) * 4 - 20 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_kendo_shinai_bag_iso;
},
function(){
const cloth_mexican_charro_jacket_iso = (() => {
  // 銀の飾りボタンが並ぶ黒の短丈マリアッチ上着　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 51, mx: 2, my: 5 };
  const black = ramp("#2e2838", 0.55), blackL = ramp("#4a4258", 0.5), lining = ramp("#171220", 0.3), silver = ramp("#c3cce0", 0.55), stitch = ramp("#e8ecf8", 0.35), shirt = ramp("#f6f4ee", 0.34), red = ramp("#d82c3c", 0.5);
  const width = z => (z < 22 ? 10.5 + z * 0.18 : 14.5 - Math.pow(Math.max(0, z - 22), 1.6) * 0.34);
  const depth = z => (z < 24 ? 6 + z * 0.05 : 7.2 - (z - 24) * 0.45);
  const CO = 0.906, SI = 0.423;
  // 胴を約25度ひねって置く（u=肩幅方向、w=正面方向）
  const at = (u, w, z) => [u * CO + w * SI, -u * SI + w * CO, z];
  const loc = (x, y) => [x * CO - y * SI, x * SI + y * CO];
  const pal = { W: WHITE, S: silver[3], G: silver[0] };
  function fixed(G) {
    G.field([-17, 17, -13, 13, 0, 31], (x, y, z) => {
      const q = loc(x, y), w = width(z), d = depth(z);
      return Math.max((Math.hypot(q[0] / w, q[1] / d) - 1) * Math.min(w, d), -z, z - 31);
    }, black, (x, y, z) => {
      const q = loc(x, y), u = q[0], au = Math.abs(u);
      if (q[1] < 0) return z < 1.4 ? stitch : black;
      const gap = z > 12 ? 0.8 + (z - 12) * 0.36 : 0.8;
      if (au < gap) return z > 12 ? shirt : lining;
      if (au < gap + 1) return stitch;
      if (z > 13 && au < gap + 3.4) return blackL;
      if (z < 1.6) return stitch;
      if (z < 6 && z > 2.2 && Math.abs(Math.sin(u * 0.95) * 1.4 + 4 - z) < 0.65) return stitch;
      if (z > 8 && z < 24 && Math.abs(au - 9.4 - Math.sin(z * 0.8) * 1.3) < 0.6) return stitch;
      return black;
    }, 0.8);
    G.tube(0, 0, 29, 34, 6, 5.4, 1.4, 30, black, (x, y, z) => (z > 32.8 ? stitch : Math.hypot(x, y) < 4.2 ? lining : black));
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, sway = Math.sin(a * 2) * 1.2;
    for (const s of [-1, 1]) {
      const sh = at(s * 13.5, 0, 25.5), el = at(s * 19.5, 0.5, 15), wr = at(s * 21 + sway * 0.6, 3, 4);
      G.group(() => {
        G.ball(sh[0], sh[1], sh[2], 4.8, black);
        G.rod(sh, el, 4.8, 4.2, black);
        G.ball(el[0], el[1], el[2], 4.2, black);
        G.rod(el, wr, 4.2, 4, black, (x, y, z) => (z < 5.6 ? stitch : z < 9.6 && z > 8.4 ? stitch : black));
      });
      G.ball(wr[0], wr[1], wr[2] - 0.6, 3, lining, null, 3, 1.8);
      for (let i = 0; i < 3; i++) {
        const k = i * 0.27;
        G.stamp([wr[0] + (el[0] - wr[0]) * k + 2.9, wr[1] + (el[1] - wr[1]) * k + 2.9, wr[2] + (el[2] - wr[2]) * k + 4], ["WS", "SG"], pal);
      }
      for (let i = 0; i < 5; i++) {
        const z = 4.5 + i * 4.3, gap = z > 12 ? 0.8 + (z - 12) * 0.36 : 0.8, u = s * (gap + 3);
        const w = depth(z) * Math.sqrt(Math.max(0, 1 - (u / width(z)) ** 2));
        G.stamp(at(u, w + 0.6, z), ["WS", "SG"], pal);
      }
    }
    const nk = at(0, 7.4, 26.5), U = [CO, -SI, 0];
    G.with({ line: true }, () => {
      for (const s of [-1, 1]) {
        G.plate(nk, U, [0, 0, 1], [[0, -1], [s * 6.5, -3.4], [s * 6.5, 3.4], [0, 1]], red);
        G.plate(at(0, 8.2, 26.5), U, [0, -0.05, 1], [[s * 0.4, -1], [s * 1.2, -8 + Math.sin(a * 2 + s) * 0.8], [s * 4.2, -7.4], [s * 2, -1]], red);
      }
      const kn = at(0, 8.4, 26.5);
      G.ball(kn[0], kn[1], kn[2], 1.9, red);
    });
    [[-9, 7, 14], [20, 3, 9], [6, 8, 22], [-20, 3, 9]].forEach((p, i) => { const q = at(p[0], p[1], p[2]), s = G.proj(q[0], q[1], q[2]); G.twinkle(t, i * 12, s[0], s[1], hex("#bfe4ff")); });
    const bounce = [0, 0, -1, -1][Math.floor(t / 3) % 4];
    return { shift: () => [0, bounce] };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_mexican_charro_jacket_iso;
},
function(){
const drink_spanish_clara_lemon_beer_iso = (() => {
  // ビールとレモン炭酸を半々で割る涼やか杯　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 39, oy: 62, k: 0.895, mx: -2, my: 0 };
  const glass = ramp("#cfe6f4", 0.45), beer = ramp("#ffc830", 0.45), beerL = ramp("#ffe27a", 0.3), beerD = ramp("#e89a1c", 0.45), foam = ramp("#fdf8e8", 0.3), lemon = ramp("#ffdc2a", 0.4), pith = ramp("#fff6c4", 0.25), rind = ramp("#eab81c", 0.45), cork = ramp("#c08a54", 0.5), corkL = ramp("#dcab70", 0.45), shine = flat("#ffffff");
  const liquid = (x, y, z) => {
    const g = x - y;
    if (g > -10.5 && g < -7.5 && z < 42) return shine;
    if (g > 11 && g < 12.6) return beerL;
    return z < 27 ? beerD : g < -3 ? beerL : beer;
  };
  function fixed(G) {
    G.with({ edge: true }, () => G.box(-12, -12, -3, 12, 12, 0, cork, (x, y, z, ux, uy, uz) => (uz > 0.9 && Math.max(Math.abs(x), Math.abs(y)) < 10.6 ? ((Math.floor(x * 1.7 + 50) * 7 + Math.floor(y * 1.7 + 50) * 11) % 9 < 2 ? cork : corkL) : cork)));
    G.with({ gl: true }, () => {
      G.rod([0, 0, 0], [0, 0, 2], 9, 8.2, glass);
      G.rod([0, 0, 2], [0, 0, 4], 6, 2, glass);
      G.rod([0, 0, 3], [0, 0, 17], 1.7, 1.7, glass);
      G.rod([0, 0, 16], [0, 0, 20], 2.4, 7.5, glass);
      G.group(() => {
        G.rod([0, 0, 20], [0, 0, 25], 7.5, 11.6, beer, liquid);
        G.rod([0, 0, 25], [0, 0, 32], 11.6, 12, beer, liquid);
        G.rod([0, 0, 32], [0, 0, 42], 12, 9.6, beer, liquid);
        G.rod([0, 0, 42], [0, 0, 46], 9.6, 10.4, glass, (x, y, z) => (z < 44.5 ? liquid(x, y, z) : glass));
      });
    });
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, puff = Math.sin(a * 2) * 0.9;
    G.group(() => {
      G.rod([0, 0, 45], [0, 0, 48], 10.4, 10, foam);
      const heap = [[0, 0, 49, 7], [-5, 4, 47.5, 5], [5, -4, 47.5, 5], [4, 4, 47.5, 4.6], [-4, -4, 48, 4.6], [1, -1, 52 + puff, 5], [-3, 2, 50.5 + puff * 0.6, 4.4]];
      for (const h of heap) G.ball(h[0], h[1], h[2], h[3], foam, null, h[3], h[3] * 0.85);
    });
    G.with({ line: true }, () => G.plate([10.5, 1.5, 47], [0.82, -0.57, 0], [0, 0, 1], Array.from({ length: 18 }, (v, i) => [Math.cos(i * Math.PI / 9) * 7.4, Math.sin(i * Math.PI / 9) * 7.4]), lemon, (u, v) => {
      const r = Math.hypot(u, v), g = Math.atan2(v, u);
      if (r > 6.2) return rind;
      if (r > 5 || r < 1.1) return pith;
      return Math.abs(Math.sin(g * 4)) < 0.3 ? pith : lemon;
    }));
    const lanes = [[-6, 0], [-2, 17], [2, 6], [6, 29], [0, 37], [4, 22], [-4, 30], [8, 11], [-1, 2]];
    for (let i = 0; i < lanes.length; i++) {
      const k = ((t * 2 + lanes[i][1] * 2) % 48) / 48, z = 22 + k * 21;
      const s = G.proj(0, 0, z);
      const x = s[0] + lanes[i][0] + Math.round(Math.sin(k * 12 + i) * 0.8), y = s[1] + 7 - Math.abs(lanes[i][0]) * 0.3;
      if (i % 3 === 0 && k > 0.2) G.bubble(x, y, 1, hex("#fff6c4"), beer[2]);
      else { G.dot(x, Math.round(y), hex("#fffbe0")); G.dot(x, Math.round(y) + 1, beer[3]); }
    }
    G.twinkle(t, 10, 27, 30, hex("#ffffff"), 48);
    G.twinkle(t, 30, 62, 8, hex("#ffe27a"));
    return { sweep: (t % 48) * 4 - 20 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_spanish_clara_lemon_beer_iso;
},
function(){
const toy_rubber_band_paddle_boat_iso = (() => {
  // 輪ゴムのねじれで進む木製外輪お風呂ボート　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 41, oy: 53, mx: 5, my: -4, k: 0.933 };
  const sea = ramp("#3ea0dc", 0.52), foam = ramp("#d8f4ff", 0.22), wood = ramp("#d6974c", 0.52), deck = ramp("#f0c27a", 0.4), seam = ramp("#a8693a"), red = ramp("#dc3c3c", 0.5), white = ramp("#f8f4ea", 0.35), pale = ramp("#e8b566", 0.45), band = ramp("#ffdf2a", 0.35), port = ramp("#58c4ee", 0.35), brass = ramp("#e6b23a");
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, b = Math.round(Math.sin(a * 2) * 0.8), spin = -t / 48 * Math.PI * 4;
    G.prism(-5, -1, [[-22, -15], [16, -15], [24, -6], [24, 7], [15, 16], [-22, 16], [-29, 8], [-29, -7]], sea, (x, y, z, ux, uy, uz) => {
      if (uz < 0.9) return z > -2.2 ? foam : sea;
      const s = (x + t / 2 + Math.sin(y * 0.5) * 2 + 96) % 12;
      if (x < -17 && Math.abs(y) < 9 && (x * 3 + y * 5 + t * 4 + 600) % 17 < 6) return foam;
      return Math.abs(y) > 9 && Math.abs(y) < 13 && s < 5 ? foam : sea;
    });
    G.with({ edge: true, gl: true }, () => {
      G.prism(-1 + b, 8 + b, [[-14, -8.5], [9, -8.5], [23, 0], [9, 8.5], [-14, 8.5]], wood, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9) return Math.abs(y) % 3.4 < 0.8 ? wood : deck;
        return z > 6.4 + b ? pale : z > 2.4 + b && z < 3.4 + b ? seam : wood;
      });
      for (const s of [-1, 1]) G.box(-27, s * 8.5 - 1.5, 3 + b, -13, s * 8.5 + 1.5, 6.5 + b, wood);
      G.box(-6, -5.5, 8 + b, 6, 5.5, 17 + b, white, (x, y, z, ux, uy) => {
        if (uy > 0.9) { const r = Math.hypot(x, z - 12.8 - b); if (r < 2.6) return port; if (r < 3.8) return brass; }
        if (ux > 0.9 && Math.abs(y) < 2.4 && z < 14 + b) return seam;
        return z < 9.6 + b ? red : white;
      });
      G.box(-7.5, -7, 17 + b, 7.5, 7, 19.5 + b, red);
    });
    G.rod([-1, 0, 19 + b], [-1, 0, 34 + b], 1, 1, seam);
    G.ball(-1, 0, 35 + b, 1.8, brass);
    G.group(() => { for (let i = 0; i < 6; i++) {
      const x0 = -1 - i * 1.9, y = Math.sin(i * 1.1 - a * 3) * (i * 0.3);
      G.plate([x0, y, 26 + b], [1, 0, 0], [0, 0, 1], [[-2.1, 0.3 * i], [0.2, 0.3 * i], [0.2, 8 - 0.3 * i], [-2.1, 8 - 0.3 * i]], red, (u, v) => (Math.floor(v / 2.2) % 2 ? white : red));
    } });
    const cx = -23, cz = 6 + b;
    G.rod([cx, -9.5, cz], [cx, 9.5, cz], 1.5, 1.5, brass);
    for (let i = 0; i < 6; i++) {
      const g = spin + i * Math.PI / 3, U = [Math.cos(g), 0, Math.sin(g)];
      G.with({ line: true }, () => G.plate([cx, -6, cz], U, [0, 1, 0], [[1, 0], [8.5, 0], [8.5, 12], [1, 12]], pale, (u, v) => (u > 7 ? seam : v > 10.6 || v < 1.4 ? wood : pale)));
    }
    for (const s of [-1, 1]) G.with({ line: true }, () => {
      for (const x of [-16.5, -14.8]) G.box(x - 0.6, s * 8.5 - 2.3, 2.4 + b, x + 0.6, s * 8.5 + 2.3, 7.3 + b, band);
      G.ball(cx, s * 9.5, cz, 2.2, brass);
    });
    for (let i = 0; i < 12; i++) {
      const k = ((t * 2 + i * 4) % 48) / 48, s = i % 2 ? 1 : -1;
      if (k > 0.75) continue;
      const p = [cx - 3 - k * (5 + (i % 3) * 2), s * (5 + k * 7) + (i % 3) - 1, cz + Math.sin(k * 4) * (9 + (i % 4)) - 3];
      G.at(p, hex("#f0fcff"));
      if (k < 0.45) { G.at(p, hex("#8fd4f8"), 1, 0); G.at(p, hex("#8fd4f8"), 0, 1); }
    }
    return { sweep: (t % 24) * 9 - 12 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_rubber_band_paddle_boat_iso;
},
function(){
const deco_japanese_sensu_stand_iso = (() => {
  // 金地に波と松が描かれた飾り扇子と黒塗台　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 55, k: 0.826, mx: 0, my: 4 };
  const gold = ramp("#f2c440", 0.45), goldB = ramp("#dca82c", 0.45), goldL = ramp("#ffe27a", 0.3), edge = ramp("#9a6a1e", 0.45), lacquer = ramp("#2c2230", 0.55), trim = ramp("#d8a434"), red = ramp("#dc3438", 0.45), blue = ramp("#2f6cc0", 0.5), sea = ramp("#66b0e4", 0.4), white = ramp("#f4f8ff", 0.3), pine = ramp("#1f7a46", 0.52), pineL = ramp("#3ea458", 0.45), trunk = ramp("#6e4228");
  const CZ = 10, R = 31, A0 = 0.13, A1 = Math.PI - 0.13, CO = 0.906, SI = 0.423;
  const at = (u, w, z) => [u * CO + w * SI, -u * SI + w * CO, z];
  const U = [CO, -SI, 0];
  const sector = [];
  for (let i = 0; i <= 24; i++) { const g = A0 + (A1 - A0) * i / 24; sector.push([Math.cos(g) * R, Math.sin(g) * R]); }
  for (let i = 24; i >= 0; i--) { const g = A0 + (A1 - A0) * i / 24; sector.push([Math.cos(g) * 2.5, Math.sin(g) * 2.5]); }
  function paint(u, v) {
    const r = Math.hypot(u, v), g = Math.atan2(v, u), fold = Math.floor((g - A0) / (A1 - A0) * 12);
    if (r > R - 1) return edge;
    if (r < 13.5) {
      const k = (g - A0) / (A1 - A0) * 8;
      return Math.abs(k - Math.round(k)) * r * 0.36 < 0.62 ? lacquer : null;
    }
    if (r < 14.8) return trim;
    if (Math.hypot(u + 12, v - 20) < 4.6) return red;
    for (const c of [[11, 23.5, 8, 2.8], [17, 18.5, 6.5, 2.4], [6, 19, 5.5, 2.2]]) {
      const dx = (u - c[0]) / c[2], dy = (v - c[1]) / c[3];
      if (dx * dx + dy * dy < 1 && dy > -0.55) return dy > 0.2 && (Math.floor(u * 0.9 + 60) % 3) ? pineL : pine;
    }
    if (u > 10 && u < 24 && Math.abs(v - (27 - u * 0.68)) < 0.9 && v < 21) return trunk;
    for (const w of [[-21, 8, 6.4], [-11, 12, 6.4], [0, 13, 6], [10, 11, 5.6], [20, 8, 6]]) {
      const d = Math.hypot(u - w[0], v - w[1]);
      if (d < w[2]) {
        if (d > w[2] - 1.3 && v > w[1] - 1) return white;
        return (d > w[2] - 3.4 && d < w[2] - 2.4) ? sea : blue;
      }
    }
    return fold % 2 ? goldB : (fold % 4 === 0 ? goldL : gold);
  }
  function fixed(G) {
    const foot = [at(-19, -6, 0), at(19, -6, 0), at(19, 7, 0), at(-19, 7, 0)].map(p => [p[0], p[1]]);
    G.with({ edge: true, gl: true }, () => {
      G.prism(-4, 1, foot, lacquer, (x, y, z, ux, uy, uz) => {
        const u = x * CO - y * SI, w = x * SI + y * CO;
        if (uz < 0.9) return Math.abs(z + 1.5) < 0.7 ? trim : lacquer;
        return Math.abs(u) > 17.2 || w > 5.4 || w < -4.4 ? trim : lacquer;
      });
    });
    G.group(() => G.plate(at(0, 0, CZ), U, [0, 0, 1], sector, gold, paint));
    for (const s of [-1, 1]) G.with({ line: true, gl: true }, () => {
      G.rod(at(s * 10, 3, 1), at(s * 9, 2, 9), 2.2, 1.8, lacquer);
      G.ball(...at(s * 9, 2, 10), 2.1, trim);
    });
    G.with({ gl: true, line: true }, () => {
      G.rod(at(-10, 2.6, 5), at(10, 2.6, 5), 1.6, 1.6, lacquer);
      G.ball(...at(0, 2, CZ), 2.4, trim);
    });
  }
  function moving(G, t) {
    G.twinkle(t, 6, 16, 26, hex("#ffdc50"), 24);
    G.twinkle(t, 18, 67, 32, hex("#ffdc50"), 24);
    G.twinkle(t, 36, 44, 10, hex("#ffffff"));
    return { sweep: (t % 48) * 3.6 - 30 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_japanese_sensu_stand_iso;
},
function(){
const mat_raw_leather_brass_eyelets_iso = (() => {
  // 靴紐や鞄に打つ真鍮と銀のハトメ金具粒　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 40, oy: 43, mx: 0, my: -1 };
  const hide = ramp("#9a5a34", 0.55), hideL = ramp("#c4844c", 0.48), suede = ramp("#7a4430", 0.5), thread = ramp("#f0d6a0", 0.3), brass = ramp("#e8b032", 0.55), silver = ramp("#c0cade", 0.56), flash = ramp("#fff6d0", 0.15), flashS = ramp("#f4fbff", 0.15);
  function fixed(G) {
    G.tube(0, 0, -5, 2.5, 20.8, 23.5, 3, -1, hide, (x, y, z) => {
      const r = Math.hypot(x, y), g = Math.atan2(y, x);
      if (z > 2) return r > 20.9 && r < 22 && Math.floor(g * 16 + 60) % 2 ? thread : hideL;
      if (z < -0.4 && r < 19) return (Math.floor(x * 1.3 + 60) * 7 + Math.floor(y * 1.3 + 60) * 13) % 11 < 2 ? hide : suede;
      return hide;
    });
  }
  const rings = [
    [-9, -12, 0, 5.4, 1], [3.5, -14, 0, 5, 0], [-15, -1, 0, 5, 0], [-3, -2, 0, 5.8, 1], [14, -5, 0, 4.8, 1],
    [8, 5, 0, 5.6, 0], [-11, 11, 0, 5.4, 1], [2, 14, 0, 4.8, 0], [15, 7, 0, 4, 1], [-4, 7, 0, 3.4, 0], [6, -4, 0, 3.2, 0]
  ];
  function moving(G, t) {
    rings.forEach((r, i) => {
      const lit = (t + i * 17) % 48 < 4, gold = r[4];
      const m = gold ? brass : silver, hi = gold ? flash : flashS;
      G.with({ line: true, gl: true }, () => G.tube(r[0], r[1], -1, 0.8, r[3], r[3], r[3] * 0.46, null, m, (x, y, z) => {
        const d = Math.hypot(x - r[0], y - r[1]);
        if (lit && x + y - r[0] - r[1] > r[3]) return hi;
        return z > 0.3 && d > r[3] * 0.74 && d < r[3] * 0.88 ? [m[1], m[1], m[1], m[2], m[3]] : m;
      }));
    });
    const stand = (cx, cy, cz, rad, m, dir) => {
      const pts = [];
      for (let i = 0; i <= 20; i++) { const g = i / 20 * Math.PI * 2; pts.push([cx + Math.cos(g) * rad * dir[0], cy + Math.cos(g) * rad * dir[1], cz + Math.sin(g) * rad]); }
      G.with({ line: true }, () => G.chain(pts, 1.4, 1.4, m));
    };
    stand(-13, -9, 5.5, 5, brass, [0.71, -0.71]);
    stand(8, -9, 4.5, 4.4, silver, [0.71, -0.71]);
    rings.forEach((r, i) => {
      const k = (t + i * 17) % 48;
      if (k < 6) { const s = G.proj(r[0] - r[3] * 0.5, r[1] - r[3] * 0.2, 0.8); G.spark(s[0], s[1], [1, 2, 3, 3, 2, 1][k], hex(gold(r) ? "#ffe27a" : "#bfe4ff")); }
    });
    return { sweep: (t % 48) * 4 - 20 };
  }
  function gold(r) { return r[4] === 1; }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_leather_brass_eyelets_iso;
},
function(){
const inst_orchestra_anvil_bar_iso = (() => {
  // 金床を鉄槌で打って響かせる吹奏楽のアンビル　12fps・48コマ
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。
  // 画面の各点から視線(1,1,1)を立体に当て、上面・左面・右面の明暗を決める。
  const SIZE = 80, AREA = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep) {
    const b = rgb(h), d = deep === undefined ? 0.52 : deep, lo = [48, 20, 66], hi = [255, 249, 226];
    return [mix(b, lo, d), mix(b, lo, d * 0.5), b, mix(b, hi, 0.26), mix(b, hi, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function layer() {
    return { c: new Uint32Array(AREA), d: new Float32Array(AREA).fill(-1e9), id: new Int16Array(AREA), ln: new Uint32Array(AREA), hl: new Uint32Array(AREA), f: new Uint8Array(AREA) };
  }
  const base = layer(), live = layer(), pix = new Uint32Array(AREA);
  let OX = 40, OY = 48, K = 1, MX = 0, MY = 0, target = base, list = [], over = [], nid = 0, gid = 0, opt = {};
  let PX = 0, PY = 0, hs = 0, nx = 0, ny = 0, nz = 0;

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add(p, box, mat, pat) {
    p.box = box; p.mat = mat; p.pat = pat; p.id = gid || ++nid; p.line = opt.line; p.gl = opt.gl; p.edge = opt.edge;
    list.push(p);
  }
  function hitConvex(p, ox, oy) {
    let lo = -1e9, hi = 1e9, b = null;
    for (const q of p.pl) {
      const den = q[0] + q[1] + q[2], num = q[3] - q[0] * ox - q[1] * oy;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; b = q; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (!b) return false;
    const l = Math.hypot(b[0], b[1], b[2]);
    hs = hi; nx = b[0] / l; ny = b[1] / l; nz = b[2] / l;
    return true;
  }
  function hitBall(p, ox, oy) {
    const rx = p.r[0], ry = p.r[1], rz = p.r[2];
    const x = (ox - p.c[0]) / rx, y = (oy - p.c[1]) / ry, z = -p.c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const a = (x + hs * ex) / rx, b = (y + hs * ey) / ry, c = (z + hs * ez) / rz, l = Math.hypot(a, b, c);
    nx = a / l; ny = b / l; nz = c / l;
    return true;
  }
  // 任意の向きの円柱・円すい台
  function hitRod(p, ox, oy) {
    const u = p.u, wx = ox - p.a[0], wy = oy - p.a[1], wz = -p.a[2];
    const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
    const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
    const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
    const k = p.k, w0 = p.r0 + k * wu;
    const A = dx * dx + dy * dy + dz * dz - k * k * du * du, B = px * dx + py * dy + pz * dz - k * du * w0, C = px * px + py * py + pz * pz - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = -1e9, zb = 1e9;
    if (Math.abs(du) > 1e-9) {
      za = -wu / du; zb = (p.len - wu) / du;
      if (za > zb) { const t = za; za = zb; zb = t; }
    } else if (wu < 0 || wu > p.len) return false;
    const lo = Math.max(sa, za), up = Math.min(sb, zb);
    if (up < lo) return false;
    hs = up;
    if (zb < sb) { const g = du > 0 ? 1 : -1; nx = u[0] * g; ny = u[1] * g; nz = u[2] * g; }
    else {
      const rr = p.r0 + k * (wu + up * du);
      let a = px + up * dx, b = py + up * dy, c = pz + up * dz;
      const m = Math.hypot(a, b, c) || 1;
      a = a / m - k * u[0]; b = b / m - k * u[1]; c = c / m - k * u[2];
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      if (rr < 0) return false;
    }
    return true;
  }
  // 縦の筒（中空）。floor が null なら向こうが抜ける
  function hitTube(p, ox, oy) {
    const ux = ox - p.cx, uy = oy - p.cy, k = p.k, w0 = p.r0 - k * p.z0;
    const A = 2 - k * k, B = ux + uy - k * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    const lo = Math.max(sa, p.z0);
    if (sb >= p.z1) {
      if (p.z1 < lo) return false;
      const x = ux + p.z1, y = uy + p.z1, ri = p.r0 + k * (p.z1 - p.z0) - p.w;
      if (x * x + y * y >= ri * ri) { hs = p.z1; nx = 0; ny = 0; nz = 1; return true; }
      const v = w0 - p.w, Bi = ux + uy - k * v, Di = Bi * Bi - A * (ux * ux + uy * uy - v * v);
      const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
      if (p.floor !== null && p.floor >= wall) { hs = p.floor; nx = 0; ny = 0; nz = 1; return true; }
      if (wall < p.z0) return false;
      hs = wall;
      const a = ux + wall, b = uy + wall, l = Math.hypot(a, b) || 1;
      nx = -a / l; ny = -b / l; nz = 0.15;
      return true;
    }
    if (sb < lo) return false;
    hs = sb;
    const a = ux + sb, b = uy + sb, r = p.r0 + k * (sb - p.z0), l = Math.hypot(a, b, k * r) || 1;
    nx = a / l; ny = b / l; nz = -k * r / l;
    return true;
  }
  // 平面上の多角形（帆・扇面・葉・布など）
  function hitPlate(p, ox, oy) {
    const n = p.n, den = n[0] + n[1] + n[2];
    if (Math.abs(den) < 1e-6) return false;
    const s = (p.nd - n[0] * ox - n[1] * oy) / den;
    const x = ox + s - p.o[0], y = oy + s - p.o[1], z = s - p.o[2];
    const xu = x * p.U[0] + y * p.U[1] + z * p.U[2], xv = x * p.V[0] + y * p.V[1] + z * p.V[2];
    const a = (xu * p.vv - xv * p.uv) * p.det, b = (xv * p.uu - xu * p.uv) * p.det;
    let inside = false;
    const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      if ((q[i][1] > b) !== (q[j][1] > b) && a < (q[j][0] - q[i][0]) * (b - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
    }
    if (!inside) return false;
    const g = den > 0 ? 1 : -1;
    hs = s; nx = n[0] * g; ny = n[1] * g; nz = n[2] * g; PX = a; PY = b;
    return true;
  }
  // 距離関数で表す自由な形
  function hitField(p, ox, oy) {
    const f = p.fn;
    let s = Math.min(p.x1 - ox, p.y1 - oy, p.z1);
    const end = Math.max(p.x0 - ox, p.y0 - oy, p.z0);
    for (; s >= end; s -= p.step) {
      if (f(ox + s, oy + s, s) > 0) continue;
      let lo = s, up = s + p.step;
      for (let i = 0; i < 4; i++) { const m = (lo + up) / 2; if (f(ox + m, oy + m, m) > 0) up = m; else lo = m; }
      hs = lo;
      const x = ox + lo, y = oy + lo, z = lo, e = 0.35;
      const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(a, b, c) || 1;
      nx = a / l; ny = b / l; nz = c / l;
      return true;
    }
    return false;
  }

  const G = {
    box(x0, y0, z0, x1, y1, z1, mat, pat) {
      add({ h: hitConvex, pl: [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]] }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    // 凸多角形(xy)を高さ方向に押し出した立体
    prism(z0, z1, pts, mat, pat) {
      let area = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        area += a[0] * b[1] - b[0] * a[1];
        x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]);
      }
      const g = area > 0 ? 1 : -1;
      const pl = pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length], ex = (b[1] - a[1]) * g, ey = (a[0] - b[0]) * g;
        return [ex, ey, 0, ex * a[0] + ey * a[1]];
      });
      pl.push([0, 0, 1, z1], [0, 0, -1, -z0]);
      add({ h: hitConvex, pl }, [x0, x1, y0, y1, z0, z1], mat, pat);
    },
    planes(pl, box, mat, pat) { add({ h: hitConvex, pl }, box, mat, pat); },
    ball(x, y, z, rx, mat, pat, ry, rz) {
      const r = [rx, ry || rx, rz || ry || rx];
      add({ h: hitBall, c: [x, y, z], r }, [x - r[0], x + r[0], y - r[1], y + r[1], z - r[2], z + r[2]], mat, pat);
    },
    rod(a, b, r0, r1, mat, pat) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1, m = Math.max(r0, r1);
      add({ h: hitRod, a, u: [d[0] / len, d[1] / len, d[2] / len], len, r0, k: (r1 - r0) / len },
        [Math.min(a[0], b[0]) - m, Math.max(a[0], b[0]) + m, Math.min(a[1], b[1]) - m, Math.max(a[1], b[1]) + m, Math.min(a[2], b[2]) - m, Math.max(a[2], b[2]) + m], mat, pat);
    },
    tube(cx, cy, z0, z1, r0, r1, w, floor, mat, pat) {
      const m = Math.max(r0, r1);
      add({ h: hitTube, cx, cy, z0, z1, r0, k: (r1 - r0) / (z1 - z0), w, floor }, [cx - m, cx + m, cy - m, cy + m, z0, z1], mat, pat);
    },
    plate(o, U, V, pts, mat, pat) {
      let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
      const uu = dot3(U, U), uv = dot3(U, V), vv = dot3(V, V);
      const bx = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const q of pts) {
        for (let k = 0; k < 3; k++) {
          const v = o[k] + U[k] * q[0] + V[k] * q[1];
          bx[k * 2] = Math.min(bx[k * 2], v); bx[k * 2 + 1] = Math.max(bx[k * 2 + 1], v);
        }
      }
      add({ h: hitPlate, o, U, V, n, nd: dot3(n, o), uu, uv, vv, det: 1 / (uu * vv - uv * uv), pts, flatUV: true }, bx, mat, pat);
    },
    field(box, fn, mat, pat, step) {
      add({ h: hitField, fn, x0: box[0], x1: box[1], y0: box[2], y1: box[3], z0: box[4], z1: box[5], step: step || 0.8 }, box, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
      const n = Math.max(1, Math.ceil(total / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      G.group(() => {
        for (let j = 0; j <= n; j++) {
          let d = total * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          G.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    group(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    with(o, fn) { const s = opt; opt = Object.assign({}, s, o); fn(); opt = s; },
    proj(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) / 2 - z)), x + y + z]; },
    // ここから下は立体を描いた後に重ねる小物
    dot(x, y, c) { over.push([0, x, y, c]); },
    at(p, c, dx, dy, test) { const s = G.proj(p[0], p[1], p[2]); over.push([0, s[0] + (dx || 0), s[1] + (dy || 0), c, test ? s[2] + 2.5 : 1e9]); },
    stamp(p, rows, pal, dx, dy, test) {
      const s = G.proj(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") over.push([0, s[0] + i - (rows[j].length >> 1) + (dx || 0), s[1] + j - (rows.length >> 1) + (dy || 0), pal[rows[j][i]], test ? s[2] + 5 : 1e9]);
      }
    },
    line(a, b, c, test, dash) {
      const p = G.proj(a[0], a[1], a[2]), q = G.proj(b[0], b[1], b[2]);
      const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1);
      for (let i = 0; i <= n; i++) {
        if (dash && !dash(i, n)) continue;
        over.push([0, Math.round(p[0] + (q[0] - p[0]) * i / n), Math.round(p[1] + (q[1] - p[1]) * i / n), c, test ? p[2] + (q[2] - p[2]) * i / n + 2.5 : 1e9]);
      }
    },
    spark(x, y, r, c) {
      if (r < 1) return;
      x = Math.round(x); y = Math.round(y);
      for (let k = 1; k <= r + 1; k++) {
        const col = k > r ? OUT : k === r ? c : WHITE;
        over.push([k > r ? 1 : 0, x - k, y, col], [k > r ? 1 : 0, x + k, y, col], [k > r ? 1 : 0, x, y - k, col], [k > r ? 1 : 0, x, y + k, col]);
      }
      over.push([0, x, y, WHITE]);
      if (r > 1) over.push([0, x - 1, y - 1, c], [0, x + 1, y - 1, c], [0, x - 1, y + 1, c], [0, x + 1, y + 1, c]);
    },
    twinkle(t, at, x, y, c, period) {
      const k = ((t - at) % (period || 48) + (period || 48)) % (period || 48);
      if (k < 8) G.spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c || hex("#ffe27a"));
    },
    bubble(x, y, r, edge, fill) {
      x = Math.round(x); y = Math.round(y);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        if (d > r + 0.3) continue;
        over.push([0, x + i, y + j, d > r - 0.7 ? edge : fill]);
      }
      if (r > 1) over.push([0, x - 1, y - 1, WHITE]);
    }
  };

  function render(L) {
    for (const p of list) {
      const b = p.box;
      const xa = Math.max(2, Math.floor((OX + MX) + K * (b[0] - b[3])) - 1), xb = Math.min(SIZE - 3, Math.ceil((OX + MX) + K * (b[1] - b[2])) + 1);
      const ya = Math.max(2, Math.floor((OY + MY) + K * ((b[0] + b[2]) / 2 - b[5])) - 1), yb = Math.min(SIZE - 3, Math.ceil((OY + MY) + K * ((b[1] + b[3]) / 2 - b[4])) + 1);
      const far = b[1] + b[3] + b[5];
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (L.d[i] > far) continue;
          const sx = (x + 0.5 - (OX + MX)) / K, sy = (y + 0.5 - (OY + MY)) / K, ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!p.h(p, ox, oy)) continue;
          const depth = ox + oy + 3 * hs;
          if (depth <= L.d[i]) continue;
          let m = p.mat;
          if (p.pat) {
            m = p.flatUV ? p.pat(PX, PY, x, y) : p.pat(ox + hs, oy + hs, hs, nx, ny, nz, x, y);
            if (!m) continue;
          }
          const lit = -0.27 * nx + 0.5 * ny + 0.82 * nz;
          L.c[i] = m[lit > 0.93 ? 4 : lit > 0.66 ? 3 : lit > 0.2 ? 2 : lit > -0.4 ? 1 : 0];
          L.d[i] = depth; L.id[i] = p.id; L.ln[i] = p.line ? OUT : m[0]; L.hl[i] = p.gl ? m[4] : 0;
          L.f[i] = p.edge ? (nz > 0.9 ? 1 : 2) : 0;
        }
      }
    }
  }

  function compose(sweep) {
    const L = live;
    for (let i = 0; i < AREA; i++) {
      let c = L.c[i];
      if (c) {
        const x = i % SIZE, y = (i / SIZE) | 0;
        if (L.f[i] === 1 && L.f[i + SIZE] === 2 && L.id[i + SIZE] === L.id[i]) c = mixHi(c);
        if (sweep !== null && L.hl[i]) { const v = x + y * 0.6 - sweep; if (v >= 0 && v < 3 || v >= 5 && v < 6) c = L.hl[i]; }
        for (let k = 0; k < 4; k++) {
          const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -SIZE : SIZE);
          if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + 4.5) { c = L.ln[j]; break; }
        }
      } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SIZE] || L.c[i + SIZE]) c = OUT;
      pix[i] = c;
    }
  }
  function mixHi(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (Math.round(b + (235 - b) * 0.42) << 16) | (Math.round(g + (250 - g) * 0.42) << 8) | Math.round(r + (255 - r) * 0.42)) >>> 0;
  }
  function overlay() {
    for (const q of over) {
      const x = q[1] + MX, y = q[2] + MY;
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[0] === 1 && pix[i]) continue;
      if (q[4] !== undefined && live.c[i] && live.d[i] > q[4]) continue;
      pix[i] = q[3];
    }
  }

  const CFG = { ox: 36, oy: 60, k: 0.847, mx: 4, my: 1 };
  const wood = ramp("#a86a34", 0.55), woodT = ramp("#d69c5c", 0.42), ring = ramp("#a86c3c"), iron = ramp("#66708a", 0.58), ironL = ramp("#98a2ba", 0.52), ironD = ramp("#424a62", 0.5), red = ramp("#d83438", 0.52), band = ramp("#e8b644"), steel = ramp("#8a92a8", 0.6);
  function fixed(G) {
    G.with({ edge: true }, () => {
      G.box(-14, -10, -2, 14, 10, 11, wood, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9) return Math.floor(Math.hypot(x + 3, y * 1.3)) % 4 === 0 ? ring : woodT;
        if (Math.abs(z - 2) < 1 || Math.abs(z - 7.6) < 1) return ironD;
        const u = ux > 0.9 ? y : x;
        return (Math.floor(u + 40) % 6 === 0) ? ring : wood;
      });
    });
    G.with({ edge: true, gl: true }, () => {
      G.box(-10, -7, 11, 10, 7, 14, iron);
      G.box(-6, -4.5, 14, 6, 4.5, 20, ironD);
      G.group(() => {
        G.box(-8, -6, 18, 8, 6, 21, iron);
        G.box(-13, -7, 20.5, 11, 7, 27, iron, (x, y, z, ux, uy, uz) => (uz > 0.9 ? (Math.abs(x + 10) < 1.4 && Math.abs(y) < 1.4 ? ironD : ironL) : iron));
      });
      G.rod([10.5, 0, 23.5], [23, 0, 25.4], 4.6, 0.6, ironL);
    });
  }
  function moving(G, t) {
    const k = t % 24;
    const lift = k < 3 ? 0 : k < 5 ? (k - 2) * 0.06 : k < 17 ? 0.12 + Math.sin((k - 4) / 13 * Math.PI / 2) * 0.88 : k < 20 ? 1 : 1 - Math.pow((k - 19) / 5, 2);
    const g = lift * 0.82, P = [-1, -22, 30];
    const along = d => [P[0], P[1] + Math.cos(g) * d, P[2] + Math.sin(g) * d + (d / 22) * 1.2];
    const H = along(21), n = [0, -Math.sin(g), Math.cos(g)];
    G.with({ gl: true, line: true }, () => {
      G.rod(along(-2), H, 1.9, 1.7, red);
      G.rod(along(-2.5), along(3), 2.4, 2.4, ironD);
      const top = [H[0], H[1] + n[1] * 6, H[2] + n[2] * 6], bot = [H[0], H[1] - n[1] * 3.6, H[2] - n[2] * 3.6];
      G.group(() => {
        G.rod(bot, top, 4, 4, steel);
        G.ball(...top, 4, steel);
      });
      G.rod([H[0], H[1] + n[1] * 0.6, H[2] + n[2] * 0.6], [H[0], H[1] + n[1] * 2.4, H[2] + n[2] * 2.4], 4.5, 4.5, band);
    });
    const s = G.proj(-1, -1, 27);
    if (k < 8) {
      if (k < 5) G.spark(s[0] - 3, s[1] + 1, [5, 4, 3, 2, 1][k], hex("#ffc02e"));
      for (let i = 0; i < 9; i++) {
        const q = Math.PI * 0.75 + i * Math.PI * 0.19, d = 6 + k * 2.3 + (i % 3) * 2;
        const x = Math.round(s[0] + Math.cos(q) * d * 1.2), y = Math.round(s[1] + Math.sin(q) * d * 0.95 + k * k * 0.1);
        G.dot(x, y, hex("#fff2a0"));
        G.dot(Math.round(x - Math.cos(q) * 1.3), Math.round(y - Math.sin(q)), hex("#ffa01e"));
        if (k < 4) G.dot(x + 1, y, hex("#ffc830"));
      }
    }
    if (k >= 1 && k < 13) {
      const r = 14 + k * 1.1;
      for (const c of [3.35, 0.25]) for (let i = -9; i <= 9; i++) {
        const q = c + i * 0.045;
        if (k > 8 && i % 2) continue;
        G.dot(Math.round(s[0] + Math.cos(q) * r * 1.1), Math.round(s[1] + Math.sin(q) * r * 0.85), hex(k < 7 ? "#e88a1c" : "#f4b850"));
      }
    }
    return { sweep: k * 9 - 10 };
  }

  const N = 48, cache = [];
  OX = CFG.ox; OY = CFG.oy; K = CFG.k || 1;
  MX = CFG.mx || 0; MY = CFG.my || 0;
  list = []; over = []; nid = 0; gid = 0; opt = {};
  if (typeof fixed === "function") fixed(G);
  render(base);
  const stillOver = over, stillIds = nid;
  function compute(t) {
    for (const k in base) live[k].set(base[k]);
    list = []; over = stillOver.slice(); nid = stillIds; gid = 0; opt = {};
    const fx = moving(G, t) || {};
    render(live);
    compose(fx.sweep === undefined ? null : fx.sweep);
    overlay();
    if (!fx.shift) return pix.slice();
    const shift = fx.shift;
    const moved = new Uint32Array(AREA);
    for (let y = 0; y < SIZE; y++) {
      const d = shift(y);
      for (let x = 0; x < SIZE; x++) {
        const tx = x + d[0], ty = y + d[1];
        if (pix[y * SIZE + x] && tx >= 1 && ty >= 1 && tx < SIZE - 1 && ty < SIZE - 1) moved[ty * SIZE + tx] = pix[y * SIZE + x];
      }
    }
    return moved;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = compute(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_orchestra_anvil_bar_iso;
}
]);
