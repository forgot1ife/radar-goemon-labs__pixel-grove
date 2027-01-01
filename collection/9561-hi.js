window.pixelBatch("9561-hi",[
function(){
const terr_frozen_lake_hi = (() => {
  // 凍った氷の湖　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const SNOW = R("7f9cc8 9fbade bdd4ee d6e7f8 e9f4fd f8fcff ffffff");
  const ICE = R("1f558c 2a6ea6 3a8ac0 52a6d4 70c0e4 94d8ee bcecf8 e0f9fd");
  const ROCK = R("1f2444 2d355c 414e78 5a6c96 7990b4 9cb4d0");
  const PINE = R("12323c 184a4c 22665c 33866c 4ea47c");
  const BARK = R("3a2030 5c3430 80503a a87048");

  function topD(x, y) {
    const a = Math.atan2(y - 76, x - 82);
    return Math.hypot((x - 82) / 69, (y - 76) / 45) + Math.sin(a * 5 + 1) * 0.022 + Math.sin(a * 11) * 0.012;
  }
  function lakeD(x, y) {
    const a = Math.atan2(y - 82, x - 84);
    return Math.hypot((x - 84) / 47, (y - 82) / 27) + Math.sin(a * 3 + 0.7) * 0.07 + Math.sin(a * 7 + 2) * 0.03;
  }
  const lake = [];

  function pine(bx, by, h) {
    part(() => {
      capsule(bx, by - 8, bx, by, 2.4, 3, BARK);
      for (let k = 0; k < 4; k++) {
        const top = by - h + k * h * 0.19, bot = by - h * 0.62 + k * h * 0.19 + 6;
        const w = h * 0.13 + k * h * 0.065;
        part(() => {
          for (let y = Math.round(top); y <= bot; y++) {
            const q = (y - top) / (bot - top), half = w * Math.pow(q, 0.85);
            for (let x = Math.round(bx - half); x <= bx + half; x++) {
              const u = (x - bx) / (w + 1);
              const jag = q > 0.8 && ((x - bx + 40) % 4 === 0);
              if (jag && y >= bot - 1) continue;
              const snowy = q < 0.34 + noise(x * 0.35, k * 9) * 0.3 - u * 0.1;
              px(x, y, snowy ? tone(SNOW, 0.82 - u * 0.45, x, y) : tone(PINE, 0.55 - u * 0.5 - q * 0.15 + (noise(x * 0.8, y * 0.5) - 0.5) * 0.5, x, y));
            }
          }
        }, "#14283a");
      }
    }, "#14283a");
  }
  function boulder(cx, cy, rx, ry) {
    part(() => {
      ell(cx, cy, rx, ry, (x, y) => {
        const c = cell(x + cx, y, 7, 6);
        const l = 0.55 - (x - cx) / rx * 0.3 - (y - cy) / ry * 0.35 + (c.id - 0.5) * 0.3 - (c.g < 0.8 ? 0.22 : 0);
        return tone(ROCK, l, x, y);
      });
      ell(cx - 1, cy - ry * 0.55, rx * 0.82, ry * 0.52, ball(cx - 2, cy - ry * 0.7, rx, ry * 0.8, SNOW));
    }, "#1d2444");
  }

  const base = snap(() => {
    part(() => {
      slab((x, y) => topD(x, y) <= 1, x => 23 + Math.round(Math.sin(x * 0.17) * 3 + Math.sin(x * 0.43 + 1) * 2),
        (x, y, d) => {
          const lip = 5 + Math.round(noise(x * 0.14, 3) * 6 + Math.sin(x * 0.5) * 1.2);
          if (d <= lip) return tone(SNOW, 0.6 - (x - 70) * 0.003 - d * 0.04 + (d === 1 ? 0.3 : 0), x, y);
          const c = cell(x, y, 13, 9);
          let l = 0.62 - (x - 50) * 0.0028 - (d - lip) * 0.012 + (c.id - 0.5) * 0.34 - c.u * 0.16 - c.v * 0.3;
          if (c.g < 1) l -= 0.28;
          if (d <= lip + 2) l -= 0.3;
          return tone(ROCK, l, x, y);
        },
        (x, y) => {
          const n = noise(x * 0.075, y * 0.11), m = noise(x * 0.075 - 0.35, y * 0.11 - 0.45);
          let l = 0.72 + (n - m) * 1.1 - (x - 82) * 0.0016 - (y - 76) * 0.0018;
          if (topD(x, y + 3) > 1) l += 0.2;
          if (hash(x, y) > 0.985) l += 0.3;
          return tone(SNOW, l, x, y);
        });
    }, "#1d2444");

    for (let y = 48; y <= 116; y++) {
      for (let x = 28; x <= 140; x++) {
        const d = lakeD(x, y);
        if (d > 1.09) continue;
        if (d > 1) {
          px(x, y, tone(SNOW, y < 82 ? 0.93 : 0.45 + (x < 84 ? 0.1 : 0), x, y));
          continue;
        }
        if (lakeD(x, y - 5) > 1) {
          const c = cell(x, y, 8, 7);
          px(x, y, lakeD(x, y - 2) > 1 ? tone(SNOW, 0.5, x, y) : tone(SNOW, 0.18 + c.id * 0.25 - (c.g < 0.7 ? 0.16 : 0), x, y));
          continue;
        }
        const depth = 1 - d;
        let l = 0.66 - depth * 0.34 - (x - 84) * 0.0026 - (y - 82) * 0.003 + (noise(x * 0.06, y * 0.13) - 0.5) * 0.42;
        if (lakeD(x, y - 8) > 1) l -= 0.34;
        else if (d > 0.9) l += 0.16;
        const shade = noise(x * 0.11 + 30, y * 0.16 + 7);
        if (shade > 0.68 && depth > 0.15) l -= (shade - 0.68) * 1.5;
        const streak = x * 0.72 + y;
        if ((streak > 112 && streak < 119) || (streak > 123 && streak < 126)) l += 0.22;
        if ((streak > 168 && streak < 173)) l += 0.16;
        px(x, y, tone(ICE, l, x, y, 0.85));
        lake.push(y * N + x);
      }
    }
    for (let y = 48; y <= 116; y++) for (let x = 28; x <= 140; x++) {
      if (lakeD(x, y) <= 1 && (lakeD(x - 1.5, y) > 1 || lakeD(x + 1.5, y) > 1 || lakeD(x, y + 1.5) > 1 || lakeD(x, y - 1.5) > 1)) px(x, y, "#1d4a7c");
    }
    const cracks = [
      [[62, 84], [70, 87], [76, 83], [85, 86], [93, 80], [101, 82], [112, 76]],
      [[76, 83], [73, 76], [78, 70], [75, 66]],
      [[85, 86], [88, 94], [84, 99], [89, 104]],
      [[93, 80], [96, 72], [105, 68], [108, 64]],
      [[101, 82], [106, 90], [116, 92], [121, 97]],
      [[70, 87], [62, 94], [53, 93]],
      [[88, 94], [99, 97], [103, 103]]
    ];
    for (const c of cracks) {
      for (let i = 1; i < c.length; i++) {
        const [a, b] = [c[i - 1], c[i]];
        line(a[0], a[1] + 1, b[0], b[1] + 1, "#2a6a9e");
        line(a[0], a[1], b[0], b[1], "#e8fcff");
      }
    }
    for (const [bx, by, r] of [[58, 76, 2], [63, 73, 1], [108, 96, 2], [113, 93, 1], [97, 66, 1], [70, 100, 1]]) {
      ell(bx, by, r, r, "#bcecf8"); px(bx - r, by - r, "#ffffff"); px(bx + r, by + r, "#2a6ea6");
    }

    boulder(31, 94, 10, 7);
    boulder(43, 101, 6, 4);
    boulder(134, 71, 9, 7);
    for (const [gx, gy] of [[125, 105], [46, 63], [116, 110], [36, 79]]) {
      for (const [dx, h, s] of [[-3, 7, -2], [0, 11, 0], [3, 8, 3], [5, 5, 3]]) {
        line(gx + dx, gy, gx + dx + s, gy - h, "#7a5a50");
        px(gx + dx + s, gy - h, "#ffffff");
      }
      ell(gx + 1, gy + 1, 7, 2, (x, y) => tone(SNOW, 0.7, x, y));
    }
    pine(33, 67, 36);
    pine(50, 53, 38);
    pine(118, 53, 30);
    pine(133, 61, 22);
    for (const [mx, my, rx] of [[68, 46, 9], [97, 40, 7], [63, 117, 8], [101, 116, 10]]) {
      ell(mx, my, rx, rx * 0.34, ball(mx, my - 2, rx + 2, rx * 0.5, SNOW));
    }
    for (const [ix, iy, h] of [[24, 101, 9], [30, 107, 6], [55, 122, 12], [61, 123, 7], [92, 126, 10], [98, 125, 5], [128, 114, 11], [135, 109, 6]]) {
      let y = iy - 8;
      while (y < 150 && topD(ix, y) <= 1) y++;
      part(() => {
        for (let j = 0; j < h + 4; j++) {
          const w = Math.max(0, Math.round(2.4 * (1 - j / (h + 4))));
          for (let k = -w; k <= w; k++) px(ix + k, y + 4 + j, k < 0 ? SNOW[6] : k === 0 ? ICE[6] : ICE[4]);
        }
      }, "#35548a");
    }
  });

  function draw(t) {
    cur.set(base);
    const sweep = 40 + t * 4.4;
    for (const i of lake) {
      const x = i % N, y = i / N | 0, d = x + y * 0.8 - sweep;
      if (d > 0 && d < 11) cur[i] = mix(cur[i], 0xffffffff, d > 3 && d < 8 ? 0.72 : bayer(x, y) < 0.6 ? 0.45 : 0.2);
      else if (d > 15 && d < 18) cur[i] = mix(cur[i], 0xffffffff, 0.45);
    }
    twinkle(t, 2, 70, 74, 4, "#ffffff", "#bcecf8");
    twinkle(t, 14, 109, 85, 3, "#ffffff", "#bcecf8");
    twinkle(t, 26, 90, 99, 4, "#ffffff", "#bcecf8");
    twinkle(t, 36, 66, 45, 3, "#ffffff", "#9fbade");
    twinkle(t, 42, 135, 62, 3, "#ffffff", "#9fbade");
    twinkle(t, 20, 44, 36, 3, "#ffffff", "#9fbade");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_frozen_lake_hi;
},
function(){
const terr_flower_meadow_hi = (() => {
  // お花畑の草原　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const GRASS = R("1f5a2e 2c7430 3c9036 52aa3a 6ec240 8ed84a b2ea62");
  const SOIL = R("2e1620 4a2420 6a3524 8c4c2a b06a36 cc8a48");
  const PEB = R("5a3c3c 866458 b09484 d8c0a8");
  const EDGE = "#2b1a30";

  function topD(x, y) {
    const a = Math.atan2(y - 88, x - 82);
    return Math.hypot((x - 82) / 69, (y - 88) / 44) + Math.sin(a * 6 + 2) * 0.016 + Math.sin(a * 13) * 0.01;
  }
  const base = snap(() => {
    part(() => {
      slab((x, y) => topD(x, y) <= 1, x => 22 + Math.round(Math.sin(x * 0.13 + 2) * 3 + Math.sin(x * 0.47) * 1.5),
        (x, y, d) => {
          const lip = 3 + Math.round(hash(x >> 1, 7) * 5 + Math.sin(x * 0.29) * 1.5);
          if (d <= lip) return tone(GRASS, 0.56 - (x - 70) * 0.0028 - d * 0.045 + (d <= 1 ? 0.22 : 0), x, y);
          let l = 0.66 - (x - 40) * 0.0022 - (d - lip) * 0.017 + (noise(x * 0.16, y * 0.28) - 0.5) * 0.34;
          if (d <= lip + 2) l -= 0.3;
          if (noise(x * 0.07 + 9, y * 0.42) > 0.7) l -= 0.15;
          const c = cell(x, y, 11, 8);
          if (c.id > 0.76 && c.g > 2.6 && d > lip + 3) return tone(PEB, 0.55 - c.u * 0.7 - c.v * 0.9, x, y);
          return tone(SOIL, l, x, y);
        },
        (x, y) => {
          let l = 0.6 + (noise(x * 0.06, y * 0.1) - 0.5) * 0.55 - (x - 82) * 0.0016 - (y - 88) * 0.0016;
          l += (noise(x * 0.7, y * 0.3) - 0.5) * 0.22;
          if (topD(x, y + 2.5) > 1) l += 0.22;
          return tone(GRASS, l, x, y);
        });
    }, EDGE);
    for (let i = 0; i < 210; i++) {
      const x = 16 + hash(i, 1) * 132, y = 48 + hash(2, i) * 82;
      if (topD(x, y) > 0.95) continue;
      const lit = hash(i, 9) > 0.42;
      line(x, y, x - 1, y - 3, lit ? GRASS[6] : GRASS[1]);
      line(x + 1, y, x + 3, y - 2, lit ? GRASS[5] : GRASS[2]);
    }
  });

  const KINDS = [
    { p: R("8e1430 d22c3c f4584c ff9482"), c: "#ffe268", d: "#c8801c" },
    { p: R("b87210 f0ac18 ffd834 fff48c"), c: "#f8802c", d: "#a84418" },
    { p: R("9ca0cc d0d4ee f4f6ff ffffff"), c: "#ffd030", d: "#c07c14" },
    { p: R("b0386c ec689c ff96c0 ffc8e0"), c: "#fff0a0", d: "#c88428" }
  ];
  function blossom(k, size) {
    const K = KINDS[k];
    return bake(() => {
      const x = 82, y = 80;
      line(x, y, x, y + (size > 1 ? 7 : 5), GRASS[1]);
      px(x - 1, y + 4, GRASS[4]); px(x - 2, y + 3, GRASS[5]); px(x + 1, y + 5, GRASS[3]);
      part(() => {
        if (size > 1) {
          for (let n = 0; n < 5; n++) {
            const a = n * TAU / 5 - Math.PI / 2, cx = x + Math.cos(a) * 3.3, cy = y + Math.sin(a) * 2.7;
            ell(cx, cy, 2.4, 2.1, ball(cx - 0.4, cy - 0.6, 3.4, 3.2, K.p));
          }
          ell(x, y, 1.6, 1.4, K.c);
          px(x + 1, y + 1, K.d); px(x, y + 1, K.d); px(x - 1, y - 1, "#ffffff");
        } else {
          for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
            ell(x + dx, y + dy, 1.4, 1.4, ball(x + dx - 0.3, y + dy - 0.5, 2.2, 2.2, K.p));
          }
          rect(x - 1, y - 1, 2, 2, K.c); px(x, y, K.d);
        }
      }, mix(K.p[0], rgb("#2b1a30"), 0.45));
    }, null);
  }
  const blooms = [];
  for (let k = 0; k < 4; k++) blooms.push([blossom(k, 1), blossom(k, 2)]);

  const flowers = [];
  {
    let n = 0;
    for (let row = 0; row < 10; row++) {
      for (let c = 0; c < 12; c++) {
        const x = Math.round(18 + c * 11.4 + (row % 2) * 5.5 + (hash(c, row) - 0.5) * 6);
        const y = Math.round(49 + row * 8.3 + (hash(row + 31, c) - 0.5) * 5);
        if (topD(x, y + 4) > 0.95) continue;
        const k = Math.floor(hash(c * 7 + 3, row * 5 + 1) * 4);
        const big = hash(c + 50, row + 60) + row * 0.035 > 0.66 ? 1 : 0;
        flowers.push({ x, y, k, big, n: n++ });
      }
    }
    flowers.sort((a, b) => a.y - b.y);
  }

  function butterfly(x, y, open, wing) {
    part(() => {
      const w = open ? 6 : 3;
      for (const s of [-1, 1]) {
        ell(x + s * (w * 0.6 + 1), y - 2, w * 0.66, 3.4, ball(x + s * w * 0.6, y - 3, w, 4.5, wing));
        ell(x + s * (w * 0.45 + 1), y + 3, w * 0.45, 2.4, ball(x + s * w * 0.4, y + 2, w * 0.7, 3, wing));
        px(x + s * (w - 1), y - 2, "#ffffff");
      }
      line(x, y - 3, x, y + 4, "#3a2440", 2);
      px(x - 1, y - 5, "#3a2440"); px(x - 2, y - 6, "#3a2440"); px(x + 2, y - 5, "#3a2440"); px(x + 3, y - 6, "#3a2440");
    }, "#2b1a30");
  }
  const WA = R("2c5cc0 3c8cf0 70c0ff c8ecff"), WB = R("c05a10 f08820 ffb838 ffe490");

  function draw(t) {
    cur.set(base);
    const a = t * TAU / T;
    for (const f of flowers) {
      const w = Math.sin(a * 2 - f.x * 0.075 - f.y * 0.03);
      stamp(blooms[f.k][f.big], f.x - 82 + Math.round(w * 2.1), f.y - 80 + (w > 0.75 ? 1 : 0));
    }
    butterfly(Math.round(46 + Math.sin(a) * 13), Math.round(40 + Math.sin(a * 2) * 7), t % 6 < 3, WA);
    butterfly(Math.round(120 - Math.sin(a + 1.3) * 11), Math.round(34 + Math.cos(a * 2) * 6), (t + 3) % 6 < 3, WB);
    twinkle(t, 6, 34, 78, 3);
    twinkle(t, 22, 104, 62, 3);
    twinkle(t, 37, 130, 102, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_flower_meadow_hi;
},
function(){
const terr_wooden_fence_farm_hi = (() => {
  // 牧場の柵と草地　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const GRASS = R("2a6430 3a8034 4e9c38 68b43e 86ca48 a8de58 caee74");
  const SOIL = R("2a1420 452220 63331f 854a27 a96832 c68a44");
  const WOOD = R("70648c 9c94b4 c4c0d8 e4e2f0 f8f8fc ffffff");
  const HAY = R("6e3c14 96601a bc8622 dcac30 f2cc4c fce478 fff6b4");
  const RED = R("781c2c aa2e34 d84c40 f47c58");
  const EDGE = "#2b1a30";

  function topD(x, y) {
    const a = Math.atan2(y - 90, x - 82);
    return Math.hypot((x - 82) / 70, (y - 90) / 43) + Math.sin(a * 4 + 1) * 0.012 + Math.sin(a * 11) * 0.008;
  }

  function post(x, y, h) {
    part(() => {
      for (let j = 0; j < h; j++) {
        rect(x - 3, y - j, 2, 1, WOOD[j < 3 ? 3 : 5]);
        rect(x - 1, y - j, 2, 1, WOOD[j < 3 ? 2 : 4]);
        rect(x + 1, y - j, 2, 1, WOOD[j < 3 ? 1 : 2]);
        if (hash(x + j, j) > 0.82) px(x - 1 + (j & 1), y - j, WOOD[3]);
      }
      rect(x - 2, y - h, 4, 1, WOOD[5]); rect(x - 1, y - h - 1, 2, 1, WOOD[4]);
      px(x, y - h + 5, WOOD[0]); px(x, y - h + 12, WOOD[0]);
    }, "#3c2c54");
    ell(x, y + 1, 4, 1.4, GRASS[1]);
  }
  function rail(ax, ay, bx, by) {
    part(() => {
      for (const lift of [7, 15]) {
        const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
        for (let i = 0; i <= n; i++) {
          const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n) - lift;
          px(x, y - 2, WOOD[5]); px(x, y - 1, WOOD[4]); px(x, y, WOOD[2]); px(x, y + 1, WOOD[1]);
        }
      }
    }, "#3c2c54");
  }
  function fence(pts, h) {
    for (let i = 1; i < pts.length; i++) rail(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    for (const [x, y] of pts) post(x, y, h);
  }
  const on = (deg, s = 0.9) => [Math.round(82 + Math.cos(deg * Math.PI / 180) * 70 * s), Math.round(90 + Math.sin(deg * Math.PI / 180) * 43 * s)];

  function bale(cx, cy, len, r) {
    ell(cx + 4, cy + r - 1, len * 0.72, 4, GRASS[1]);
    part(() => {
      const rx = r * 0.55;
      for (let y = cy - r; y <= cy + r; y++) {
        const v = (y - cy) / r, s = Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.round(cx - len / 2 - rx * s); x <= cx + len / 2 + rx * s; x++) {
          let l = 0.6 - v * 0.34 + (noise(x * 0.14, y * 0.95) - 0.5) * 0.55;
          if (hash(x >> 2, y) > 0.86) l += 0.22;
          if (v > 0.7) l -= 0.14;
          px(x, y, tone(HAY, l, x, y));
        }
      }
      for (const bx of [cx - 1, cx + len / 2 - 5]) {
        for (let y = cy - r; y <= cy + r; y++) {
          const off = Math.round(Math.sqrt(Math.max(0, 1 - ((y - cy) / r) ** 2)) * 3);
          px(bx + off, y, RED[2]); px(bx + off + 1, y, RED[1]);
        }
      }
    }, "#4a2410");
    part(() => {
      const ex = cx - len / 2;
      ell(ex, cy, r * 0.55, r, (x, y) => {
        const u = (x - ex) / (r * 0.55), v = (y - cy) / r;
        const d = Math.hypot(u, v), a = Math.atan2(v, u);
        const s = (d * 3.3 - a / TAU + 4) % 1;
        return tone(HAY, 0.74 - v * 0.18 - u * 0.1 - (s < 0.24 ? 0.3 : 0) - (d > 0.86 ? 0.14 : 0) + (noise(x * 0.9, y * 0.9) - 0.5) * 0.3, x, y);
      });
    }, "#4a2410");
    for (const [dx, dy, ex, ey] of [[-9, -r + 2, -13, -r - 1], [6, -r, 9, -r - 4], [13, -r + 1, 17, -r - 2], [-2, r - 1, -6, r + 2], [15, r - 3, 20, r - 2]]) {
      line(cx + dx, cy + dy, cx + ex, cy + ey, HAY[5]);
    }
  }

  const base = snap(() => {
    part(() => {
      slab((x, y) => topD(x, y) <= 1, x => 20 + Math.round(Math.sin(x * 0.19) * 2.4 + Math.sin(x * 0.53 + 1) * 1.4),
        (x, y, d) => {
          const lip = 3 + Math.round(hash(x >> 1, 3) * 4);
          if (d <= lip) return tone(GRASS, 0.58 - (x - 70) * 0.0028 - d * 0.05 + (d <= 1 ? 0.2 : 0), x, y);
          const c = cell(x, y, 12, 8);
          let l = 0.62 - (x - 40) * 0.0022 - (d - lip) * 0.018 + (c.id - 0.5) * 0.3 - (c.g < 0.9 ? 0.2 : 0) - c.v * 0.18;
          if (d <= lip + 2) l -= 0.28;
          return tone(SOIL, l, x, y);
        },
        (x, y) => {
          const stripe = Math.sin((x - y * 1.3) * 0.2) * 0.07;
          let l = 0.66 + stripe + (noise(x * 0.07, y * 0.12) - 0.5) * 0.4 - (x - 82) * 0.0015 - (y - 90) * 0.0017;
          l += (noise(x * 0.75, y * 0.34) - 0.5) * 0.2;
          if (topD(x, y + 2.5) > 1) l += 0.2;
          if (Math.hypot((x - 80) / 13, (y - 124) / 24) < 1 && noise(x * 0.2, y * 0.2) > 0.3) return tone(SOIL, 0.92 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.3, x, y);
          return tone(GRASS, l, x, y);
        });
    }, EDGE);
    for (let i = 0; i < 120; i++) {
      const x = 18 + hash(i, 4) * 128, y = 52 + hash(5, i) * 78;
      if (topD(x, y) > 0.94 || Math.abs(x - 80) < 14 && y > 104) continue;
      line(x, y, x - 1, y - 3, GRASS[6]); line(x + 2, y, x + 3, y - 2, GRASS[2]);
    }
    for (const [x, y] of [[40, 92], [47, 104], [62, 70], [126, 108], [140, 84], [31, 80], [96, 112], [52, 120]]) {
      px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#d0d4ee"); px(x, y, "#ffd030");
    }
    const back = [];
    for (let a = 186; a <= 354; a += 21) back.push(on(a));
    fence(back, 21);
    fence([on(186), on(161), on(138)], 21);
    fence([on(354), on(19), on(42)], 21);
    bale(108, 88, 30, 15);
    part(() => {
      for (let y = 88; y <= 101; y++) {
        const w = 8 - Math.floor((y - 88) / 6);
        for (let x = 52 - w; x <= 52 + w; x++) px(x, y, tone(R("5c2c1c 824226 a86032 c88448 e4a862"), 0.62 - (x - 52) * 0.045 + ((x + 40) % 4 === 0 ? -0.22 : 0), x, y));
      }
      rect(44, 91, 17, 2, "#8c94b0"); rect(46, 98, 13, 2, "#8c94b0"); rect(44, 91, 8, 1, "#d0d8ec");
      ell(52, 88, 8, 2.4, "#3a80c0"); rect(48, 87, 5, 1, "#a8e4f8");
    }, "#3a1c1c");
  });

  const front = bake(() => {
    fence([on(138), on(108)], 20);
    fence([on(72), on(42)], 20);
  }, null);

  const tufts = [-2, -1, 0, 1, 2].map(s => bake(() => {
    const x = 82, y = 82;
    for (const [dx, h, k, c] of [[-4, 6, -2, 3], [-1, 10, 0, 5], [2, 8, 2, 4], [4, 5, 3, 3], [-2, 7, -1, 6]]) {
      line(x + dx, y, x + dx + k + s, y - h, GRASS[c]);
    }
    rect(x - 4, y, 9, 2, GRASS[2]);
    px(x - 1 + s, y - 11, HAY[4]); px(x + 4 + s, y - 8, HAY[5]);
  }, "#1f4a2c"));
  const spots = [[30, 96], [58, 66], [86, 66], [136, 98], [68, 108], [120, 116], [36, 112], [100, 130], [62, 128]];

  function draw(t) {
    cur.set(base);
    const a = t * TAU / T;
    for (let i = 0; i < spots.length; i++) {
      const [x, y] = spots[i];
      stamp(tufts[2 + Math.round(Math.sin(a * 2 - x * 0.06 - i * 0.3) * 2)], x - 82, y - 82);
    }
    stamp(front);
    const sweep = 78 + t * 2.2;
    for (let y = 73; y <= 103; y++) {
      const x = Math.round(sweep - (y - 73) * 0.45);
      if (x > 88 && x < 126) { tint(x, y, "#fffbe0", 0.65); tint(x + 1, y, "#fffbe0", 0.65); tint(x + 2, y, "#fffbe0", 0.35); }
    }
    twinkle(t, 4, 112, 76, 4);
    twinkle(t, 20, 98, 84, 3);
    twinkle(t, 34, 124, 92, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_wooden_fence_farm_hi;
},
function(){
const terr_island_palm_hi = (() => {
  // ヤシの木の小島　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const SEA = R("17458c 1e5aa8 2674c0 3092d2 40aedc 5cc8e2 88e0e8 b8f2ee");
  const SAND = R("8c5430 b4763c d29a50 e8bc6c f6da8e fdeeb6 fff8d8");
  const TRUNK = R("3a1c24 603224 885028 ae7234 d09c50 e8c074");
  const LEAF = R("123e30 1a5a32 267834 389838 58b83c 86d446 baea60");
  const CHEST = R("3a1820 642a24 8c4228 b4622e d88c40");
  const GOLD = R("8a5410 c08a1c ecbc34 ffe468 fff8b8");

  const inSea = (x, y) => Math.hypot((x - 82) / 70, (y - 110) / 30) <= 1;
  const island = (x, y) => Math.hypot((x - 82) / 43, (y - 110) / 18) + Math.sin(Math.atan2(y - 110, x - 82) * 5) * 0.025;

  const base = snap(() => {
    part(() => {
      slab(inSea, x => 11 + Math.round(Math.sin(x * 0.12) * 2 + Math.sin(x * 0.31) * 1),
        (x, y, d) => tone(SEA, 0.42 - d * 0.022 - (x - 80) * 0.0018 + (noise(x * 0.3, y * 0.12) - 0.5) * 0.22 + (d <= 2 ? 0.34 : 0), x, y),
        (x, y) => {
          const near = clamp(1.9 - island(x, y), 0, 0.8);
          let l = 0.36 + near * 0.55 - (x - 82) * 0.0012 + (noise(x * 0.09, y * 0.28) - 0.5) * 0.3;
          if (noise(x * 0.16, y * 0.55) > 0.7) l += 0.14;
          return tone(SEA, l, x, y);
        });
    }, "#12305c");

    for (let y = 84; y <= 130; y++) {
      for (let x = 34; x <= 130; x++) {
        const d = island(x, y);
        const dome = Math.hypot((x - 82) / 39, (y - 104) / 17);
        if (d <= 1.0 || dome <= 1) {
          let l = 0.62 - (x - 82) * 0.0046 - (y - 104) * 0.012 + (noise(x * 0.2, y * 0.3) - 0.5) * 0.2;
          if (hash(x, y) > 0.94) l += 0.2;
          if (hash(y, x) > 0.95) l -= 0.18;
          if (d > 0.88 && y > 108) l = 0.22 - (x - 82) * 0.002;
          px(x, y, tone(SAND, l, x, y));
        } else if (d <= 1.07) px(x, y, "#c8fbf4");
      }
    }
    for (const [x, y] of [[58, 112], [64, 118], [104, 119], [112, 112], [90, 122]]) ell(x, y, 3, 1.2, SAND[2]);

    part(() => {
      const x = 108, y = 112;
      for (let n = 0; n < 5; n++) {
        const a = n * TAU / 5 - 1.5;
        capsule(x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 5.4, 2.2, 0.8, R("a83c20 d8602c f88c40 ffc070"));
      }
      px(x, y, "#ffe0a0"); px(x - 2, y - 2, "#ffe0a0");
    }, "#6a2018");
    part(() => {
      ell(72, 120, 5, 3.4, ball(71, 119, 6, 4.4, R("b07894 e0a8b4 ffd4d4 fff4ee")));
      for (let k = -2; k <= 2; k++) line(72, 123, 72 + k * 2, 117, "#c08898");
    }, "#6a3c50");

    ell(56, 112, 17, 3.5, SAND[1]);
    part(() => {
      rect(43, 99, 25, 13, (x, y) => tone(CHEST, 0.68 - (x - 43) * 0.018 - ((y - 99) % 5 === 4 ? 0.28 : 0) + (noise(x * 0.2, y * 1.3) - 0.5) * 0.3, x, y));
      for (let y = 89; y < 99; y++) {
        const q = (98 - y) / 10, inset = Math.round(q * q * 4);
        for (let x = 43 + inset; x < 68 - inset; x++) px(x, y, tone(CHEST, 0.9 - (98 - y) * -0.02 - (x - 43) * 0.018 - ((y - 89) % 4 === 3 ? 0.3 : 0), x, y));
      }
      for (const bx of [46, 62]) rect(bx, 90, 3, 22, (x, y) => tone(GOLD, 0.66 - (y - 90) * 0.016 - (x - bx) * 0.14, x, y));
      rect(43, 98, 25, 3, (x, y) => tone(GOLD, 0.72 - (x - 43) * 0.018 - (y - 98) * 0.16, x, y));
      rect(52, 98, 7, 7, GOLD[2]); rect(52, 98, 7, 1, GOLD[4]); rect(54, 100, 3, 2, "#3a1820"); rect(55, 102, 1, 2, "#3a1820");
    }, "#2e121c");

    const spine = spline([[88, 108], [93, 95], [94, 80], [89, 65], [84, 52]], 14);
    part(() => {
      for (let i = 1; i < spine.length; i++) {
        const q = i / spine.length, r = 6.4 - q * 2.8 + (i % 7 < 2 ? 1 : 0);
        const [x, y] = spine[i];
        for (let k = Math.round(-r); k <= r; k++) {
          const u = k / (r + 0.5);
          let l = 0.6 - u * 0.42 + (i % 7 < 2 ? 0.16 : i % 7 === 6 ? -0.32 : 0) + (hash(k, i) - 0.5) * 0.12;
          px(x + k, y, tone(TRUNK, l, Math.round(x + k), Math.round(y)));
          px(x + k, y + 1, tone(TRUNK, l - 0.04, Math.round(x + k), Math.round(y) + 1));
        }
      }
    }, "#2a1018");
    for (const [x, y, dx] of [[80, 108, -5], [96, 108, 5], [89, 111, 1]]) {
      line(x + (x < 88 ? 3 : -3), y, x + dx, y - 6, LEAF[4]); line(x + (x < 88 ? 3 : -3), y, x + dx / 2, y - 8, LEAF[5]); line(x + 1, y, x + dx + 2, y - 3, LEAF[2]);
    }
  });

  function frond(cx, cy, pts, sway, shadeBase) {
    const p = spline([[cx, cy], [cx + pts[0], cy + pts[1] + sway * 0.5], [cx + pts[2], cy + pts[3] + sway]], 16);
    part(() => {
      for (let i = 2; i < p.length; i++) {
        const q = i / p.length, [x, y] = p[i], [ax, ay] = p[i - 1];
        const tx = x - ax, ty = y - ay, m = Math.hypot(tx, ty) || 1;
        const len = Math.sin(q * Math.PI * 0.86 + 0.25) * 12;
        if (i % 2) continue;
        for (const s of [-1, 1]) {
          const nx = -ty / m * s, ny = tx / m * s;
          const ex = x + nx * len * 0.7 + tx / m * len * 0.6, ey = y + ny * len * 0.7 + ty / m * len * 0.6 + len * 0.38;
          const lit = shadeBase + (ny < 0 ? 0.2 : -0.08) - q * 0.06;
          const c = LEAF[clamp(Math.round(lit * 6), 1, 6)];
          line(x, y, ex, ey, c);
          line(x + 1, y, ex, ey, c);
          line(x, y + 1, ex, ey, LEAF[clamp(Math.round(lit * 6) - 1, 0, 6)]);
        }
      }
      path(p.slice(0, -3), LEAF[6]);
    }, "#0e2c28");
  }
  const crowns = new Map();
  function crown(s) {
    let c = crowns.get(s);
    if (!c) {
      c = bake(() => {
        const x = 84, y = 50;
        frond(x, y, [-14, -26, -36, -16], s * 0.7, 0.42);
        frond(x, y, [18, -26, 40, -14], -s * 0.5, 0.42);
        frond(x, y, [-30, -12, -55, 14], s, 0.66);
        frond(x, y, [28, -14, 56, 10], s * 0.9, 0.6);
        frond(x, y, [-22, 2, -34, 30], s * 1.1, 0.56);
        frond(x, y, [22, 4, 34, 32], s, 0.5);
        frond(x, y, [1, -28, 14, -30], -s * 0.6, 0.74);
        for (const [dx, dy] of [[-5, 5], [6, 4], [1, 8]]) {
          part(() => ell(x + dx, y + dy, 5, 5.4, ball(x + dx - 1, y + dy - 1, 6, 6.4, TRUNK)), "#2a1018");
          px(x + dx - 2, y + dy - 2, "#fff0c0");
        }
      }, null);
      crowns.set(s, c);
    }
    return c;
  }

  function draw(t) {
    cur.set(base);
    const a = t * TAU / T;
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const rx = 45 + q * 25, ry = 19.5 + q * 11.5;
      for (let i = 0; i < 520; i++) {
        const th = i * TAU / 520;
        const x = Math.round(82 + Math.cos(th) * rx), y = Math.round(110 + q * 1.5 + Math.sin(th) * ry);
        if (!inSea(x, y) || island(x, y) < 1.1 || (x > 40 && x < 70 && y < 112) || (y < 108 && x > 72 && x < 100)) continue;
        if (noise(i * 0.09, k * 7) < 0.34 + q * 0.3) continue;
        px(x, y, q < 0.4 ? "#ffffff" : q < 0.72 ? "#c0f4f4" : "#80d4e8");
        if (q < 0.3) px(x, y + 1, "#88e0e8");
      }
    }
    for (let i = 0; i < 22; i++) {
      const x = 18 + Math.floor(hash(i, 21) * 128), y = 90 + Math.floor(hash(22, i) * 50);
      const k = Math.sin(a * 2 + i * 1.9);
      if (k < 0.2 || !inSea(x, y + 2) || island(x, y) < 1.2) continue;
      const w = k > 0.75 ? 3 : 2;
      for (let j = -w; j <= w; j++) px(x + j, y, Math.abs(j) < 2 ? "#ffffff" : "#a8ecf0");
    }
    stamp(crown(Math.round(Math.sin(a) * 4)));
    twinkle(t, 8, 58, 92, 4);
    twinkle(t, 26, 47, 99, 3);
    twinkle(t, 40, 66, 108, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_island_palm_hi;
},
function(){
const bg_morning_sunrise_hi = (() => {
  // 朝焼けの空と丘　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const SKY = ["#5c60b4", "#7c70c4", "#a67ccc", "#d28cc4", "#f49cb0", "#ffae9c", "#ffc48c", "#ffdc8c", "#fff0b0"].map(rgb);
  const SUN = R("ff9c4c ffb850 ffd45c ffe878 fff6a8 fffde0");
  const FAR = R("7c5890 96689c b07ca4 cc92a8 e8acac");
  const MID = R("3c5c58 4e7458 688c54 8ca850 b8c458 e4dc70");
  const NEAR = R("162c34 1e4038 2a5a3c 3c7840 569444 7cb048 aacc54");
  const CLOUD = R("c884b4 eca0b4 ffc0b0 ffdcbc fff0d4 fffcf0");
  const SX = 80, SY = 93;

  function skyAt(x, y) {
    const k = clamp((y - 17) / 88 * (SKY.length - 1), 0, SKY.length - 1.001);
    const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
    return mix(SKY[i], SKY[i + 1], f);
  }
  const ridgeFar = x => 92 - 13 * Math.max(0, 1 - Math.abs(x - 36) / 34) - 17 * Math.max(0, 1 - Math.abs(x - 134) / 38) - noise(x * 0.14, 2) * 5;
  const ridgeMid = x => 104 + Math.sin(x * 0.052 + 0.6) * 7 + noise(x * 0.09, 5) * 3;
  const ridgeNear = x => 121 + Math.sin(x * 0.038 - 2.1) * 9 + noise(x * 0.12, 9) * 2;

  const sky = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, skyAt);
    for (let i = 0; i < 16; i++) {
      const x = 16 + Math.floor(hash(i, 1) * 132), y = 20 + Math.floor(hash(1, i) * 24);
      px(x, y, "#f0dcff");
    }
    glow(SX, SY, 52, 46, "#fff2b0", 0.8, 5);
    ell(SX, SY, 27, 27, "#ffd488");
    ell(SX, SY, 23, 23, (x, y) => tone(SUN, 1.04 - Math.hypot(x - SX + 7, y - SY + 9) / 40, x, y));
  });
  const rays = [];
  for (let y = 16; y < 112; y++) for (let x = 11; x < 153; x++) {
    const d = Math.hypot(x - SX, y - SY);
    if (M[y * N + x] && d > 27 && d < 92) rays.push(y * N + x, (Math.atan2(y - SY, x - SX) / TAU + 1) * 13 % 1, d);
  }

  function cloudSprite(w) {
    return bake(() => {
      const blobs = [[-w * 0.55, 1, w * 0.45, 3.6], [-w * 0.15, -2, w * 0.45, 6.4], [w * 0.3, -1, w * 0.42, 5], [w * 0.65, 2, w * 0.34, 3]];
      for (const [dx, dy, rx, ry] of blobs) {
        ell(82 + dx, 80 + dy, rx, ry, (x, y) => tone(CLOUD, 0.66 - (y - 80 - dy) / ry * 0.34 - (x - 82 - dx) / rx * 0.08, x, y));
      }
      rect(82 - w * 0.85, 82, w * 1.6, 3, (x, y) => tone(CLOUD, 0.22, x, y));
    }, "#b4689c");
  }
  const puffA = cloudSprite(14), puffB = cloudSprite(21);

  const land = bake(() => {
    clip = M;
    for (let x = 11; x < 153; x++) {
      const f = ridgeFar(x), slope = ridgeFar(x + 3) - ridgeFar(x - 3);
      for (let y = Math.round(f); y < 148; y++) {
        const d = y - f;
        let l = 0.56 + clamp(slope * 0.05 * (x < SX ? -1 : 1), -0.2, 0.22) - d * 0.012 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.2;
        if (d < 2) l = x < SX ? 0.95 - (SX - x) * 0.004 : 0.95 - (x - SX) * 0.004;
        px(x, y, tone(FAR, l, x, y));
      }
    }
    for (let x = 11; x < 153; x++) {
      const f = ridgeMid(x);
      for (let y = Math.round(f); y < 148; y++) {
        const d = y - f;
        const furrow = Math.sin((x + d * 2.4 * (x < SX ? -1 : 1)) * 0.42) * 0.09;
        let l = 0.5 - d * 0.014 + furrow + (noise(x * 0.16, y * 0.22) - 0.5) * 0.24 + Math.max(0, 1 - Math.abs(x - SX) / 60) * 0.22;
        if (d < 1.6) l = 0.92 - Math.abs(x - SX) * 0.003;
        px(x, y, tone(MID, l, x, y));
      }
    }
    for (let i = 0; i < 15; i++) {
      const x = 14 + Math.floor(hash(i, 30) * 134), y = Math.round(ridgeMid(x)) + 2 + Math.floor(hash(31, i) * 4);
      if (Math.abs(x - SX) < 14) continue;
      part(() => {
        ell(x, y - 3, 3.4, 4.4, ball(x - 1, y - 4, 4.4, 5.4, MID.slice(0, 4)));
        line(x, y + 1, x, y + 2, "#4a2c30");
      }, "#2c4444");
    }
    part(() => {
      for (let x = 11; x < 153; x++) {
        const f = ridgeNear(x);
        for (let y = Math.round(f); y < 148; y++) {
          const d = y - f;
          let l = 0.64 - d * 0.018 + (noise(x * 0.11, y * 0.2) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.3) - 0.5) * 0.2;
          if (d < 1.6) l = 0.95;
          px(x, y, tone(NEAR, l, x, y));
        }
      }
    }, "#14242c");
    const trail = spline([[88, 121], [80, 126], [88, 133], [70, 140], [62, 150]], 16);
    trail.forEach(([x, y], i) => {
      const w = 1 + i / trail.length * 8;
      for (let k = -w; k <= w; k++) px(x + k, y, tone(R("7c5040 a87450 d09c60 f0c47c"), 0.7 - k / w * 0.26 - (y - 120) * 0.008, Math.round(x + k), Math.round(y)));
    });
    function tree(x, y, r) {
      part(() => capsule(x, y - r * 0.6, x, y + 4, 1.6, 2.6, R("2c1820 4a2c28 6c4430 9c6840")), "#14242c");
      part(() => {
        for (const [dx, dy, k] of [[-0.6, -0.9, 0.7], [0.6, -0.8, 0.66], [0, -1.55, 0.74], [0, -0.85, 0.9]]) {
          ell(x + dx * r, y + dy * r, r * k, r * k, (px0, py0) => {
            const u = (px0 - x - dx * r) / (r * k), v = (py0 - y - dy * r) / (r * k);
            return tone(NEAR, 0.5 - u * 0.2 - v * 0.38 + (noise(px0 * 0.6, py0 * 0.6) - 0.5) * 0.55, px0, py0);
          });
        }
      }, "#14242c");
    }
    tree(28, 126, 11); tree(43, 131, 7); tree(136, 124, 9);
    part(() => {
      rect(116, 122, 17, 11, (x, y) => tone(R("8c5c58 bc8470 e8b48c ffd8a4"), 0.7 - (x - 116) * 0.035, x, y));
      poly([[113, 123], [124, 113], [136, 123]], (x, y) => tone(R("6c2438 9c3440 cc4c48 f07058"), 0.7 - (x - 113) * 0.028 - ((y % 3) === 0 ? 0.25 : 0), x, y));
      rect(120, 126, 4, 7, "#5c2c30"); rect(127, 125, 4, 4, "#fff0a0"); rect(129, 125, 1, 4, "#a86040"); rect(129, 109, 3, 7, "#9c6458");
    }, "#2c1428");
    for (let i = 0; i < 60; i++) {
      const x = 13 + Math.floor(hash(i, 50) * 138), y = Math.round(ridgeNear(x) + 4 + hash(51, i) * 24);
      line(x, y, x - 1, y - 2, NEAR[5]); px(x + 1, y - 1, NEAR[4]);
      if (i % 5 === 0) { px(x, y - 3, i % 2 ? "#fff4a8" : "#ffb8c8"); }
    }
    clip = null;
  }, null);

  function bird(x, y, flap) {
    for (const s of [-1, 1]) {
      line(x, y, x + s * 3, y - 1 - flap, "#5c3468");
      line(x + s * 3, y - 1 - flap, x + s * 6, y - flap * 2 + 1, "#5c3468");
    }
    px(x, y + 1, "#5c3468");
  }

  function draw(t) {
    cur.set(sky); clip = M;
    for (let i = 0; i < rays.length; i += 3) {
      const d = rays[i + 2], v = (rays[i + 1] + t / 48) % 1;
      if (v >= 0.42) continue;
      const j = rays[i], wave = Math.sin((d / 26 - t / 24) * TAU) * 0.08;
      const k = Math.floor(((92 - d) / 65 * 0.46 + wave) * 6 + bayer(j % N, j / N | 0)) / 6;
      if (k > 0) cur[j] = mix(cur[j], 0xffc8f4ff, k);
    }
    for (let k = -1; k < 4; k++) stamp(puffA, -82 + 6 + k * 62 + Math.round(t * 62 / 48), -80 + 31);
    for (let k = -1; k < 3; k++) stamp(puffB, -82 + 8 + k * 96 + Math.round(t * 96 / 48), -80 + 57);
    stamp(land);
    const a = t * TAU / T;
    bird(Math.round(45 + Math.sin(a) * 4), Math.round(47 + Math.cos(a) * 2), [2, 1, 0, -1, 0, 1][Math.floor(t / 2) % 6]);
    bird(Math.round(59 + Math.sin(a + 1) * 4), Math.round(55 + Math.cos(a + 1) * 2), [0, -1, 0, 1, 2, 1][Math.floor(t / 2) % 6]);
    twinkle(t, 5, 34, 24, 3, "#ffffff", "#f0dcff");
    twinkle(t, 24, 126, 29, 3, "#ffffff", "#f0dcff");
    twinkle(t, 34, 90, 80, 4, "#ffffff", "#fff0a0");
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_morning_sunrise_hi;
},
function(){
const bg_twilight_town_hi = (() => {
  // 夕暮れの街並み　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const SKY = ["#33286a", "#57357c", "#86408a", "#b84e80", "#e2646c", "#fa8650", "#ffaa48", "#ffce62", "#ffe890"].map(rgb);
  const CLOUD = R("7c3c7c a84c80 d86474 f88c68 ffbc70 ffe49c");
  const FAR = R("5c2c5c 76365f 92405f b0505e");
  const WALL = R("241430 341c3a 4a2844 663850 8a4c58 b4685c e08c60");
  const ROOF = R("160c26 241436 382048 522c56 743c60 a05264");
  const LIT = R("d86c24 f89c30 ffc444 ffe474 fff8c0");

  const sky = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      const k = clamp((y - 18) / 84 * (SKY.length - 1), 0, SKY.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
      return mix(SKY[i], SKY[i + 1], f);
    });
    glow(121, 88, 40, 34, "#fff0a0", 0.85, 5);
    ell(121, 88, 15, 15, (x, y) => tone(R("ff9040 ffb448 ffd860 fff090 fffbd0"), 1.02 - Math.hypot(x - 116, y - 82) / 26, x, y));
    for (let i = 0; i < 14; i++) px(16 + Math.floor(hash(i, 8) * 130), 19 + Math.floor(hash(9, i) * 20), "#d8c0ff");
  });

  function streak(w, seed) {
    return bake(() => {
      for (const [dx, dy, rx, ry] of [[-w * 0.4, 0, w * 0.6, 2.4], [0, -2.4, w * 0.45, 3.4], [w * 0.4, 0.6, w * 0.55, 2], [w * 0.1, 2, w * 0.9, 1.6]]) {
        ell(82 + dx, 80 + dy, rx, ry, (x, y) => tone(CLOUD, 0.5 + (y - 80 - dy) / ry * 0.36 + (x > 88 ? 0.1 : 0) + (noise(x * 0.3, seed) - 0.5) * 0.2, x, y));
      }
    }, null);
  }
  const cA = streak(17, 2), cB = streak(25, 7);

  const panes = [];
  const town = bake(() => {
    clip = M;
    let x = 11;
    for (let i = 0; x < 153; i++) {
      const w = 9 + Math.floor(hash(i, 61) * 12), h = 8 + Math.floor(hash(62, i) * 16), top = 104 - h;
      rect(x, top, w, 148 - top, (px0, py) => tone(FAR, 0.62 - (py - top) * 0.018 - (px0 - x) * 0.012, px0, py));
      if (i % 3 === 0) poly([[x - 1, top], [x + w / 2, top - 6], [x + w, top]], FAR[2]);
      else rect(x, top, w, 1, FAR[3]);
      for (let yy = top + 4; yy < 104; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (hash(xx, yy) > 0.66) rect(xx, yy, 2, 2, "#ffb460");
      x += w;
    }
    part(() => {
      capsule(48, 92, 48, 108, 2, 2, FAR);
      ell(48, 88, 8, 10, (px0, py) => tone(FAR, 0.45 - (px0 - 48) * 0.02 + (noise(px0 * 0.5, py * 0.5) - 0.5) * 0.7, px0, py));
    }, "#4c2050");

    function house(x0, x1, eave, peak, roofL) {
      part(() => {
        rect(x0, eave, x1 - x0, 138 - eave, (px0, py) => {
          let l = 0.42 - (py - eave) * 0.006 + (px0 > x1 - 4 ? 0.34 : px0 < x0 + 2 ? -0.14 : 0);
          if ((py - eave) % 6 === 5) l -= 0.13;
          return tone(WALL, l, px0, py);
        });
      }, "#180a24");
      const mid = (x0 + x1) / 2;
      part(() => {
        poly([[x0 - 4, eave + 2], [mid - roofL, peak], [mid + roofL, peak], [x1 + 4, eave + 2]], (px0, py) => {
          const row = (py - peak) % 4, off = Math.floor((py - peak) / 4) % 2 * 3;
          let l = 0.5 + (px0 - mid) / (x1 - x0) * 0.3 - (row === 3 ? 0.24 : 0) - ((px0 + off) % 6 === 0 ? 0.14 : 0);
          return tone(ROOF, l, px0, py);
        });
        line(mid - roofL, peak, mid + roofL, peak, ROOF[5]);
        line(mid + roofL, peak, x1 + 4, eave + 2, "#ff9c68");
        line(x0 - 4, eave + 2, x1 + 4, eave + 2, ROOF[4], 2);
      }, "#180a24");
    }
    function chimney(x, y) {
      part(() => {
        rect(x, y, 6, 12, (px0, py) => tone(WALL, (px0 > x + 3 ? 0.78 : 0.36) - (py % 3 === 0 ? 0.2 : 0), px0, py));
        rect(x - 1, y - 2, 8, 3, ROOF[3]); rect(x - 1, y - 2, 8, 1, "#ff9c68");
      }, "#180a24");
    }
    function pane(x, y, w, h, on, off) {
      rect(x - 2, y - 2, w + 4, h + 4, "#160a22");
      rect(x - 1, y - 1, w + 2, h + 2, WALL[4]);
      rect(x, y, w, h, (px0, py) => tone(R("22163c 36224c 50305c"), 0.3 + ((px0 - x) + (py - y) < 5 ? 0.5 : 0), px0, py));
      rect(x + (w >> 1), y, 1, h, WALL[4]); rect(x, y + (h >> 1), w, 1, WALL[4]);
      rect(x - 2, y + h + 2, w + 4, 2, WALL[5]);
      panes.push({ x, y, w, h, on, off });
    }
    chimney(21, 82);
    house(16, 52, 101, 82, 6);
    chimney(117, 87);
    house(100, 146, 107, 90, 12);
    house(56, 94, 93, 68, 2);
    pane(21, 108, 9, 10, 0, 48); pane(37, 108, 9, 10, 10, 46);
    pane(71, 79, 8, 7, 18, 44);
    pane(61, 100, 10, 10, 0, 48); pane(79, 100, 10, 10, 6, 40);
    pane(108, 113, 10, 9, 14, 48); pane(130, 113, 10, 9, 2, 34);
    part(() => { rect(72, 121, 12, 17, (px0, py) => tone(WALL, 0.5 - ((px0 - 72) % 4 === 0 ? 0.3 : 0), px0, py)); px(81, 130, "#ffd870"); px(81, 131, "#c08030"); }, "#160a22");

    part(() => {
      for (let px0 = 11; px0 < 153; px0++) {
        const top = 134 + ((px0 % 7 < 5) ? 0 : 3);
        for (let py = top; py < 148; py++) {
          let l = 0.34 - (py - top) * 0.02 + (px0 % 7 === 0 ? 0.26 : px0 % 7 === 4 ? -0.16 : 0) + (py < top + 2 ? 0.3 : 0);
          if (px0 >= 68 && px0 <= 88) continue;
          px(px0, py, tone(WALL, l, px0, py));
        }
      }
      rect(68, 138, 21, 10, (px0, py) => tone(FAR, 0.5 - (py - 138) * 0.04 + (noise(px0 * 0.4, py * 0.6) - 0.5) * 0.4, px0, py));
    }, "#180a24");
    for (const [bx, by, r] of [[14, 142, 8], [53, 140, 7], [96, 141, 8], [149, 142, 9]]) {
      part(() => ell(bx, by, r, r * 0.8, (px0, py) => tone(R("10142c 1c2038 302c44 544050"), 0.45 - (px0 - bx) / r * -0.18 - (py - by) / r * 0.4 + (noise(px0 * 0.7, py * 0.7) - 0.5) * 0.7, px0, py)), "#0c0a1c");
    }
    part(() => {
      capsule(146, 54, 147, 146, 2, 2.6, WALL);
      rect(137, 58, 18, 3, WALL[2]); rect(139, 66, 15, 2, WALL[2]);
      for (const ix of [138, 142, 150]) rect(ix, 56, 2, 2, "#d8a0a0");
    }, "#180a24");
    curve([[11, 50], [60, 68], [104, 67], [138, 58]], "#2a1438");
    curve([[11, 62], [52, 75], [100, 75], [140, 66]], "#2a1438");
    clip = null;
  }, null);

  function cat(tail) {
    part(() => {
      ell(39, 78, 6, 4.4, "#1c0e28"); ell(45, 73, 4, 3.6, "#1c0e28");
      poly([[41, 72], [42, 67], [45, 70]], "#1c0e28"); poly([[46, 70], [49, 67], [49, 73]], "#1c0e28");
      curve([[34, 79], [29, 76 - tail * 0.5], [28 + tail, 68]], "#1c0e28", 2);
    }, "#ff9c68");
    px(44, 73, "#ffe060"); px(47, 73, "#ffe060");
  }

  function draw(t) {
    cur.set(sky); clip = M;
    for (let k = -1; k < 3; k++) stamp(cA, -82 + 20 + k * 72 + Math.round(t * 72 / 48), -80 + 34);
    for (let k = -1; k < 3; k++) stamp(cB, -82 + 4 + k * 96 + Math.round(t * 96 / 48), -80 + 55);
    stamp(town);
    for (let i = 0; i < panes.length; i++) {
      const p = panes[i];
      if (t < p.on || t >= p.off) continue;
      const age = t - p.on, fl = (t + i * 7) % 16 < 2 ? -0.12 : 0;
      glow(p.x + p.w / 2, p.y + p.h / 2, p.w + 5, p.h + 4, "#ffb040", age < 2 ? 0.3 : 0.55, 4);
      for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) {
        if (x === p.x + (p.w >> 1) || y === p.y + (p.h >> 1)) { px(x, y, "#8a4434"); continue; }
        px(x, y, tone(LIT, (age < 2 ? 0.4 : 0.82) + fl - (y - p.y) / p.h * 0.36 - (x - p.x) / p.w * 0.18, x, y));
      }
      if (i % 3 === 0) rect(p.x, p.y, 2, p.h, "#e0584c");
    }
    const a = t * TAU / T;
    cat(Math.round(Math.sin(a * 2) * 3));
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      ell(120 - q * 16 + Math.sin(q * 9) * 2, 82 - q * 28, 1.5 + q * 3, 1.2 + q * 2.4, (x, y) => bayer(x, y) > q * 0.8 ? rgb(q < 0.4 ? "#f8b8a0" : "#c880a0") : 0);
    }
    twinkle(t, 12, 25, 25, 3, "#ffffff", "#c8a8ff");
    twinkle(t, 30, 98, 22, 3, "#ffffff", "#c8a8ff");
    twinkle(t, 40, 61, 37, 2, "#ffffff", "#c8a8ff");
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_twilight_town_hi;
},
function(){
const bg_mystic_forest_hi = (() => {
  // 光さす深い森　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const AIR = ["#0a2030", "#103444", "#17505a", "#247068", "#429478", "#78bc88", "#c0e4a0"].map(rgb);
  const FAR = R("215a5e 2e7068 40846e");
  const MIDB = R("0e2e38 17424a 22585a 34706a 58907a");
  const BARK = R("120c1c 24182a 3a2830 543c36 76583e a0824c c8ac68");
  const LEAF = R("08202a 0e3434 164a38 24643c 3a8040 62a044 9cc454 d2e47c");
  const MOSS = R("122c2a 1c4430 2a6034 408036 62a03a 92c048 c8dc6c");
  const ROCK = R("18222c 26343c 3a4a4e 566864 7c8e80");

  const base = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      const d = Math.hypot((x - 62) / 80, (y - 66) / 70);
      const k = clamp((1 - d * 0.82 + (noise(x * 0.07, y * 0.07) - 0.5) * 0.26) * (AIR.length - 1), 0, AIR.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 4 + bayer(x, y)) / 4;
      return mix(AIR[i], AIR[i + 1], f);
    });
    for (const [x, w] of [[36, 3], [56, 2], [68, 4], [92, 3], [104, 2], [118, 4]]) {
      for (let y = 16; y < 120; y++) {
        const off = Math.round(Math.sin(y * 0.05 + x) * 1.2);
        for (let i = -w; i <= w; i++) if (bayer(x + i, y) < 0.95 - Math.max(0, y - 90) * 0.02) px(x + i + off, y, tone(FAR, 0.5 - i / w * 0.4, x + i, y));
      }
    }
    for (const [x, w, lean] of [[50, 4, 0.06], [84, 3, -0.04], [125, 5, -0.07]]) {
      part(() => {
        for (let y = 16; y < 126; y++) {
          const hw = w + Math.max(0, y - 112) * 0.4, cx = x + (y - 70) * lean;
          for (let i = -Math.round(hw); i <= hw; i++) px(cx + i, y, tone(MIDB, 0.45 - i / hw * 0.36 + (noise((cx + i) * 0.7, y * 0.09) - 0.5) * 0.6, Math.round(cx + i), y));
        }
        line(x + (20 - 70) * lean, 58, x + 14, 40, MIDB[2], 2);
      }, "#0c2834");
    }
    rect(11, 111, 142, 37, (x, y) => {
      const top = 116 + Math.sin(x * 0.06) * 4 + noise(x * 0.2, 1) * 3;
      if (y < top) return 0;
      let l = 0.74 - (y - top) * 0.02 + (noise(x * 0.13, y * 0.26) - 0.5) * 0.5 - Math.abs(x - 70) * 0.002 + (noise(x * 0.8, y * 0.4) - 0.5) * 0.24;
      if (y - top < 1.5) l += 0.2;
      return tone(MOSS, l, x, y);
    });
    for (const [x, y, rx, ry] of [[47, 128, 10, 6], [108, 135, 13, 7], [70, 143, 7, 4]]) {
      part(() => ell(x, y, rx, ry, (px0, py) => {
        const c = cell(px0, py, 7, 6);
        if (py < y - ry * 0.3 + noise(px0 * 0.4, 2) * 3) return tone(MOSS, 0.72 - (px0 - x) / rx * 0.24 - (py - y) / ry * 0.2, px0, py);
        return tone(ROCK, 0.56 - (px0 - x) / rx * 0.3 - (py - y) / ry * 0.34 + (c.id - 0.5) * 0.24, px0, py);
      }), "#0c1c24");
    }
    function trunk(cx, w, dir) {
      part(() => {
        for (let y = 16; y < 148; y++) {
          const flare = Math.pow(Math.max(0, y - 106) / 30, 2) * 8;
          const c = cx + Math.sin(y * 0.045 + dir) * 2.5, hw = w + flare + (noise(y * 0.14, dir) - 0.5) * 2;
          for (let x = Math.round(c - hw); x <= c + hw; x++) {
            const u = (x - c) / hw;
            const g = noise((x - c) * 0.55 + dir * 9, y * 0.075);
            let l = 0.42 + u * dir * 0.4 - u * u * 0.18 + (g - 0.5) * 0.85 - (noise(x * 0.3, y * 0.5) > 0.72 ? 0.14 : 0);
            if (noise(x * 0.16 + 4, y * 0.12) + u * dir * 0.3 > 0.82) px(x, y, tone(MOSS, 0.4 + u * dir * 0.35 + (hash(x, y) - 0.5) * 0.4, x, y));
            else px(x, y, tone(BARK, l, x, y));
          }
        }
      }, "#0a0a16");
    }
    trunk(27, 10, 1);
    trunk(140, 11, -1);
    for (const [a, b] of [[[30, 118], [47, 138]], [[134, 120], [118, 143]], [[25, 126], [16, 146]]]) {
      part(() => capsule(a[0], a[1], b[0], b[1], 4, 1.4, BARK), "#0a0a16");
    }
    part(() => capsule(33, 66, 56, 46, 3, 1.4, BARK), "#0a0a16");
    part(() => capsule(132, 58, 108, 40, 3.4, 1.4, BARK), "#0a0a16");
    const clumps = [[18, 22, 18, 11], [44, 17, 20, 10], [68, 15, 16, 8], [94, 15, 18, 9], [121, 19, 21, 11], [146, 26, 16, 13], [13, 40, 11, 9], [55, 38, 14, 9], [46, 30, 13, 8], [108, 33, 15, 9], [120, 28, 12, 8], [149, 48, 9, 9]];
    for (const [cx, cy, rx, ry] of clumps) {
      part(() => {
        ell(cx, cy, rx, ry, (x, y) => {
          const c = cell(x, y, 5, 4);
          const l = 0.34 - (y - cy) / ry * 0.34 - (x - 70) * 0.0012 + (c.id - 0.5) * 0.36 - (c.g < 0.8 ? 0.2 : 0);
          return Math.hypot((x - cx) / rx, (y - cy) / ry) > 0.82 && c.id > 0.62 ? 0 : tone(LEAF, l, x, y);
        });
      }, "#06161e");
    }
    function fern(x, y, s, lean) {
      part(() => {
        for (const [dx, dy] of [[-12, -6], [-8, -13], [-1, -16], [7, -13], [12, -5]]) {
          const p = spline([[x, y], [x + dx * s * 0.45 + lean, y + dy * s * 0.9], [x + dx * s, y + dy * s * 0.72]], 9);
          p.forEach(([a, b], i) => {
            const len = Math.max(1, (1 - i / p.length) * 4 * s);
            if (i % 2 === 0) { line(a, b, a - len, b + len * 0.6, LEAF[4]); line(a, b, a + len, b + len * 0.6, LEAF[5]); }
          });
          path(p, LEAF[6]);
        }
      }, "#0a2026");
    }
    fern(19, 138, 1, 0); fern(59, 134, 0.7, 1); fern(128, 135, 0.9, -1); fern(147, 146, 0.8, 0); fern(88, 147, 0.7, 0);
    clip = null;
  });

  const shrooms = [[91, 131, 6], [99, 134, 4], [84, 136, 3], [39, 141, 4], [33, 143, 3]];
  const caps = bake(() => {
    for (const [x, y, r] of shrooms) {
      part(() => rect(x - 1, y - 1, 3, r + 2, (a, b) => rgb(a < x ? "#e8fff4" : "#8cc4c4")), "#0c2c3c");
      part(() => {
        ell(x, y - 1, r, r * 0.72, (a, b) => b <= y - 1 ? tone(R("1c7c9c 2cb4c4 58e4dc a0fff0 e8fffc"), 0.64 - (a - x) / r * 0.3 - (b - y + 1) / r * 0.36, a, b) : 0);
        line(x - r, y, x + r, y, "#1c6c8c");
      }, "#0c2c3c");
      px(x - 2, y - 2, "#ffffff"); px(x + 1, y - 3, "#ffffff");
    }
  }, null);

  const BEAMS = [[10, 9], [34, 17], [68, 7], [86, 12]];
  const beam = [];
  for (let y = 17; y < 146; y++) for (let x = 12; x < 152; x++) {
    if (!M[y * N + x]) continue;
    const u = x - y * 0.56;
    for (let k = 0; k < BEAMS.length; k++) {
      const q = Math.abs(u - BEAMS[k][0]) / BEAMS[k][1];
      if (q < 1) beam.push(y * N + x, k, (1 - q) * (1 - Math.max(0, y - 60) / 100));
    }
  }

  function draw(t) {
    cur.set(base); clip = M;
    stamp(caps);
    const a = t * TAU / T;
    const power = BEAMS.map((b, k) => 0.34 + Math.sin(a + k * 1.7) * 0.13);
    for (let i = 0; i < beam.length; i += 3) {
      const j = beam[i], x = j % N, y = j / N | 0;
      const s = Math.floor(Math.min(1, beam[i + 2] * 1.8) * 3 + bayer(x, y)) / 3;
      if (s > 0) cur[j] = mix(cur[j], 0xffc4fcf4, s * power[beam[i + 1]]);
    }
    for (let i = 0; i < shrooms.length; i++) {
      const [x, y, r] = shrooms[i];
      glow(x, y - 1, r * 2.6, r * 2.1, "#70ffe8", 0.34 + Math.sin(a * 2 + i) * 0.18, 4);
    }
    for (let i = 0; i < 24; i++) {
      const q = ((t + Math.floor(hash(i, 70) * 48)) % 48) / 48;
      const x = Math.round(20 + hash(i, 71) * 122 + Math.sin(q * TAU + i) * 3);
      const y = Math.round(34 + hash(72, i) * 106 - q * 22);
      const s = Math.sin(q * Math.PI);
      if (s < 0.25) continue;
      glow(x, y, 6, 6, "#48c8ff", s * 0.55, 3);
      px(x, y, "#e8ffff");
      if (s > 0.55) { px(x - 1, y, "#8ce8ff"); px(x + 1, y, "#8ce8ff"); px(x, y - 1, "#8ce8ff"); px(x, y + 1, "#8ce8ff"); }
      if (s > 0.9 && i % 3 === 0) { px(x - 2, y, "#48b4f0"); px(x + 2, y, "#48b4f0"); px(x, y - 2, "#48b4f0"); px(x, y + 2, "#48b4f0"); }
    }
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_mystic_forest_hi;
},
function(){
const bg_snowy_mountains_hi = (() => {
  // 雪山の銀世界　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const SKY = ["#2c58b0", "#3a74cc", "#5494e0", "#7cb4ee", "#aad2f8", "#d6ecfc"].map(rgb);
  const LIT = R("88a8d4 aac4e6 cadcf2 e4effb f6fbff ffffff");
  const SHD = R("324a84 41609c 5678b4 7092c8 90aedc");
  const HAZE = R("6288c4 7ca0d4 98b8e2 b6d0ee d4e6f8");
  const PINE = R("0e2636 143844 1c4c50 2a665c 40806a");
  const SNOW = R("7694c4 98b4da bcd0ea dae8f7 eef6fd ffffff");
  const BARK = R("2c1828 4c2c30 6e4438 96643e bc8c54");

  function ridge(pts, x) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return pts[pts.length - 1][1];
  }
  function peak(sx, sy, lx, rx, by, snowLit, snowShd) {
    part(() => {
      for (let y = sy; y <= by; y++) {
        const q = (y - sy) / (by - sy);
        const a = sx - (sx - lx) * Math.pow(q, 0.92) + (noise(y * 0.3, sx) - 0.5) * 3 * Math.min(1, q * 4);
        const b = sx + (rx - sx) * Math.pow(q, 0.92) + (noise(y * 0.3, sx + 9) - 0.5) * 3 * Math.min(1, q * 4);
        const spine = sx + (noise(y * 0.09, sx + 3) - 0.45) * 22 * q;
        for (let x = Math.round(a); x <= b; x++) {
          const right = x > spine;
          const gully = noise((x - sx) * 0.24 - (right ? 1 : -1) * (y - sy) * 0.2, sx * 0.1);
          const bare = gully > 0.6 && q > 0.22 + noise(x * 0.2, y * 0.2) * 0.26;
          if (right) px(x, y, tone(SHD, bare ? 0.12 : 0.74 - q * 0.22 + (gully - 0.4) * -0.5, x, y));
          else if (bare) px(x, y, tone(SHD, 0.56 + (x - spine) * 0.006, x, y));
          else px(x, y, tone(snowLit, 0.94 - q * 0.2 - (gully > 0.5 ? (gully - 0.5) * 1.1 : 0), x, y));
          if (snowShd && right && !bare && q < 0.3) px(x, y, tone(snowShd, 0.9 - q, x, y));
        }
        px(spine, y, q < 0.7 ? "#ffffff" : LIT[3]);
      }
    }, "#2c4884");
  }
  function pine(bx, by, h, deep) {
    part(() => {
      capsule(bx, by - h * 0.16, bx, by, h * 0.045, h * 0.055, BARK);
      const tiers = h > 30 ? 5 : 4;
      for (let k = 0; k < tiers; k++) {
        const top = by - h + k * h * 0.16, bot = top + h * 0.28 + k * h * 0.012;
        const w = h * 0.1 + k * h * (h > 30 ? 0.047 : 0.06);
        part(() => {
          for (let y = Math.round(top); y <= bot; y++) {
            const q = (y - top) / (bot - top), half = w * Math.pow(q, 0.8);
            for (let x = Math.round(bx - half); x <= bx + half; x++) {
              if (y >= bot - 1 && (x + k * 2 + 60) % 4 < 2 && h > 20) continue;
              const u = (x - bx) / (w + 1);
              const cap = q < 0.44 + noise(x * 0.4, k * 7) * 0.34 - u * 0.2;
              px(x, y, cap ? tone(SNOW, 0.86 - u * 0.5 - deep * 0.15, x, y) : tone(PINE, 0.5 - u * 0.45 - q * 0.1 + (noise(x * 0.9, y * 0.6) - 0.5) * 0.55 + deep, x, y));
            }
          }
        }, "#0c2034");
      }
    }, "#0c2034");
  }

  const base = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      const k = clamp((y - 17) / 78 * (SKY.length - 1), 0, SKY.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
      return mix(SKY[i], SKY[i + 1], f);
    });
    glow(34, 32, 22, 20, "#fff8d8", 0.8, 4);
    ell(34, 32, 6, 6, ball(32, 30, 9, 9, R("ffe890 fff4bc fffce0 ffffff")));
    peak(34, 52, -2, 76, 104, HAZE, null);
    peak(132, 46, 92, 172, 104, HAZE, null);
    peak(83, 32, 38, 132, 110, LIT, null);
    peak(127, 60, 94, 162, 110, LIT, null);
    peak(37, 66, 6, 72, 110, LIT, null);
    for (let x = 11; x < 153; x += 3) {
      const h = 9 + Math.floor(hash(x, 80) * 9), by = 109 + Math.floor(hash(81, x) * 3);
      for (let y = by - h; y <= by; y++) {
        const half = (y - by + h) * 0.3;
        for (let i = -Math.round(half); i <= half; i++) px(x + i, y, tone(HAZE.slice(0, 4), 0.14 + (i < 0 ? 0.22 : 0) + ((y - by + h) % 4 === 0 ? 0.3 : 0), x + i, y));
      }
    }
    rect(11, 106, 142, 42, (x, y) => {
      const top = ridge([[11, 112], [40, 107], [76, 114], [112, 106], [153, 111]], x);
      if (y < top) return 0;
      const n = noise(x * 0.04, y * 0.11), m = noise(x * 0.04 - 0.3, y * 0.11 - 0.5);
      let l = 0.74 + (n - m) * 1.5 - (y - top) * 0.004 - (x - 80) * 0.0012 + (y - top < 1.5 ? 0.24 : 0);
      if (hash(x, y) > 0.988) l += 0.4;
      return tone(SNOW, l, x, y);
    });
    const creek = spline([[96, 112], [86, 118], [98, 126], [82, 135], [90, 150]], 16);
    creek.forEach(([x, y], i) => {
      const w = 1.4 + i / creek.length * 9;
      for (let k = -w; k <= w; k++) {
        const e = Math.abs(k) / w;
        px(x + k, y, e > 0.74 ? (k < 0 ? "#6c8cc0" : "#ffffff") : tone(R("2c5c9c 3c7cbc 58a0d4 84c4e8"), 0.45 + (noise(x * 0.3 + k * 0.2, y * 0.6) - 0.5) * 0.9, Math.round(x + k), Math.round(y)));
      }
    });
    for (const [x, y, h] of [[52, 114, 15], [63, 116, 20], [108, 111, 16], [142, 113, 19]]) pine(x, y, h, 0.12);
    for (let i = 0; i < 9; i++) ell(64 - i * 3 + (i & 1) * 2, 130 + i * 2 - (i & 1) * 2, 1.4, 0.8, SNOW[1]);
    part(() => {
      rect(112, 119, 24, 14, (x, y) => tone(BARK, 0.66 - (x - 112) * 0.012 - ((y - 119) % 4 === 3 ? 0.34 : (y - 119) % 4 === 0 ? -0.14 : 0), x, y));
      poly([[108, 121], [124, 108], [140, 121]], (x, y) => tone(BARK, 0.5 - (x - 108) * 0.008, x, y));
      poly([[106, 120], [124, 105], [142, 120], [139, 122], [124, 110], [109, 122]], (x, y) => tone(SNOW, x < 124 ? 0.94 : 0.62, x, y));
      rect(129, 105, 5, 8, BARK[2]); rect(128, 103, 7, 3, SNOW[5]);
      rect(115, 123, 8, 10, "#3c2030"); rect(117, 126, 1, 2, "#ffd870");
      rect(126, 123, 7, 6, "#ffc44c"); rect(126, 123, 7, 2, "#fff0a0"); rect(129, 123, 1, 6, "#6e4438"); rect(126, 126, 7, 1, "#6e4438");
      ell(124, 134, 18, 3, ball(120, 132, 22, 5, SNOW));
    }, "#241428");
    glow(129, 126, 12, 10, "#ffc860", 0.45, 3);
    pine(25, 136, 54, 0);
    pine(43, 140, 34, 0.06);
    pine(149, 144, 42, 0);
    for (const [x, y, rx] of [[20, 146, 24], [50, 148, 18], [138, 150, 22], [112, 149, 14]]) ell(x, y, rx, rx * 0.3, ball(x - rx * 0.3, y - rx * 0.3, rx * 1.3, rx * 0.5, SNOW));
    clip = null;
  });

  // 各列は48コマで1間隔ぶん斜めに進むので、つなぎ目なく降り続ける
  function flakes(t, drift, fall, count, seed, size) {
    const rows = Math.ceil(140 / fall) + 1;
    for (let i = 0; i < count; i++) for (let k = 0; k < rows; k++) {
      const p = k + t / 48;
      const x = Math.round(11 + hash(i, seed) * (142 + drift * 4) - drift * p + Math.sin(t * TAU / 48 + i) * 1.6);
      const y = Math.round(16 - fall + hash(seed, i) * fall + p * fall);
      if (size === 0) { px(x, y, "#ffffff"); }
      else if (size === 1) { rect(x, y, 2, 2, "#ffffff"); px(x + 2, y + 1, "#b4ccee"); px(x + 1, y + 2, "#b4ccee"); }
      else { px(x, y, "#ffffff"); px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); px(x - 1, y - 1, "#cadcf6"); px(x + 1, y + 1, "#cadcf6"); }
    }
  }

  function draw(t) {
    cur.set(base); clip = M;
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      ell(132 + q * 10, 101 - q * 16, 1.6 + q * 3, 1.3 + q * 2.4, (x, y) => bayer(x, y) > q * 0.85 ? rgb(q < 0.5 ? "#f4f4fc" : "#c4cce8") : 0);
    }
    flakes(t, 23, 34, 18, 3, 0);
    flakes(t, 31, 44, 8, 11, 1);
    flakes(t, 44, 66, 4, 29, 2);
    twinkle(t, 4, 83, 33, 4);
    twinkle(t, 19, 127, 61, 3);
    twinkle(t, 33, 37, 67, 3);
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_snowy_mountains_hi;
},
function(){
const bg_classroom_sunny_hi = (() => {
  // 晴れた教室の窓　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const WALL = R("a8785c c29470 dab488 ead0a0 f6e4bc fdf2d4");
  const WOOD = R("3a1c20 5e3028 864a2c ac6c38 cc924c e4b668 f6d690");
  const BOARD = R("143428 1c4434 265640 34694c 4a8060");
  const SKY = ["#3a84e0", "#58a2ee", "#80c0f8", "#b0dcfc", "#dcf2ff"].map(rgb);
  const CLOTH = R("98a0c8 b8c0e0 d4daf0 e8ecfa f8f9ff ffffff");
  const LEAF = R("2c6c3c 409040 5cac44 84c850 b4e06c");
  const STEEL = R("3c3c58 60607c 8c8ca8 bcbcd0 e4e4f0");

  const GX = 50, GY = 25, GW = 92, GH = 68;
  const glass = new Uint8Array(N * N);
  for (let y = GY; y < GY + GH; y++) glass.fill(1, y * N + GX, y * N + GX + GW);

  const sky = snap(() => {
    clip = M;
    rect(GX, GY, GW, GH, (x, y) => {
      const k = clamp((y - GY) / GH * (SKY.length - 1), 0, SKY.length - 1.001);
      const i = Math.floor(k), f = Math.floor((k - i) * 5 + bayer(x, y)) / 5;
      return mix(SKY[i], SKY[i + 1], f);
    });
  });
  function cloudSprite(s) {
    return bake(() => {
      for (const [dx, dy, r] of [[-9, 2, 5], [-2, -2, 8], [7, 0, 6], [13, 3, 3.6]]) {
        ell(82 + dx * s, 80 + dy * s, r * s, r * s * 0.82, ball(82 + dx * s - 1, 80 + dy * s - 2, r * s + 3, r * s + 2, CLOTH.slice(1)));
      }
      rect(82 - 12 * s, 82 + s, 25 * s, 3, CLOTH[3]);
    }, null);
  }
  const cl1 = cloudSprite(1), cl2 = cloudSprite(0.66);

  const view = bake(() => {
    clip = glass;
    rect(96, 66, 46, 30, (x, y) => tone(R("b08c94 d4b0a8 eed4c0 fcecd4"), 0.7 - (y - 66) * 0.008 - (x > 126 ? 0.26 : 0), x, y));
    rect(94, 63, 50, 4, "#b4605c"); rect(94, 63, 50, 1, "#e49880");
    for (let y = 70; y < 90; y += 8) for (let x = 100; x < 140; x += 7) { rect(x, y, 4, 4, "#5c84c0"); rect(x, y, 4, 1, "#b8dcf8"); }
    ell(115, 62, 5, 5, (x, y) => Math.hypot(x - 115, y - 62) > 3.6 ? rgb("#8c6464") : rgb("#fff8e8"));
    line(115, 62, 115, 60, "#4c3040"); line(115, 62, 117, 62, "#4c3040");
    for (let i = 0; i < 22; i++) {
      const x = 48 + i * 4.6 + hash(i, 4) * 3, y = 84 + hash(5, i) * 8 + (x > 96 ? 6 : -2), r = 6 + hash(i, i) * 4;
      part(() => ell(x, y, r, r * 0.86, (a, b) => tone(LEAF, 0.62 - (a - x) / r * 0.24 - (b - y) / r * 0.38 + (noise(a * 0.6, b * 0.6) - 0.5) * 0.55, a, b)), "#245438");
    }
    clip = null;
  }, null);

  const room = bake(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      if (glass[y * N + x]) return 0;
      return tone(WALL, 0.76 - (y - 16) * 0.002 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 - (x > 143 ? 0.12 : 0), x, y);
    });
    rect(11, 16, 142, 4, WOOD[4]); rect(11, 20, 142, 2, WALL[0]);
    // 床
    rect(11, 112, 142, 36, (x, y) => {
      const sx = 82 + (x - 82) * 70 / (y - 42);
      const plank = Math.floor(sx / 11);
      const l = 0.62 + (hash(plank, 3) - 0.5) * 0.18 - (Math.abs(sx / 11 - plank) < 0.09 ? 0.3 : 0);
      return grain(WOOD, l, x, y, y, sx);
    });
    rect(11, 108, 142, 4, WOOD[2]); rect(11, 108, 142, 1, WOOD[4]); rect(11, 112, 142, 2, WOOD[1]);
    // 窓枠と桟
    const fr = (x, y, w, h) => part(() => {
      rect(x, y, w, h, (a, b) => tone(WOOD, 0.84 - (a - x) / w * (w < h ? 0.34 : 0.1) - (b - y) / h * (h < w ? 0.4 : 0.1), a, b));
    }, "#4a2428");
    fr(46, 21, 100, 5); fr(46, 92, 100, 4); fr(46, 25, 5, 68); fr(141, 25, 5, 68);
    fr(94, 26, 4, 66); fr(51, 47, 43, 3); fr(98, 47, 43, 3);
    fr(43, 96, 106, 4);
    for (const [gx, gy] of [[56, 30], [104, 30], [56, 54], [104, 54]]) {
      for (let i = 0; i < 9; i++) { px(gx + i, gy + 9 - i, "#e8f8ff"); if (i < 5) px(gx + i + 4, gy + 10 - i, "#d0ecff"); }
    }
    // 黒板
    part(() => rect(11, 29, 29, 70, (x, y) => tone(WOOD, 0.72 - (x - 11) * 0.008 - (y > 95 ? 0.3 : 0), x, y)), "#3a1820");
    rect(11, 32, 26, 61, (x, y) => tone(BOARD, 0.56 - (y - 32) * 0.003 + (noise(x * 0.09 + y * 0.05, y * 0.12) - 0.5) * 0.7, x, y));
    rect(11, 32, 26, 1, BOARD[0]);
    for (const [y, parts] of [[39, [[14, 8], [24, 5]]], [46, [[14, 4], [20, 12]]], [53, [[14, 10], [27, 4]]]]) {
      for (const [x, w] of parts) for (let i = 0; i < w; i++) if (hash(x + i, y) > 0.14) px(x + i, y + (hash(y, x + i) > 0.62 ? 1 : 0), "#e4f4ec");
    }
    poly([[15, 74], [24, 61], [31, 74]], 0);
    line(15, 76, 24, 62, "#fff4b0"); line(24, 62, 32, 76, "#fff4b0"); line(32, 76, 15, 76, "#fff4b0");
    for (let y = 63; y < 76; y += 2) px(24, y, "#ffc8d0");
    for (let i = 0; i < 16; i++) px(14 + i, 84 + Math.round(Math.sin(i * 0.8) * 2), "#b8e4ff");
    rect(11, 94, 30, 2, WOOD[6]); rect(17, 92, 7, 2, "#ffffff"); rect(26, 92, 5, 2, "#ffe480"); rect(33, 91, 6, 3, "#6c88c8");
    part(() => {
      ell(29, 23, 4.6, 4.6, "#f8f8ff");
      line(29, 23, 29, 20, "#38283c"); line(29, 23, 31, 24, "#38283c");
    }, "#5c3430");

    function chair(x, y) {
      part(() => {
        capsule(x + 2, y, x + 2, y + 34, 1.4, 1.4, STEEL); capsule(x + 22, y, x + 22, y + 34, 1.4, 1.4, STEEL);
        rect(x, y - 2, 25, 9, (a, b) => grain(WOOD, 0.7 - (b - y) * 0.035, a, b, a, b * 1.4));
      }, "#2c1424");
    }
    function desk(x, y, w) {
      part(() => {
        for (const lx of [x + 4, x + w - 5]) capsule(lx, y + 12, lx, y + 40, 1.8, 1.8, STEEL);
        capsule(x + 4, y + 28, x + w - 5, y + 28, 1.2, 1.2, STEEL);
      }, "#24142c");
      part(() => rect(x + 3, y + 12, w - 6, 7, (a, b) => tone(WOOD, 0.3 - (b - y - 12) * 0.02, a, b)), "#2c1424");
      part(() => {
        poly([[x + 5, y], [x + w - 5, y], [x + w, y + 10], [x, y + 10]], (a, b) => grain(WOOD, 0.78 - (a - x) / w * 0.12 - (b - y) * 0.008, a, b, a, b * 1.8));
        rect(x, y + 10, w + 1, 3, (a, b) => tone(WOOD, 0.5 - (a - x) / w * 0.1 - (b - y - 10) * 0.08, a, b));
        line(x + 5, y, x + w - 5, y, WOOD[6]);
      }, "#2c1424");
    }
    chair(20, 111); chair(116, 108);
    desk(15, 118, 58); desk(97, 115, 52);
    part(() => {
      poly([[29, 118], [46, 119], [45, 126], [27, 125]], "#f8f8ff");
      poly([[46, 119], [62, 118], [65, 125], [45, 126]], "#e8ecf8");
      line(46, 119, 45, 126, "#9498bc");
      for (let k = 0; k < 3; k++) { line(31, 120 + k * 2, 43, 121 + k * 2, "#8ca0d0"); line(48, 121 + k * 2, 60, 120 + k * 2, "#8ca0d0"); }
    }, "#3c2c4c");
    part(() => { line(52, 127, 66, 123, "#ffc830", 2); px(67, 122, "#f8d8a8"); px(68, 122, "#38283c"); rect(50, 127, 3, 2, "#f47c90"); }, "#4c2c18");
    part(() => {
      rect(112, 117, 20, 4, "#d8484c"); rect(112, 117, 20, 1, "#f88878"); rect(113, 119, 19, 2, "#fff4e0");
      rect(115, 112, 16, 4, "#3c78c0"); rect(115, 112, 16, 1, "#7cb8ec"); rect(116, 114, 15, 2, "#fff4e0");
    }, "#2c1830");
    clip = null;
  }, null);

  // 陽だまり
  const sun = [];
  for (let y = 100; y < 148; y++) for (let x = 11; x < 153; x++) {
    if (!M[y * N + x]) continue;
    const u = x + (y - 100) * 0.9;
    if ((u > 66 && u < 98) || (u > 106 && u < 138)) sun.push(y * N + x);
  }

  function curtain(t, x0, w, dir, lag) {
    const a = t * TAU / T;
    part(() => {
      for (let y = 25; y < 101; y++) {
        const q = (y - 25) / 76;
        const tied = dir > 0 ? Math.sin(q * Math.PI) * 2 : 0;
        const swing = Math.sin(a - q * 3.4 + lag) * q * q * 7 + Math.sin(a * 2 - q * 6) * q * 1.6;
        const free = w * (0.66 + q * 0.34) + swing - tied;
        for (let i = 0; i <= free; i++) {
          const x = Math.round(x0 + dir * i);
          const fold = Math.sin(i / free * 9.5 + Math.sin(q * 4 - a + lag) * 0.9);
          let l = 0.66 + fold * 0.3 - (i > free - 2 ? 0.14 : 0) - q * 0.05;
          if (y > 95 && y < 98) l -= 0.16;
          px(x, y, tone(CLOTH, l, x, y, 0.55));
        }
      }
    }, "#646c9c");
  }

  function draw(t) {
    cur.set(sky); clip = glass;
    for (let k = -1; k < 3; k++) stamp(cl1, -82 + 58 + k * 62 + Math.round(t * 62 / 48), -80 + 37);
    for (let k = -1; k < 4; k++) stamp(cl2, -82 + 46 + k * 44 + Math.round(t * 44 / 48), -80 + 61);
    clip = M;
    stamp(view);
    stamp(room);
    const a = t * TAU / T;
    const k = 0.26 + Math.sin(a) * 0.06;
    for (const i of sun) cur[i] = mix(cur[i], 0xffb8f4ff, k);
    curtain(t, 144, 22, -1, 0);
    curtain(t, 49, 12, 1, 2.1);
    rect(46, 21, 101, 3, (x, y) => tone(STEEL, 0.9 - (y - 21) * 0.3, x, y));
    for (let i = 0; i < 12; i++) {
      const q = ((t + i * 11) % 48) / 48;
      const x = Math.round(58 + hash(i, 90) * 76 - q * 10 + Math.sin(q * TAU + i) * 3);
      const y = Math.round(70 + hash(91, i) * 50 + q * 12);
      const s = Math.sin(q * Math.PI);
      if (s > 0.4) px(x, y, "#fffbe0");
      if (s > 0.85) { px(x - 1, y, "#ffeaa0"); px(x + 1, y, "#ffeaa0"); px(x, y - 1, "#ffeaa0"); px(x, y + 1, "#ffeaa0"); }
    }
    twinkle(t, 16, 85, 32, 3);
    twinkle(t, 37, 120, 116, 3);
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_classroom_sunny_hi;
},
function(){
const bg_cafe_interior_hi = (() => {
  // 温かなカフェ店内　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  let cur = scr, clip = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const memo = {};
  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#2b1a30");
  const col = c => typeof c === "string" ? rgb(c) : c;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bl = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - h, y - h, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const curve = (p, c, w = 1) => path(spline(p), c, w);
  // 左上光の球面陰影（ramp は暗い順）
  function ball(cx, cy, rx, ry, ramp, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(ramp, 0.14 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  // 丸棒・脚・幹などの立体チューブ
  function capsule(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const R2 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R2); y <= Math.max(y0, y1) + R2; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R2); x <= Math.max(x0, x1) + R2; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        const q = (ex * ex + ey * ey) / (w * w);
        if (q > 1.08) continue;
        const z = Math.sqrt(Math.max(0, 1 - q));
        let l = 0.14 + 0.86 * Math.max(0, -0.55 * ex / w - 0.55 * ey / w + 0.62 * z);
        if (tex) l += tex(x, y, s);
        px(x, y, tone(ramp, l, x, y));
      }
    }
  }
  // 木目：a=繊維方向の座標、b=直交方向の座標
  function grain(ramp, l, x, y, a, b) {
    const w = b * 0.34 + noise(a * 0.045, b * 0.09) * 4.2;
    const f = w - Math.floor(w);
    const v = l + (noise(a * 0.11, b * 0.8) - 0.5) * 0.2 - (f < 0.14 ? 0.2 : f < 0.24 ? 0.07 : 0);
    return tone(ramp, v, x, y, 0.55);
  }

  const pool = [];
  // 部品を別層に描いて輪郭を付けてから重ねる
  function part(fn, edge = INK, t = 1) {
    const prev = cur, lay = pool.pop() || new Uint32Array(N * N);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = lay; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? col(edge) : 0, m = e ? t : 0;
      const x0 = Math.max(1, bx0 - m), y0 = Math.max(1, by0 - m), x1 = Math.min(N - 2, bx1 + m), y1 = Math.min(N - 2, by1 + m);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (lay[i]) { prev[i] = lay[i]; continue; }
          if (!m || (clip && !clip[i])) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N] || (m > 1 && (lay[i - 2] || lay[i + 2] || lay[i - 2 * N] || lay[i + 2 * N] || lay[i - N - 1] || lay[i - N + 1] || lay[i + N - 1] || lay[i + N + 1]))) prev[i] = e;
        }
      }
      for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
      bx0 = Math.min(sx0, x0); by0 = Math.min(sy0, y0); bx1 = Math.max(sx1, x1); by1 = Math.max(sy1, y1);
    } else { bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1; }
    pool.push(lay);
  }
  function snap(fn) {
    const prev = cur, pc = clip, buf = new Uint32Array(N * N);
    cur = buf; clip = null; fn(); cur = prev; clip = pc;
    return buf;
  }
  function bake(fn, edge = INK, t = 1) {
    const buf = snap(() => part(fn, edge, t)), idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), val: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let k = 0; k < s.idx.length; k++) {
      const j = s.idx[k], x = j % N + dx, y = (j / N | 0) + dy;
      if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
      if (!clip || clip[j + d]) cur[j + d] = s.val[k];
    }
  }
  function tint(x, y, c, k) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || k <= 0) return;
    const i = y * N + x;
    if (!cur[i] || (clip && !clip[i])) return;
    cur[i] = mix(cur[i], col(c), k > 1 ? 1 : k);
  }
  // 段階的にぼける光の輪
  function glow(cx, cy, rx, ry, c, k, levels = 4) {
    const cc = col(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const q = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (q >= 1) continue;
        const s = Math.floor((1 - q) * levels + bayer(x, y)) / levels;
        if (s > 0) tint(x, y, cc, s * k);
      }
    }
  }
  function spark(x, y, k, c = "#ffffff", e = "#ffe27a") {
    if (k < 1) return;
    px(x, y, c);
    for (let i = 1; i <= k; i++) {
      const q = i === k ? e : c;
      px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q);
    }
    if (k >= 3) { px(x - 1, y - 1, e); px(x + 1, y - 1, e); px(x - 1, y + 1, e); px(x + 1, y + 1, e); }
  }
  function twinkle(t, at, x, y, big = 4, c, e) {
    const k = (t - at + T) % T;
    if (k < 8) spark(x, y, Math.min(big, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, e);
  }
  // 背景用の角丸カード
  function card(x0, y0, w, h, rad) {
    const m = new Uint8Array(N * N);
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j) + 0.5;
      const cut = d < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - d) * (rad - d))) : 0;
      m.fill(1, (y0 + j) * N + x0 + cut, (y0 + j) * N + x0 + w - cut);
    }
    return m;
  }
  function border(m) {
    const a = rgb("#2b1a30");
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (m[i]) continue;
      if (m[i - 1] || m[i + 1] || m[i - N] || m[i + N] || m[i - 2] || m[i + 2] || m[i - 2 * N] || m[i + 2 * N] || m[i - N - 1] || m[i - N + 1] || m[i + N - 1] || m[i + N + 1]) cur[i] = a;
    }
  }
  // 石・氷塊の割れ目模様：g=境目までの近さ、id=塊ごとの乱数
  function cell(x, y, w, h) {
    const gx = Math.floor(x / w), gy = Math.floor(y / h);
    let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = (gx + i + 0.15 + 0.7 * hash(gx + i, gy + j)) * w, cy = (gy + j + 0.15 + 0.7 * hash(gy + j + 91, gx + i + 17)) * h;
        const d = Math.hypot(x - cx, y - cy);
        if (d < a) { b = a; a = d; id = hash(gx + i + 5, gy + j + 3); ox = (x - cx) / w; oy = (y - cy) / h; }
        else if (d < b) b = d;
      }
    }
    return { g: b - a, id, u: ox, v: oy };
  }
  // 地形ブロック：上面の判定と側面の深さから、側面→上面の順に塗る
  function slab(inside, depth, side, top) {
    const m = new Uint8Array(N * N);
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (inside(x, y)) m[y * N + x] = 1;
    for (let x = 2; x < N - 2; x++) {
      let run = 999;
      for (let y = 2; y < N - 2; y++) {
        if (m[y * N + x]) { run = 0; px(x, y, top(x, y)); }
        else if (++run <= depth(x)) px(x, y, side(x, y, run));
      }
    }
    return m;
  }

  const M = card(11, 16, 142, 132, 12);
  const BRICK = R("3c1820 5c2624 7e3628 9e4a30 bc6440 d48456");
  const WOOD = R("2a1218 46201c 683220 8e4a28 b46a34 d49048 ecb866");
  const CHROME = R("343448 585870 848ca4 b4bccc dce4ec ffffff");
  const TEAL = R("123034 1c4a48 2a6860 40887c 6cb0a0");
  const RED = R("40101c 6c1c28 982c34 c44440 e86c58");
  const LEAF = R("143828 205434 347438 549840 84bc50");
  const CERAM = R("9894b0 c0bcd4 e0dcec f4f2fa ffffff");

  const base = snap(() => {
    clip = M;
    rect(11, 16, 142, 132, (x, y) => {
      const row = Math.floor((y - 16) / 7), off = (row % 2) * 8;
      const bx = Math.floor((x + off) / 16), inx = (x + off) % 16, iny = (y - 16) % 7;
      let l;
      if (iny === 6 || inx === 15) l = 0.06 + (hash(x, y) - 0.5) * 0.12;
      else {
        l = 0.46 + (hash(bx, row) - 0.5) * 0.34 + (iny === 0 ? 0.2 : iny === 5 ? -0.14 : 0) + (inx === 0 ? 0.1 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.24;
      }
      l -= Math.max(0, Math.abs(x - 82) - 46) * 0.006 + Math.max(0, 30 - y) * 0.014;
      return tone(BRICK, l, x, y);
    });
    part(() => rect(11, 16, 142, 8, (x, y) => grain(WOOD, 0.42 - (y - 16) * 0.035, x, y, x, y * 1.6)), "#1c0a14");

    // 瓶の棚
    function jar(x, h, fill, lid) {
      part(() => {
        rect(x, 57 - h, 9, h, (a, b) => tone(R("7c9cb0 a8ccd8 d0ecf0 f4ffff"), 0.5 - (a - x - 3) * 0.08, a, b));
        rect(x + 1, 57 - h + 4, 7, h - 5, (a, b) => tone(fill, 0.55 - (a - x - 3) * 0.08 + (hash(a, b) - 0.5) * 0.7, a, b));
        rect(x + 1, 57 - h - 3, 7, 3, (a, b) => tone(lid, 0.8 - (a - x) * 0.07, a, b));
        line(x + 2, 57 - h + 2, x + 2, 54, "#ffffff");
      }, "#24101c");
    }
    jar(16, 15, WOOD.slice(1, 5), RED); jar(27, 12, R("a87830 d4a448 f0cc74 fce4a4"), TEAL); jar(38, 16, R("2c1410 4c2418 6c3820 8c5030"), WOOD.slice(3));
    part(() => rect(12, 57, 39, 3, (x, y) => grain(WOOD, 0.84 - (y - 57) * 0.2, x, y, x, y * 2)), "#1c0a14");
    for (const x of [15, 46]) part(() => poly([[x, 60], [x + 2, 60], [x, 65]], WOOD[1]), "#1c0a14");

    // 黒板メニュー
    part(() => rect(108, 33, 38, 38, (x, y) => tone(WOOD, 0.76 - (x - 108) * 0.006 - (y - 33) * 0.006, x, y)), "#1c0a14");
    rect(111, 36, 32, 32, (x, y) => tone(R("142c2a 1c3a34 284a40 36584a"), 0.45 + (noise(x * 0.1 + y * 0.07, y * 0.13) - 0.5) * 0.8, x, y));
    for (let i = 0; i < 20; i++) if (i % 6 !== 5) px(117 + i, 40 + (hash(i, 5) > 0.6 ? 1 : 0), "#ffffff");
    for (let i = 0; i < 14; i++) px(120 + i, 43, "#ffd878");
    for (const y of [50, 56, 62]) {
      for (let i = 0; i < 15; i++) if (hash(i, y) > 0.24) px(114 + i, y + (hash(y, i) > 0.7 ? 1 : 0), "#d0ece0");
      rect(135, y - 1, 2, 3, "#ffd878"); px(139, y, "#ffd878");
    }

    // カウンター天板と腰板
    part(() => {
      rect(11, 101, 142, 7, (x, y) => grain(WOOD, 0.84 - (y - 101) * 0.05 - Math.abs(x - 82) * 0.0012, x, y, x, y * 2.2));
      rect(11, 108, 142, 3, WOOD[2]);
    }, "#1c0a14");
    rect(11, 101, 142, 1, WOOD[6]);
    rect(11, 111, 142, 37, (x, y) => {
      const k = (x - 11) % 14;
      let l = 0.46 + (hash(Math.floor((x - 11) / 14), 7) - 0.5) * 0.16 - (y - 111) * 0.005 + (k === 0 ? -0.34 : k === 1 ? 0.2 : k === 13 ? -0.14 : 0);
      if (y < 114) l -= 0.26;
      return grain(WOOD, l, x, y, y, x * 1.3);
    });
    rect(11, 143, 142, 5, WOOD[1]);

    // エスプレッソマシン
    part(() => {
      rect(16, 75, 33, 26, (x, y) => tone(RED, 0.62 - (x - 16) * 0.012 - (y - 75) * 0.004 + (x < 19 ? 0.24 : 0), x, y));
      rect(18, 70, 29, 5, (x, y) => tone(CHROME, 0.9 - (x - 18) * 0.014 - (y - 70) * 0.08, x, y));
      rect(20, 88, 25, 13, (x, y) => tone(CHROME, 0.3 - (y - 88) * 0.01 + (x % 4 === 0 ? 0.14 : 0), x, y));
      rect(16, 98, 33, 3, (x, y) => tone(CHROME, 0.84 - (x - 16) * 0.012, x, y));
    }, "#1c0a14");
    for (const x of [22, 41]) { ell(x, 80, 3.4, 3.4, ball(x - 1, 79, 4.4, 4.4, CHROME)); line(x, 80, x + 2, 78, "#c02830"); }
    rect(29, 78, 7, 4, "#ffe090"); rect(29, 78, 7, 1, "#fff8d8");
    part(() => { rect(26, 86, 13, 4, (x, y) => tone(CHROME, 0.8 - (x - 26) * 0.04, x, y)); rect(30, 90, 5, 2, CHROME[1]); line(38, 88, 45, 91, "#2c1c28", 2); }, "#1c0a14");
    part(() => { rect(28, 94, 9, 5, (x, y) => tone(CERAM, 0.9 - (x - 28) * 0.08, x, y)); line(37, 95, 38, 97, CERAM[2]); }, "#2c1c38");

    // カップ
    function cup(x, body) {
      part(() => ell(x + 7, 102, 11, 2.2, ball(x + 4, 101, 13, 4, CERAM)), "#3c1c24");
      part(() => {
        poly([[x, 90], [x + 14, 90], [x + 12, 100], [x + 10, 102], [x + 4, 102], [x + 2, 100]], (a, b) => tone(body, 0.72 - (a - x - 3) * 0.055 - (b - 90) * 0.01, a, b));
        curve([[x + 14, 92], [x + 18, 93], [x + 17, 97], [x + 12, 99]], body[2], 2);
      }, "#1c0a14");
      ell(x + 7, 90, 7, 1.8, body[4]); ell(x + 7, 90.4, 5.4, 1.1, "#6c3818"); px(x + 5, 90, "#c88c50"); px(x + 8, 91, "#e8bc7c");
      line(x + 3, 93, x + 4, 98, "#ffffff");
    }
    cup(62, CERAM); cup(86, TEAL);

    // ケーキドーム
    part(() => { rect(112, 99, 33, 3, (x, y) => tone(CERAM, 0.8 - (x - 112) * 0.012, x, y)); }, "#1c0a14");
    part(() => {
      for (let y = 78; y < 99; y++) {
        const w = Math.sqrt(1 - ((98 - y) / 21) ** 2) * 15;
        for (let x = Math.round(128 - w); x <= 128 + w; x++) px(x, y, tone(R("6c6470 8c8c9c acc0cc d0e8ec"), 0.34 + (Math.abs(x - 128) > w - 2 ? 0.45 : 0) + (x < 122 && y < 88 ? 0.2 : 0), x, y));
      }
    }, "#2c1c38");
    part(() => ell(128, 77, 2.6, 2.2, ball(127, 76, 4, 3.4, R("8c5418 c89030 f0c458 fff0a0"))), "#2c1c18");
    part(() => {
      poly([[117, 89], [139, 89], [139, 98], [117, 98]], (x, y) => tone(R("c89058 e8bc7c fce0ac fff4d8"), 0.6 - (x - 117) * 0.015 + (hash(x, y) - 0.5) * 0.3, x, y));
      rect(117, 93, 23, 2, "#e85c70"); rect(117, 87, 23, 3, "#fffaf2");
      for (let x = 118; x < 139; x += 4) { rect(x, 90, 2, 1 + (x % 3), "#fffaf2"); }
    }, "#4c2028");
    for (const x of [121, 128, 135]) part(() => { ell(x, 85, 2.4, 2.6, ball(x - 1, 84, 3.4, 3.6, RED)); px(x, 82, "#64b848"); px(x + 1, 81, "#64b848"); }, "#400c1c");
    line(116, 94, 119, 82, "#e8fcff"); line(120, 81, 122, 80, "#ffffff");

    // 観葉植物
    part(() => {
      for (let i = 0; i < 26; i++) {
        const x = 141 + hash(i, 40) * 14 - 8, y = 122 + hash(41, i) * 14 - 8;
        ell(x, y, 3.6, 2.6, ball(x - 1, y - 1, 4.6, 3.6, LEAF));
      }
    }, "#0c2018");
    part(() => poly([[132, 132], [150, 132], [147, 148], [135, 148]], (x, y) => tone(R("5c2420 8c3c28 b85c34 dc8450"), 0.66 - (x - 132) * 0.028 - (y < 135 ? -0.2 : 0), x, y)), "#1c0a14");

    // スツール
    for (const x of [34, 76, 116]) {
      part(() => {
        capsule(x - 10, 130, x - 13, 150, 1.8, 1.8, CHROME); capsule(x + 10, 130, x + 13, 150, 1.8, 1.8, CHROME);
        capsule(x - 12, 142, x + 12, 142, 1.1, 1.1, CHROME);
      }, "#100818");
      part(() => {
        rect(x - 14, 126, 29, 5, (a, b) => tone(RED, 0.4 - (a - x) * 0.012 - (b - 126) * 0.03, a, b));
        ell(x, 126, 14, 3.6, ball(x - 4, 124, 17, 6, RED));
      }, "#1c0810");
    }
    clip = null;
  });

  function lamp(shade) {
    return bake(() => {
      rect(79, 62, 7, 4, (x, y) => tone(R("8c5418 c89030 f0c458 fff0a0"), 0.8 - (x - 79) * 0.1, x, y));
      for (let y = 66; y < 77; y++) {
        const w = 4 + Math.sqrt((y - 65) / 11) * 9;
        for (let x = Math.round(82 - w); x <= 82 + w; x++) px(x, y, tone(shade, 0.58 - (x - 82) / w * 0.36 - (y - 66) * 0.01 + ((x - 82 + w * 0.5) | 0) * 0 + (Math.abs(x - 82 + w * 0.56) < 1.5 ? 0.34 : 0), x, y));
      }
      rect(69, 76, 27, 2, (x, y) => tone(R("b87820 f0b840 ffe080 fff4c0"), 0.75 - Math.abs(x - 80) * 0.02, x, y));
      ell(82, 79, 5, 3, ball(81, 78, 8, 6, R("ffd860 fff0a0 fffce0 ffffff")));
    }, "#14081a");
  }
  const lamps = [[48, 39, lamp(TEAL), 0], [82, 45, lamp(RED), 2.1], [100, 29, lamp(TEAL), 4.2]];

  function draw(t) {
    cur.set(base); clip = M;
    const a = t * TAU / T;
    for (const [x, len, spr, ph] of lamps) {
      const sway = Math.round(Math.sin(a + ph) * 2.4);
      const flick = Math.sin(a * 3 + ph * 2) * 0.05 + Math.sin(a * 5 + ph) * 0.025;
      const bx = x + sway, by = len + 17;
      glow(bx, by + 8, 30, 30, "#ffc050", 0.5 + flick, 5);
      line(x, 24, bx, len, "#140a14");
      stamp(spr, bx - 82, len - 62);
    }
    for (const [x, , , ph] of lamps) glow(x + Math.sin(a + ph) * 3, 103, 22, 4.5, "#fff0b0", 0.6, 3);
    for (const [cx, ph] of [[69, 0], [93, 2.6]]) {
      for (let k = 0; k < 17; k++) {
        const phase = ((k - t / 2 + ph * 3) % 12 + 12) % 12;
        if (phase > 8) continue;
        const x = Math.round(cx + Math.sin(k * 0.48 - a * 2 + ph) * 2.8), y = 86 - k;
        px(x, y, k < 11 ? "#fff6ec" : "#e8c0b0");
        if (k > 2 && k < 12) px(x + 1, y, "#f4dcd0");
      }
    }
    twinkle(t, 10, 128, 82, 3);
    twinkle(t, 26, 21, 71, 3);
    twinkle(t, 39, 41, 44, 2);
    clip = null;
    border(M);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % T) + T) % T;
    scr.fill(0); cur = scr; clip = null;
    draw(t);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cafe_interior_hi;
}
]);
