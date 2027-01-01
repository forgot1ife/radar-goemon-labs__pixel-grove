window.pixelBatch("9611-iso",[
function(){
const stat_pencil_bundle_iso = (() => {
  // 三本の黒鉛筆　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 66;
  const GREEN = ramp("#04221a #0a4430 #0f5e40 #16794f #289a66 #74d29e");
  const WOOD = ramp("#4a260e #96602e #be8448 #e0aa6c #f6d096 #fff0c8");
  const LEAD = ramp("#10101c #24263a #383c56 #545a7a #7c84a6 #d8e0ff");
  const GILT = ramp("#4a2a00 #8a5806 #be8612 #e8b02a #ffd856 #fff2b0");
  const BAND = ramp("#4a0a14 #84121e #ac1c28 #d22e34 #ee5048 #ff9474");

  // 六角柱＋円すい状の削り口（6面それぞれに光が当たる）
  function pencil() {
    const hex = (k, r, z) => [Math.cos(k * TAU / 6 + 0.26) * r, Math.sin(k * TAU / 6 + 0.26) * r, z];
    grp(() => {
      for (let k = 0; k < 6; k++) {
        surf((u, v) => {
          const a = hex(k, 5.4, 0), b = hex(k + 1, 5.4, 0);
          return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, v * (38 + Math.sin(u * Math.PI) * 1.6)];
        }, 4, 1, (x, y, z) => {
          if (z > 1.5 && z < 5.5) { tone = z > 3 && z < 4 ? -1 : 0; return GILT; }
          return GREEN;
        });
        surf((u, v) => {
          const a = hex(k, 5.4, 0), b = hex(k + 1, 5.4, 0), s = 1 - v * 0.7;
          const z0 = 38 + Math.sin(u * Math.PI) * 1.6;
          return [(a[0] + (b[0] - a[0]) * u) * s, (a[1] + (b[1] - a[1]) * u) * s, z0 + (48 - z0) * v];
        }, 4, 1, WOOD);
      }
      loft(v => [0, 0, 48 + v * 6, 1.65 * (1 - v) + 0.15, 1.65 * (1 - v) + 0.15, 2], LEAD, 12, 3, false);
      quad([-3, -3, 0], [3, -3, 0], [3, 3, 0], [-3, 3, 0], GREEN);
    }, 1);
    // 六角の稜線の照り
    for (let k = 0; k < 6; k++) line3(hex(k, 5.5, 6), hex(k, 5.5, 37), GREEN[4], 0.6);
  }

  function scene(f, T) {
    const list = [
      [[-7, 4.5, 0], -0.17, 0.02, 0],
      [[4.5, -7, 0], 0.17, -0.02, 2.4],
      [[4, 4, -1], 0, 0, 1.2]
    ];
    const tips = [];
    for (const [p, roll, pitch, ph] of list) {
      const sway = 0.035 * Math.sin(T * 2 + ph);
      at(p, [pitch, roll + sway, 0], () => { pencil(); tips.push(pos(0, 0, 53)); });
    }
    // 束ねる赤い輪ゴム
    const loop = t => {
      const a = t * TAU;
      return [Math.cos(a) * 12.6 + 0.3, Math.sin(a) * 12.6 + 0.3, 17 + Math.sin(a * 2) * 0.6];
    };
    grp(() => tube(loop, 1.8, BAND, 56, 8, false), 0.3);
    spark(f, 2, tips[0][0], tips[0][1]);
    spark(f, 18, tips[2][0], tips[2][1]);
    spark(f, 33, tips[1][0], tips[1][1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_pencil_bundle_iso;
},
function(){
const stat_paint_brush_set_iso = (() => {
  // 絵筆と水彩パレット　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 48;
  const PLATE = ramp("#54567e #9094b8 #b4b8d6 #d4d8ec #eceef8 #ffffff");
  const PAINT = [
    ramp("#560816 #941026 #c01c30 #e4343c #fc5a50 #ffb0a0"),
    ramp("#7a4a00 #b87c00 #e6ac08 #ffcc1c #ffe64c #fffab8"),
    ramp("#04381e #0a622e #128840 #22ac52 #48d068 #b4f4bc"),
    ramp("#0a1658 #15288e #1e40c0 #2e62e4 #4e8cfc #b0d4ff")
  ];
  const WOOD = ramp("#4e1c06 #86380c #b05414 #d87424 #f49a42 #ffd094");
  const STEEL = ramp("#2c3050 #646a8c #8e96b4 #bcc4da #e2e8f6 #ffffff");

  function scene(f, T) {
    const shape = v => [0, 0, v * 4.4, 25, 20, 2.3];
    const thumb = (x, y) => Math.pow((x - 14) / 4.6, 2) + Math.pow((y - 9) / 3.8, 2);
    // 白いパレット（指穴つき）
    grp(() => {
      surf((u, v) => ring(u, shape(v), 1), 48, 2, PLATE);
      const top = shape(1);
      surf((u, v) => ring(u, top, 1 - v), 48, 8, (x, y) => {
        const q = thumb(x, y);
        if (q < 1) return y < 8.6 + (x - 14) * 0.1 ? PLATE[0] : PLATE[2];
        if (q < 1.6) tone = 1;
        return PLATE;
      });
    }, 1);
    // 4色の絵の具
    const blobs = [[-16, 4, 0], [-11, -9, 1], [2.5, -12, 2], [15, -5, 3]];
    blobs.forEach(([x, y, c], i) => {
      const g = Math.sin(T * 2 - i * 1.5);
      grp(() => {
        ell([x, y, 4.4], [6 + g * 0.25, 5.4 + g * 0.2, 3.2 + g * 0.35], PAINT[c], 24, 14);
        ell([x + 4.6, y + 3, 4.4], [2.2, 2, 1.2], PAINT[c], 12, 8);
      }, 0.5);
      const s = pos(x - 2 + g, y + 1, 7.6);
      over.push(() => { put(s[0], s[1], WHITE); put(s[0] + 1, s[1], WHITE); put(s[0], s[1] + 1, PAINT[c][5]); });
    });
    // 斜めに添えた絵筆（穂先がゆれる）
    const wag = Math.sin(T * 2);
    const a = [18, -15, 29], b = [5.5, 2.5, 15.5], c = [2, 7.5, 12];
    const d = [-6.5 + wag * 0.6, 17 + wag * 1.5, 7 + wag * 1.8];
    const lerp = (p, q) => t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    grp(() => tube(lerp(a, b), t => 1.3 + Math.sin(t * 2.4) * 0.9, WOOD, 16, 10), 0.3);
    grp(() => tube(lerp(b, c), 2.2, (x, y, z) => { tone = Math.floor(z * 1.4 + 40) % 3 === 0 ? -1 : 0; return STEEL; }, 8, 12, false), 0.3);
    grp(() => tube(bez(c, [-2, 12.5, 11], d), t => (2.2 + Math.sin(t * Math.PI) * 1.4) * (1 - t * t * 0.9), PAINT[3], 16, 12, false), 0.3);
    line3([17, -13.6, 30], [9, -2.6, 21], WOOD[5], 4);
    const tip = pos(d[0], d[1], d[2]);
    spark(f, 6, 14, 36);
    spark(f, 22, 62, 43);
    spark(f, 38, tip[0], tip[1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_paint_brush_set_iso;
},
function(){
const stat_notebook_green_iso = (() => {
  // 緑のノート　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 43, OY = 45;
  const GREEN = ramp("#0c3c16 #2a7a26 #46992e #68ba38 #8cd64a #d0f896");
  const SPINE = ramp("#052414 #0a4422 #10602c #187a36 #2a9a44 #70d078");
  const PAGE = ramp("#6c6488 #b4aa9c #d2c8b4 #ece4cc #fcf8e8 #ffffff");
  const RED = ramp("#520a1c #8a1228 #b21a2e #d42c36 #ee4c44 #ff9074");
  const RULE = rgb("#8cc0ec"), MARGIN = rgb("#f08890"), EDGE = rgb("#2a7a26");

  function scene(f, T) {
    const k = f < 6 || f > 42 ? 0 : Math.sin((f - 6) / 36 * Math.PI);
    const open = 0.07 + 0.36 * k, bob = 0.8 * Math.sin(T);
    at([0, 0, bob], [0, 0, 0.05], () => {
      // 裏表紙とページの束
      box([0, 0, -1.2], [14.2, 19.4, 1.2], GREEN);
      grp(() => box([0.2, 0, 3], [13.2, 18.4, 3], (x, y, z) => {
        if (z > 5.9) return PAGE;
        tone = Math.floor(z * 0.9 + 10) % 2 ? 0 : -1;
        return PAGE;
      }), 1);
      for (let y = -13; y <= 15; y += 5) line3([-9, y, 6.2], [12, y, 6.2], RULE, 1);
      line3([-6, -17, 6.2], [-6, 18, 6.2], MARGIN, 1);
      // 背のテープ
      grp(() => box([-13, 0, 2.4], [2.4, 19.8, 4.9], SPINE), 0.3);
      // 開きかけの表紙（背を軸に持ち上がる）
      at([-11, 0, 7.6], [0, -open, 0], () => {
        const cover = (x, y, z) => {
          if (z < 0) return PAGE;
          const dx = Math.abs(x - 13), dy = Math.abs(y + 7);
          if (dx < 8.6 && dy < 7.4) {
            if (dx > 7 || dy > 5.8) { tone = -1; return SPINE; }
            return PAGE;
          }
          if ((x + y * 0.5 + 60) % 17 < 1.6 && x > 3) tone = 1;
          return GREEN;
        };
        grp(() => {
          box([12.2, 0, 0], [13, 19.4, 0.9], cover);
        }, 0.3);
        for (const y of [-9, -5]) line3([8, y, 1], [18, y, 1], PAGE[2], 2);
      });
      // しおりひも
      const w = 1.5 * Math.sin(T * 2);
      grp(() => tube(bez([3, 18, 4], [4, 22.5, 3], [6 + w, 25, -2]), 1.3, RED, 12, 8), 0.3);
    });
    spark(f, 19, 66, 42);
    spark(f, 25, 56, 55);
    spark(f, 42, 25, 29);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_notebook_green_iso;
},
function(){
const stat_ruler_triangle_iso = (() => {
  // 三角定規セット　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 39, OY = 57;
  const CLEAR = ramp("#1a4a7c #3c82b8 #62aeda #90d0ee #bceafa #eefcff");
  const TICK = rgb("#14244a");

  function scene(f, T) {
    const bob = 1.3 * Math.sin(T * 2), slide = f * 3 - 12;
    let big = 0;
    // 淡い水色の板。斜めの光沢が画面を滑り、奥の板が透ける所は濃くする
    const glass = (x, y, z) => {
      const d = QX + QY - slide;
      tone = (d >= 0 && d < 6) || (d >= 9 && d < 11) ? 2 : 0;
      if (big && ids[QI] === big) tone -= 1;
      return CLEAR;
    };
    // 奥：大きな直角二等辺三角定規
    const A = [-22, 0], B = [22, 0], C = [-22, 42];
    at([0, -8, 0], [0.22, 0, -0.16], () => {
      grp(() => plate([A, B, C], [[-15, 7], [5, 7], [-15, 27]], -1.3, 1.3, glass), 0.3);
      big = nid;
      for (let i = 0, x = -18; x <= 14; x += 2.6, i++) line3([x, 1.6, 0.6], [x, 1.6, i % 4 === 0 ? 4.6 : 2.8], TICK, 2.5);
      for (let i = 0, z = 6; z <= 32; z += 2.6, i++) line3([-21.4, 1.6, z], [i % 4 === 0 ? -17.6 : -19.2, 1.6, z], TICK, 2.5);
    });
    // 手前：小さな30-60度の三角定規
    const D = [-6, 0], E = [20, 0], F = [20, 33];
    at([3, 8, bob + 1], [0.08, 0, -0.16], () => {
      grp(() => plate([D, E, F], [[5.5, 5], [15, 5], [15, 17]], -1.3, 1.3, glass), 0.3);
      for (let i = 0, x = -1; x <= 17; x += 2.4, i++) line3([x, 1.6, 0.6], [x, 1.6, i % 3 === 0 ? 3.8 : 2.4], TICK, 2.5);
      for (let i = 0, z = 5; z <= 26; z += 2.4, i++) line3([19.6, 1.6, z], [i % 3 === 0 ? 16.4 : 18, 1.6, z], TICK, 2.5);
    });
    spark(f, 14, 14, 18);
    spark(f, 32, 66, 40);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_ruler_triangle_iso;
},
function(){
const stat_protractor_clear_iso = (() => {
  // 半円の分度器　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 54;
  const CLEAR = ramp("#24567c #5890b4 #84b8d6 #aadaee #d0f2fc #ffffff");
  const INKC = rgb("#14284c"), MID = rgb("#2e6490"), RED = rgb("#e0303c");

  function scene(f, T) {
    const bob = 1.3 * Math.sin(T * 2);
    const sweep = Math.PI * (1.12 - (f % 48) / 40 * 1.25);
    at([0, 0, bob], [0.2, 0, -0.2], () => {
      const R = 28, r = 12.5;
      const material = (x, y, z) => {
        const d = Math.hypot(x, z), a = Math.atan2(z, x), near = Math.abs(a - sweep);
        tone = 0;
        if (z > -0.01) {
          if (d > R - 1.3) tone = -1;
          else if (d < r + 1.6) tone = 1;
          else if (Math.abs(d - 19.5) < 0.7) tone = -1;
          if (near < 0.11) tone = 2;
          else if (near < 0.24) tone += 1;
        }
        return CLEAR;
      };
      const n = 30, out = [], inn = [];
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI;
        out.push([Math.cos(a) * R, Math.sin(a) * R]);
        inn.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      grp(() => {
        plate(out, inn, -1.5, 1.5, material);
        box([0, 0, -3.6], [R, 1.5, 3.6], (x, y, z) => { tone = z < -5.4 ? -1 : z > -1.2 ? 1 : 0; return CLEAR; });
      }, 0.3);
      // 角度目盛り（30度ごとに長い線）
      for (let i = 0; i <= 30; i++) {
        const a = i * Math.PI / 30, len = i % 5 === 0 ? 7 : 3.2;
        const c = Math.cos(a), s = Math.sin(a);
        line3([c * (R - 1.4), 1.8, s * (R - 1.4)], [c * (R - 1.4 - len), 1.8, s * (R - 1.4 - len)], i % 5 === 0 ? INKC : MID, 2.5);
      }
      line3([-R + 2, 1.8, -0.6], [R - 2, 1.8, -0.6], INKC, 2.5);
      for (let x = -24; x <= 24; x += 4) line3([x, 1.8, -3.5], [x, 1.8, -5.4], MID, 2.5);
      line3([-3, 1.8, -0.6], [3, 1.8, -0.6], RED, 2.5);
      line3([0, 1.8, -3.4], [0, 1.8, 2.6], RED, 2.5);
    });
    spark(f, 8, 13, 22);
    spark(f, 24, 66, 33);
    spark(f, 40, 68, 63);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_protractor_clear_iso;
},
function(){
const stat_kraft_tape_iso = (() => {
  // 茶色い梱包テープ　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 34, OY = 59;
  const KRAFT = ramp("#4c2a08 #84521c #ac742c #cc9448 #e4b268 #fad89c");
  const CORE = ramp("#3a2812 #66492a #8a6c44 #aa8a5c #c8aa78 #ead4a4");

  function scene(f, T) {
    at([0, 0, 0], [0, 0, -0.34], () => {
      const R = 21, cz = 21, n = 40, half = 7.5;
      const outer = [], core = [], hole = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        outer.push([c * R, cz + s * R]);
        core.push([c * 12, cz + s * 12]);
        hole.push([c * 9.4, cz + s * 9.4]);
      }
      // クラフト紙の巻き（同心の層と、外周の照り）
      plate(outer, core, -half, half, (x, y, z) => {
        const d = Math.hypot(x, z - cz), a = Math.atan2(z - cz, x);
        if (d > R - 0.6) {
          if (a > 1.95 && a < 2.35) tone = 1;
          if (Math.abs(y) > half - 1.2) tone -= 1;
          return KRAFT;
        }
        tone = Math.abs(d - 18.6) < 0.55 || Math.abs(d - 15.2) < 0.55 ? -1 : 0;
        if (d > R - 2) tone = 1;
        return KRAFT;
      });
      // 紙の芯
      grp(() => plate(core, hole, -half - 0.6, half + 0.6, () => CORE), 0.3);
      const arc = (r, a0, a1, c) => {
        for (let i = 0; i < 8; i++) {
          const a = a0 + (a1 - a0) * i / 8, b = a0 + (a1 - a0) * (i + 1) / 8;
          line3([Math.cos(a) * r, half + 0.2, cz + Math.sin(a) * r], [Math.cos(b) * r, half + 0.2, cz + Math.sin(b) * r], c, 2);
        }
      };
      arc(20, 1.8, 2.7, KRAFT[5]);
      // はがれたテープの端（そよ風でひらり）
      const start = 1.42, sx = Math.cos(start) * (R + 0.3), sz = cz + Math.sin(start) * (R + 0.3);
      const tail = v => [
        sx + v * 21 + Math.sin(T * 2 - v * 2) * 1.5 * v,
        sz + v * 9 - v * v * 7 + Math.sin(T * 2 - v * 3.4) * 5 * v * v
      ];
      grp(() => surf((u, v) => {
        const p = tail(v);
        return [p[0], -half + u * half * 2, p[1]];
      }, 8, 18, (x, y, z) => {
        const v = (x - sx) / 21;
        const jag = Math.abs(((y + half) % 4) - 2) * 0.035;
        if (v > 0.95 - jag) return 0;
        if (Math.abs(y) > half - 1.4) tone = -1;
        else if (Math.abs(y + 3) < 0.9) tone = 1;
        return KRAFT;
      }), 0.3);
    });
    spark(f, 8, 16, 25);
    spark(f, 30, 63, 22);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_kraft_tape_iso;
},
function(){
const stat_push_pins_color_iso = (() => {
  // カラフル画びょう　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 55;
  const PIN = [
    ramp("#560816 #941026 #c01c30 #e4343c #fc5a50 #ffb4a4"),
    ramp("#7a4a00 #b87c00 #e6ac08 #ffcc1c #ffe64c #fffab8"),
    ramp("#0a1658 #15288e #1e40c0 #2e62e4 #4e8cfc #b4d6ff"),
    ramp("#04381e #0a622e #128840 #22ac52 #48d068 #b8f6c0")
  ];
  const STEEL = ramp("#2c3050 #5a607c #828aa8 #b0b8d0 #dce2f2 #ffffff");

  function pin(c, squash) {
    const disc = (z0, z1, r0, r1) => {
      grp(() => loft(v => [0, 0, z0 + (z1 - z0) * v, r0 + (r1 - r0) * v, r0 + (r1 - r0) * v, 2], c, 28, 3, true, true), 0.5);
    };
    // 金属の針
    grp(() => loft(v => [0, 0, v * 11, 0.5 + v * 0.85, 0.5 + v * 0.85, 2], STEEL, 12, 3), 0.3);
    disc(10.5, 14 - squash * 0.5, 5.7 + squash, 6 + squash);
    disc(14 - squash * 0.5, 21 - squash, 3.5, 3.1);
    disc(21 - squash, 24.5 - squash, 4 + squash, 5.6 + squash);
    grp(() => ell([0, 0, 24.5 - squash], [5.6 + squash, 5.6 + squash, 2.8], c, 28, 12), 0.2);
    dot3([-2.5, 2.4, 27 - squash], WHITE, 3);
    dot3([-3.4, 1.4, 27 - squash], WHITE, 3);
    line3([-1.6, 3.8, 15.5], [-1.6, 3.4, 19], c[5], 3);
  }

  function scene(f, T) {
    // 画面の左から右へ、前後にずらして並べる
    const spots = [[-22.5, -5], [-7.5, 5.5], [7.5, -5], [22.5, 5.5]];
    spots.forEach(([dx, s], i) => {
      const t = (f - i * 10 + 48) % 48;
      const hop = t < 12 ? 10 * Math.sin(t / 12 * Math.PI) : 0;
      const squash = t === 12 || t === 13 ? 1 : 0;
      const tilt = [-0.16, 0.08, -0.06, 0.16][i];
      at([dx / 2 + s, -dx / 2 + s, hop - squash], [0, tilt, 0], () => pin(PIN[i], squash));
      const x = OX + dx, y = OY + s;
      if (t >= 3 && t < 11) spark(f, i * 10 + 3, x + 6, Math.round(y - 30 - hop), WHITE);
      if (t >= 12 && t < 16) {
        const k = t - 11, c = rgb("#c4cade"), e = rgb("#585272");
        blot(x - 3 - k, y + 1, [[0, 0, c], [-1, 0, c]], e);
        blot(x + 3 + k, y + 1, [[0, 0, c], [1, 0, c]], e);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_push_pins_color_iso;
},
function(){
const stat_cutting_mat_iso = (() => {
  // 緑のカッターマット　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 42;
  const MAT = ramp("#052a1a #0b4830 #106040 #177a50 #22945e #62c896");
  const MINOR = rgb("#86d4b0"), MAJOR = rgb("#e4fff0"), YELLOW = rgb("#ffe468");

  function scene(f, T) {
    const bob = 1.2 * Math.sin(T * 2), slide = f * 3 - 14;
    const shine = (x, y) => {
      const d = x + y * 0.9 - slide;
      return d >= 0 && d < 7 ? 2 : d >= 10 && d < 13 ? 1 : 0;
    };
    // 奥を持ち上げて、表面が見えるように立て掛ける
    at([0, 0, bob], [-0.5, 0, 0.04], () => {
      const a = 20, b = 17.5;
      loft(v => [0, 0, v * 3.4, a, b, 9], (x, y, z) => {
        if (z < 3.39) { tone = z < 1 ? -1 : 0; return MAT; }
        const g = shine(QX, QY);
        return MAT[g === 2 ? 4 : g === 1 ? 3 : 2];
      }, 48, 3);
      const Z = 3.5;
      const rule = (p, q, color) => line3([p[0], p[1], Z], [q[0], q[1], Z], (x, y) => shine(x, y) === 2 ? WHITE : color, 1.5);
      for (let i = 0; i <= 4; i++) rule([-12 + i * 7, -10.5], [-12 + i * 7, 10.5], MINOR);
      for (let j = 0; j <= 3; j++) rule([-12, -10.5 + j * 7], [16, -10.5 + j * 7], MINOR);
      rule([-12, 10.5], [9, -10.5], YELLOW);
      // 手前と左の目盛り
      rule([-12, 13.2], [16, 13.2], MAJOR);
      for (let i = 0; i <= 8; i++) rule([-12 + i * 3.5, 13.2], [-12 + i * 3.5, i % 2 ? 14.6 : 16], MAJOR);
      rule([-15, -10.5], [-15, 10.5], MAJOR);
      for (let j = 0; j <= 6; j++) rule([j % 2 ? -16.4 : -17.8, -10.5 + j * 3.5], [-15, -10.5 + j * 3.5], MAJOR);
      for (const [x, y] of [[17.5, -13.5], [17.5, 13.5], [-16, -13.5]]) {
        line3([x - 0.8, y, Z], [x + 0.8, y, Z], YELLOW, 2);
        line3([x, y - 0.8, Z], [x, y + 0.8, Z], YELLOW, 2);
      }
    });
    spark(f, 12, 60, 28);
    spark(f, 34, 17, 46);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_cutting_mat_iso;
},
function(){
const stat_rubber_band_ball_iso = (() => {
  // 輪ゴムの束　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 40, OY = 70;
  const AMBER = [
    ramp("#4a2006 #7e3c0a #aa5a12 #d07c20 #eca038 #ffd478"),
    ramp("#56280a #94500e #c2761c #e09a30 #f6bc50 #ffe8a4"),
    ramp("#341204 #5e2a08 #88420c #ae5c16 #cc7c28 #eeae56")
  ];
  const CORE = ramp("#200a02 #381604 #4c2206 #622e0a #783c10 #945020");

  // 向き・位置・色が異なる14本の輪（後ろほど上に重なる）
  const BANDS = [];
  for (let k = 0; k < 14; k++) {
    const z = 1 - (k + 0.5) / 7, a = k * 2.39996, q = Math.sqrt(Math.max(0, 1 - z * z));
    BANDS.push([Math.cos(a) * q, Math.sin(a) * q, z, ((k * 5) % 7 - 3) * 0.085, k % 3]);
  }

  function scene(f, T) {
    const p = f % 24;
    const hop = p < 14 ? 5 * Math.sin(p / 14 * Math.PI) : 0;
    const s = p < 14 ? -0.045 * Math.sin(p / 14 * Math.PI) : 0.11 * Math.sin((p - 14) / 10 * Math.PI);
    const R = 21, rx = R * (1 + s), rz = R * 1.22 * (1 - s), cz = rz + hop;
    at([0, 0, 0], [0, 0, 0], () => {
      grp(() => ell([0, 0, cz], [rx, rx, rz], (x, y, z) => {
        const u = x / rx, v = y / rx, w = (z - cz) / rz;
        for (let k = BANDS.length - 1; k >= 0; k--) {
          const b = BANDS[k], d = Math.abs(u * b[0] + v * b[1] + w * b[2] - b[3]);
          if (d > 0.1) continue;
          if (d > 0.066) { tone = -2; return AMBER[b[4]]; }
          tone = d < 0.022 ? 1 : 0;
          return AMBER[b[4]];
        }
        return CORE;
      }, 44, 28), 0.3);
      // ほつれて浮いた輪ゴム（右上と左下からぷよんと顔を出す）
      for (const [dir, side, k, ph] of [[[0.66, -0.5, 0.56], [0.6, 0.8, 0], 1, 0], [[-0.2, 0.94, -0.28], [0.98, 0.2, 0], 0, 2], [[-0.62, 0.1, 0.78], [0.1, 1, 0], 2, 4]]) {
        const out = 1 + 0.05 * Math.sin(T * 2 + ph) + s * 0.4;
        grp(() => tube(t => {
          const c = Math.cos(t * TAU), n = Math.sin(t * TAU);
          const r = (R * 0.9 + c * 4.6) * out;
          return [dir[0] * r + side[0] * n * 6.5, dir[1] * r + side[1] * n * 6.5, cz + dir[2] * r * 1.2 + side[2] * n * 6.5];
        }, 0.95, AMBER[k], 40, 6, false), 0.3);
      }
    });
    const gx = OX - 12, gy = Math.round(OY - cz - 14);
    over.push(() => {
      for (const [a, b] of [[0, 0], [1, -1], [2, -1], [-1, 1], [-3, 5]]) put(gx + a, gy + b, AMBER[1][5]);
      put(gx + 1, gy - 1, WHITE); put(gx, gy, WHITE);
    });
    if (p >= 14 && p < 20) {
      const k = p - 13, c = rgb("#ccd2e4"), e = rgb("#585272");
      blot(OX - 24 - k, OY - 1 - (k >> 1), [[0, 0, c], [1, 0, c]], e);
      blot(OX + 23 + k, OY - 1 - (k >> 1), [[0, 0, c], [-1, 0, c]], e);
    }
    spark(f, 4, 64, 20);
    spark(f, 28, 12, 27);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_rubber_band_ball_iso;
},
function(){
const stat_index_tabs_iso = (() => {
  // カラフル見出し付箋　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z（視線は(1,1,1)方向）
  const N = 80, LEN = N * N, MAXV = 1500, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), th = new Float32Array(LEN), ids = new Uint16Array(LEN);
  const arr = () => new Float32Array(MAXV);
  const SX = arr(), SY = arr(), SD = arr(), WX = arr(), WY = arr(), WZ = arr();
  const NX = arr(), NY = arr(), NZ = arr(), AX = arr(), AY = arr(), AZ = arr();

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 色の階段は [線, 影, 右面, 左面, 上面, 照り]
  function ramp(s) { return s.split(" ").map(rgb); }
  const INK = rgb("#251728"), WHITE = rgb("#ffffff"), GOLD = rgb("#ffd84a");
  const LX = -0.26, LY = 0.52, LZ = 0.81; // 光は左手前の上から
  const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  let M = HOME, nid = 0, gid = 0, gth = 2.5, tone = 0, QX = 0, QY = 0, QI = 0, over = [];

  // 局所座標系：x軸まわり(pitch)→y軸まわり(roll)→z軸まわり(yaw)に回してから pos へ置く
  function at(pos, rot, fn) {
    const ca = Math.cos(rot[0]), sa = Math.sin(rot[0]), cb = Math.cos(rot[1]), sb = Math.sin(rot[1]);
    const cc = Math.cos(rot[2]), sc = Math.sin(rot[2]);
    const R = [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa,
      sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
    const P = M, Q = new Array(12);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) Q[r * 3 + c] = P[r * 3] * R[c] + P[r * 3 + 1] * R[3 + c] + P[r * 3 + 2] * R[6 + c];
      Q[9 + r] = P[r * 3] * pos[0] + P[r * 3 + 1] * pos[1] + P[r * 3 + 2] * pos[2] + P[9 + r];
    }
    M = Q; fn(); M = P;
  }
  // 同じ組の面どうしには境目の線を入れない。edge は手前に来たとき線を引く段差
  function grp(fn, edge) {
    const g = gid, t = gth;
    if (!g) { gid = ++nid; if (edge !== undefined) gth = edge; }
    fn(); gid = g; gth = t;
  }

  function tri(a, b, c, mat, id) {
    const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (area < 1e-5 && area > -1e-5) return;
    const inv = 1 / area;
    const x0 = Math.max(2, Math.ceil(Math.min(ax, bx, cx) - 0.501)), x1 = Math.min(N - 3, Math.floor(Math.max(ax, bx, cx) - 0.499));
    const y0 = Math.max(2, Math.ceil(Math.min(ay, by, cy) - 0.501)), y1 = Math.min(N - 3, Math.floor(Math.max(ay, by, cy) - 0.499));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const p = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        const q = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        const r = 1 - p - q;
        if (p < -0.001 || q < -0.001 || r < -0.001) continue;
        const i = y * N + x, d = p * SD[a] + q * SD[b] + r * SD[c];
        if (d <= dep[i]) continue;
        tone = 0; QX = x; QY = y; QI = i;
        const m = mat(p * AX[a] + q * AX[b] + r * AX[c], p * AY[a] + q * AY[b] + r * AY[c], p * AZ[a] + q * AZ[b] + r * AZ[c]);
        if (!m) continue;
        if (typeof m === "number") { col[i] = m; ink[i] = INK; }
        else {
          let nx = p * NX[a] + q * NX[b] + r * NX[c], ny = p * NY[a] + q * NY[b] + r * NY[c], nz = p * NZ[a] + q * NZ[b] + r * NZ[c];
          if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = (nx * LX + ny * LY + nz * LZ) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
          const k = (l > 0.93 ? 5 : l > 0.66 ? 4 : l > 0.3 ? 3 : l > -0.12 ? 2 : 1) + tone;
          col[i] = m[k < 0 ? 0 : k > 5 ? 5 : k]; ink[i] = m[0];
        }
        dep[i] = d; ids[i] = id; th[i] = gth;
      }
    }
  }

  // 媒介変数曲面 f(u, v) → [x, y, z]。模様 mat は局所座標で色を決める
  function surf(f, nu, nv, mat) {
    const w = nu + 1, n = w * (nv + 1), m = M;
    const paint = typeof mat === "function" ? mat : () => mat;
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const p = f(i / nu, j / nv), x = p[0], y = p[1], z = p[2];
        const X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
        AX[k] = x; AY[k] = y; AZ[k] = z; WX[k] = X; WY[k] = Y; WZ[k] = Z;
        SX[k] = OX + X - Y; SY[k] = OY + (X + Y) * 0.5 - Z; SD[k] = X + Y + Z;
      }
    }
    for (let j = 0, k = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++, k++) {
        const a = i < nu ? k + 1 : k, b = i > 0 ? k - 1 : k, c = j < nv ? k + w : k, d = j > 0 ? k - w : k;
        const ux = WX[a] - WX[b], uy = WY[a] - WY[b], uz = WZ[a] - WZ[b], vx = WX[c] - WX[d], vy = WY[c] - WY[d], vz = WZ[c] - WZ[d];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z);
        if (l > 1e-5) { NX[k] = x / l; NY[k] = y / l; NZ[k] = z / l; } else { NX[k] = NY[k] = NZ[k] = 0; }
      }
    }
    for (let k = 0; k < n; k++) {
      if (NX[k] || NY[k] || NZ[k]) continue;
      const s = k + w < n ? k + w : k - w;
      NX[k] = NX[s]; NY[k] = NY[s]; NZ[k] = NZ[s];
    }
    const id = gid || ++nid;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const k = j * w + i;
        tri(k, k + 1, k + w, paint, id); tri(k + 1, k + w + 1, k + w, paint, id);
      }
    }
  }

  function ell(c, r, mat, nu = 24, nv = 14) {
    surf((u, v) => {
      const a = u * TAU, b = (v - 0.5) * Math.PI, k = Math.cos(b);
      return [c[0] + r[0] * k * Math.cos(a), c[1] + r[1] * k * Math.sin(a), c[2] + r[2] * Math.sin(b)];
    }, nu, nv, mat);
  }
  // 超楕円の輪。s = [cx, cy, z, 半幅, 半奥行, 角の張り]
  function ring(u, s, k) {
    const c = Math.cos(u * TAU), n = Math.sin(u * TAU), e = 2 / (s[5] || 2);
    return [s[0] + k * s[3] * Math.sign(c) * Math.pow(Math.abs(c), e), s[1] + k * s[4] * Math.sign(n) * Math.pow(Math.abs(n), e), s[2]];
  }
  // 断面を下(v=0)から上(v=1)へ積み上げた立体
  function loft(sec, mat, nu = 36, nv = 10, top = true, bottom = false) {
    grp(() => {
      surf((u, v) => ring(u, sec(v), 1), nu, nv, mat);
      if (top) { const s = sec(1); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
      if (bottom) { const s = sec(0); surf((u, v) => ring(u, s, 1 - v), nu, 1, mat); }
    });
  }
  // 断面の手前側の表面の奥行き
  function frontY(s, x) {
    const n = s[5] || 2;
    return s[1] + s[4] * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - s[0]) / s[3]), n)), 1 / n);
  }
  // 経路に沿った管（端は丸める）
  function tube(path, rad, mat, nv = 14, nu = 10, caps = true) {
    const a = path(0), b = path(1);
    const up = Math.abs(b[2] - a[2]) > 0.7 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) ? [0, 1, 0] : [0, 0, 1];
    const r = typeof rad === "function" ? rad : () => rad;
    grp(() => {
      surf((u, v) => {
        const p = path(v), q = path(Math.min(1, v + 0.02)), o = path(Math.max(0, v - 0.02));
        let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let sx = ty * up[2] - tz * up[1], sy = tz * up[0] - tx * up[2], sz = tx * up[1] - ty * up[0];
        const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const c = Math.cos(u * TAU) * r(v), s = Math.sin(u * TAU) * r(v);
        return [p[0] + sx * c + (sy * tz - sz * ty) * s, p[1] + sy * c + (sz * tx - sx * tz) * s, p[2] + sz * c + (sx * ty - sy * tx) * s];
      }, nu, nv, mat);
      if (caps) { ell(a, [r(0), r(0), r(0)], mat, nu, 6); ell(b, [r(1), r(1), r(1)], mat, nu, 6); }
    });
  }
  function bez(a, b, c) {
    return t => [0, 1, 2].map(i => a[i] * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t);
  }
  function quad(a, b, c, d, mat) {
    surf((u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), 1, 1, mat);
  }
  function box(c, h, mat) {
    const q = (i, j, k) => [c[0] + h[0] * i, c[1] + h[1] * j, c[2] + h[2] * k];
    grp(() => {
      quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1), mat);
      quad(q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1), mat);
      quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), mat);
      quad(q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1), mat);
    });
  }
  // 面内[x, z]の外周と内周(1点なら穴なし)を y0〜y1 の厚みでつないだ板
  function plate(o, h, y0, y1, mat) {
    grp(() => {
      for (let k = 0; k < o.length; k++) {
        const a = o[k], b = o[(k + 1) % o.length], c = h[(k + 1) % h.length], d = h[k % h.length];
        for (const y of [y0, y1]) quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], mat);
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], mat);
        if (h.length > 1) quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], mat);
      }
    });
  }

  // 画面上の位置と奥行き
  function pos(x, y, z) {
    const m = M, X = m[0] * x + m[1] * y + m[2] * z + m[9], Y = m[3] * x + m[4] * y + m[5] * z + m[10], Z = m[6] * x + m[7] * y + m[8] * z + m[11];
    return [Math.floor(OX + X - Y), Math.floor(OY + (X + Y) * 0.5 - Z), X + Y + Z];
  }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) out[y * N + x] = c; }
  // 表面に重ねる1pxの線（手前の部品には隠れる）
  function line3(a, b, c, bias = 2) {
    const p = pos(a[0], a[1], a[2]), q = pos(b[0], b[1], b[2]);
    over.push(() => {
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * k / n), y = Math.round(p[1] + (q[1] - p[1]) * k / n), i = y * N + x;
        if (col[i] && dep[i] <= p[2] + (q[2] - p[2]) * k / n + bias) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    });
  }
  function dot3(a, c, bias) { line3(a, a, c, bias); }
  function blot(x, y, cells, edge = INK) {
    over.push(() => {
      for (const q of cells) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + q[0] + d[0], Y = y + q[1] + d[1];
          if (!out[Y * N + X]) put(X, Y, edge);
        }
      }
      for (const q of cells) put(x + q[0], y + q[1], q[2]);
    });
  }
  // start コマから8コマで開いて消える十字のきらめき
  function spark(f, start, x, y, tip = GOLD) {
    const t = (f - start + 48) % 48;
    if (t >= 8) return;
    const r = [1, 1, 2, 3, 3, 2, 1, 1][t], cells = [[0, 0, WHITE]];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tip : WHITE;
      cells.push([k, 0, c], [-k, 0, c], [0, k, c], [0, -k, c]);
    }
    blot(x, y, cells);
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); out.fill(0);
    M = HOME; nid = 0; gid = 0; gth = 2.5; over = [];
    scene(f, f * TAU / 48);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (const s of [-1, 1, -N, N]) {
            const j = i + s;
            if (col[j] && ids[j] !== ids[i] && dep[j] - dep[i] > th[j]) { c = ink[i]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) out[i] = INK;
      }
    }
    for (const d of over) d();
    screen.set(out);
    ctx.putImageData(image, 0, 0);
  }

  const OX = 37, OY = 61;
  const CARD = ramp("#6a5c70 #a89c98 #c8beb0 #e6dcc8 #f8f2e0 #ffffff");
  const TAB = [
    ramp("#5a0818 #941026 #c01c30 #e4363e #fc6456 #ffc0b0"),
    ramp("#722800 #b04c00 #da6c06 #f68c14 #ffac38 #ffdc9c"),
    ramp("#705000 #b08600 #d8b006 #f8d218 #ffea50 #fffcc0"),
    ramp("#04401e #0a662e #128c40 #24b054 #4cd46c #bcf8c4"),
    ramp("#0a1a5c #142c90 #1c46c4 #2e68e6 #5292fc #bcdaff")
  ];

  function scene(f, T) {
    const sway = 0.7 * Math.sin(T * 2);
    at([0, 0, 0], [0.12, 0, -0.24], () => {
      // 台紙
      grp(() => box([-6, 0, 25], [14, 1.8, 26], (x, y, z) => {
        if (y > 1.7 && z > 44.6 && z < 47.4 && Math.abs(x + 6) < 4) return CARD[0];
        return CARD;
      }), 0.3);
      line3([-18, 2, 42.6], [6, 2, 42.6], CARD[1]);
      for (let i = 0; i < 5; i++) {
        const c = TAB[i], z = 36 - i * 8;
        const t = (f - i * 6 + 48) % 48;
        const k = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
        const end = 21 + (i % 2 ? sway : -sway);
        line3([-18, 2, z - 1], [6, 2, z - 1], CARD[1]);
        const curl = x => 2.5 + k * 7 * Math.pow(Math.max(0, x - 5) / 16, 2);
        grp(() => surf((u, v) => {
          const x = -14 + u * (end + 14);
          return [x, curl(x), z + v * 6 + k * 4.5 * Math.pow(Math.max(0, x - 5) / 16, 2)];
        }, 20, 3, (x, y, zz) => {
          const h = zz - z - k * 4.5 * Math.pow(Math.max(0, x - 5) / 16, 2);
          if (x > end - 1.3 && (h < 1.2 || h > 4.8)) return 0;
          if (x < 8) {
            // 台紙の上の透けるフィルム部分
            if (h > 3.6 && h < 4.8) return c[5];
            tone = (x + 60) % 14 < 2.2 ? 2 : 1;
            return c;
          }
          tone = h > 4.6 ? 1 : h < 1.2 ? -1 : 0;
          return c;
        }), 0.3);
        const tip = pos(end - 3, curl(end - 3) + 0.3, z + 3 + k * 3.4);
        over.push(() => put(tip[0], tip[1], WHITE));
        spark(f, i * 6 + 5, tip[0] + 6, tip[1] - 2, c[4]);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stat_index_tabs_iso;
}
]);
