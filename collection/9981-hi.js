window.pixelBatch("9981-hi",[
function(){
const play_spinner_arrow_hi = (() => {
  // ルーレット矢印盤　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const CX = 82, CY = 77, HOME = -Math.PI / 4;
  const COLORS = [
    "7a1f14 a85a0c d98c10 f7b81c ffd838 ffee7a fffbc4",
    "0a3f30 11633a 1c8c44 36b24e 66d15e a2ea7c dcfcb4",
    "560c2a 8a1230 bd1f34 e4373c fb5f52 ff9478 ffc8ac",
    "141a5c 1e2f8c 2350bc 307ae0 54a6f6 8ecdff cdefff"
  ];
  const ARM = [[-38, -9], [-27, -4], [20, -4], [20, -13], [50, 0], [20, 13], [20, 4], [-27, 4], [-38, 9], [-34, 0]];
  const RAD = 60;

  function board() {
    still("side", () => {
      solid(sJoin(0, sEll(CX, CY + 9, 68, 66), sEll(CX, CY + 5, 68, 66)), "2c2546 524a72 7d779e a9a6c6 d2d1e6", { bev: 5, g: 0.5, base: 0.4 });
    }, "#1c1230");
    still("rim", () => {
      solid(sEll(CX, CY, 68, 66), "6a6492 9a98bc c4c4da e6e7f2 fbfbff", { bev: 7, base: 0.68, g: 0.3, spec: 0.16 });
      flat(sEll(CX, CY, RAD + 2, RAD + 1), "#3b3358");
      fill(CX - RAD, CY - RAD, CX + RAD, CY + RAD, (x, y) => {
        const dx = x - CX, dy = (y - CY) * 1.017, d = Math.hypot(dx, dy);
        if (d > RAD) return 0;
        if (Math.abs(dx) < 1.6 || Math.abs(dy) < 1.6) return hex(dx + dy < 0 ? "#fffdf4" : "#d6d2e6");
        const q = dx < 0 ? (dy < 0 ? 2 : 1) : (dy < 0 ? 3 : 0);
        let v = 0.6 - (dx + dy) / 300 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05;
        if (d > RAD - 5) v -= 0.16;
        if (d < 24) v += 0.05;
        const a = Math.atan2(dy, dx);
        if (d > 40 && d < 52 && a > -2.85 && a < -1.9) v += 0.16;
        return tone(R(COLORS[q]), v, x, y);
      });
      for (let q = 0; q < 4; q++) {
        for (const off of [0.38, 0.785, 1.19]) {
          const a = q * Math.PI / 2 + off, big = off === 0.785;
          const x = Math.round(CX + Math.cos(a) * (big ? 44 : 48)), y = Math.round(CY + Math.sin(a) * (big ? 43 : 47));
          const s = big ? 5.5 : 3;
          dot(x + 1, y + 2, s, "#3b2446");
          ball(x, y, s, s, "8c88b0 cac8e0 f1f0fa ffffff", { spec: 0.3 });
        }
      }
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12 + Math.PI / 24;
        dot(Math.round(CX + Math.cos(a) * 64), Math.round(CY + Math.sin(a) * 62.5), 1.1, i % 2 ? "#8a86ae" : "#5c5684");
      }
    }, "#1c1230");
  }

  function angle(t) {
    if (t < 5) return HOME - 0.34 * Math.sin(t / 5 * Math.PI / 2);
    if (t < 33) return HOME - 0.34 + (Math.PI * 6 + 0.46) * (1 - Math.pow(1 - (t - 5) / 28, 2.6));
    return HOME + ([0.12, 0.05, -0.06, -0.08, -0.02, 0.03, 0.015][t - 33] || 0);
  }

  function scene(t) {
    board();
    const a = angle(t), c = Math.cos(a), s = Math.sin(a);
    // 停止後は当たりの色が明るく点滅
    if (t >= 36 && t < 46 && (t - 36) % 5 < 3) {
      const white = hex("#fff8d0");
      for (let y = CY - RAD; y < CY; y++) {
        for (let x = CX + 2; x <= CX + RAD; x++) {
          const d = Math.hypot(x - CX, y - CY);
          if (d < RAD - 1 && y < CY - 1) cur[y * S + x] = mix(cur[y * S + x], white, d > RAD - 8 ? 0.55 : 0.22);
        }
      }
    }
    const pts = turn(ARM.map(p => [CX + p[0], CY + p[1]]), CX, CY, a);
    // 矢印の落ち影（行ごとの交点で塗る）
    const dark = hex("#1c0a30");
    for (let y = CY - RAD; y <= CY + RAD; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ay = pts[j][1] + 5, ey = pts[i][1] + 5;
        if ((ay > y) !== (ey > y)) xs.push(pts[j][0] + 3 + (pts[i][0] - pts[j][0]) * (y - ay) / (ey - ay));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) if (cur[y * S + x]) cur[y * S + x] = mix(cur[y * S + x], dark, 0.38);
      }
    }
    const speed = angle(Math.min(47, t + 1)) - a;
    if (t >= 5 && speed > 0.2) {
      for (const [rad, from, col] of [[52, 1.25, "#ffffff"], [45, 0.95, "#e4e2f6"], [37, 0.7, "#ffffff"]]) {
        for (const base of [a, a + Math.PI]) {
          const arc = [];
          for (let k = 0; k <= 8; k++) {
            const q = base - 0.3 - (from - 0.3) * k / 8;
            arc.push([CX + Math.cos(q) * rad, CY + Math.sin(q) * rad]);
          }
          line(arc, col, rad > 50 ? 2 : 1);
        }
      }
    }
    part(() => {
      solid(sPoly(pts), "05030a 120d20 241e36 3a3354 5a5278 8a84a8", { bev: 5, base: 0.42, g: 0.2, spec: 0.2 });
      const side = s - c > 0 ? 1 : -1;
      line([[CX + c * 8 + s * side * 2, CY + s * 8 - c * side * 2], [CX + c * 40 + s * side * 2, CY + s * 40 - c * side * 2]], "#9c96bc");
      line([[CX - c * 24 + s * side * 2, CY - s * 24 - c * side * 2], [CX - c * 9 + s * side * 2, CY - s * 9 - c * side * 2]], "#6c6690");
    }, "#0b0614");
    part(() => ball(CX, CY, 11, 11, "140f24 2b2540 4a4368 6e6792 a49ec4", { spec: 0.3 }), "#07040e", true);
    part(() => ball(CX, CY, 5, 5, "54507a 8c8aae c8c8de f4f4fc ffffff", { spec: 0.3 }), "#1c1230");
    put(CX - 2, CY - 2, hex("#ffffff"));
    twinkle(t, 35, 122, 30, 11);
    twinkle(t, 39, 143, 66, 6);
    twinkle(t, 41, 24, 128, 5, "#ffffff", "#4a4470", 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_spinner_arrow_hi;
},
function(){
const play_fukuwarai_fan_hi = (() => {
  // お正月の羽子板　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  // 羽子板の軸（持ち手が下、少し右へ傾く）
  const BX = 63, BY = 80, TILT = -0.2, K = 0.92;
  const P = pts => turn(pts.map(p => [BX + p[0] * K, BY + p[1] * K]), BX, BY, TILT);
  const at = (x, y) => P([[x, y]])[0];
  const blade = sPoly(P(curve([[-30, -58], [0, -63], [30, -58], [31, -42], [24, -8], [15, 20], [8, 30], [-8, 30], [-15, 20], [-24, -8], [-31, -42], [-30, -58]], 4)));

  function grain(x, y) {
    const c = Math.cos(TILT), s = Math.sin(TILT), u = ((x - BX) * c + (y - BY) * s) / K, v = ((y - BY) * c - (x - BX) * s) / K;
    const w = u * 0.55 + noise(u * 0.09, v * 0.035) * 6;
    const f = ((w % 2.6) + 2.6) % 2.6;
    return (f < 0.5 ? -0.13 : f < 0.9 ? 0.05 : 0) + (noise(u * 0.9, v * 0.12) - 0.5) * 0.08;
  }
  function flower(x, y, r, petals, n, core, edge, phase) {
    const [fx, fy] = at(x, y);
    part(() => {
      for (let i = 0; i < n; i++) {
        const a = i * 2 * Math.PI / n + phase, px = fx + Math.cos(a) * r * 0.62, py = fy + Math.sin(a) * r * 0.62;
        part(() => ball(px, py, r * 0.46, r * 0.46, petals, { spec: 0.12 }), edge);
        line([[fx + Math.cos(a) * r * 0.35, fy + Math.sin(a) * r * 0.35], [fx + Math.cos(a) * r * 0.82, fy + Math.sin(a) * r * 0.82]], core);
      }
      part(() => ball(fx, fy, r * 0.34, r * 0.34, "8a4a0c c87c14 f0b028 ffd850 fff4a8"), edge);
      for (let i = 0; i < 6; i++) put(fx + Math.cos(i * 1.047) * r * 0.16, fy + Math.sin(i * 1.047) * r * 0.16, hex("#a8600c"));
    }, edge);
  }
  function paddle() {
    still("side", () => {
      const s = { box: [blade.box[0], blade.box[1], blade.box[2] + 5, blade.box[3] + 4], d: (x, y) => Math.min(blade.d(x - 5, y - 3), blade.d(x - 2, y - 1)) };
      solid(s, "3c1408 5e240c 843a14 a85620", { bev: 3, base: 0.45, tex: grain });
      solid(sTube(P([[4, 25], [4, 66]]), 7), "3c1408 5e240c 843a14 a85620", { base: 0.4 });
    }, "#2a0e0a");
    still("face", () => {
      solid(sTube(P([[0, 24], [0, 66]]), 7.5), "7a3c14 a8601f cc8a34 e8b458 f8d888", { bev: 5, tex: grain });
      solid(blade, "8a4416 b46a24 d4903a ecb458 f8d682 fff0b4", { bev: 5, tex: grain, spec: 0.14 });
    }, "#3a140c");
    still("deco", () => {
      // 金の雲と赤地の帯
      flat(sClip(sPoly(P(curve([[-30, -14], [-16, -22], [-4, -15], [10, -24], [30, -18], [22, 2], [-22, 4], [-30, -14]], 4))), sCut(blade, sPoly([[0, 0], [0, 0], [0, 0]]))), "#a8122a");
      solid(sClip(sPoly(P(curve([[-28, -10], [-15, -19], [-4, -11], [10, -20], [28, -14], [20, 0], [-20, 2], [-28, -10]], 4))), { box: blade.box, d: (x, y) => blade.d(x, y) + 3 }), "8a0c24 b4142e d82c38 f45046 ff8266", { bev: 3 });
      line(P(curve([[-26, -13], [-16, -21], [-4, -14], [10, -23], [26, -17]], 5)), "#ffd23c", 2);
      line(P(curve([[-19, 4], [-6, -1], [4, 5], [18, 1]], 5)), "#ffd23c", 2);
      for (let i = 0; i < 70; i++) {
        const [x, y] = at(-24 + hash(i, 5) * 48, -20 + hash(9, i) * 22);
        if (blade.d(x, y) < -4) put(x, y, hex(i % 3 ? "#ffd23c" : "#fff4b0"));
      }
      flower(-10, -41, 14.5, "7a0a22 b0142c dc2c34 f8584a ffa080", 5, "#ffd850", "#4c0a18", -1.4);
      flower(13, -23, 10.5, "9a2046 d4486a f47c90 ffb0b8 ffe0e0", 5, "#fff0c0", "#5a1230", -0.6);
      flower(-9, -9, 8, "9a6410 d09620 f4c434 ffe470 fff8c0", 8, "#c8301c", "#5a300a", 0.2);
      flower(16, -47, 6.5, "9a6410 d09620 f4c434 ffe470 fff8c0", 6, "#c8301c", "#5a300a", 0.5);
      for (const [x, y, a] of [[4, -49, 0.5], [-1, -27, 2.4], [5, -6, 0.9]]) {
        const [fx, fy] = at(x, y);
        part(() => {
          solid(sEll(fx, fy, 6.5, 3, a), "0c4a30 147040 2a9c4c 5cc460 a4e47c", { bev: 3 });
          line([[fx - Math.cos(a) * 5, fy - Math.sin(a) * 5], [fx + Math.cos(a) * 4, fy + Math.sin(a) * 4]], "#d8f4a0");
        }, "#083420");
      }
    });
    still("grip", () => {
      solid(sTube(P([[0, 37], [0, 58]]), 9), "600a1e 8e1028 bc1e32 e43c3e ff7460", { bev: 7 });
      for (let k = 0; k < 5; k++) {
        line(P([[-8, 37 + k * 5], [8, 42 + k * 5]]), "#500818", 2);
        line(P([[-8, 36 + k * 5], [7, 40.6 + k * 5]]), "#ff8c74");
      }
      solid(sTube(P([[-7, 35], [7, 35]]), 2.6), "7a4a08 b87c10 e8ac24 ffd850 fff6b0", { bev: 2.6 });
      solid(sTube(P([[-7, 62], [7, 62]]), 2.8), "7a4a08 b87c10 e8ac24 ffd850 fff6b0", { bev: 2.6 });
    }, "#3a0a14");
  }
  function feather(x, y, a, len, ramp, edge) {
    const tip = [x + Math.cos(a) * len, y + Math.sin(a) * len];
    const mid = [x + Math.cos(a - 0.08) * len * 0.62, y + Math.sin(a - 0.08) * len * 0.62];
    part(() => {
      line([[x, y], mid], "#f4ecd8", 1);
      solid(sEll((mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2, len * 0.34, len * 0.15, a), ramp, { bev: 4, tex: (px, py) => (((px * 2 + py) % 5 + 5) % 5 === 0 ? -0.16 : 0) });
      line([mid, [x + Math.cos(a) * (len - 3), y + Math.sin(a) * (len - 3)]], "#fff4dc", 1);
    }, edge);
  }

  function scene(t) {
    const k = t % 24;
    const hop = Math.sin(k / 24 * Math.PI);
    const hit = k < 5 ? [3, 3, 2, 1, 1][k] : 0;
    oy = hit; ox = 0;
    paddle();
    if (t % 24 < 14) shine(blade, 38 + (t % 24) * 11, 13, 0.6);
    ox = oy = 0;
    // 羽根と黒い玉
    const hx = Math.round(117 + (t < 24 ? 1 : -1) * Math.sin(k / 24 * Math.PI) * 3);
    const hy = Math.round(81 - hop * 24);
    const sway = Math.sin(t / 48 * Math.PI * 4) * 0.13;
    feather(hx, hy, -2.38 + sway, 34, "0e4a8a 1870c0 30a0e8 6cccff c4ecff", "#082a54");
    feather(hx, hy, -0.76 + sway, 34, "0a5a34 149040 34bc48 80e060 d0fc98", "#063820");
    feather(hx, hy, -1.98 + sway, 39, "8a4a0a c88410 f4b81c ffdc48 fff6a0", "#5a2c06");
    feather(hx, hy, -1.16 + sway, 39, "7a1a6a b02c94 e04cb4 ff88cc ffc8e8", "#48083c");
    feather(hx, hy, -1.57 + sway, 43, "780a1c b41428 e42c34 ff6450 ffb090", "#4a0612");
    part(() => {
      solid(sTube([[hx - 6, hy - 1], [hx + 6, hy - 1]], 3), "8a6410 d4a420 ffd848 fff4ac", { bev: 3 });
    }, "#4a2c08");
    part(() => ball(hx, hy + 8, 10, 10, "06040c 141022 282240 463e66 8078a8", { spec: 0.4 }), "#020106", true);
    put(hx - 4, hy + 4, hex("#ffffff")); put(hx - 3, hy + 4, hex("#ffffff")); put(hx - 4, hy + 5, hex("#d8d4f4"));
    if (k < 4) {
      const r = 14 + k * 4;
      for (const a of [2.5, 2.9, 0.65, 0.25]) {
        line([[hx + Math.cos(a) * r, hy + 8 + Math.sin(a) * r * 0.8], [hx + Math.cos(a) * (r + 5), hy + 8 + Math.sin(a) * (r + 5) * 0.8]], "#f0a020", 2);
      }
    }
    twinkle(t, 3, 40, 34, 10);
    twinkle(t, 11, 93, 112, 7);
    twinkle(t, 27, 26, 70, 8);
    twinkle(t, 34, 142, 112, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_fukuwarai_fan_hi;
},
function(){
const play_game_token_star_hi = (() => {
  // ゲームセンターメダル　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const CX = 82, CY = 82, RAD = 64;
  const GOLD = "4a2208 7a420a a86a0e d49618 f0bc2c ffda4c ffee88 fffbd0";
  const star = sPoly(Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15.5 : 35;
    return [Math.cos(a) * r, Math.sin(a) * r + 2];
  }));
  let face = null;

  // 正面の模様を一度だけ作り、傾きに合わせて横幅を縮めて貼る
  function makeFace() {
    const keep = cur;
    const buf = new Uint32Array(N);
    cur = buf;
    const brushed = (x, y) => (noise(Math.atan2(y - CY, x - CX) * 26, Math.hypot(x - CX, y - CY) * 0.12) - 0.5) * 0.09;
    solid(sEll(CX, CY, RAD, RAD), GOLD, { bev: 5, base: 0.66, g: 0.4, spec: 0.2 });
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI / 36;
      line([[CX + Math.cos(a) * 61, CY + Math.sin(a) * 61], [CX + Math.cos(a) * RAD, CY + Math.sin(a) * RAD]], i > 24 && i < 60 ? "#d49618" : "#7a420a");
    }
    flat(sEll(CX, CY, 57, 57), "#7a420a");
    solid(sEll(CX + 1, CY + 1, 55.5, 55.5), GOLD, { bev: 4, base: 0.6, g: -0.3 });
    solid(sEll(CX + 0.5, CY + 0.5, 52, 52), GOLD, { bev: 0, base: 0.57, g: 0.44, tex: brushed });
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, x = Math.round(CX + Math.cos(a) * 45), y = Math.round(CY + Math.sin(a) * 45);
      dot(x + 1, y + 1, 3.2, "#8a500a");
      ball(x, y, 3, 3, "a86a0e d49618 ffda4c fff4a8 ffffff", { spec: 0.3 });
    }
    flat(sEll(CX, CY, 40, 40), "#a86a0e");
    solid(sEll(CX + 1, CY + 1, 38.5, 38.5), "7a420a a86a0e c88814 e0a820 f0c034", { bev: 5, base: 0.5, g: -0.4, tex: brushed });
    // 星の影、浮き出た星、稜線
    const moved = (dx, dy) => ({ box: [star.box[0] + CX + dx, star.box[1] + CY + dy, star.box[2] + CX + dx, star.box[3] + CY + dy], d: (x, y) => star.d(x - CX - dx, y - CY - dy) });
    flat(moved(3, 4), "#6a3608");
    const body = moved(0, 0);
    const R8 = R(GOLD);
    fill(body.box[0], body.box[1], body.box[2], body.box[3], (x, y) => {
      if (body.d(x, y) > 0) return 0;
      const a = (Math.atan2(y - CY - 2, x - CX) + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
      const k = Math.floor(a / (Math.PI / 5)), nx = Math.cos(-Math.PI / 2 + (k + (k % 2 ? 0 : 1)) * Math.PI / 5), ny = Math.sin(-Math.PI / 2 + (k + (k % 2 ? 0 : 1)) * Math.PI / 5);
      const mid = -Math.PI / 2 + (k + 0.5) * Math.PI / 5;
      const side = k % 2 ? 1 : -1;
      const lx = Math.cos(mid) + side * -Math.sin(mid) * 0.9, ly = Math.sin(mid) + side * Math.cos(mid) * 0.9;
      const light = -(lx * 0.55 + ly * 0.8) / Math.hypot(lx, ly);
      return tone(R8, 0.68 + light * 0.3 + (nx + ny) * 0.02 - (body.d(x, y) > -1.5 ? 0.12 : 0), x, y);
    });
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 33;
      line([[CX, CY + 2], [CX + Math.cos(a) * r, CY + 2 + Math.sin(a) * r]], i % 2 ? "#b87c14" : i > 5 || i === 0 ? "#fffbd0" : "#e8b028");
    }
    dot(CX, CY + 2, 2, "#fff4b0");
    cur = keep;
    return buf;
  }

  function angle(t) {
    if (t < 6) return Math.sin(t / 6 * Math.PI) * -0.28;
    if (t < 30) return ease((t - 6) / 24) * Math.PI * 2;
    return Math.sin((t - 30) / 18 * Math.PI * 2) * 0.42 * (1 - (t - 30) / 24);
  }

  function scene(t) {
    if (!face) face = makeFace();
    const a = angle(t), c = Math.cos(a), w = Math.max(0.09, Math.abs(c)), s = Math.sin(a);
    const lift = Math.round(t >= 6 && t < 30 ? Math.sin((t - 6) / 24 * Math.PI) * 7 : 0);
    oy = -lift;
    const depth = Math.round(Math.abs(s) * 13) + 3;
    const dir = (s >= 0 ? 1 : -1) * (c >= 0 ? 1 : -1);
    const shift = k => Math.round(dir * k * Math.abs(s));
    part(() => {
      const ramp = R(GOLD), far = shift(depth), drop = Math.round(depth * 0.22);
      for (let y = CY - RAD; y <= CY + RAD + drop; y++) {
        const v = y - CY, h = w * Math.sqrt(Math.max(0, (RAD + 0.4) ** 2 - Math.min(v * v, (v - drop) ** 2)));
        if (!h) continue;
        const xa = Math.round(CX - h + Math.min(0, far)), xb = Math.round(CX + h + Math.max(0, far));
        const t0 = ((y & 3) === 0 ? 0.16 : 0.42) - v / 190;
        for (let x = xa; x <= xb; x++) put(x, y, tone(ramp, t0 + ((x - xa < 3 || xb - x < 3) ? 0.16 : 0), x, y));
      }
      const flash = t >= 31 && t < 45 ? -46 + (t - 31) * 20 : t >= 14 && t < 23 ? -20 + (t - 14) * 26 : -999;
      const white = hex("#fffef0");
      fill(CX - RAD * w - 1, CY - RAD, CX + RAD * w + 1, CY + RAD, (x, y) => {
        const u = Math.round((x - CX) / w * (c >= 0 ? 1 : -1)) + CX;
        if (u < 1 || u > S - 2) return 0;
        let v = face[y * S + u];
        if (!v) return 0;
        const q = (x - CX) + (y - CY) * 0.7 + 60 - flash;
        if (q >= 0 && q < 22) v = mix(v, white, q > 5 && q < 14 ? 0.72 : 0.36);
        else if (q >= 27 && q < 31) v = mix(v, white, 0.5);
        if (w < 0.6) v = mix(v, hex(s * c > 0 ? "#5a2c08" : "#fff4b0"), (0.6 - w) * 0.55);
        return v;
      });
    }, "#32140a");
    oy = 0;
    twinkle(t, 30, 124, 38, 15);
    twinkle(t, 35, 32, 120, 10);
    twinkle(t, 41, 140, 118, 7);
    twinkle(t, 2, 30, 40, 8);
    twinkle(t, 16, 141, 58, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_game_token_star_hi;
},
function(){
const play_joystick_red_hi = (() => {
  // 赤いジョイスティック　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const BLACK = "07050c 130f1e 221d32 35304a 504a6a 7a7498";
  const STEEL = "2a2840 55546e 86869e b6b8cc e2e4f0 ffffff";
  const RED = "3a0416 6e0a1e a6101e d81c20 f8382c ff6a48 ffa478 ffe0c8";
  const BLUE = "0a104a 13227c 1a3cb0 2466da 3a94f4 70bcff bce4ff";
  const PX = 63, PY = 100;

  function base() {
    still("box", () => {
      solid(sPoly(curve([[14, 101], [16, 128], [24, 138], [82, 141], [140, 138], [148, 128], [150, 101]], 4)), BLACK, { bev: 5, base: 0.4, g: 0.3 });
      solid(sPoly(curve([[14, 101], [22, 88], [40, 80], [82, 77], [124, 80], [142, 88], [150, 101], [142, 114], [120, 121], [82, 123], [44, 121], [22, 114], [14, 101]], 4)), BLACK, { bev: 7, base: 0.6, g: 0.34, spec: 0.22, tex: (x, y) => (hash(x, y) > 0.9 ? 0.06 : 0) });
      line(curve([[17, 106], [30, 116], [56, 121], [82, 123], [118, 120], [140, 111], [147, 105]], 5), "#8a84ac");
      line(curve([[19, 130], [30, 135], [82, 137], [134, 135], [145, 130]], 5), "#4a4468");
      for (const [x, y] of [[26, 127], [138, 127]]) {
        ball(x, y, 4, 4, STEEL, { spec: 0.25 });
        line([[x - 2, y - 1], [x + 2, y + 1]], "#2a2840");
      }
      for (let i = 0; i < 5; i++) line([[66 + i * 8, 128], [70 + i * 8, 128]], i < 3 ? "#7a74a0" : "#45405e", 2);
    }, "#04020a");
    still("seat", () => {
      flat(sEll(PX, PY + 2, 29, 13.5), "#0a0712");
      solid(sEll(PX, PY, 27, 12), STEEL, { bev: 5, base: 0.6, spec: 0.2 });
      solid(sEll(PX, PY - 1, 19, 8), BLACK, { bev: 6, base: 0.45 });
      line(curve([[PX - 24, PY + 4], [PX - 12, PY + 9], [PX, PY + 10], [PX + 13, PY + 9], [PX + 24, PY + 3]], 5), "#6a6888");
    }, "#0a0712", true);
  }
  function button(x, y, down, lit, key) {
    still("socket" + key, () => {
      flat(sEll(x, y + 3, 17.5, 10.5), "#07040e");
      solid(sEll(x, y + 2, 15.5, 9), STEEL, { bev: 4, base: 0.46 });
      flat(sEll(x, y + 1, 12.5, 7), "#0c0a1c");
    }, "#0a0712");
    const top = y - 6 + down * 3;
    still("cap" + key + down + lit, () => {
      const ramp = lit ? "13227c 2466da 3a94f4 70bcff bce4ff e8fbff ffffff" : BLUE;
      solid(sJoin(0, sEll(x, y, 12, 6.5), sBox(x, (y + top) / 2, 12, Math.max(0.5, (y - top) / 2), 0), sEll(x, top, 12, 6.5)), ramp, { bev: 3, base: lit ? 0.5 : 0.34 });
      ball(x, top, 11.5, 6.5, ramp, { spec: 0.32, tex: () => 0.1 });
      line([[x - 7, top - 2], [x - 4, top - 4], [x, top - 4]], "#ffffff", 1);
    }, "#080a2c");
    if (lit) {
      for (const [dx, dy, ex, ey] of [[-17, -8, -21, -12], [0, -14, 0, -19], [17, -8, 21, -12]]) line([[x + dx, y + dy], [x + ex, y + ey]], "#4cc8ff", 2);
    }
  }
  function tilt(t) {
    const k = [0, 0, 0, 0.35, 0.8, 1.14, 1, 1, 1, 1, 1, 0.7, 0.2, -0.45, -0.95, -1.14, -1, -1, -1, -1, -1, -1, -0.7, -0.2];
    return k[t % 24];
  }

  function scene(t) {
    base();
    const v = tilt(t) * 0.36;
    const press1 = (t >= 8 && t < 12) || (t >= 32 && t < 36) ? 1 : 0;
    const press2 = (t >= 18 && t < 22) || (t >= 42 && t < 46) ? 1 : 0;
    button(129, 98, press2, press2, "b");
    button(108, 113, press1, press1, "a");
    const hx = Math.round(PX + Math.sin(v) * 62), hy = Math.round(PY - 2 - Math.cos(v) * 62);
    const mx = PX + Math.sin(v) * 18, my = PY - 2 - Math.cos(v) * 18;
    still("lever" + v, () => lever(v, hx, hy, mx, my), "", true);
    const k = t % 24;
    if (k >= 5 && k < 9) {
      const dir = t % 48 < 24 ? 1 : -1;
      for (const [a, b] of [[-0.55, 0], [0, 2], [0.55, 0]]) {
        const ang = (dir > 0 ? 0 : Math.PI) + a;
        const r = 28 + (k - 5) + b;
        line([[hx + Math.cos(ang) * r, hy + Math.sin(ang) * r], [hx + Math.cos(ang) * (r + 6), hy + Math.sin(ang) * (r + 6)]], "#ffb020", 2);
      }
    }
    twinkle(t, 12, hx - 16, hy - 19, 8, "#ffe8a0", "#a05818", 9);
    twinkle(t, 36, 134, 40, 8);
    twinkle(t, 2, 24, 72, 6, "#a8e4ff", "#1a3a8a");
  }
  function lever(v, hx, hy, mx, my) {
    part(() => solid(sTube([[PX, PY - 2], [hx, hy]], 7, 6), STEEL, { bev: 7, base: 0.5, g: 0.1, spec: 0.3 }), "#17142a");
    line([[PX - 2 + Math.sin(v) * 10, PY - 2 - Math.cos(v) * 12], [hx - 3, hy + 14]], "#ffffff");
    // ゴムの蛇腹カバー
    part(() => {
      for (let i = 0; i < 3; i++) {
        const q = i / 2, cx = PX + (mx - PX) * q, cy = PY - 2 + (my - PY + 2) * q;
        part(() => solid(sEll(cx, cy, 17 - i * 3.6, 7 - i * 1.1, v * q), BLACK, { bev: 4, base: 0.56, spec: 0.24 }), "#05030a");
      }
    });
    part(() => solid(sEll(mx, my - 3, 8, 3.5, v), STEEL, { bev: 3, spec: 0.2 }), "#17142a");
    part(() => {
      ball(hx, hy, 24, 24, RED, { spec: 0.24 });
      flat(sEll(hx - 10, hy - 11, 6.5, 4.2, -0.72), "#ffd0c0");
      flat(sEll(hx - 11, hy - 12, 3.8, 2.4, -0.72), "#ffffff");
      dot(hx - 15, hy - 3, 1.4, "#ffb098");
      line(curve([[hx + 3, hy + 20], [hx + 13, hy + 15], [hx + 19, hy + 5]], 6), "#ff7a58", 2);
    }, "#2c0210");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_joystick_red_hi;
},
function(){
const med_red_cross_badge_hi = (() => {
  // 医療の赤十字バッジ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const CX = 82, CY = 79;
  const RED = "4c0418 86081e c01422 e82a2c fb4a3c ff7a5c ffae8c";
  const plate = sBox(CX, CY, 60, 60, 20);
  const cross = sJoin(0, sBox(CX, CY, 14, 39, 4), sBox(CX, CY, 39, 14, 4));

  function badge() {
    still("depth", () => {
      solid(sBox(CX, CY + 6, 63, 63, 23), "33304e 55547a 8286a6 b0b6cc d6dcea", { bev: 6, base: 0.46, g: 0.5 });
    }, "#1e1834");
    still("frame", () => {
      solid(sBox(CX, CY, 64, 64, 24), "4e5274 7e86a4 b0bacc d8e0ea f2f6fa ffffff", { bev: 6, base: 0.62, g: 0.5, spec: 0.2 });
      flat(sBox(CX, CY, 58, 58, 19), "#7c84a6");
      solid(sBox(CX + 1, CY + 1, 56.5, 56.5, 18), "a8b4cc cdd8e8 e6eef6 f8fbff ffffff", { bev: 7, base: 0.74, g: 0.38, tex: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.06 });
      for (const [dx, dy] of [[-45, -45], [45, -45], [-45, 45], [45, 45]]) {
        dot(CX + dx + 1, CY + dy + 1, 4, "#8890b0");
        ball(CX + dx, CY + dy, 3.6, 3.6, "5c6488 949cbc c8d0e0 f4f8ff ffffff", { spec: 0.25 });
        line([[CX + dx - 1, CY + dy + 1], [CX + dx + 1, CY + dy - 1]], "#5c6488");
      }
    }, "#2a2444");
    still("cross", () => {
      flat(sJoin(0, sBox(CX + 2, CY + 4, 17, 42, 6), sBox(CX + 2, CY + 4, 42, 17, 6)), "#a4aecb");
      flat(sJoin(0, sBox(CX, CY, 17, 42, 6), sBox(CX, CY, 42, 17, 6)), "#f4f7fd");
      part(() => {
        solid(cross, RED, { bev: 8, base: 0.54, g: 0.3, spec: 0.22 });
        line([[CX - 10, CY - 32], [CX - 10, CY - 15]], "#ffb49c", 3);
        line([[CX - 10, CY - 10], [CX - 10, CY - 8]], "#ffb49c", 3);
        line([[CX - 33, CY - 10], [CX - 17, CY - 10]], "#ff9278", 2);
        put(CX - 10, CY - 34, hex("#ffffff")); put(CX - 9, CY - 34, hex("#ffffff"));
      }, "#5a061c");
    });
  }

  function scene(t) {
    oy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 3);
    badge();
    if (t >= 6 && t < 30) shine(plate, 25 + (t - 6) * 8.5, 20, 0.6);
    if (t >= 9 && t < 33) shine(plate, 10 + (t - 9) * 8.5, 5, 0.65);
    // 中央がやわらかく脈打つ
    const beat = t >= 32 && t < 42 ? Math.sin((t - 32) / 10 * Math.PI) : 0;
    if (beat > 0.15) {
      part(() => solid(sJoin(0, sBox(CX, CY, 12 + beat * 4, 37 + beat * 4, 4), sBox(CX, CY, 37 + beat * 4, 12 + beat * 4, 4)), RED, { bev: 8, base: 0.54 + beat * 0.14, g: 0.3, spec: 0.22 }), "#5a061c");
      line([[CX - 9, CY - 30], [CX - 9, CY - 14]], "#ffd0bc", 3);
    }
    oy = 0;
    twinkle(t, 20, 134, 30, 13, "#8ce4ff", "#2a5a94");
    twinkle(t, 27, 26, 130, 9, "#8ce4ff", "#2a5a94");
    twinkle(t, 36, 22, 30, 7, "#ffd860", "#8a5410");
    twinkle(t, 42, 146, 118, 6, "#ffd860", "#8a5410");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_red_cross_badge_hi;
},
function(){
const med_ambulance_bag_hi = (() => {
  // 往診のドクターバッグ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const LEATHER = "1c0a10 341418 522220 723426 924a2c b26636 cc8a4c";
  const BRASS = "4a2808 7c4e0c b07c14 dcac28 f8d44c fff094 fffbe0";
  const hide = (x, y) => {
    const a = noise(x * 0.62, y * 0.62), b = noise(x * 0.62 - 0.45, y * 0.62 - 0.45);
    return (a - b) * 0.22 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14;
  };
  function stitch(p, color) {
    const q = curve(p, 8);
    let len = 0;
    for (let i = 1; i < q.length; i++) {
      len += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      if (len % 5 < 2.6) { line([q[i - 1], q[i]], color); }
    }
  }
  const body = sPoly(curve([[20, 78], [36, 66], [82, 62], [128, 66], [144, 78], [148, 112], [146, 135], [136, 143], [82, 145], [28, 143], [18, 135], [16, 112], [20, 78]], 4));

  function handle(lag) {
    oy = lag;
    still("handle", () => {
      const path = curve([[52, 66], [54, 38], [64, 28], [82, 26], [100, 28], [110, 38], [112, 66]], 6);
      solid(sTube(path, 6.5), LEATHER, { bev: 6, base: 0.55, tex: hide, spec: 0.16 });
      stitch([[53, 58], [56, 39], [66, 30], [82, 28], [98, 30], [108, 39], [111, 58]], "#d8a868");
    }, "#17060c");
    oy = 0;
  }
  function bag() {
    still("bag", () => {
      solid(body, LEATHER, { bev: 12, base: 0.54, g: 0.34, tex: hide, spec: 0.1 });
      // 口まわりの折り返し
      part(() => {
        solid(sPoly(curve([[19, 80], [36, 66], [82, 61], [128, 66], [145, 80], [132, 88], [82, 84], [32, 88], [19, 80]], 4)), LEATHER, { bev: 6, base: 0.66, tex: hide, spec: 0.12 });
        stitch([[27, 81], [42, 73], [82, 70], [122, 73], [137, 81]], "#e0b070");
      }, "#1c0810", true);
      line(curve([[21, 120], [40, 128], [82, 131], [124, 128], [143, 120]], 6), "#2a0e14", 2);
      line(curve([[21, 122], [40, 130], [82, 133], [124, 130], [143, 122]], 6), "#a8603a");
      stitch([[23, 136], [50, 139], [82, 140], [114, 139], [141, 136]], "#d8a868");
      stitch([[25, 92], [23, 112], [25, 133]], "#d8a868");
      stitch([[139, 92], [141, 112], [139, 133]], "#d8a868");
    }, "#17060c");
    still("frame", () => {
      solid(sTube(curve([[18, 80], [36, 66], [60, 62], [82, 61], [104, 62], [128, 66], [146, 80]], 6), 4.2), BRASS, { bev: 4, base: 0.6, spec: 0.24 });
      for (const x of [22, 142]) ball(x, 80, 5, 5, BRASS, { spec: 0.3 });
      for (const x of [52, 112]) {
        solid(sBox(x, 65, 8, 6, 2), BRASS, { bev: 3, spec: 0.2 });
        dot(x, 65, 2, "#7c4e0c");
      }
    }, "#2a1408", true);
    still("badge", () => {
      flat(sEll(83, 111, 23, 23), "#2a0c12");
      solid(sEll(82, 109, 21, 21), "a8a0b8 d4d0e0 eeecf6 fffefc ffffff", { bev: 5, base: 0.74, g: 0.4 });
      solid(sJoin(0, sBox(82, 109, 5, 15, 1.5), sBox(82, 109, 15, 5, 1.5)), "6a0418 a80c20 d81c24 f83830 ff705c", { bev: 4, base: 0.56, spec: 0.2 });
    }, "#1c0810", true);
    still("clasp", () => {
      solid(sBox(82, 68, 10, 10, 3), BRASS, { bev: 4, base: 0.6, spec: 0.26 });
      flat(sEll(82, 67, 3.4, 3.4), "#3a1c06");
      flat(sBox(82, 71, 1.4, 3.4, 0.5), "#3a1c06");
      line([[76, 61], [86, 61]], "#fffbe0");
    }, "#2a1408", true);
    still("feet", () => {
      for (const x of [34, 130]) solid(sEll(x, 145, 7, 3.4), BRASS, { bev: 3, spec: 0.2 });
    }, "#2a1408");
    still("corner", () => {
      for (const s of [-1, 1]) {
        const x = 82 + s * 58;
        part(() => {
          solid(sClip(sPoly([[x + s * 12, 118], [x + s * 10, 140], [x - s * 2, 145], [x - s * 12, 143], [x - s * 10, 137], [x + s * 3, 134]]), body), BRASS, { bev: 3, spec: 0.18 });
          dot(x + s * 4, 138, 1.5, "#7c4e0c");
        }, "#2a1408");
      }
    });
  }

  function scene(t) {
    const k = t % 24;
    const hop = k < 12 ? Math.sin(k / 12 * Math.PI) : 0;
    const squat = k >= 12 && k < 17 ? [2, 3, 2, 1, 0][k - 12] : 0;
    const dy = Math.round(-hop * 9 + squat);
    const prev = (t + 22) % 24;
    const lag = Math.round(-(prev < 12 ? Math.sin(prev / 12 * Math.PI) : 0) * 9 + squat);
    handle(clamp(lag, dy - 3, dy + 3));
    oy = dy;
    bag();
    if (t >= 30 && t < 44) shine(body, 30 + (t - 30) * 14, 12, 0.26);
    twinkle(t, 10, 88, 63, 12, "#ffe45c", "#8a4a14");
    twinkle(t, 34, 74, 60, 9);
    twinkle(t, 39, 141, 78, 7);
    oy = 0;
    // 着地の小さな土ぼこり
    if (k >= 12 && k < 18) {
      const r = (k - 12) * 2;
      for (const s of [-1, 1]) {
        part(() => {
          ball(82 + s * (56 + r * 0.7), 149 - (k - 12), 4.5 - (k - 12) * 0.6, 3.5 - (k - 12) * 0.5, "b0a8c4 dcd8ea ffffff");
        }, "#6a608a");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_ambulance_bag_hi;
},
function(){
const med_throat_lozenge_hi = (() => {
  // のど飴と包み紙　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const MINT = "0c4a70 12729a 1c9cbc 38c4d4 6ce0e4 a8f4ee d8fffa ffffff";
  const FOIL = "1c5a8c 2c86bc 4cb0dc 7cd0f0 b0e8fc e0f8ff ffffff";

  // 半透明に見える飴：上は深く、下側に光がたまる
  function candy(x, y, rx, ry, a, key) {
    still(key, () => {
      const ca = Math.cos(a), sa = Math.sin(a);
      solid(sEll(x, y + 5, rx, ry, a), MINT, { bev: 6, base: 0.26, g: 0.2 });
      const top = sEll(x, y, rx, ry, a), r = R(MINT);
      part(() => {
        fill(top.box[0], top.box[1], top.box[2], top.box[3], (px, py) => {
          const dx = px - x, dy = py - y, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
          if (d > 1) return 0;
          let t = 0.46 - u * 0.1 - v * 0.12;
          // 下側の縁にたまる透過光
          const glow = Math.max(0, u * 0.45 + v * 0.9);
          t += glow * glow * 0.52;
          if (d > 0.8) t += (u * 0.45 + v * 0.9 > 0.2 ? 0.08 : -0.16);
          if (d > 0.4 && d < 0.5 && v < 0.1) t += 0.08;
          t += (noise(px * 0.16, py * 0.16) - 0.5) * 0.14;
          return tone(r, t, px, py);
        });
        // ミントの粒
        for (let i = 0; i < 24; i++) {
          const u = (hash(i, x) - 0.5) * 1.5, v = (hash(y, i) - 0.5) * 1.4;
          if (u * u + v * v > 0.6) continue;
          const px = Math.round(x + u * rx * ca - v * ry * sa), py = Math.round(y + u * rx * sa + v * ry * ca);
          const col = i % 3 === 0 ? "#0e8a7c" : i % 3 === 1 ? "#d8fffa" : "#2cb49c";
          dot(px, py, i % 5 === 0 ? 1.8 : 1, col);
          put(px - 1, py - 1, hex("#f0ffff"));
        }
        const hx = x - rx * 0.4 * ca + ry * 0.46 * sa, hy = y - rx * 0.4 * sa - ry * 0.46 * ca;
        flat(sEll(hx, hy, rx * 0.25, ry * 0.16, a - 0.4), "#ffffff");
        dot(hx - rx * 0.24, hy + ry * 0.33, 1.8, "#eaffff");
        line(curve([[x + rx * 0.62, y + ry * 0.24], [x + rx * 0.34, y + ry * 0.6], [x - rx * 0.06, y + ry * 0.76]], 6), "#d8fffa", 2);
      }, "#0a6488");
    }, "#062c4a", true);
  }
  function wrapper() {
    const cx = 101, cy = 53, a = -0.42;
    const P = p => turn(p.map(q => [cx + q[0], cy + q[1]]), cx, cy, a);
    still("wrap", () => {
      for (const s of [-1, 1]) {
        part(() => {
          solid(sPoly(P([[s * 26, -4], [s * 42, -17], [s * 47, -11], [s * 44, -7], [s * 50, -2], [s * 45, 3], [s * 49, 10], [s * 42, 17], [s * 26, 5]])), FOIL, { bev: 4, base: 0.58 });
          for (const k of [-11, -4, 3, 10]) line(P([[s * 29, k * 0.2], [s * 44, k]]), k === -4 || k === 10 ? "#e8fcff" : "#2c7cb0");
        }, "#0c3a64");
      }
      part(() => {
        const s = sPoly(P(curve([[-28, -4], [-22, -15], [0, -19], [22, -15], [28, -4], [28, 5], [22, 16], [0, 19], [-22, 16], [-28, 5], [-28, -4]], 4)));
        solid(s, FOIL, { bev: 9, base: 0.6, g: 0.34, spec: 0.22, tex: (x, y) => (noise(x * 0.2 + y * 0.05, y * 0.12) - 0.5) * 0.24 });
        // 白いしま模様とミントの葉
        flat(sClip(sPoly(P([[-17, -22], [-10, -22], [-15, 22], [-22, 22]])), s), "#f4fdff");
        flat(sClip(sPoly(P([[17, -22], [22, -22], [17, 22], [12, 22]])), s), "#f4fdff");
        for (const [dx, dy, ang] of [[-4, 2, -0.9], [6, -1, 0.35]]) {
          const [lx, ly] = P([[dx, dy]])[0];
          part(() => {
            solid(sEll(lx, ly, 8, 4.4, ang + a), "0a5a3c 14884c 30b45c 68d870 b4f49c", { bev: 3 });
            line([[lx - Math.cos(ang + a) * 6, ly - Math.sin(ang + a) * 6], [lx + Math.cos(ang + a) * 5, ly + Math.sin(ang + a) * 5]], "#d4ffb4");
          }, "#06402c");
        }
      }, "#0c3a64", true);
      for (const s of [-1, 1]) {
        solid(sTube(P([[s * 27, -5], [s * 27, 6]]), 2.6), FOIL, { bev: 2.5, base: 0.4 });
        line(P([[s * 25, -4], [s * 29, 4]]), "#0c3a64");
      }
    });
  }

  function scene(t) {
    const wob = Math.sin(t / 48 * Math.PI * 2);
    oy = Math.round(wob * 2);
    wrapper();
    oy = 0;
    ox = 0;
    candy(52, 91, 34, 27, -0.34, "c1");
    oy = Math.round(-Math.max(0, Math.sin((t - 12) / 24 * Math.PI * 2)) * 3);
    candy(107, 110, 35, 28, 0.28, "c2");
    oy = 0;
    twinkle(t, 2, 36, 78, 11, "#a8f4ff", "#0c5a84");
    twinkle(t, 14, 127, 100, 13, "#a8f4ff", "#0c5a84");
    twinkle(t, 24, 66, 104, 7, "#ffffff", "#0c5a84");
    twinkle(t, 30, 31, 42, 10, "#a8f4ff", "#0c5a84");
    twinkle(t, 38, 141, 72, 8, "#a8f4ff", "#0c5a84");
    twinkle(t, 20, 46, 138, 6, "#a8f4ff", "#0c5a84");
    // 清涼な粒がふわりと昇る
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 10) % 48;
      if (k > 30) continue;
      const x = [20, 60, 84, 146, 30][i] + Math.round(Math.sin(k / 7 + i) * 3);
      const y = [102, 40, 24, 112, 132][i] - Math.round(k * 0.5);
      part(() => { dot(x, y, k < 22 ? 2 : 1, "#b8f8f0"); put(x, y - 1, hex("#ffffff")); }, "#1c809c");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_throat_lozenge_hi;
},
function(){
const med_ear_thermometer_hi = (() => {
  // 耳式体温計　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const SHELL = "5a5c8a 8a90b8 b8c0da dae0ee f0f3fa fcfdff ffffff";
  const BLUE = "0c2460 12408e 1c66bc 2e92dc 5cbcf0 a4e0fc e4f8ff";
  const head = sEll(76, 53, 36, 30, -0.12);
  const grip = sTube(curve([[62, 138], [56, 116], [56, 94], [64, 72], [74, 60]], 5), 19, 24);
  const body = sJoin(9, head, grip);
  const cone = sPoly(curve([[100, 30], [118, 39], [134, 47], [137, 56], [134, 65], [114, 72], [100, 76], [96, 53], [100, 30]], 4));

  function device() {
    still("cone", () => {
      solid(cone, SHELL, { bev: 9, base: 0.58, g: 0.34, spec: 0.2 });
      line(curve([[108, 35], [111, 52], [108, 73]], 6), "#8a90b8", 2);
      line(curve([[111, 37], [114, 52], [111, 72]], 6), "#ffffff");
    }, "#2a2450");
    still("probe", () => {
      solid(sTube([[133, 52], [143, 57]], 10, 7.5), BLUE, { bev: 7, base: 0.56, g: 0.3, spec: 0.3 });
      line(curve([[133, 44], [136, 54], [132, 64]], 5), "#0c2460", 2);
      line([[137, 49], [144, 52]], "#e4f8ff", 2);
      dot(146, 59, 1.5, "#a4e0fc");
    }, "#081440");
    still("body", () => {
      solid(body, SHELL, { bev: 14, base: 0.6, g: 0.34, spec: 0.12 });
      // 持ち手の青いグリップ帯
      solid(sClip(sPoly([[30, 120], [90, 114], [90, 128], [30, 134]]), body), BLUE, { bev: 3, base: 0.52, tex: (x, y) => ((x + y) % 5 === 0 ? -0.14 : 0) });
      line(curve([[46, 74], [56, 56], [72, 46], [96, 46]], 6), "#c4cce2");
      line(curve([[50, 40], [60, 30], [74, 27]], 6), "#ffffff", 3);
      for (let i = 0; i < 3; i++) dot(52 + i * 6, 139 - i, 1.4, "#8a90b8");
    }, "#2a2450");
    still("bezel", () => {
      solid(sBox(65, 91, 19, 23, 7, 0.1), "1c1a3c 302e58 4a4a7a 70709c", { bev: 4, base: 0.46 });
    }, "#0e0c28");
    still("button", () => {
      flat(sEll(70, 42, 11, 9), "#8a90b8");
      ball(70, 41, 9.5, 7.5, BLUE, { spec: 0.3 });
    }, "#0c2460", true);
  }
  function screen(level, done) {
    const pane = sBox(65, 91, 15, 19, 4, 0.1);
    const ramp = done ? "1c8a58 3cc074 74e494 b0f8b4 e4ffd8" : "1e4a48 2c6a60 44887a 66a690 8cc4a8";
    solid(pane, ramp, { bev: 3, base: 0.62, g: -0.3, tex: (x, y) => ((y & 3) === 0 ? -0.07 : 0) });
    const ink = done ? "#0a4830" : "#0c2c30";
    if (done) {
      line([[56, 91], [62, 98], [75, 82]], ink, 4);
      line([[56, 90], [62, 96], [74, 82]], "#ffffff", 1);
    } else {
      for (let i = 0; i < 5; i++) {
        const h = 5 + i * 3;
        flat(sBox(55 + i * 5, 102 - h / 2 + i * 0.5, 1.8, h / 2, 0.5), i < level ? "#b8ffc0" : ink);
      }
      dot(59, 80, 3, ink); dot(59, 80, 1.5, "#8cf4a0");
      line([[65, 79], [73, 80]], ink, 2);
    }
    line([[54, 75], [62, 75]], "#ffffff");
  }

  function scene(t) {
    const done = t >= 24 && t < 45;
    oy = Math.round(Math.sin(t / 48 * Math.PI * 2) * 3);
    device();
    const level = t < 4 ? 0 : Math.min(5, Math.floor((t - 4) / 4) + 1);
    still("scr" + (done ? "ok" : t >= 45 ? 0 : level), () => screen(t >= 45 ? 0 : level, done));
    // 完了ランプ
    part(() => {
      ball(93, 66, 5.5, 5.5, done ? "0c7a30 1cc448 5cf46c c0ffa8 ffffff" : "12402c 1c5a3a 2c7a4c 4c9c68 8cc4a0", { spec: 0.35 });
    }, done ? "#0a4a20" : "#2a2450");
    if (done) {
      const k = (t - 24) % 12, r = 9 + (k < 6 ? k * 0.5 : 3);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.2;
        if (k < 9) line([[93 + Math.cos(a) * r, 66 + Math.sin(a) * r], [93 + Math.cos(a) * (r + 3), 66 + Math.sin(a) * (r + 3)]], "#2cd858", 2);
      }
    }
    // 測定中はプローブ先から電波
    if (t >= 4 && t < 24) {
      const k = (t - 4) % 10;
      for (const d of [0, 5]) {
        const r = 7 + k * 0.6 + d, arc = [];
        for (let i = -3; i <= 3; i++) arc.push([141 + Math.cos(i * 0.22 + 0.4) * r, 56 + Math.sin(i * 0.22 + 0.4) * r]);
        line(arc, d ? "#5cbcf0" : "#2e92dc", 2);
      }
    }
    oy = 0;
    twinkle(t, 24, 134, 100, 12, "#8cf49c", "#146a34");
    twinkle(t, 29, 30, 44, 9, "#8cf49c", "#146a34");
    twinkle(t, 36, 108, 132, 7, "#a4e0fc", "#0c3a80");
    twinkle(t, 8, 28, 104, 6, "#a4e0fc", "#0c3a80");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_ear_thermometer_hi;
},
function(){
const med_bandaid_roll_hi = (() => {
  // サージカルテープ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const PAPER = "686c96 9298bc bcc2da dce0ee eef1f8 fafbfe ffffff";
  const CORE = "104a6c 18709a 2c9cc0 5cc4d8 9ce4ec dcfcfc";
  const CX = 72, CY = 70, RX = 47, RY = 53;
  const weave = (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.06 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.1;

  function roll() {
    still("roll", () => {
      const front = sEll(CX, CY, RX, RY), hole = sEll(CX, CY, 20, 23);
      // 側面（奥行き）
      const barrel = { box: [CX - RX, CY - RY, CX + RX + 20, CY + RY + 7], d: (x, y) => {
        let best = 1e9;
        for (let i = 0; i <= 5; i++) best = Math.min(best, front.d(x - i * 4, y - i * 1.4));
        return best;
      } };
      solid(barrel, PAPER, { bev: 7, base: 0.42, g: 0.44, tex: weave });
      part(() => {
        solid(sCut(front, hole), PAPER, { bev: 5, base: 0.74, g: 0.3, tex: weave });
        // 巻き重なった層
        for (const k of [0.62, 0.74, 0.87]) {
          const ring = [];
          for (let i = 0; i <= 60; i++) {
            const a = i / 60 * Math.PI * 2;
            ring.push([CX + Math.cos(a) * RX * k, CY + Math.sin(a) * RY * k]);
          }
          line(ring.slice(0, 31), "#c2c8de");
          line(ring.slice(30), "#e6e9f4");
        }
      }, "#4a4c7a");
      part(() => {
        solid(sCut(sEll(CX, CY, 24, 27.5), hole), CORE, { bev: 3.5, base: 0.6, g: 0.4, spec: 0.2 });
      }, "#0a2c48");
      // 穴の内壁
      const wall = sCut(hole, sEll(CX + 11, CY + 4, 18, 21));
      solid(wall, "0a2c48 104a6c 18709a 2c9cc0 5cc4d8", { bev: 2, base: 0.5, g: -0.5 });
    }, "#2a2856");
  }

  function scene(t) {
    roll();
    const a = t / 48 * Math.PI * 2;
    const lift = Math.sin(a * 2) * 4 + Math.sin(a) * 2, sway = Math.sin(a * 2 - 0.8) * 2;
    // 剥がれた端
    const top = curve([[66, 110], [86, 119], [106, 120], [126, 115 - lift * 0.5], [147 + sway, 108 - lift]], 3);
    const bottom = curve([[145 + sway, 136 - lift], [126, 142 - lift * 0.5], [104, 145], [84, 142], [60, 121]], 3);
    const ex = 147 + sway, ey = 108 - lift;
    const tail = sPoly(top.concat([[ex - 5, ey + 5], [ex, ey + 10], [ex - 6, ey + 15], [ex - 1, ey + 20], [ex - 6, ey + 24]], bottom));
    part(() => {
      solid(tail, PAPER, { bev: 5, base: 0.74, g: 0.26, tex: weave });
      line(curve([[70, 117], [90, 128], [108, 131], [128, 126 - lift * 0.5], [140 + sway, 120 - lift]], 5), "#c6ccE2");
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 2; j++) {
          const u = 84 + i * 12 + j * 5, k = clamp((u - 104) / 42, 0, 1);
          const v = 125 + j * 10 + (u < 96 ? -2 : 0) - lift * k;
          put(u, v, hex("#9298bc")); put(u + 1, v, hex("#9298bc")); put(u, v + 1, hex("#ffffff"));
        }
      }
      line(curve([[68, 111], [88, 120], [106, 122], [126, 117 - lift * 0.5], [144 + sway, 111 - lift]], 5), "#ffffff", 2);
    }, "#33305c", true);
    twinkle(t, 4, 40, 36, 12, "#a4e4fc", "#20608c");
    twinkle(t, 18, 134, 60, 9, "#a4e4fc", "#20608c");
    twinkle(t, 31, 140, 92, 7, "#a4e4fc", "#20608c");
    twinkle(t, 37, 24, 118, 9, "#a4e4fc", "#20608c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_bandaid_roll_hi;
},
function(){
const med_stethoscope_pink_hi = (() => {
  // ピンクの聴診器　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], cache = new Map(), ramps = new Map(), hexes = new Map();
  let cur = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0, ox = 0, oy = 0;

  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const l = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (l << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色指定を中間色で細分化した階調
  function R(str) {
    let r = ramps.get(str);
    if (!r) {
      const s = str.split(" ").map(h => hex("#" + h));
      r = [];
      for (let i = 0; i < s.length - 1; i++) r.push(s[i], mix(s[i], s[i + 1], 0.5));
      r.push(s[s.length - 1]);
      ramps.set(str, r);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 0→1 のなめらかな立ち上がり
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }

  // ---- 形（内側が負の距離）----
  function sEll(cx, cy, rx, ry, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    return { box: [cx - m, cy - m, cx + m, cy + m], d: (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const k0 = Math.hypot(u / rx, v / ry), k1 = Math.hypot(u / (rx * rx), v / (ry * ry));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry);
    } };
  }
  function sBox(cx, cy, hw, hh, r = 0, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.hypot(hw, hh);
    const box = a ? [cx - m, cy - m, cx + m, cy + m] : [cx - hw, cy - hh, cx + hw, cy + hh];
    return { box, d: (x, y) => {
      const dx = x - cx, dy = y - cy;
      const qx = Math.abs(dx * ca + dy * sa) - hw + r, qy = Math.abs(dy * ca - dx * sa) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    } };
  }
  function sPoly(p) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], d: (x, y) => {
      let best = 1e9, inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay;
        const k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const qx = wx - ex * k, qy = wy - ey * k, q = qx * qx + qy * qy;
        if (q < best) best = q;
        if ((ay > y) !== (ay + ey > y) && x < ax + ex * (y - ay) / ey) inside = !inside;
      }
      return inside ? -Math.sqrt(best) : Math.sqrt(best);
    } };
  }
  // 折れ線に沿った管。太さは始点 r0 から終点 r1 へ
  function sTube(p, r0, r1 = r0) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), m = Math.max(r0, r1);
    const n = p.length - 1;
    return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m], d: (x, y) => {
      let best = 1e9;
      for (let i = 0; i < n; i++) {
        const ax = p[i][0], ay = p[i][1], ex = p[i + 1][0] - ax, ey = p[i + 1][1] - ay;
        const k = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = Math.hypot(x - ax - ex * k, y - ay - ey * k) - (r0 + (r1 - r0) * (i + k) / n);
        if (q < best) best = q;
      }
      return best;
    } };
  }
  function sJoin(k, ...list) {
    const box = [
      Math.min(...list.map(s => s.box[0])), Math.min(...list.map(s => s.box[1])),
      Math.max(...list.map(s => s.box[2])), Math.max(...list.map(s => s.box[3]))
    ];
    return { box, d: (x, y) => {
      let a = list[0].d(x, y);
      for (let i = 1; i < list.length; i++) {
        const q = list[i].box, low = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3]);
        if (low > 3 && low > a + k) continue;
        const b = list[i].d(x, y), h = k ? Math.max(k - Math.abs(a - b), 0) / k : 0;
        a = Math.min(a, b) - h * h * k * 0.25;
      }
      return a;
    } };
  }
  function sCut(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), -b.d(x, y)) }; }
  function sClip(a, b) { return { box: a.box, d: (x, y) => Math.max(a.d(x, y), b.d(x, y)) }; }
  function curve(p, steps = 6) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- 塗り ----
  // 左上からの光で面取りした立体
  const field = new Float32Array(200 * 200);
  function solid(s, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const bev = o.bev === undefined ? 6 : o.bev, base = o.base === undefined ? 0.56 : o.base;
    const g = o.g === undefined ? 0.24 : o.g, tex = o.tex, spec = o.spec || 0;
    const [a, b, c, e] = s.box, mx = (a + c) / 2, my = (b + e) / 2, w = c - a || 1, h = e - b || 1;
    const x0 = Math.floor(a) - 1, y0 = Math.floor(b) - 1, W = Math.ceil(c) + 2 - x0, H = Math.ceil(e) + 2 - y0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) field[j * W + i] = s.d(x0 + i, y0 + j);
    for (let j = 1; j < H - 1; j++) {
      for (let i = 1; i < W - 1; i++) {
        const q = j * W + i, v = field[q];
        if (v > 0.2) continue;
        const x = x0 + i, y = y0 + j;
        let t = base - ((x - mx) / w + (y - my) / h) * g;
        const k = bev && -v < bev ? 1 - Math.max(0, -v) / bev : 0;
        if (k > 0) {
          const gx = field[q + 1] - field[q - 1], gy = field[q + W] - field[q - W];
          const f = -(gx * 0.55 + gy * 0.83) / (Math.sqrt(gx * gx + gy * gy) || 1);
          t += f * k * 0.4 - k * k * 0.07;
          if (spec && f > 0.75 && k > 0.3 && k < 0.72) t += spec;
        }
        if (tex) t += tex(x, y);
        put(x, y, tone(r, t, x, y));
      }
    }
  }
  function flat(s, color) {
    const c = hex(color), [a, b, d, e] = s.box;
    fill(a, b, d, e, (x, y) => s.d(x, y) <= 0.2 ? c : 0);
  }
  // 球面の陰影
  function ball(cx, cy, rx, ry, ramp, o = {}) {
    const r = typeof ramp === "string" ? R(ramp) : ramp;
    const spec = o.spec === undefined ? 0.2 : o.spec, tex = o.tex;
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.14 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.72 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.5) t += 0.12;
      if (-0.4 * u - 0.48 * v + 0.78 * z > 0.955) t += spec;
      if (tex) t += tex(x, y);
      return tone(r, t, x, y);
    });
  }
  function line(p, color, w = 1) {
    const c = hex(color), h = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n - h), y = Math.round(y0 + (y1 - y0) * k / n - h);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
          if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
          put(x + a, y + b, c);
        }
      }
    }
  }
  function dot(x, y, r, color) { flat(sEll(x, y, r, r), color); }
  // 形の内側だけ、斜めの光の帯を走らせる
  function shine(s, pos, w = 10, k = 0.55) {
    const [a, b, c, d] = s.box, white = hex("#ffffff");
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        const q = x + y * 0.7 - pos;
        if (q < 0 || q > w || s.d(x, y) > -1) continue;
        const i = (y + oy) * S + x + ox;
        if (cur[i]) cur[i] = mix(cur[i], white, q < w * 0.25 || q > w * 0.7 ? k * 0.45 : k);
      }
    }
  }

  // ---- 部品の重ね ----
  // 別の層へ描き、輪郭と下への落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, ax = bx0, ay = by0, cx = bx1, cy = by1;
    const buf = pool.pop() || new Uint32Array(N);
    cur = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = prev;
    if (bx1 >= bx0) {
      const e = edge ? hex(edge) : 0;
      const xa = bx0 - 1, xb = Math.min(S - 1, bx1 + 2), ya = by0 - 1, yb = Math.min(S - 1, by1 + 3);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) cur[i] = buf[i];
          else if (e && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) cur[i] = e;
          else if (shadow && cur[i] && (buf[i - S * 2 - 1] || buf[i - S * 3 - 1])) cur[i] = mix(cur[i], hex("#2a1030"), 0.3);
        }
      }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * S + bx0, y * S + bx1 + 1);
      if (e) { bx0--; by0--; bx1++; by1++; }
    }
    pool.push(buf);
    bx0 = Math.min(ax, bx0); by0 = Math.min(ay, by0); bx1 = Math.max(cx, bx1); by1 = Math.max(cy, by1);
  }
  // 動かない部品は一度だけ描いて使い回す（ox, oy で平行移動できる）
  function still(key, fn, edge, shadow) {
    let p = cache.get(key);
    if (!p) {
      const prev = cur, sx = ox, sy = oy;
      cur = new Uint32Array(N); ox = oy = 0;
      part(fn, edge);
      const list = [];
      for (let i = 0; i < N; i++) if (cur[i]) list.push(i, cur[i]);
      p = Uint32Array.from(list);
      cache.set(key, p);
      cur = prev; ox = sx; oy = sy;
    }
    const d = oy * S + ox;
    if (shadow) {
      const dark = hex("#2a1030");
      for (let k = 0; k < p.length; k += 2) {
        const j = p[k] + d + S * 3 + 1;
        if (cur[j]) cur[j] = mix(cur[j], dark, 0.3);
      }
    }
    for (let k = 0; k < p.length; k += 2) cur[p[k] + d] = p[k + 1];
  }
  function spark(x, y, r, color = "#ffe45c", edge = "#8a4a14") {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = hex(color), white = hex("#ffffff");
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : white;
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.round(r * 0.34);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) <= q) put(x + i, y + j, white);
    }, edge);
  }
  // t が at から len コマの間だけ瞬く
  function twinkle(t, at, x, y, r, color, edge, len = 12) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI), color, edge);
  }

  const PINK = "7a1c52 ae3872 da5c92 f482ae fca8c8 ffcce0 ffeaf4";
  const STEEL = "34325a 5e5e86 9294b4 c4c8da e8ebf4 ffffff";
  const CX = 119, CY = 82;

  function tubes() {
    still("ears", () => {
      for (const s of [-1, 1]) {
        const p = curve([[64 + s * 20, 25], [64 + s * 31, 36], [64 + s * 33, 56], [64 + s * 23, 72], [64 + s * 7, 83], [64 + s * 3, 92]], 6);
        part(() => {
          solid(sTube(p, 3.8), STEEL, { bev: 3.8, base: 0.56, spec: 0.25 });
        }, "#1c1a3c");
      }
      // ばね板
      part(() => solid(sTube(curve([[35, 56], [48, 62], [64, 64], [80, 62], [93, 56]], 5), 2.4), STEEL, { bev: 2.4, base: 0.46 }), "#1c1a3c");
      for (const s of [-1, 1]) {
        part(() => {
          solid(sEll(64 + s * 16, 22, 9, 7.5, s * 0.5), PINK, { bev: 5, base: 0.56, spec: 0.22 });
          dot(64 + s * 13, 20.5, 2.4, "#7a1c52");
        }, "#4a0c30");
        part(() => solid(sTube([[64 + s * 20, 25], [64 + s * 23, 28]], 5), STEEL, { bev: 3 }), "#1c1a3c");
      }
    });
    still("hose", () => {
      const p = curve([[64, 94], [62, 114], [66, 132], [82, 144], [102, 143], [116, 132], [120, 116], [119, 100]], 7);
      solid(sTube(p, 6.8), PINK, { bev: 6.5, base: 0.56, g: 0.16, spec: 0.22 });
      line(curve([[60, 104], [59, 116], [63, 130], [74, 139]], 6), "#ffeaf4", 2);
      solid(sTube([[64, 86], [64, 98]], 8), PINK, { bev: 6, base: 0.6, spec: 0.2 });
      solid(sTube([[119.5, 104], [119, 112]], 8.5), STEEL, { bev: 5, base: 0.56, spec: 0.2 });
    }, "#4a0c30", true);
  }
  function chest(r) {
    still("chest" + r, () => {
      solid(sEll(CX + 1, CY + 3, r, r), STEEL, { bev: 6, base: 0.34, g: 0.4 });
      part(() => {
        solid(sEll(CX, CY, r - 1, r - 1), STEEL, { bev: 6, base: 0.62, g: 0.5, spec: 0.24 });
        flat(sEll(CX, CY, r - 6, r - 6), "#5e5e86");
        solid(sEll(CX, CY, r - 7.5, r - 7.5), PINK, { bev: 4, base: 0.62, g: 0.44 });
        solid(sEll(CX, CY, r - 11, r - 11), "9294b4 c4c8da e8ebf4 f8faff ffffff", { bev: 6, base: 0.58, g: 0.52 });
        const q = (r - 11) * 0.46;
        const heart = [];
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * Math.PI * 2;
          heart.push([CX + Math.pow(Math.sin(a), 3) * q, CY + 1 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * q / 15]);
        }
        solid(sPoly(heart), PINK, { bev: 3, base: 0.52, spec: 0.2 });
        line(curve([[CX - r + 10, CY - 4], [CX - r + 14, CY - 12], [CX - 5, CY - r + 10]], 5), "#ffffff", 2);
      }, "#34325a");
    }, "#1c1a3c", true);
  }

  function scene(t) {
    tubes();
    const k = t % 24;
    const r = 26 + (k < 8 ? [1, 4, 3, 1, 2, 3, 2, 1][k] : 0);
    chest(r);
    // 脈の波紋
    if (k >= 2 && k < 16) {
      const rad = r + 3 + (k - 2) * 0.9, thick = k < 10 ? 2 : 1;
      for (const base of [-0.25, -1.57]) {
        const arc = [];
        for (let i = -4; i <= 4; i++) arc.push([CX + Math.cos(base + i * 0.09) * rad, CY + Math.sin(base + i * 0.09) * rad]);
        line(arc, k < 10 ? "#f0508c" : "#fca8c8", thick);
      }
    }
    // 浮かぶ小さなハート
    const h = (t + 4) % 24;
    if (h < 20) {
      const x = 132 + Math.round(Math.sin(h / 4) * 3), y = 44 - h;
      const s = h < 14 ? 1 : 0.7;
      part(() => {
        const c = hex("#f8649c");
        flat(sEll(x - 2.8 * s, y, 3.6 * s, 3.6 * s), "#f8649c");
        flat(sEll(x + 2.8 * s, y, 3.6 * s, 3.6 * s), "#f8649c");
        fill(x - 6 * s, y, x + 6 * s, y + 7 * s, (px, py) => Math.abs(px - x) <= 6.4 * s - (py - y) ? c : 0);
        put(x - 3, y - 1, hex("#ffffff"));
      }, "#7a1c52");
    }
    twinkle(t, 6, 100, 54, 9, "#ffb0d0", "#8a2460");
    twinkle(t, 20, 146, 116, 7, "#ffb0d0", "#8a2460");
    twinkle(t, 32, 26, 112, 10, "#ffb0d0", "#8a2460");
    twinkle(t, 40, 66, 44, 6, "#ffb0d0", "#8a2460");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); cur = fb; ox = oy = 0;
    scene(t);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_stethoscope_pink_hi;
}
]);
