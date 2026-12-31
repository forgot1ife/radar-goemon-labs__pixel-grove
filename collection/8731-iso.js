window.pixelBatch("8731-iso",[
function(){
const gui_magic_scroll_slot_iso = (() => {
  // 巻物を装備して構える紫枠の呪文スロットUI　12fps・48コマ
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

  const CFG = { ox: 40, oy: 46, k: 0.849, mx: 0, my: 0 };
  const gold = ramp("#e8ae2c", 0.55), goldD = ramp("#a86a1c"), violet = ramp("#4a2a78", 0.55), violetD = ramp("#33195a", 0.5), paper = ramp("#f2dfae", 0.4), band = ramp("#3668d0"), seal = ramp("#d83a4a"), rod = ramp("#8a4a28");
  const magic = [hex("#f0d8ff"), hex("#c98cff"), hex("#9a5cf0")];
  function frame(x, y, z, ux, uy, uz) {
    const m = Math.max(Math.abs(x), Math.abs(y));
    if (uz > 0.9) return m > 17.2 || m < 14.2 ? gold : violet;
    return z > 1.2 || z < -1.6 ? gold : violet;
  }
  function fixed(G) {
    G.box(-19, -19, -7, 19, 19, -3, goldD);
    G.box(-17, -17, -3, 17, 17, -2, violet, (x, y) => {
      const d = Math.abs(x) + Math.abs(y);
      if (Math.abs(d - 17) < 0.7) return violet;
      return Math.max(Math.abs(x), Math.abs(y)) > 12 || d < 9 ? violet : violetD;
    });
    G.with({ edge: true, gl: true }, () => {
      G.group(() => {
        for (const s of [-1, 1]) {
          G.box(s > 0 ? 13 : -19, -19, -3, s > 0 ? 19 : -13, 19, 3, gold, frame);
          G.box(-13, s > 0 ? 13 : -19, -3, 13, s > 0 ? 19 : -13, 3, gold, frame);
        }
      });
      for (const x of [-16.5, 16.5]) for (const y of [-16.5, 16.5]) {
        G.box(x - 3.5, y - 3.5, 3, x + 3.5, y + 3.5, 5, gold);
        G.ball(x, y, 5.5, 2, seal);
      }
    });
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, z = 9 + Math.round(Math.sin(a) * 2);
    const at = (u, v, w) => [u * 0.766 + v * 0.643, -u * 0.643 + v * 0.766, z + (w || 0)];
    G.with({ gl: true }, () => {
      G.rod(at(-16, 0), at(16, 0), 1.9, 1.9, rod);
      for (const s of [-1, 1]) G.ball(...at(s * 16.5, 0), 3, gold);
      G.rod(at(-12.5, 0), at(12.5, 0), 6.2, 6.2, paper, (x, y) => {
        const u = x * 0.766 - y * 0.643;
        return Math.abs(Math.abs(u) - 10.5) < 0.8 ? rod : paper;
      });
      G.rod(at(-3, 0), at(3, 0), 6.8, 6.8, band, (x, y) => (Math.abs(Math.abs(x * 0.766 - y * 0.643) - 2.1) < 0.7 ? gold : band));
      G.ball(...at(0, 6.4, 1.5), 2.6, seal);
      G.chain([at(0, 6.4), at(2.5, 8, -4), at(2, 8.5, -7)], 1.1, 1.3, band);
    });
    const loop = [[-15.7, -15.7], [15.7, -15.7], [15.7, 15.7], [-15.7, 15.7]];
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 16; i++) {
        const u = ((t / 48 + k / 2 - i * 0.011 + 1) % 1) * 4, s = Math.floor(u) % 4, f = u - Math.floor(u), p = loop[s], q = loop[(s + 1) % 4];
        const x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
        const c = magic[i < 3 ? 0 : i < 9 ? 1 : 2];
        G.at([x, y, 3.2], c);
        if (i < 7) G.at([x, y, 3.2], c, 0, -1);
        if (i < 3) { G.at([x, y, 3.2], magic[1], 1, 0); G.at([x, y, 3.2], magic[1], -1, 0); }
      }
    }
    G.twinkle(t, 2, 52, 24, magic[1], 24);
    G.twinkle(t, 14, 27, 33, hex("#ffe27a"), 24);
    G.twinkle(t, 30, 39, 16, magic[1]);
    return { sweep: (t % 24) * 9 - 20 };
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
return gui_magic_scroll_slot_iso;
},
function(){
const veh_kayak_sail_trimaran_iso = (() => {
  // 左右に細い浮き胴と三角帆が付く三胴カヤック　12fps・48コマ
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

  const CFG = { ox: 37, oy: 56, k: 0.921, mx: 2, my: -3 };
  const sea = ramp("#3391cc", 0.55), foam = ramp("#d6f2f6", 0.25), yel = ramp("#ffcd24", 0.5), yelD = ramp("#d89018"), white = ramp("#f4f6fb", 0.36), red = ramp("#e03a3c"), pole = ramp("#8c93ab"), dark = ramp("#3b3550"), vest = ramp("#2f9c6a"), skin = ramp("#eeb288", 0.4);
  const hull = [[-25, 0], [-17, -5.5], [8, -5.5], [20, -3], [27, 0], [20, 3], [8, 5.5], [-17, 5.5]];
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, b = Math.round(Math.sin(a * 2)), puff = 5 + Math.sin(a * 2 + 0.8) * 1.6;
    G.prism(-4, -1, [[-20, -19], [20, -19], [29, -5], [29, 6], [18, 18], [-18, 18], [-26, 6], [-26, -8]], sea, (x, y, z, ux, uy, uz) => {
      if (uz < 0.9) return z > -2 ? foam : sea;
      for (let i = 0; i < 3; i++) {
        const r = 4 + ((t + i * 8) % 24) * 0.62;
        if (x > 12 && Math.abs(Math.hypot(x - 24, y * 0.8) - r) < 0.65) return foam;
      }
      const w = (y + 40) % 7, u = (x - t / 2 + 80) % 12;
      return Math.abs(y) > 8 && w < 1 && u < 5 ? foam : sea;
    });
    G.with({ gl: true }, () => {
      for (const s of [-1, 1]) {
        G.rod([-14, s * 13, 1 + b], [9, s * 13, 1 + b], 3, 3, white, (x) => (x > 4 && x < 7 ? red : white));
        G.rod([9, s * 13, 1 + b], [17, s * 13, 2 + b], 3, 0.6, red);
        G.ball(-14, s * 13, 1 + b, 3, white);
      }
    });
    G.rod([-7, -13, 4 + b], [-7, 13, 4 + b], 1.2, 1.2, pole);
    G.rod([7, -13, 4 + b], [7, 13, 4 + b], 1.2, 1.2, pole);
    G.with({ edge: true, gl: true }, () => {
      G.prism(-1 + b, 5 + b, hull, yel, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9) return Math.abs(y) < 0.6 && x > 12 ? yelD : yel;
        return z < 1.4 + b ? yelD : z < 2.6 + b ? white : yel;
      });
    });
    G.ball(-12, 0, 5 + b, 6, dark, null, 3.6, 1);
    G.rod([-12, 0, 5 + b], [-12, 0, 12 + b], 3, 2.6, vest);
    G.ball(-12, 0, 15.5 + b, 3.2, skin, null, 3.2, 3.6);
    G.ball(-12.3, 0, 18 + b, 3.6, red, null, 3.6, 2.4);
    G.rod([3, 0, 4 + b], [3, 0, 46 + b], 1.1, 0.9, pole);
    const n = 9;
    function cloth(x0, x1, z0, top, dir, mats) {
      const at = u => [x0 + (x1 - x0) * u, Math.sin(u * Math.PI * 0.85 + 0.15) * puff * dir];
      for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n, p = at(u0), q = at(u1);
        const h0 = (top - z0) * (1 - u0), h1 = (top - z0) * (1 - u1);
        G.plate([p[0], p[1], b + z0], [q[0] - p[0], q[1] - p[1], 0], [0, 0, 1], [[0, 0], [1.16, 0], [1.16, Math.max(1, h1)], [0, h0]],
          mats, (u, v) => (Math.floor(v / 6) % 2 ? mats : white));
      }
    }
    G.group(() => cloth(2, -19, 12, 45, 1, red));
    G.group(() => cloth(5, 22, 8, 36, 0.8, red));
    G.plate([3, 0, b], [1, 0, 0], [0, 0, 1], [[0, 46], [-9, 44 + Math.sin(a * 3) * 1.5], [0, 41]], red);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 6) % 24;
      if (k > 13) continue;
      for (const s of [-1, 1]) G.at([25 - k * 0.3, s * (2 + k * 0.7), 2 + k * 0.9 - k * k * 0.08], foam[3]);
    }
    G.twinkle(t, 10, 54, 52, hex("#9fe8ff"));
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
return veh_kayak_sail_trimaran_iso;
},
function(){
const med_ophthalmic_prism_bar_iso = (() => {
  // 斜視を測る階段状の透明プリズム棒　12fps・48コマ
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

  const CFG = { ox: 40, oy: 54, mx: 1, my: 5 };
  const acryl = ramp("#9fdcf0", 0.45), acryl2 = ramp("#74c2e4", 0.48), side = ramp("#4f9cc6", 0.5), rim = ramp("#eefcff", 0.2), white = ramp("#eef0f8", 0.36), grey = ramp("#97a0ba"), mark = ramp("#3b4867");
  const bow = ["#ff4a5c", "#ff9b2e", "#ffe23c", "#46d66a", "#3aa8ff", "#8a62ff"].map(hex);
  const N_P = 7, WD = 6.6, Y0 = 21;
  function fixed(G) {
    G.with({ edge: true }, () => G.box(-3, Y0 + 0.5, 0, 3, Y0 + 9, 7, white, (x, y) => (y > Y0 + 3 && Math.floor(y) % 2 === 0 ? grey : white)));
    for (let i = 0; i < N_P; i++) {
      const y = Y0 - (i + 1) * WD, h = 11 + i * 4.3, th = 3.6 + i * 0.6;
      const m = i % 2 ? acryl : acryl2;
      G.with({ edge: true, gl: true, line: true }, () => {
        G.planes([[1, 0, th * 0.9 / h, th], [-1, 0, 0, th], [0, 1, 0, y + WD], [0, -1, 0, -y], [0, 0, 1, h], [0, 0, -1, 0]], [-th, th, y, y + WD, 0, h], m, (px, py, pz, ux, uy, uz) => {
          if (pz < 2) return side;
          if (uz > 0.9) return py - y > WD - 1.4 || Math.abs(px) > th - 1.6 ? rim : m;
          const u = py - y;
          if (u > WD - 1 || pz > h - 1.2) return rim;
          if (ux > 0.5 && Math.abs(u - 1 - ((pz + i * 3) % 15) * 0.28) < 0.55) return rim;
          return m;
        });
      });
      G.box(th - 1.2, y + 2.2, 3, th + 0.2, y + 4.4, 5, mark);
    }
  }
  function moving(G, t) {
    for (let k = 0; k < 6; k++) {
      const dz = k * 1.1;
      const go = (i) => ((i - t * 2 + 96) % 24) < 20;
      G.line([-19, -2, 17 + dz], [-6, -2, 13 + dz], bow[k], true, go);
      G.line([6, -2, 11 + dz], [23, -2, 3 + dz * 1.7], bow[k], false, go);
      G.line([-5, -2, 13 + dz], [5, -2, 11 + dz], bow[k], false, (i) => (i + t) % 3 === 0);
    }
    const u = (t % 24) / 24;
    const s = G.proj(-19 + 42 * u, -2, 20 - 12 * u);
    G.spark(s[0], s[1], 2, hex("#aef0ff"));
    G.twinkle(t, 6, 62, 12, hex("#7fe0ff"), 24);
    G.twinkle(t, 18, 22, 34, hex("#7fe0ff"), 24);
    G.twinkle(t, 34, 57, 60, hex("#d0a8ff"));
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
return med_ophthalmic_prism_bar_iso;
},
function(){
const body_bird_hollow_bone_iso = (() => {
  // 格子柱が組まれた鳥の軽い中空骨　12fps・48コマ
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

  const CFG = { ox: 40, oy: 56, k: 0.909, mx: 1, my: -1 };
  const bone = ramp("#eeddb8", 0.45), cut = ramp("#fff6da", 0.3), pore = ramp("#cdb48c", 0.45), marrow = ramp("#8a4a4c", 0.55), strut = ramp("#f3e2bc", 0.42);
  const A = [0, 22, 5], B = [0, -20, 29], D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], LEN = Math.hypot(D[0], D[1], D[2]);
  const E = [D[0] / LEN, D[1] / LEN, D[2] / LEN], UP = [0, E[2], -E[1]];
  function local(x, y, z) {
    const px = x - A[0], py = y - A[1], pz = z - A[2], u = px * E[0] + py * E[1] + pz * E[2];
    const qx = px - u * E[0], qy = py - u * E[1], qz = pz - u * E[2];
    return [u / LEN, qx, qx * UP[0] + qy * UP[1] + qz * UP[2], Math.hypot(qx, qy, qz)];
  }
  function outer(u) { return 8 + 2.2 * Math.pow(Math.abs(2 * u - 1), 4); }
  function fixed(G) {
    G.with({ gl: true }, () => {
      G.group(() => {
        G.field([-12, 12, -23, 25, -7, 40], (x, y, z) => {
          const q = local(x, y, z), R = outer(q[0]);
          let d = Math.max(q[3] - R, (R - 2.8) - q[3], -q[0] * LEN, (q[0] - 1) * LEN);
          const hole = Math.max(-(q[1] + q[2]) * 0.707, (0.13 - q[0]) * LEN, (q[0] - 0.87) * LEN);
          return Math.max(d, -hole);
        }, bone, (x, y, z) => {
          const q = local(x, y, z), R = outer(q[0]);
          if (q[0] > 0.12 && q[0] < 0.88) {
            if (q[3] < R - 2.2) return marrow;
            if ((q[1] + q[2]) * 0.707 > -0.9) return q[3] > R - 0.8 || q[3] < R - 2 ? pore : cut;
          }
          return (x * 7 + y * 5 + z * 11 + 900) % 37 < 2 ? pore : bone;
        }, 0.7);
        for (const s of [-1, 1]) {
          G.ball(A[0] + s * 5.2, A[1] + 2.5, A[2] + s * 0.8, 6.4, bone);
          G.ball(B[0] + s * 4.6, B[1] - 2.5, B[2] + s * 2.4, s > 0 ? 6.8 : 5.6, bone);
        }
      });
    });
    const at = (u, side, up) => [A[0] + E[0] * u * LEN + side + UP[0] * up, A[1] + E[1] * u * LEN + UP[1] * up, A[2] + E[2] * u * LEN + UP[2] * up];
    const pts = [[0.15, -4.5], [0.25, 5], [0.34, -5], [0.44, 5.2], [0.53, -5], [0.63, 5], [0.72, -5], [0.82, 4.5], [0.87, -2]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      G.rod(at(p[0], -p[1] * 0.45 - 0.5, p[1] * 0.72), at(q[0], -q[1] * 0.45 - 0.5, q[1] * 0.72), 1.15, 1.15, strut);
    }
  }
  function moving(G, t) {
    G.twinkle(t, 6, 58, 20, hex("#ffe59a"), 24);
    G.twinkle(t, 16, 24, 49, hex("#ffe59a"));
    G.twinkle(t, 34, 34, 22, hex("#9fe6ff"));
    return { sweep: (t % 48) * 3.4 - 10 };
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
return body_bird_hollow_bone_iso;
},
function(){
const play_alquerque_board_iso = (() => {
  // 斜め線と格子が並ぶ古盤アルケルク　12fps・48コマ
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

  const CFG = { ox: 40, oy: 44, mx: 0, my: -2 };
  const paper = ramp("#cf9a52", 0.4), wood = ramp("#9a5a2c"), woodD = ramp("#6e3a22"), white = ramp("#fbf6e8", 0.36), black = ramp("#3f3448", 0.55), ink = ramp("#6e3a22", 0.4), brass = ramp("#e8b23c");
  const pos = i => (i - 2) * 6.8;
  function piece(G, x, y, z, m) {
    G.with({ line: true }, () => G.group(() => {
      G.rod([x, y, 5 + z], [x, y, 6.6 + z], 2.05, 2.05, m);
      G.ball(x, y, 6.6 + z, 2.05, m, null, 2.05, 1.3);
    }));
  }
  function fixed(G) {
    G.with({ edge: true }, () => {
      G.box(-17, -17, -2, 17, 17, 1, woodD);
      G.box(-17, -17, 1, 17, 17, 5, wood, (x, y, z, ux, uy, uz) => {
        if (uz < 0.9) return Math.abs(z - 3) < 0.6 ? brass : wood;
        const m = Math.max(Math.abs(x), Math.abs(y));
        if (m > 15.8) return wood;
        if (m > 14.1) return paper;
        const lx = Math.abs(((x + 13.6) % 6.8) - 3.4) > 2.9, ly = Math.abs(((y + 13.6) % 6.8) - 3.4) > 2.9;
        const d1 = Math.abs((((x - y) % 13.6) + 13.6) % 13.6 - 6.8) > 6.15, d2 = Math.abs((((x + y) % 13.6) + 13.6) % 13.6 - 6.8) > 6.15;
        return lx || ly || d1 || d2 ? ink : paper;
      });
    });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      if ((i === 1 && j === 3) || (i === 2 && j === 2) || (i === 3 && j === 1)) continue;
      piece(G, pos(i), pos(j), 0, j < 2 || (j === 2 && i < 2) ? black : white);
    }
  }
  function moving(G, t) {
    let u = 0;
    if (t >= 8 && t < 20) u = (t - 8) / 12;
    else if (t >= 20 && t < 32) u = 1;
    else if (t >= 32 && t < 44) u = 1 - (t - 32) / 12;
    const e = (1 - Math.cos(u * Math.PI)) / 2, x = pos(3) + (pos(1) - pos(3)) * e, y = -x, hop = Math.sin(u * Math.PI) * 13;
    const gone = t >= 19 && t < 40;
    if (!gone || (t < 23 && t % 2 === 0)) piece(G, 0, 0, 0, black);
    piece(G, x, y, hop, white);
    if (t >= 19 && t < 27) {
      const s = G.proj(0, 0, 8), d = 3 + (t - 19) * 1.1;
      for (let i = 0; i < 6; i++) {
        const g = i * Math.PI / 3 + 0.5;
        G.spark(s[0] + Math.cos(g) * d, s[1] + Math.sin(g) * d * 0.6, t < 23 ? 1 : 0, hex("#ffb52e"));
      }
    }
    if (u > 0.1 && u < 0.9) for (let k = 1; k < 4; k++) {
      const w = Math.max(0, u - k * 0.07), xx = pos(3) + (pos(1) - pos(3)) * (1 - Math.cos(w * Math.PI)) / 2;
      if (t < 32) G.at([xx, -xx, 7 + Math.sin(w * Math.PI) * 13], hex("#fff6c8"), 0, 2);
    }
    G.twinkle(t, 26, 26, 27, hex("#ffe27a"));
    G.twinkle(t, 44, 62, 40, hex("#ffe27a"));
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
return play_alquerque_board_iso;
},
function(){
const appl_electric_bath_heater_bar_iso = (() => {
  // 浴槽の水を温め直す投げ込み湯沸かし棒　12fps・48コマ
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

  const CFG = { ox: 42, oy: 66, mx: 1, my: 4 };
  const white = ramp("#eef1fa", 0.4), steel = ramp("#b7c1d8", 0.56), dim = ramp("#6f7896"), cord = ramp("#4a4660"), redm = ramp("#e8333a"), hot = ramp("#ff7a22", 0.4), glow = ramp("#ffb038", 0.2), blue = ramp("#3b7fd8");
  function fixed(G) {
    G.with({ gl: true }, () => {
      G.rod([0, 0, 2], [0, 0, 6], 8.6, 10, steel);
      G.tube(0, 0, 6, 8.5, 10.6, 10.6, 1.8, 6.5, steel);
      for (let i = 0; i < 10; i++) {
        const g = i * Math.PI / 5 + 0.15, x = Math.cos(g) * 9.4, y = Math.sin(g) * 9.4;
        if (x + y > 9 && Math.abs(x - y) < 6) continue;
        G.rod([x, y, 8], [x, y, 34], 0.95, 0.95, x + y > 0 ? steel : dim);
      }
      G.tube(0, 0, 20, 22, 10.4, 10.4, 1.6, null, steel);
      G.rod([0, 0, 33], [0, 0, 37], 10.8, 10.2, steel);
      G.rod([0, 0, 37], [0, 0, 50], 7.4, 6.6, white, (x, y, z) => (z > 40 && z < 41.4 ? blue : z > 42.5 && z < 44 ? blue : white));
      G.ball(0, 0, 50, 6.6, white, null, 6.6, 4);
      G.rod([0, 0, 52], [0, 0, 57], 3, 2.4, cord);
    });
    G.chain([[0, 0, 56], [-4, 4, 61], [-12, 10, 59], [-16, 13, 47], [-15, 14, 34], [-13, 15, 26]], 1.7, 1.7, cord);
    G.box(-16, 12, 16, -10, 18, 25, white);
    for (const s of [-1.4, 1.4]) G.rod([-13 + s, 15 - s, 11], [-13 + s, 15 - s, 16], 0.8, 0.8, steel);
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2;
    G.rod([0, 0, 8], [0, 0, 32], 1.6, 1.6, dim);
    const pts = [];
    for (let i = 0; i <= 40; i++) pts.push([Math.cos(i * 0.86) * 4.8, Math.sin(i * 0.86) * 4.8, 10 + i * 0.56]);
    G.chain(pts, 1.45, 1.45, hot, (x, y, z) => ((z - t * 0.75 + 96) % 9 < 3.4 ? glow : hot));
    const on = t % 24 < 18;
    G.ball(5.2, 5.2, 46.5, 2.2, on ? redm : ramp("#7c2430"), null, 2.2, 2.4);
    if (on) { const s = G.proj(5.2, 5.2, 46.5); G.dot(s[0] - 1, s[1] - 1, hex("#ffd9d9")); G.spark(s[0] + 7, s[1] - 3, 1, hex("#ff6a6a")); }
    const spots = [[18, 62, 0, 3], [62, 66, 9, 3], [23, 48, 17, 2], [59, 52, 26, 2], [27, 66, 33, 2], [66, 57, 40, 2], [55, 68, 5, 1], [30, 57, 21, 1], [51, 40, 30, 1], [33, 40, 12, 1]];
    for (const q of spots) {
      const k = (t + q[2]) % 48, y = q[1] - k * 0.72, x = q[0] + Math.sin((t + q[2]) * Math.PI / 8) * 1.5;
      if (k < 42) G.bubble(x, y, k < 6 ? 1 : q[3], hex("#3b92d4"), hex("#d4f2ff"));
      else for (let i = 0; i < 4; i++) G.dot(Math.round(x + [-3, 3, 0, 0][i]), Math.round(y + [0, 0, -3, 3][i]), hex("#3b92d4"));
    }
    return { sweep: (t % 24) * 8 - 6 };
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
return appl_electric_bath_heater_bar_iso;
},
function(){
const stat_arch_lever_binder_iso = (() => {
  // 金属のアーチ金具が開く厚手レバーファイル　12fps・48コマ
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

  const CFG = { ox: 41, oy: 48, k: 0.959, mx: 0, my: 8 };
  const green = ramp("#23704f", 0.55), greenD = ramp("#175040", 0.55), silver = ramp("#b9c3d6", 0.58), steel = ramp("#7f89a4", 0.55), red = ramp("#e0383c", 0.5), paper = ramp("#f6f3e8", 0.3), rule = ramp("#9fb4d8", 0.3), label = ramp("#f2ead0", 0.3);
  function fixed(G) {
    G.with({ edge: true }, () => {
      G.box(-13, -18, -2, 17, 18, 2, green, (x, y, z, ux, uy, uz) => (uz > 0.9 ? (x > 15.5 || Math.abs(y) > 16.5 ? green : greenD) : green));
      G.box(-18, -18, -2, -13, 18, 33, green, (x, y, z, ux, uy, uz) => {
        if (ux > 0.9) {
          if (z > 31 || Math.abs(y) > 16.5) return green;
          return greenD;
        }
        if (uy > 0.9) return z > 17 && z < 28 ? label : green;
        return green;
      });
      G.box(-12, -14, 2, -4, 14, 4, steel);
    });
    G.box(2, -13, 2, 13, 13, 5.5, paper, (x, y, z, ux, uy, uz) => {
      if (uz > 0.9) {
        if (x < 4.6 && x > 2.8 && Math.abs(Math.abs(y) - 8) < 1.2) return steel;
        return x > 6 && x < 11.5 && ((y + 40) % 4) < 1 ? rule : paper;
      }
      return Math.floor(z * 1.6) % 2 ? rule : paper;
    });
    for (const y of [-13, 13]) G.ball(-10, y, 4.5, 1.4, silver);
  }
  function moving(G, t) {
    let o = 0;
    if (t >= 6 && t < 16) o = (1 - Math.cos((t - 6) / 10 * Math.PI)) / 2;
    else if (t >= 16 && t < 30) o = 1;
    else if (t >= 30 && t < 36) o = 1 - (t - 30) / 6;
    const R = 7.2, cx = -3.5, z0 = 4;
    G.with({ gl: true, line: true }, () => {
      for (const y of [-8, 8]) {
        const back = [[-10.5, y, z0]], front = [];
        for (let i = 0; i <= 5; i++) { const g = Math.PI - i * Math.PI / 10; back.push([cx + Math.cos(g) * R, y, z0 + 8 + Math.sin(g) * R]); }
        const ang = o * 0.75, px = cx + R, pz = z0;
        const raw = [[px, z0 + 8]];
        for (let i = 4; i >= 0; i--) { const g = Math.PI / 2 - i * Math.PI / 10; raw.push([cx + Math.cos(g) * R, z0 + 8 + Math.sin(g) * R]); }
        front.push([px, y, pz]);
        for (let i = raw.length - 1; i >= 0; i--) raw[i] = raw[i];
        const order = [raw[0]].concat(raw.slice(1).reverse());
        for (const p of order) {
          const dx = p[0] - px, dz = p[1] - pz;
          front.push([px + dx * Math.cos(ang) + dz * Math.sin(ang), y, pz - dx * Math.sin(ang) + dz * Math.cos(ang)]);
        }
        G.chain(back, 1.5, 1.5, silver);
        G.chain(front, 1.5, 1.5, silver);
      }
    });
    const g = -0.35 + o * 1.45;
    G.with({ line: true }, () => {
      G.ball(-8, 15, 5, 2.4, steel);
      const tip = [-8 + Math.sin(g) * 12, 15, 5 + Math.cos(g) * 12];
      G.rod([-8, 15, 5], tip, 1.5, 1.5, silver);
      G.rod([-8 + Math.sin(g) * 7, 15, 5 + Math.cos(g) * 7], [tip[0] + Math.sin(g) * 2, 15, tip[2] + Math.cos(g) * 2], 2.5, 2.7, red);
      G.ball(tip[0] + Math.sin(g) * 2, 15, tip[2] + Math.cos(g) * 2, 2.7, red);
    });
    if (t >= 16 && t < 24) { const s = G.proj(cx, -8, z0 + 17); G.spark(s[0] + 2, s[1], [1, 2, 3, 3, 3, 2, 1, 1][t - 16], hex("#ffe27a")); }
    G.twinkle(t, 34, 52, 26, hex("#9fd4ff"));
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
return stat_arch_lever_binder_iso;
},
function(){
const furn_milk_glass_pendant_lamp_iso = (() => {
  // ひだ模様の乳白硝子が灯る吊り下げ照明　12fps・48コマ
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

  const CFG = { ox: 40, oy: 72, k: 0.946, mx: 0, my: 0 };
  const milk = ramp("#f4f1ea", 0.34), honey = ramp("#ffe3a4", 0.28), fold = ramp("#dcd6e0", 0.3), brass = ramp("#d6a03a", 0.55), brassD = ramp("#8f6424"), cord = ramp("#6a5038");
  function radius(z) { const u = Math.max(0, Math.min(1, (50 - z) / 20)); return 5.5 + 14.5 * Math.pow(u, 0.62); }
  function fixed(G) {
    G.field([-23, 23, -23, 23, 27, 50], (x, y, z) => {
      const g = Math.atan2(y, x), r = Math.hypot(x, y), w = Math.cos(g * 10), R = radius(z) * (1 + 0.075 * w * Math.min(1, (52 - z) / 16));
      return Math.max(r - R, R - 2.6 - r, 30 - 2.3 * w - z, z - 50);
    }, milk, (x, y, z) => {
      const w = Math.cos(Math.atan2(y, x) * 10);
      if (z < 30 - 2.3 * w + 1.3) return honey;
      if (w < -0.72) return fold;
      return z < 35 ? honey : milk;
    }, 0.6);
    G.with({ gl: true }, () => {
      G.rod([0, 0, 48], [0, 0, 54], 6.2, 4.4, brass);
      G.ball(0, 0, 54, 4.4, brass, null, 4.4, 2.6);
      G.rod([0, 0, 55], [0, 0, 58], 2, 2, brassD);
    });
    for (let i = 0; i < 4; i++) {
      const z = 59.5 + i * 3;
      if (i % 2) G.rod([0, 0, z - 2.2], [0, 0, z + 2.2], 0.9, 0.9, cord);
      else G.tube(0, 0, z - 1.5, z + 1.5, 2.3, 2.3, 1.2, null, brass);
    }
    G.rod([0, 0, 18], [0, 0, 32], 3.4, 3.4, brassD, (x, y, z) => (Math.floor(z / 1.7) % 2 ? brass : brassD));
  }
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, k = (Math.sin(a * 2) + 1) / 2;
    const bulb = [hex("#e8912a"), hex("#ffb83c"), hex("#ffd866"), hex("#fff0ae"), hex("#fffbe4")];
    G.ball(0, 0, 13, 5.6, k > 0.45 ? [bulb[0], bulb[1], bulb[2], bulb[3], bulb[4]] : [bulb[0], bulb[0], bulb[1], bulb[2], bulb[3]], null, 5.6, 7.2);
    const c = G.proj(0, 0, 13);
    for (let i = 0; i < 7; i++) {
      const g = -0.25 + i * (Math.PI + 0.5) / 6, r0 = 11, r1 = 14 + k * 3 + (i % 2) * 1.5;
      for (let r = r0; r <= r1; r++) G.dot(Math.round(c[0] + Math.cos(g) * r * 1.15), Math.round(c[1] + Math.sin(g) * r * 0.85), r > r1 - 1.5 ? hex("#e89424") : hex("#ffc94a"));
    }
    G.twinkle(t, 8, 22, 26, hex("#ffd45a"));
    G.twinkle(t, 30, 62, 46, hex("#ffd45a"));
    const sway = Math.sin(a) * 4;
    return { sweep: (t % 48) * 3.6 - 20, shift: y => [Math.round(sway * y / 80), 0] };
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
return furn_milk_glass_pendant_lamp_iso;
},
function(){
const dev_digital_torque_wrench_iso = (() => {
  // 締め付け力を光で知らせる電子トルクレンチ　12fps・48コマ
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

  const CFG = { ox: 45, oy: 56, k: 0.847, mx: -2, my: -3 };
  const silver = ramp("#b4bfd4", 0.58), steel = ramp("#77819c", 0.56), grip = ramp("#35323f", 0.55), gripL = ramp("#55516a"), body = ramp("#2f6c9e", 0.55), lcd = flat("#b8f0c8"), lcdD = flat("#24503c"), bezel = ramp("#1f3c5c");
  const lamps = [["#35e06a", "#1d5a38"], ["#ffd42e", "#6a5420"], ["#ff4040", "#6a2028"]].map(p => [ramp(p[0], 0.3), ramp(p[1], 0.35)]);
  function moving(G, t) {
    const a = t / 48 * Math.PI * 2, th = Math.sin(a) * 0.14;
    const H = [-1, -22, 17], E = [Math.sin(th) * 0.98, Math.cos(th) * 0.98, -0.2], S = [Math.cos(th), -Math.sin(th), 0];
    const at = (u, side, up) => [H[0] + E[0] * u + S[0] * (side || 0), H[1] + E[1] * u + S[1] * (side || 0), H[2] + E[2] * u + (up || 0)];
    const along = (x, y, z) => (x - H[0]) * E[0] + (y - H[1]) * E[1] + (z - H[2]) * E[2];
    G.with({ gl: true }, () => {
      G.rod(at(6), at(34), 2.7, 2.7, silver);
      G.rod(at(33), at(36), 4.2, 4.2, silver);
      G.rod(at(36), at(52), 4.4, 4.4, grip, (x, y, z) => ((along(x, y, z) % 3) < 1 ? gripL : grip));
      G.rod(at(52), at(55), 3.6, 3.2, silver);
      G.ball(...at(55), 3.2, steel);
      G.group(() => {
        G.rod(at(0, 0, -3.5), at(0, 0, 3.5), 8.6, 8.6, silver);
        G.rod(at(2), at(10), 5.6, 3, silver);
      });
      G.tube(H[0], H[1], 20.5, 22, 6.6, 6.6, 1.6, 21, steel);
    });
    G.with({ edge: true, line: true }, () => G.box(H[0] - 3, H[1] - 3, 21, H[0] + 3, H[1] + 3, 25.5, steel, (x, y, z, ux, uy, uz) => (uz > 0.9 && Math.hypot(x - H[0], y - H[1]) < 1.6 ? grip : steel)));
    G.rod(at(12), at(31), 5.2, 5.2, body, (x, y, z) => {
      const u = along(x, y, z);
      if (u < 13.4 || u > 29.6) return silver;
      if (u > 14.2 && u < 22 && z - H[2] - E[2] * u > 1.6) return u < 15.2 || u > 21 ? bezel : lcd;
      return body;
    });
    const lv = t < 8 ? 0 : t < 16 ? 1 : t < 24 ? 2 : t < 34 ? 3 : t < 44 ? (t % 4 < 2 ? 3 : 0) : 0;
    for (let i = 0; i < 3; i++) G.with({ line: true }, () => G.ball(...at(23.4 + i * 2.9, 1.2, 5.2), 1.7, lamps[i][lv > i ? 0 : 1]));
    for (let i = 0; i < 3; i++) G.line(at(16 + i * 1.8, -1, 5.6), at(16 + i * 1.8, 2.6 - (i === 1 ? 1.5 : 0), 5.6), lcdD[0], false);
    if (lv === 3) {
      const s = G.proj(H[0], H[1], 23);
      for (const r of [11, 14]) for (let i = -3; i <= 3; i++) {
        const g = -0.55 + i * 0.11;
        G.dot(Math.round(s[0] + Math.cos(g) * r), Math.round(s[1] + Math.sin(g) * r), hex("#ff8a2a"));
      }
    }
    if (lv) G.twinkle(t, 8, 30, 26, hex("#7ff0a0"), 8);
    G.twinkle(t, 38, 20, 62, hex("#9fd4ff"));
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
return dev_digital_torque_wrench_iso;
},
function(){
const street_city_bottle_reverse_kiosk_iso = (() => {
  // 空き瓶を入れると音が鳴る街角の回収機　12fps・48コマ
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

  const CFG = { ox: 43, oy: 62, mx: 10, my: -1, k: 0.933 };
  const white = ramp("#eef3f4", 0.4), green = ramp("#2aa45c", 0.52), greenD = ramp("#1d6e48"), metal = ramp("#a9b4c6", 0.55), dark = ramp("#231c30", 0.4), hole = flat("#171022"), glass = ramp("#56cf7a", 0.42), glassD = ramp("#2e9a62"), capm = ramp("#f0f2f8", 0.4), foot = ramp("#5b6076");
  const LAMP = [ramp("#3ef07a", 0.2), ramp("#1c6a44", 0.3)];
  function fixed(G) {
    G.with({ edge: true }, () => {
      G.box(-12, -11, -2, 12, 9, 3, foot);
      G.box(-11, -10, 3, 11, 8, 43, white, (x, y, z, ux, uy, uz) => {
        if (uz > 0.9) return green;
        if (ux > 0.9) return z > 33 || z < 8 ? greenD : green;
        if (z > 33 && z < 41.5) {
          const dx = x + 4, dz = z - 37.2, r = Math.hypot(dx, dz), g = Math.atan2(dz, dx);
          return r > 2 && r < 3.6 && Math.sin(g * 3 + 0.6) > -0.55 ? white : green;
        }
        const h = Math.hypot(x + 1, z - 22);
        if (h < 6) return h > 4.6 && z > 22 ? dark : hole;
        if (h < 8.2) return metal;
        if (z > 6 && z < 12 && Math.abs(x) < 7.5) return z > 8 && z < 10 && Math.abs(x) < 6 ? hole : greenD;
        return white;
      });
      G.box(-12, -11, 43, 12, 9, 46, green);
    });
    G.box(4, 8, 34.5, 9.4, 9.2, 40, metal);
  }
  function moving(G, t) {
    let p, show = true;
    if (t < 8) p = 25;
    else if (t < 26) p = 25 - (t - 8) / 18 * 33;
    else if (t < 38) show = false;
    else { p = 25 + (1 - (t - 37) / 11) * 0; }
    if (show) {
      const fresh = t >= 38 ? Math.min(1, (t - 37) / 7) : 1;
      const x = -1, z = 22 + (1 - fresh) * 7;
      const seg = (a, b, r0, r1, m, pat) => {
        const lo = Math.max(9, p + a), hi = p + b;
        if (hi > lo + 0.3) G.rod([x, lo, z], [x, hi, z], r0, r1, m, pat);
      };
      if (t < 38 || t % 2 === 0 || t > 41) G.with({ gl: true, line: true }, () => {
        seg(0, 2.4, 2.4, 2.4, capm);
        seg(2.4, 6, 1.9, 2, glass);
        seg(6, 9, 2, 4.6, glass);
        seg(9, 19, 4.6, 4.6, glass, (px, py, pz) => (py - p > 13 && py - p < 14.6 ? capm : pz - z > 3.7 && px - x < 0.5 ? capm : glass));
        seg(19, 20.5, 4.2, 4.2, glassD);
      });
    }
    const lit = (t >= 24 && t < 40 && (t > 29 || t % 4 < 2));
    G.with({ line: true }, () => G.ball(6.7, 9.6, 37.2, 2.3, lit ? LAMP[0] : LAMP[1]));
    if (lit) {
      const s = G.proj(6.7, 9.6, 37.2);
      G.spark(s[0], s[1], t < 33 ? 3 : 2, hex("#8dffb0"));
    }
    if (t >= 27 && t < 40) {
      const k = t - 27, s = G.proj(-1, 9, 22);
      for (const n of [[-13, -6], [-16, 4]]) {
        const x = s[0] + n[0], y = s[1] + n[1] - Math.floor(k / 2);
        for (const d of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, -1], [2, -2], [2, -3], [2, -4], [3, -4], [4, -3]]) G.dot(x + d[0], y + d[1], hex("#2a8a54"));
      }
    }
    G.twinkle(t, 40, 20, 20, hex("#8dffb0"));
    return { sweep: (t % 24) * 9 - 14 };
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
return street_city_bottle_reverse_kiosk_iso;
}
]);
