window.pixelBatch("9601-iso",[
function(){
const cloth_red_sweater_iso = (() => {
  // 赤いセーター　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 59;
  const RED = ramp("#4a0a1e #86122a #ad1c2e #d02e36 #ea4c44 #ff8a6a");
  const CREAM = rgb("#ffe6bc");

  function scene(f, T) {
    const sway = 1.6 * Math.sin(T), hem = 1.3 * Math.sin(T - 1.1);
    const body = v => {
      const k = v < 0.76 ? 0 : (v - 0.76) / 0.24;
      return [hem * (1 - v) * (1 - v), 0, v * 36, 14 - k * k * 7.5, 6.6 - k * 2.8, 3.2];
    };
    // 縄編み：2本のよりひもが高さに沿って入れ替わる
    const knit = (x, y, z) => {
      if (z < 5) { tone = Math.floor((x - y + 60) / 1.6) % 2 ? 0 : -1; return RED; }
      if (z > 33.5 && (x * x) / 30 + (y * y) / 10 < 1) return RED[0];
      const u = x - hem * (1 - z / 36) * (1 - z / 36);
      tone = (Math.floor(u + 60) + Math.floor(z / 2)) % 3 === 0 ? -1 : 0;
      if (y > 1 && z < 30) {
        for (const c of [-7.5, 0, 7.5]) {
          const d = u - c, o = 1.5 * Math.sin(z * 0.75 + c);
          if (Math.abs(d) > 3.2) continue;
          if (Math.abs(d) > 2.3) tone = -2;
          else if (Math.abs(d - o) < 0.9) tone = 1;
          else if (Math.abs(d + o) < 0.9) tone = 0;
          else tone = -1;
        }
      }
      return RED;
    };
    at([0, 0, 0], [0, 0, -0.22], () => {
      loft(body, knit, 44, 16);
      line3([body(0.15)[0] - 12, frontY(body(0.15), -12), 5.2], [body(0.15)[0] + 12, frontY(body(0.15), 12), 5.2], RED[1]);
      tube(t => [Math.cos(t * TAU) * 6.4, Math.sin(t * TAU) * 3.8, 36.2], 1.6, (x, y) => {
        tone = Math.floor(Math.atan2(y, x) * 5 + 20) % 2 ? 0 : -1; return RED;
      }, 28, 8, false);
      dot3([0, -2.6, 36.4], CREAM, 6); dot3([1, -2.6, 36.4], CREAM, 6);
      for (const d of [-1, 1]) {
        const wrist = [d * 23 + sway, 1.5, 9 + 0.8 * Math.sin(T + d)];
        const arm = bez([d * 10.5, 0, 30.5], [d * 21, 0.5, 25], wrist);
        tube(arm, t => 4.9 - t * 1.3, (x, y, z) => {
          tone = (Math.floor(x + 60) + Math.floor(z / 2)) % 3 === 0 ? -1 : 0; return RED;
        }, 16, 14);
        grp(() => tube(t => [wrist[0] + d * 0.6 * t, wrist[1], wrist[2] - 1.8 - t * 4], 3.3, x => {
          tone = Math.floor(x * 0.8 + 60) % 2 ? 1 : -1; return RED;
        }, 3, 12, false), 0.2);
      }
    });
    spark(f, 8, 13, 13);
    spark(f, 32, 65, 29);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_red_sweater_iso;
},
function(){
const cloth_white_shirt_iso = (() => {
  // 白いワイシャツ　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 59;
  const SHIRT = ramp("#59608e #8a92bb #b2bbdc #d5dcf1 #edf1fd #ffffff");
  const TIE = ramp("#0c1442 #17296c #21449e #2f64cc #4f8eee #a4ceff");

  function scene(f, T) {
    const sway = 1.3 * Math.sin(T - 0.6), tip = 4 * Math.sin(T), puff = 2.2 * Math.sin(T - 1.3);
    const body = v => {
      const k = v < 0.78 ? 0 : (v - 0.78) / 0.22;
      const waist = 1.2 * Math.sin(v * Math.PI);
      return [0, 0, v * 36, 13.6 - waist - k * k * 7, 6.4 - k * 2.6, 3.2];
    };
    at([0, 0, 0], [0, 0, -0.22], () => {
      // 裾は丸いシャツテール
      loft(body, (x, y, z) => {
        if (z < 3.4 * (x * x) / 185) return 0;
        if (z > 34.5 && (x * x) / 26 + (y * y) / 9 < 1) return SHIRT[1];
        return SHIRT;
      }, 44, 16);
      for (const x of [-1.6, 1.8]) line3([x, 6.4, 25], [x, 5.4, 1.5], SHIRT[2]);
      line3([5, 6.4, 24], [11, 5.6, 24], SHIRT[1]);
      line3([5, 6.4, 24], [5, 6.2, 18], SHIRT[2]); line3([11, 5.6, 24], [11, 5.4, 18], SHIRT[2]);
      line3([5, 6.2, 18], [8, 6.3, 16.5], SHIRT[2]); line3([8, 6.3, 16.5], [11, 5.4, 18], SHIRT[2]);
      line3([-9, 5.4, 9], [-6, 6, 13], SHIRT[2]);
      for (const d of [-1, 1]) {
        const wrist = [d * 22.5 + sway, 1.5, 8 + 0.7 * Math.sin(T + d)];
        const arm = bez([d * 10, 0, 30.5], [d * 20.5, 0.5, 25], wrist);
        tube(arm, t => 4.4 - t * 1.2, SHIRT, 16, 14);
        line3(arm(0.45), arm(0.62), SHIRT[1], 5);
        grp(() => {
          tube(t => [wrist[0] + d * 0.5 * t, wrist[1], wrist[2] - 2 - t * 3.6], 3.4, SHIRT, 3, 12, false);
        }, 0.5);
        dot3([wrist[0] + d * 0.4, wrist[1] + 3.6, wrist[2] - 4], TIE[2], 4);
      }
      // ネクタイ
      grp(() => {
        surf((u, v) => {
          const w = v < 0.84 ? 2 + v * 2.6 : (1 - v) / 0.16 * 4.2;
          return [(u - 0.5) * 2 * w + tip * v * v, 7.4 + puff * v * v + 0.6 * v, 30 - 23 * v];
        }, 6, 14, (x, y, z) => {
          tone = (Math.floor(x - z + 90) % 6) < 2 ? 1 : 0; return TIE;
        });
      }, 0.3);
      grp(() => {
        loft(v => [0, 6.4, 29 + v * 4, 1.9 + v * 1.1, 1.6, 4], (x, y, z) => { tone = x < -0.5 ? 1 : 0; return TIE; }, 16, 3);
      }, 0.3);
      // 立ち襟（左右の尖った折り返し）
      for (const d of [-1, 1]) {
        grp(() => {
          quad([d * 5.5, 1.5, 39], [d * 0.8, 6, 33.5], [d * 5, 8, 27.5], [d * 10, 4, 33], () => { tone = d < 0 ? 1 : 0; return SHIRT; });
        }, 0.3);
      }
      tube(bez([-6, 0, 37], [0, -6, 41], [6, 0, 37]), 1.4, SHIRT, 10, 8);
      const clipX = tip * 0.3;
      line3([clipX - 2.5, 8, 17], [clipX + 3, 8, 17], GOLD, 3);
    });
    spark(f, 14, 13, 16);
    spark(f, 38, 65, 27);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_white_shirt_iso;
},
function(){
const cloth_yellow_raincoat_iso = (() => {
  // 黄色いレインコート　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 61;
  const COAT = ramp("#5e3200 #a86a00 #d89a06 #ffc414 #ffe042 #fff6a0");
  const NAVY = ramp("#0c1440 #1a2c6c #243f94 #3358bc #5080e0 #b0d0ff");
  const HOLE = rgb("#4a2a08"), HOLE2 = rgb("#6c420c");
  const RAIN = rgb("#3c86e8"), RAINL = rgb("#8ccaff"), RAINW = rgb("#e4f6ff"), RIM = rgb("#1c3f86");

  function scene(f, T) {
    const sway = 1.4 * Math.sin(T), hem = 2 * Math.sin(T - 1);
    const body = v => {
      const k = v < 0.8 ? 0 : (v - 0.8) / 0.2;
      return [hem * (1 - v) * (1 - v), 0, v * 31, 17 - 6 * v - k * k * 3, 9.5 - 4.4 * v - k, 3];
    };
    at([0, 0, 0], [0, 0, -0.22], () => {
      loft(body, (x, y, z) => {
        const fold = Math.sin(x * 0.75 + 1) * Math.max(0, 1 - z / 20);
        tone = fold > 0.75 ? 1 : fold < -0.8 ? -1 : 0;
        if (z < 1.8) tone = -1;
        return COAT;
      }, 48, 14);
      const fy = (x, z) => frontY(body(z / 31), x);
      line3([0.8, fy(0, 26), 26], [hem * 0.9 + 0.8, fy(0, 2), 1], COAT[1]);
      // ポケットのふた
      for (const d of [-1, 1]) {
        const x = d * 9;
        grp(() => {
          quad([x - 4.2, fy(x - 4, 13) + 0.8, 13], [x + 4.2, fy(x + 4, 13) + 0.8, 13],
            [x + 4.2, fy(x + 4, 9) + 1.4, 9.4], [x - 4.2, fy(x - 4, 9) + 1.4, 9.4], () => { tone = 1; return COAT; });
        }, 0.3);
        line3([x - 3.6, fy(x, 9) + 1.4, 8.4], [x + 3.6, fy(x, 9) + 1.4, 8.4], COAT[1]);
      }
      for (const z of [21.5, 14, 6.5]) {
        const x = 0.6 + hem * (1 - z / 31) * (1 - z / 31);
        grp(() => ell([x, fy(x, z) + 0.6, z], [1.9, 1.5, 1.9], NAVY, 12, 8), 0.3);
      }
      for (const d of [-1, 1]) {
        const wrist = [d * 22 + sway, 2, 10 + 0.8 * Math.sin(T + d)];
        const arm = bez([d * 9, 0, 27], [d * 19, 1, 22], wrist);
        tube(arm, t => 4.4 - t * 0.4, COAT, 16, 14);
        grp(() => tube(t => [wrist[0] + d * 0.5 * t, wrist[1], wrist[2] - 2.4 - t * 2.4], 4.2, () => { tone = -1; return COAT; }, 3, 14, false), 0.3);
      }
      // フード：正面に丸い開口
      const hz = 38.5;
      ell([0, -2.5, hz], [10.5, 8.5, 10], (x, y, z) => {
        const q = (x * x) / 52 + ((z - hz + 0.8) * (z - hz + 0.8)) / 46;
        if (y > 0 && q < 1) return z > hz - 1 ? HOLE : HOLE2;
        if (y > 0 && q < 1.4) tone = 1;
        return COAT;
      }, 36, 24);
      line3([0, -2.5, 48.4], [0, 3, 45.5], COAT[2], 3);
      for (const d of [-1, 1]) {
        grp(() => quad([d * 0.3, 7, 29.5], [d * 6.5, 5.5, 32], [d * 9.5, 6, 27], [d * 3.5, 8, 24.5], () => { tone = d < 0 ? 1 : 0; return COAT; }), 0.3);
      }
    });
    // 雨粒と、はじけるしぶき
    const drops = [[10, 6, 31, 0], [68, 14, 45, 9], [17, 44, 64, 15], [61, 3, 17, 4], [25, 3, 13, 19]];
    for (const [x, y0, y1, off] of drops) {
      const t = (f + off) % 24;
      if (t < 16) {
        const y = y0 + Math.round((y1 - y0) * t / 15);
        blot(x, y, [[0, -2, RAINL], [-1, -1, RAINW], [0, -1, RAINL], [-1, 0, RAIN], [0, 0, RAINL], [1, 0, RAIN], [0, 1, RAIN]], RIM);
      } else if (t < 22) {
        const k = 1 + Math.floor((t - 16) / 2);
        blot(x, y1, [[-k - 1, -k, RAINL], [k + 1, -k, RAINL], [0, -k - 1, RAINW], [-k, 0, RAIN], [k, 0, RAIN]], RIM);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_yellow_raincoat_iso;
},
function(){
const cloth_winter_coat_navy_iso = (() => {
  // 紺のダッフルコート　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 61;
  const WOOL = ramp("#090c24 #151c44 #1e2960 #2b3a7e #40549e #6e84c6");
  const HORN = ramp("#2a1206 #5a2a10 #86481c #ae682c #d08e46 #f2bc7a");
  const CORD = rgb("#e8c48a");
  const LINE1 = rgb("#8a2436"), LINE2 = rgb("#24583e"), LINE3 = rgb("#c04450"), LINE4 = rgb("#5c1830");

  function scene(f, T) {
    const sway = 1.2 * Math.sin(T - 0.5), hem = 2.2 * Math.sin(T - 1.2), hood = 1.6 * Math.sin(T);
    const body = v => {
      const k = v < 0.8 ? 0 : (v - 0.8) / 0.2;
      return [hem * (1 - v) * (1 - v), 0, v * 34, 15.5 - 4 * v - k * k * 4.5, 8.4 - 2.8 * v - k * 1.4, 3.2];
    };
    at([0, 0, 0], [0, 0, -0.22], () => {
      // 風にふくらむ大きなフード
      const cap = v => [hood * v, -4.5 - 1.6 * v, 30 + v * 18, 11.5 * Math.sqrt(1 - v * v * 0.93), 7 * Math.sqrt(1 - v * v * 0.9), 2.4];
      loft(cap, (x, y, z) => {
        const q = ((x - hood * 0.7) * (x - hood * 0.7)) / 58 + ((z - 39) * (z - 39)) / 44;
        if (y > -4 && q < 1) {
          const a = Math.floor(x + 41) % 4 === 0, b = Math.floor(z + 1) % 4 === 0;
          return a || b ? (q < 0.4 ? LINE4 : LINE2) : q < 0.4 ? LINE1 : LINE3;
        }
        if (y > -4 && q < 1.45) tone = 1;
        return WOOL;
      }, 36, 14);
      loft(body, (x, y, z) => {
        const n = (Math.floor(x + 50) * 7 + Math.floor(z) * 13) % 11;
        tone = n === 0 ? 1 : n === 5 ? -1 : 0;
        if (z < 1.6) tone = -1;
        return WOOL;
      }, 48, 14);
      const fy = (x, z) => frontY(body(z / 34), x);
      const cx = z => hem * (1 - z / 34) * (1 - z / 34);
      line3([2.5, fy(2.5, 30), 30], [2.5 + cx(1), fy(2.5, 2), 1], WOOL[0]);
      line3([3.5, fy(3.5, 30), 30], [3.5 + cx(1), fy(3.5, 2), 1], WOOL[4]);
      // 肩のヨーク
      line3([-12, fy(-11, 27), 26], [0, 8, 28], WOOL[4]); line3([0, 8, 28], [12, fy(11, 27), 26], WOOL[4]);
      for (const d of [-1, 1]) {
        const x = d * 8.8;
        grp(() => quad([x - 4.4, fy(x - 4, 11) + 0.7, 11], [x + 4.4, fy(x + 4, 11) + 0.7, 11],
          [x + 4.4, fy(x + 4, 7.5) + 1.2, 7.8], [x - 4.4, fy(x - 4, 7.5) + 1.2, 7.8], () => { tone = 1; return WOOL; }), 0.3);
        line3([x - 3.8, fy(x, 7) + 1.2, 6.8], [x - 3.8, fy(x, 2) + 0.5, 2.6], WOOL[4]);
        line3([x + 3.8, fy(x, 7) + 1.2, 6.8], [x + 3.8, fy(x, 2) + 0.5, 2.6], WOOL[4]);
      }
      // 革の台座・麻ひも・角形トグル
      for (const z of [25, 18.5, 12]) {
        const o = cx(z) + 1.5, y = fy(o, z) + 1.2;
        for (const d of [-1, 1]) {
          grp(() => quad([o + d * 4, y - 0.6, z + 2.2], [o + d * 8.4, y - 1, z], [o + d * 4, y - 0.6, z - 2.2], [o + d * 2.8, y - 0.4, z], HORN), 0.3);
          line3([o + d * 4.6, y, z + 0.4], [o + d * 1.5, y + 1.6, z + 0.4], CORD, 4);
        }
        grp(() => tube(t => [o - 3 + t * 6, y + 1.2, z - 0.8 + t * 1.6], t => 0.8 + Math.sin(t * Math.PI) * 0.75, HORN, 8, 8), 0.3);
      }
      for (const d of [-1, 1]) {
        const wrist = [d * 21.5 + sway, 2, 9 + 0.8 * Math.sin(T + d)];
        const arm = bez([d * 9.5, 0, 29.5], [d * 19.5, 1, 24], wrist);
        tube(arm, t => 5.1 - t * 1.1, (x, y, z) => {
          const n = (Math.floor(x + 50) * 5 + Math.floor(z) * 3) % 13;
          tone = n === 0 ? 1 : 0; return WOOL;
        }, 16, 14);
        grp(() => tube(t => [wrist[0] + d * 0.5 * t, wrist[1], wrist[2] - 1 - t * 4], 4.2, WOOL, 3, 14, false), 0.3);
        dot3([wrist[0] - d * 1, wrist[1] + 4.6, wrist[2] - 3], HORN[5], 5);
        dot3([wrist[0], wrist[1] + 4.6, wrist[2] - 3], HORN[3], 5);
      }
      for (const d of [-1, 1]) {
        grp(() => quad([d * 0.5, 6.5, 30.5], [d * 6, 4.5, 35], [d * 11, 5, 30], [d * 4, 8, 27], () => { tone = d < 0 ? 1 : 0; return WOOL; }), 0.3);
      }
    });
    spark(f, 6, 13, 13);
    spark(f, 30, 66, 22);
    // 冬風の雪ひら
    for (const [x, off] of [[8, 0], [71, 18], [12, 34]]) {
      const t = (f + off) % 48, y = 24 + t, X = x + Math.round(2 * Math.sin((f + off) * Math.PI / 12));
      if (y < 68 && (x < 10 || x > 66 || y > 58)) blot(X, y, [[0, 0, WHITE], [-1, 0, WHITE], [1, 0, WHITE], [0, -1, WHITE], [0, 1, WHITE]], rgb("#6a86b8"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_winter_coat_navy_iso;
},
function(){
const cloth_summer_dress_iso = (() => {
  // 水色のワンピース　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 59;
  const BLUE = ramp("#2a5880 #4c88b8 #6cb0da #8ed0ee #b4e6fb #e6faff");
  const RIB = ramp("#6a6c96 #a6aacc #c6cae4 #e2e6f6 #f6f8ff #ffffff");
  const SKIN = rgb("#3f6f9a"), FLOWER = rgb("#ffffff"), CORE = rgb("#ffd850");

  function scene(f, T) {
    const sw = 2.8 * Math.sin(T), flut = Math.sin(T * 2);
    at([0, 0, 0], [0, 0, -0.22], () => {
      // ひだのあるフレアスカート
      surf((u, v) => {
        const a = u * TAU, k = 1 - v;
        const pleat = 1 + 0.13 * k * Math.sin(a * 11 + Math.sin(T) * 1.2);
        return [sw * k * k + Math.cos(a) * (7 + 13.5 * Math.pow(k, 0.85)) * pleat,
          Math.sin(a) * (5 + 9.5 * Math.pow(k, 0.85)) * pleat,
          v * 23 + k * 1.5 * Math.sin(a * 5 + T * 2)];
      }, 66, 9, (x, y, z) => {
        if (z < 2.6) return RIB;
        return BLUE;
      });
      const bodice = v => [0, 0, 23 + v * 15, 7.2 + 2.8 * Math.sin(v * 2.2) - (v > 0.85 ? (v - 0.85) * 8 : 0), 5 + 1.2 * Math.sin(v * 2.4) - v * 1.2, 2.8];
      loft(bodice, (x, y, z) => {
        if (y > -1 && (x * x) / 20 + ((z - 39) * (z - 39)) / 34 < 1) return SKIN;
        return BLUE;
      }, 36, 12);
      line3([-4.5, 4.6, 37], [-1.5, 5.4, 33.4], RIB[4]); line3([-1.5, 5.4, 33.4], [1.5, 5.4, 33.4], RIB[4]); line3([1.5, 5.4, 33.4], [4.5, 4.6, 37], RIB[4]);
      for (const d of [-1, 1]) {
        grp(() => ell([d * 10, 0, 34.5], [4.6, 4.2, 4], BLUE, 18, 12), 1);
        grp(() => tube(t => [d * (12.4 + Math.sin(t * TAU) * 0.4), Math.cos(t * TAU) * 3.4, 32 + Math.sin(t * TAU) * 2.6 - 0.6], 0.9, RIB, 16, 6, false), 0.3);
      }
      // 裾の小花
      for (const [a, k] of [[1.15, 0.55], [1.9, 0.72], [2.5, 0.45], [0.55, 0.75], [1.55, 0.84]]) {
        const pleat = 1 + 0.13 * k * Math.sin(a * 11 + Math.sin(T) * 1.2);
        const p = [sw * k * k + Math.cos(a) * (7 + 13.5 * Math.pow(k, 0.85)) * pleat, Math.sin(a) * (5 + 9.5 * Math.pow(k, 0.85)) * pleat, (1 - k) * 23];
        const s = pos(p[0], p[1], p[2]);
        over.push(() => {
          for (const [dx, dy, c] of [[0, 0, CORE], [1, 0, FLOWER], [-1, 0, FLOWER], [0, 1, FLOWER], [0, -1, FLOWER]]) {
            const i = (s[1] + dy) * N + s[0] + dx;
            if (col[i] && dep[i] <= s[2] + 3) put(s[0] + dx, s[1] + dy, c);
          }
        });
      }
      // 白いウエストリボン
      grp(() => tube(t => [Math.cos(t * TAU) * 7.8, Math.sin(t * TAU) * 5.6, 23.6], 1.5, RIB, 30, 8, false), 0.3);
      for (const d of [-1, 1]) {
        grp(() => {
          const lift = 0.8 * flut * d;
          tube(t => {
            const a = t * TAU;
            return [d * (1 + 3.4 * (1 - Math.cos(a))), 7.4 + Math.sin(a) * 0.5, 23.8 + Math.sin(a) * 2.6 + lift * (1 - Math.cos(a)) / 2];
          }, 1.2, RIB, 18, 6, false);
          tube(bez([d * 1, 7.5, 23], [d * 3, 12, 18], [d * 5 + sw * 0.8, 12.5 + d * flut, 11]), t => 1 + t * 0.5, RIB, 10, 8);
        }, 0.3);
      }
      grp(() => ell([0, 8, 23.8], [2.1, 1.6, 2], RIB, 12, 8), 0.3);
    });
    spark(f, 10, 14, 27);
    spark(f, 34, 66, 30);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_summer_dress_iso;
},
function(){
const cloth_shorts_beige_iso = (() => {
  // ベージュの短パン　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 39, OY = 60;
  const KHAKI = ramp("#4e3618 #8c6c40 #b4925c #d3b37c #ead19c #fcecc4");
  const BELT = ramp("#0a1030 #16204e #202e6c #2e428e #4a62b4 #90aae8");
  const BRASS = ramp("#5a3400 #9a6408 #d09418 #f4bc2c #ffdc5c #fff4b0");

  function scene(f, T) {
    const a = 1.8 * Math.sin(T * 2), b = 1.8 * Math.sin(T * 2 - 1.8), bob = 0.8 * Math.sin(T * 2 + 1);
    const twill = (x, y, z) => {
      tone = Math.floor(x + z + 90) % 4 === 0 ? -1 : 0;
      return KHAKI;
    };
    at([0, 0, bob], [0, 0, -0.22], () => {
      // 左右の脚筒
      for (const [d, s] of [[-1, a], [1, b]]) {
        const leg = v => [d * (11.6 - v * 2.4) + s * (1 - v), 0, v * 25 + 1, 9.4 - (1 - v) * 0.4, 7.6, 2.8];
        grp(() => loft(leg, (x, y, z) => {
          if (z < 1) return KHAKI[1];
          return twill(x, y, z);
        }, 36, 8, false), 1);
        // 折り返した裾
        grp(() => loft(v => {
          const s0 = leg(v * 0.16);
          return [s0[0], s0[1], s0[2], s0[3] + 0.8, s0[4] + 0.8, s0[5]];
        }, () => { tone = 1; return KHAKI; }, 36, 2), 0.3);
        // 太もものサイドポケット
        const px = d * 13.8 + s * 0.45;
        grp(() => box([px, 7.6, 12], [4.2, 1.4, 4.6], (x, y, z) => { tone = z > 15 ? 1 : 0; return KHAKI; }), 0.3);
        line3([px - 4, 9.2, 14], [px + 4, 9.2, 14], KHAKI[0], 3);
        dot3([px, 9.2, 15], BRASS[4], 3);
        line3([d * 7.5 + s * 0.6, 7.8, 24], [d * 9.5 + s * 0.1, 7.8, 6], KHAKI[4], 3);
      }
      const hip = v => [0, 0, 24 + v * 13, 19 - v * 1.2, 8.4 - v * 0.6, 3.2];
      // 上はウエストの開き口（内側をのぞく）
      loft(hip, (x, y, z) => {
        if (z > 36.9) {
          const q = (x * x) / 270 + (y * y) / 38;
          if (q < 0.72) return y < -1 ? KHAKI[1] : KHAKI[0];
          tone = q < 0.86 ? -1 : 1;
          return KHAKI;
        }
        return twill(x, y, z);
      }, 44, 8);
      const fy = (x, z) => frontY(hip((z - 24) / 13), x);
      line3([0.4, fy(0, 33), 33], [0.4, fy(0, 24.5), 24.5], KHAKI[1]);
      line3([3, fy(3, 33), 33], [3, fy(3, 27), 28], KHAKI[2]); line3([3, fy(3, 28), 28], [0.6, fy(0, 26), 25.5], KHAKI[2]);
      for (const d of [-1, 1]) {
        line3([d * 9, fy(d * 9, 33), 33], [d * 11.5, fy(d * 11, 30), 28.5], KHAKI[1]);
        line3([d * 11.5, fy(d * 11, 28), 28.5], [d * 17, fy(d * 17, 26), 26], KHAKI[1]);
      }
      // 紺のベルトとバックル
      grp(() => loft(v => [0, 0, 32.4 + v * 4.2, 18.8, 8.5, 3.2], BELT, 44, 1, false), 0.3);
      for (const x of [-12, -6, 9, 15]) {
        grp(() => box([x, fy(x, 35) + 0.6, 34.6], [1.1, 0.7, 3], () => { tone = 1; return KHAKI; }), 0.3);
      }
      grp(() => box([0.5, 9, 34.5], [4.2, 0.8, 3.2], (x, y, z) => Math.abs(x - 0.5) < 2.4 && Math.abs(z - 34.5) < 1.7 && Math.abs(x - 0.5) > 0.6 ? BELT : BRASS), 0.3);
      dot3([0, 9.6, 29], BRASS[4], 3);
    });
    spark(f, 12, 33, 26);
    spark(f, 36, 68, 31);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_shorts_beige_iso;
},
function(){
const cloth_red_scarf_knit_iso = (() => {
  // 赤いチェックマフラー　12fps・48コマ（2:1アイソメ立体）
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
  const RED = ramp("#520a1c #8a1228 #b21a2e #d42c36 #ee4c44 #ff8c68");
  const DEEP = ramp("#2c0614 #540a1e #74102a #941832 #b4243c #d8505a");
  const BLACK = ramp("#0e0814 #1a1220 #261c2e #362a40 #4a3c56 #706282");
  const SNOW = ramp("#6a6488 #a49cbc #c4bcd4 #e4deea #fbf8fc #ffffff");

  // 縦横の縞が交差するタータン
  function plaid(u, v) {
    const a = ((u % 11) + 11) % 11, b = ((v % 11) + 11) % 11;
    if ((a >= 6.6 && a < 7.9) || (b >= 6.6 && b < 7.9)) return SNOW;
    const p = a < 3.6, q = b < 3.6;
    return p && q ? BLACK : p || q ? DEEP : RED;
  }

  function scene(f, T) {
    const bob = 0.7 * Math.sin(T * 2);
    // 首元でひと巻きした輪
    const wrap = t => [Math.cos(t * TAU) * 14, Math.sin(t * TAU) * 10.5, 36 + bob + 2.4 * Math.sin(t * TAU + 2.4)];
    tube(wrap, 6.4, (x, y, z) => {
      const a = Math.atan2(y, x);
      return plaid(a * 14 + 60, z - 2.4 * Math.sin(a + 2.4) + Math.hypot(x / 14, y / 10.5) * 6 + 30);
    }, 56, 18, false);
    // 垂れた二本の端（風でひらひら）
    for (const [x0, lean, len, ph, yy] of [[8, 5, 28, 1.7, 8.5], [-6, -4, 33, 0, 13]]) {
      const sec = v => {
        const k = 1 - v;
        const wave = Math.sin(T * 2 - k * 3.4 + ph) * 3 * k;
        return [x0 + lean * k + wave, yy + k * 4.5 + Math.cos(T * 2 - k * 3 + ph) * 1.8 * k,
          35 - len * k + bob * v, 5.6 + k * 1.2, 1.5, 5];
      };
      grp(() => loft(sec, (x, y, z) => {
        const k = (35 - z) / len, s = sec(1 - k);
        return plaid(x - s[0] + 62.5, z + 50);
      }, 30, 18, true, true), 1);
      const end = sec(0);
      for (let i = 0; i < 4; i++) {
        const x = end[0] - 5 + i * 3.4, wag = Math.sin(T * 4 + i * 1.3 + ph) * 1.2;
        grp(() => tube(bez([x, end[1], end[2]], [x + wag * 0.4, end[1] + 0.5, end[2] - 3], [x + wag, end[1] + 1, end[2] - 6]), 0.8,
          i % 2 ? DEEP : RED, 6, 6), 0.3);
      }
    }
    spark(f, 6, 12, 36);
    spark(f, 30, 66, 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_red_scarf_knit_iso;
},
function(){
const cloth_blue_sneakers_iso = (() => {
  // 青いスニーカー　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 49;
  const BLUE = ramp("#0a1454 #15288e #1e3ec4 #2c5cea #4c88ff #a6c8ff");
  const SOLE = ramp("#585a84 #9498bc #bcc0da #dce0f0 #f6f7fd #ffffff");
  const DARK = rgb("#0c1238"), DARK2 = rgb("#1a2464");

  function shoe(T) {
    const lift = x => Math.pow(Math.max(0, x - 7) / 11, 2) * 3.2;
    const outline = a => {
      const c = Math.cos(a), s = Math.sin(a);
      const x = 18 * Math.sign(c) * Math.pow(Math.abs(c), 0.8);
      return [x, 8.2 * Math.sign(s) * Math.pow(Math.abs(s), 0.8) * (1 + 0.08 * Math.cos(x / 6 - 1.6))];
    };
    // 厚底
    grp(() => {
      surf((u, v) => {
        const p = outline(u * TAU);
        return [p[0], p[1], v * 4.6 + lift(p[0])];
      }, 40, 3, (x, y, z) => {
        const h = z - lift(x);
        if (h < 1.3) { tone = -1; return BLUE; }
        return SOLE;
      });
      surf((u, v) => {
        const p = outline(u * TAU);
        return [p[0] * (1 - v), p[1] * (1 - v), 4.6 + lift(p[0] * (1 - v))];
      }, 40, 5, SOLE);
    }, 0.5);
    // アッパー
    const height = u => u < 0.16 ? 11.5 + u * 16 : u < 0.4 ? 14.1 - (u - 0.16) * 6 : u < 0.72 ? 12.7 - (u - 0.4) * 19 : 6.6 - (u - 0.72) * 5;
    const width = u => 7.4 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 3.4)), 0.45);
    grp(() => {
      surf((u, v) => {
        const a = v * Math.PI, x = -17.2 + u * 34.4;
        const k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 6)), 0.35);
        return [x, width(u) * Math.cos(a), 4.6 + lift(x) + height(u) * k * Math.pow(Math.sin(a), 0.7)];
      }, 36, 20, (x, y, z) => {
        const u = (x + 17.2) / 34.4, h = z - 4.6 - lift(x);
        if (u > 0.09 && u < 0.42 && Math.abs(y) < 4.3 && h > 8) return y < -0.5 ? DARK2 : DARK;
        if (u > 0.06 && u < 0.46 && Math.abs(y) < 5.8 && h > 7) { tone = 1; return BLUE; }
        // 側面の白い3本ライン
        const s = x - h * 0.8;
        if (h < 9 && h > 1.2 && ((s > -10 && s < -7.6) || (s > -5.4 && s < -3) || (s > -0.8 && s < 1.6))) return SOLE;
        if (u < 0.09 && h > 5 && h < 10) return SOLE;
        if (u > 0.86) { tone = -1; return BLUE; }
        tone = (Math.floor(x * 1.0 + 40) + Math.floor(h * 1.3)) % 3 === 0 ? -1 : 0;
        return BLUE;
      });
    }, 1);
    // 靴ひも
    for (let i = 0; i < 4; i++) {
      const u = 0.49 + i * 0.085, x = -17.2 + u * 34.4, z = 4.8 + lift(x) + height(u);
      grp(() => tube(bez([x - 0.6, -3.8, z - 0.8], [x + 0.4, 0, z + 1.6], [x + 1.4, 3.8, z - 0.8]), 0.8, SOLE, 10, 6), 0.3);
    }
    for (const d of [-1, 1]) {
      grp(() => tube(bez([-1, 0, 15.5], [1 + d * 2, d * 6, 17.5], [4 + d * 2, d * 4.5, 10.5]), 0.75, SOLE, 10, 6), 0.3);
    }
  }

  function scene(f, T) {
    const p = f % 24;
    const hopA = p < 12 ? 6.5 * Math.sin(p / 12 * Math.PI) : 0;
    const hopB = p >= 12 ? 6.5 * Math.sin((p - 12) / 12 * Math.PI) : 0;
    at([-2, -12, hopA], [0, -hopA * 0.022, -0.06], () => shoe(T));
    at([3, 11, hopB], [0, -hopB * 0.022, -0.06], () => shoe(T));
    // 着地の小さな砂ぼこり
    const puff = (x, y, k) => {
      const c = rgb("#c6cce2"), e = rgb("#5e5878"), d = 1 + k;
      blot(x - d, y - (k >> 1), [[0, 0, c], [-1, 0, c], [1, 0, c], [0, -1, WHITE]], e);
      blot(x + d + 3, y + 1 - k, [[0, 0, c]], e);
    };
    if (p >= 12 && p < 16) puff(52, 63, p - 12);
    if (p < 4) puff(12, 60, p);
    spark(f, 4, 66, 23);
    spark(f, 28, 12, 27);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_blue_sneakers_iso;
},
function(){
const cloth_wool_gloves_iso = (() => {
  // 灰色の毛糸手袋　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 59;
  const GRAY = ramp("#30324c #5e617c #8689a4 #abaec6 #cdd0e2 #eff1fb");
  const RED = ramp("#520a1c #8a1228 #b21a2e #d42c36 #ee4c44 #ff9074");
  const SNOW = ramp("#6a6488 #a49cbc #c4bcd4 #e4deea #fbf8fc #ffffff");

  // d = -1 は左手、1 は右手。親指は内側
  function glove(d, f, T) {
    const ph = d > 0 ? Math.PI : 0;
    const knit = (x, y, z) => {
      tone = (Math.floor(x + 40) + Math.floor(z * 0.8)) % 3 === 0 ? -1 : 0;
      return GRAY;
    };
    // 手首の赤白ボーダーリブ
    grp(() => loft(v => [0, 0, v * 12, 6.8 - v * 0.4, 4.2, 3], (x, y, z) => {
      const rib = Math.floor((x + y) / 1.7 + 40) % 2;
      tone = rib ? 0 : -1;
      if ((z > 3 && z < 5.6) || (z > 8 && z < 10.6)) return RED;
      return SNOW;
    }, 28, 14, false, false), 0.5);
    grp(() => {
      // 手のひら
      loft(v => {
        const k = v < 0.8 ? 0 : (v - 0.8) / 0.2;
        return [0, 0, 11 + v * 16, 7 + Math.sin(v * 2) * 1.5 - k * k * 1.2, 4 - k * 1.6, 3.2];
      }, (x, y, z) => {
        if (y > 2.6) {
          const q = Math.abs(x) + Math.abs(z - 19);
          if (q < 1.5) return RED;
          if (q > 3 && q < 4.6) return SNOW;
        }
        return knit(x, y, z);
      }, 30, 12);
      // 親指
      grp(() => tube(bez([-d * 5.5, 0.5, 14], [-d * 9.8, 1.5, 17], [-d * 10.4, 2, 24 + 0.8 * Math.sin(T * 2 + ph)]), t => 3.1 - t * 0.8, knit, 12, 12), 2);
    });
    // 四本の指がバイバイと揺れる
    const lens = d < 0 ? [9, 12, 13, 10.5] : [10.5, 13, 12, 9];
    lens.forEach((len, i) => {
      const x = -5.4 + i * 3.6;
      const wag = 1.7 * Math.sin(T * 4 + i * 0.9 + ph);
      grp(() => tube(bez([x, 0, 25], [x + (i - 1.5) * 0.5, 0.5, 25 + len * 0.55], [x + (i - 1.5) * 0.8 + wag, 0.5 + Math.abs(wag) * 0.3, 25 + len]),
        t => 2.05 - t * 0.3, knit, 12, 10), 0.5);
    });
  }

  function scene(f, T) {
    for (const d of [-1, 1]) {
      const bob = 0.8 * Math.sin(T * 2 + (d > 0 ? Math.PI : 0));
      at([d * 8.6, -d * 8.6, bob], [0, d * 0.07 * Math.sin(T * 2) + d * 0.05, -0.3], () => glove(d, f, T));
    }
    spark(f, 10, 40, 16);
    spark(f, 33, 40, 62);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_wool_gloves_iso;
},
function(){
const cloth_beret_red_iso = (() => {
  // 赤いベレー帽　12fps・48コマ（2:1アイソメ立体）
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

  const OX = 40, OY = 49;
  const RED = ramp("#4e0a1c #84122a #ae1c30 #d22e36 #ee4c44 #ff8a6c");
  const BAND = ramp("#2e0612 #500a1c #6e1026 #8c182e #aa2438 #cc4650");

  function scene(f, T) {
    const tilt = -0.2 + 0.09 * Math.sin(T), sway = 1.4 * Math.sin(T), bob = 1.1 * Math.sin(T * 2);
    const felt = (x, y, z) => {
      const n = Math.sin(Math.floor(x * 0.9) * 12.9898 + Math.floor(y * 0.9) * 78.233 + Math.floor(z) * 37.7) * 43758.5453;
      tone = n - Math.floor(n) < 0.07 ? -1 : 0;
      return RED;
    };
    at([sway, 0, bob], [0.04, tilt, 0], () => {
      // かぶり口のリボン帯
      grp(() => loft(v => [3, -1, -4.5 + v * 7, 14.5 + v * 1.5, 14.5 + v * 1.5, 2], (x, y, z) => {
        tone = Math.floor(Math.atan2(y + 1, x - 3) * 11 + 40) % 2 ? 0 : -1;
        return BAND;
      }, 40, 2, false, true), 0.5);
      // ふくらんだフェルトの本体
      grp(() => {
        surf((u, v) => {
          const a = u * TAU, b = -0.85 + v * (Math.PI / 2 + 0.85);
          const r = 22.5 * Math.pow(Math.max(0, Math.cos(b)), 0.85);
          return [(1 - v) * 1.5 - v * 2.5 + Math.cos(a) * r, Math.sin(a) * r, 8 + 10 * Math.sin(b)];
        }, 48, 18, felt);
        surf((u, v) => {
          const a = u * TAU, r = 22.5 * Math.pow(Math.cos(-0.85), 0.85) * (1 - v) + 15 * v;
          return [1.5 * (1 - v) + 3 * v + Math.cos(a) * r, Math.sin(a) * r - v, 8 + 9.5 * Math.sin(-0.85) + v * 0.8];
        }, 48, 2, () => { tone = -1; return RED; });
      }, 1);
      // てっぺんのちょぼ
      const wob = 1.6 * Math.sin(T * 2 - 1);
      grp(() => tube(bez([-2.5, 0, 17.3], [-2.5, 0, 20.5], [-2.5 + wob, -0.5, 23]), t => 1.5 + t * t * 1.2, felt, 10, 10), 0.5);
      line3([-2.5, 8, 16], [-2.5, 2.5, 17], RED[2], 3);
    });
    spark(f, 8, 15, 23);
    spark(f, 28, 61, 50);
    spark(f, 39, 64, 18);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cloth_beret_red_iso;
}
]);
