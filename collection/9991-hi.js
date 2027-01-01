window.pixelBatch("9991-hi",[
function(){
const body_smile_face_sun_hi = (() => {
  // にこにこ笑顔マーク　12fps・48コマ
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

  const SUN = "8a3608 bc5c08 e48a0c f8ac10 ffc81c ffde30 ffee64 fff8a8 fffde0";
  const CHEEK = ["#ff9c3c", "#ff8438", "#fc6c40", "#f85c48"];

  function face(cx, cy, rx, ry, happy) {
    const u = rx / 57, v = ry / 57;
    const X = d => cx + d * u, Y = d => cy + d * v;
    part(() => {
      ball(cx, cy, rx, ry, SUN, { spec: 0.16, tex: (x, y) => {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        return 0.2 - 0.04 * b + (a * a + b * b > 0.86 && a < 0.2 ? -0.06 : 0);
      } });
      flat(sEll(X(-26), Y(-36), 11 * u, 6 * v, -0.6), "#fffbd0");
      flat(sEll(X(-29), Y(-37), 5 * u, 3 * v, -0.6), "#ffffff");
      dot(X(-40), Y(-23), 2, "#fff8a8");
      // ほっぺ
      for (const s of [-1, 1]) {
        const px = X(s * 37), py = Y(9);
        fill(px - 11, py - 7, px + 11, py + 7, (x, y) => {
          const d = ((x - px) / (11 * u)) ** 2 + ((y - py) / (7 * v)) ** 2;
          if (d > 1) return 0;
          if (d > 0.6 && (x + y) % 2) return 0;
          return hex(CHEEK[d < 0.2 ? 2 : d < 0.45 ? 1 : 0]);
        });
        for (let i = -1; i <= 1; i++) line([[px + i * 5 - 1, py + 2], [px + i * 5 + 1, py - 2]], CHEEK[3]);
      }
      // 目
      for (const s of [-1, 1]) {
        const ex = X(s * 20), ey = Y(-12);
        if (happy) {
          line(curve([[ex - 10 * u, ey + 3], [ex - 5 * u, ey - 4], [ex, ey - 6], [ex + 5 * u, ey - 4], [ex + 10 * u, ey + 3]], 6), "#4a1c0c", 4);
        } else {
          flat(sEll(ex, ey, 7.5 * u, 11 * v), "#4a1c0c");
          flat(sEll(ex, ey + 4 * v, 4.5 * u, 5 * v), "#8a3c14");
          flat(sEll(ex, ey + 2 * v, 3.5 * u, 5 * v), "#240a08");
          flat(sEll(ex - 2.4 * u, ey - 4.5 * v, 3 * u, 3.6 * v), "#ffffff");
          dot(ex + 2.6 * u, ey + 5 * v, 1.6, "#fff4d0");
        }
        line(curve([[ex - 7 * u, Y(-29)], [ex, Y(-32.5)], [ex + 7 * u, Y(-29)]], 6), "#b45c0c", 2);
      }
      // 口
      const deep = happy ? 38 : 34;
      const mouth = sPoly(curve([[X(-27), Y(9)], [X(-14), Y(13)], [cx, Y(14)], [X(14), Y(13)], [X(27), Y(9)], [X(22), Y(25)], [X(11), Y(deep - 1)], [cx, Y(deep)], [X(-11), Y(deep - 1)], [X(-22), Y(25)], [X(-27), Y(9)]], 2));
      part(() => {
        solid(mouth, "3a0810 5a0c18 7c1422 9c202c", { bev: 5, base: 0.5, g: -0.4 });
        flat(sClip(sEll(cx, Y(deep - 1), 17 * u, 10 * v), mouth), "#f4566a");
        flat(sClip(sEll(cx, Y(deep - 2), 13 * u, 7 * v), mouth), "#ff8490");
        line([[cx, Y(deep - 7)], [cx, Y(deep - 2)]], "#d83c54");
        flat(sClip(sBox(cx, Y(13), 22 * u, 5 * v, 3), mouth), "#fffaf0");
        line([[cx, Y(14)], [cx, Y(17)]], "#d8c8c0");
      }, "#5a1c08");
      line([[X(-31), Y(11)], [X(-28), Y(8)], [X(-25), Y(7)]], "#8a3608", 2);
      line([[X(31), Y(11)], [X(28), Y(8)], [X(25), Y(7)]], "#8a3608", 2);
    }, "#6a2408");
  }

  function scene(t) {
    const k = t % 24;
    const hop = k < 14 ? Math.sin(k / 14 * Math.PI) : 0;
    const squash = k >= 14 ? [0.1, 0.13, 0.1, 0.03, -0.04, -0.06, -0.04, -0.01, 0.03, 0.07][k - 14] : -hop * 0.035;
    const rx = 52 * (1 + squash), ry = 52 * (1 - squash);
    const cy = Math.round(139 - ry - hop * 12);
    // 後光
    const glow = t >= 14 && t < 22 || t >= 38 && t < 46;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + i * Math.PI / 7;
      const r0 = 59 + (glow ? 3 : 0), r1 = r0 + (glow ? 10 : 7) - (i % 2 ? 3 : 0);
      const pts = [[82 + Math.cos(a) * r0, cy + Math.sin(a) * r0], [82 + Math.cos(a) * r1, cy + Math.sin(a) * r1]];
      part(() => line(pts, glow ? "#fff070" : "#ffc820", 3), "#a85008");
    }
    still("face" + k, () => face(82, cy, rx, ry, k >= 12 && k < 22));
    twinkle(t, 16, 26, 44, 11);
    twinkle(t, 20, 141, 118, 8);
    twinkle(t, 40, 138, 40, 11);
    twinkle(t, 44, 22, 122, 8);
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
return body_smile_face_sun_hi;
},
function(){
const body_raised_hand_hi = (() => {
  // 挙手する手のひら　12fps・48コマ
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

  const SKIN = "7c3026 a84c36 ce6e4a e89064 f8b080 ffcca0 ffe2c0 fff2dc";
  const SLEEVE = "101c5c 18308a 2250b8 3478dc 58a4f0 94d0fc";
  const skinTex = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.05;
  const fingers = [
    [[[66, 84], [57, 60], [52, 40]], 9.2, 8],
    [[[78, 80], [76, 50], [75, 25]], 9.6, 8.4],
    [[[92, 80], [97, 52], [100, 30]], 9.4, 8.2],
    [[[102, 88], [113, 68], [120, 50]], 8.6, 7.4]
  ];
  const thumb = [[70, 112], [52, 102], [40, 84]];
  const palm = sPoly(curve([[60, 76], [82, 70], [108, 80], [110, 100], [102, 120], [96, 128], [68, 128], [58, 114], [55, 94], [60, 76]], 5));

  function hand() {
    still("hand", () => {
      const parts = fingers.map(f => sTube(f[0], f[1], f[2]));
      const shape = sJoin(3.5, palm, sTube(thumb, 11, 8.5), ...parts);
      solid(shape, SKIN, { bev: 10, base: 0.6, g: 0.2, tex: skinTex, spec: 0.07 });
      // 指の付け根と関節のしわ
      for (const [p, r] of fingers) {
        const [a, b, c] = p;
        for (const [q, w] of [[b, r * 0.55], [[a[0] * 0.7 + b[0] * 0.3, a[1] * 0.7 + b[1] * 0.3], r * 0.6]]) {
          const dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy);
          const nx = -dy / len * w, ny = dx / len * w;
          line(curve([[q[0] - nx, q[1] - ny], [q[0], q[1] + 2], [q[0] + nx, q[1] + ny]], 5), "#ce6e4a");
        }
        flat(sEll(c[0] - 1, c[1] - 1, 4.5, 3.6), "#ffdcb8");
        put(c[0] - 3, c[1] - 3, hex("#fff2dc")); put(c[0] - 2, c[1] - 3, hex("#fff2dc"));
      }
      for (const [x0, y0, x1, y1] of [[67, 70, 64, 82], [85, 66, 85, 81], [103, 70, 100, 83]]) line([[x0, y0], [x1, y1]], "#a84c36", 1);
      // 手のひらの線
      line(curve([[64, 94], [76, 99], [92, 96], [106, 88]], 7), "#c05c40");
      line(curve([[64, 96], [74, 104], [86, 106], [100, 104]], 7), "#c05c40");
      line(curve([[65, 93], [76, 101], [80, 112], [79, 126]], 7), "#c05c40", 2);
      flat(sEll(67, 113, 7, 10, -0.5), "#f89c78");
      flat(sEll(65, 111, 4, 6, -0.5), "#ffb48c");
    }, "#4a1420");
    still("arm", () => {
      solid(sPoly([[66, 124], [98, 124], [101, 136], [63, 136]]), SKIN, { bev: 6, base: 0.52, tex: skinTex });
    }, "#4a1420");
    still("sleeve", () => {
      solid(sPoly(curve([[61, 133], [82, 130], [103, 133], [109, 148], [82, 151], [55, 148], [61, 133]], 4)), SLEEVE, { bev: 7, base: 0.54, tex: (x, y) => ((x + y) % 4 === 0 ? -0.06 : 0) });
      line([[75, 140], [72, 148]], "#18308a", 2);
      line([[93, 141], [96, 148]], "#18308a", 2);
      part(() => {
        solid(sBox(82, 134, 23, 5.5, 4), "9298c4 c8cee8 eef0fc ffffff", { bev: 3, base: 0.66 });
        ball(98, 134, 2.6, 2.6, "8a6410 e8b428 fff0a0", { spec: 0.3 });
      }, "#101040", true);
    }, "#0a1040");
  }

  function scene(t) {
    const k = t % 24;
    const hop = k < 12 ? Math.sin(k / 12 * Math.PI) : 0;
    const dip = k >= 12 && k < 18 ? [1, 3, 2, 1, 1, 0][k - 12] : 0;
    oy = Math.round(dip - hop * 7) - 2;
    hand();
    oy = 0;
    // 上向きの勢い線
    if (k >= 2 && k < 13) {
      const up = (k - 2) * 2;
      for (const [x, y, len] of [[28, 74, 14], [20, 96, 9], [136, 78, 14], [142, 102, 9]]) {
        part(() => line([[x, y - up], [x, y - up + len - (k > 8 ? 5 : 0)]], "#ffb428", 3), "#8a4a0c");
      }
    }
    twinkle(t, 7, 32, 34, 11);
    twinkle(t, 11, 132, 30, 8);
    twinkle(t, 30, 134, 52, 11);
    twinkle(t, 34, 30, 56, 7);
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
return body_raised_hand_hi;
},
function(){
const body_wave_hand_hi = (() => {
  // バイバイ振る手　12fps・48コマ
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

  const SKIN = "7c3026 a84c36 ce6e4a e89064 f8b080 ffcca0 ffe2c0 fff2dc";
  const KNIT = "0a3c34 106050 188a6c 2cb488 5cdca8 a4f4cc";
  const PX = 82, PY = 124;
  // 揃えた四本指（下端x, 下端y, 先端x, 先端y, 太さ）
  const FINGERS = [[65, 78, 62, 42, 8.2], [78, 74, 77, 28, 8.4], [92, 74, 93, 31, 8.3], [104, 80, 108, 49, 7.6]];

  function hand(a) {
    const P = p => turn(p, PX, PY, a);
    const palm = sPoly(P(curve([[58, 72], [82, 68], [112, 76], [112, 96], [104, 116], [96, 126], [68, 126], [60, 112], [56, 92], [58, 72]], 2)));
    const thumb = sTube(P([[68, 108], [50, 98], [42, 80]]), 10.5, 8);
    const digits = FINGERS.map(f => sTube(P([[f[0], f[1]], [f[2], f[3]]]), f[4] + 0.6, f[4]));
    part(() => {
      solid(sJoin(2, palm, thumb, ...digits), SKIN, { bev: 9, base: 0.62, g: 0.2, spec: 0.07 });
      for (let i = 0; i < 3; i++) {
        const l = FINGERS[i], r = FINGERS[i + 1];
        const x0 = (l[2] + r[2]) / 2, y0 = Math.max(l[3], r[3]) + 2, x1 = (l[0] + r[0]) / 2, y1 = (l[1] + r[1]) / 2 + 3;
        line(P([[x0, y0], [x1, y1]]), "#a84c36", 2);
        line(P([[x0 + 2, y0 + 4], [x1 + 2, y1 - 4]]), "#ffdcb8");
      }
      for (const f of FINGERS) {
        const [tip] = P([[f[2] - 1, f[3]]]);
        flat(sEll(tip[0], tip[1], 3.6, 3), "#ffdcb8");
        line(P([[f[0] - 4, (f[1] + f[3]) / 2 + 4], [f[0] + 3, (f[1] + f[3]) / 2 + 5]]), "#ce6e4a");
      }
      line(P(curve([[64, 90], [76, 96], [92, 94], [108, 86]], 5)), "#c05c40");
      line(P(curve([[65, 91], [76, 100], [79, 112], [77, 123]], 5)), "#c05c40", 2);
      line(P(curve([[62, 86], [54, 94], [60, 104]], 5)), "#ce6e4a");
    }, "#4a1420");
    part(() => {
      const cuff = sPoly(P(curve([[64, 121], [82, 119], [100, 121], [103, 135], [82, 138], [61, 135], [64, 121]], 3)));
      solid(cuff, KNIT, { bev: 5, base: 0.62, tex: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.14 });
      for (let i = 0; i < 7; i++) line(P([[66 + i * 5.4, 123], [65.4 + i * 5.7, 134]]), "#106050", 2);
    }, "#062620", true);
  }

  function scene(t) {
    const s = Math.sin(t / 24 * Math.PI * 2);
    // 腕の袖は揺れが小さい
    still("arm", () => {
      solid(sPoly([[62, 134], [102, 134], [110, 153], [54, 153]]), KNIT, { bev: 7, base: 0.48, tex: (x, y) => (((x >> 1) + y) % 4 === 0 ? -0.12 : 0) });
    }, "#062620");
    const step = Math.round(s * 6);
    still("hand" + step, () => hand(step / 6 * 0.27));
    const speed = Math.cos(t / 24 * Math.PI * 2);
    for (const side of [-1, 1]) {
      const strong = speed * side < -0.35 || Math.abs(s) > 0.8 && s * side > 0;
      for (const [r, span] of [[63, 0.27], [72, 0.2]]) {
        if (r > 65 && !strong) continue;
        const arc = [], base = side < 0 ? Math.PI + 0.42 : -0.42;
        for (let i = -4; i <= 4; i++) {
          const q = base + i / 4 * span;
          arc.push([PX + Math.cos(q) * r, 100 + Math.sin(q) * r]);
        }
        part(() => line(arc, strong ? "#ffd028" : "#ffe884", 3), "#8a4a0c");
      }
    }
    twinkle(t, 6, 132, 30, 10);
    twinkle(t, 18, 32, 30, 10);
    twinkle(t, 30, 140, 112, 7);
    twinkle(t, 42, 24, 118, 7);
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
return body_wave_hand_hi;
},
function(){
const body_heart_beat_line_hi = (() => {
  // 心拍と赤いハート　12fps・48コマ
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

  const RED = "4c0420 7c0824 ac1028 d81c2c f43438 ff5c4c ff8c6c ffc0a0";
  const CX = 82, CY = 82;
  const PATH = [[14, 86], [44, 86], [52, 77], [60, 86], [68, 86], [74, 96], [82, 46], [92, 118], [98, 86], [108, 86], [118, 72], [128, 86], [150, 86]];
  const marks = [0];
  for (let i = 1; i < PATH.length; i++) marks.push(marks[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  const TOTAL = marks[marks.length - 1];

  function point(d) {
    d = clamp(d, 0, TOTAL);
    let i = 1;
    while (i < marks.length - 1 && marks[i] < d) i++;
    const k = (d - marks[i - 1]) / (marks[i] - marks[i - 1]);
    return [PATH[i - 1][0] + (PATH[i][0] - PATH[i - 1][0]) * k, PATH[i - 1][1] + (PATH[i][1] - PATH[i - 1][1]) * k];
  }
  function piece(a, b) {
    const p = [point(a)];
    for (let i = 1; i < PATH.length - 1; i++) if (marks[i] > a && marks[i] < b) p.push(PATH[i]);
    p.push(point(b));
    return p;
  }
  function heart(level) {
    still("heart" + level, () => {
      const q = 3.85 + level * 0.09;
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2;
        pts.push([CX + Math.pow(Math.sin(a), 3) * 16 * q, CY - 8 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * q]);
      }
      const s = sPoly(pts);
      // 左右のふくらみに丸みを付ける
      const bulge = (x, y) => {
        let best = -0.34;
        for (const side of [-1, 1]) {
          const u = (x - CX - side * 27 * q / 3.85) / (40 * q / 3.85), v = (y - CY + 18) / (46 * q / 3.85);
          const d = u * u + v * v;
          if (d < 1) best = Math.max(best, (-0.44 * u - 0.56 * v + 0.7 * Math.sqrt(1 - d)) * 0.52 - 0.26);
        }
        return best;
      };
      solid(s, RED, { bev: 13, base: 0.54 + level * 0.02, g: 0.12, tex: bulge });
      line(curve([[CX - 52, CY - 14], [CX - 50, CY - 31], [CX - 40, CY - 41], [CX - 24, CY - 43]], 7), "#ffd0c0", 4);
      flat(sEll(CX - 44, CY - 36, 7, 4.5, -0.75), "#ffffff");
      dot(CX - 54, CY - 5, 2, "#ffd0c0");
      line(curve([[CX + 55, CY - 14], [CX + 44, CY + 11], [CX + 24, CY + 32], [CX + 6, CY + 47]], 8), "#ff7060", 2);
    }, "#30021a");
  }

  function scene(t) {
    const k = t % 24;
    const level = k < 10 ? [1, 3, 2, 0, 1, 3, 2, 1, 1, 0][k] : 0;
    heart(level);
    still("pulse", () => {
      part(() => {
        line(PATH, "#fff4f4", 4);
        line(PATH.map(p => [p[0], p[1] + 1]), "#ffc8d0", 1);
      }, "#4c0420", true);
    });
    // 左から右へ走る光
    const head = (t % 24) / 22 * (TOTAL + 30);
    const from = head - 46;
    if (head > 0 && from < TOTAL) {
      part(() => {
        line(piece(from, Math.min(head, TOTAL)), "#ffe45c", 4);
        if (head - 20 < TOTAL) line(piece(head - 20, Math.min(head, TOTAL)), "#fffbd0", 6);
      }, "#d86810");
      if (head <= TOTAL) {
        const p = point(head);
        spark(Math.round(p[0]), Math.round(p[1]), 10, "#ffe45c", "#a84808");
      }
    }
    if (k >= 1 && k < 8) {
      const r = k > 4 ? 2 : k * 0.5;
      for (const [x, y, dx, dy] of [[23, 38, -0.76, -0.65], [39, 27, -0.38, -0.92], [125, 27, 0.38, -0.92], [141, 38, 0.76, -0.65], [82, 42, 0, -1]]) {
        part(() => line([[x + dx * r, y + dy * r], [x + dx * (r + 7), y + dy * (r + 7)]], "#ff6470", 3), "#7c0824");
      }
    }
    twinkle(t, 12, 138, 124, 9, "#ffb0c0", "#8a1438");
    twinkle(t, 30, 28, 130, 9, "#ffb0c0", "#8a1438");
    twinkle(t, 40, 136, 30, 7);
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
return body_heart_beat_line_hi;
},
function(){
const body_strong_tooth_hi = (() => {
  // 歯ブラシと白い歯　12fps・48コマ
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

  const ENAMEL = "6a70ac 949cd0 bcc6e8 dce4f8 eef4fd fbfdff ffffff";
  const BLUE = "0c2068 12369c 1c5cc8 2e88e4 5cb8f8 a4e0ff";
  const BRISTLE = "5c90c0 90c4e4 c4e8f8 ecfaff ffffff";

  function tooth() {
    still("tooth", () => {
      const shape = sJoin(10,
        sEll(44, 56, 25, 24, -0.25), sEll(77, 56, 25, 24, 0.25),
        sBox(60.5, 70, 37, 22, 18),
        sTube([[38, 80], [39, 106], [45, 136]], 16, 7),
        sTube([[83, 80], [82, 106], [76, 136]], 16, 7));
      solid(shape, ENAMEL, { bev: 13, base: 0.72, g: 0.34, spec: 0.14 });
      // かみ合わせの溝とつや
      line(curve([[48, 40], [55, 46], [61, 48], [68, 45], [74, 40]], 7), "#a8b4dc", 2);
      line(curve([[34, 72], [29, 62], [31, 49], [39, 41], [48, 39]], 7), "#ffffff", 4);
      flat(sEll(35, 81, 3, 4, 0.1), "#ffffff");
      line(curve([[88, 68], [88, 86], [84, 106], [79, 124]], 6), "#c4cdee", 3);
      line(curve([[60, 96], [58, 106], [60, 116]], 5), "#c4cdee", 2);
    }, "#262660");
  }
  function brush(dx, dy) {
    ox = dx; oy = dy;
    still("bristle", () => {
      for (let i = 0; i < 7; i++) {
        const y = 40 + i * 6;
        part(() => solid(sBox(110, y + 2.5, 14, 3.2, 2), BRISTLE, { bev: 2.5, base: i % 3 === 1 ? 0.5 : 0.7, g: 0.4 }), "#3c6494");
      }
      line([[98, 41], [118, 41]], "#ffffff");
    }, "#24447c");
    still("handle", () => {
      solid(sTube(curve([[128, 72], [128, 90], [134, 110], [139, 126], [140, 138]], 5), 6, 8.5), BLUE, { bev: 7, base: 0.54, spec: 0.24 });
      solid(sBox(128, 59, 8, 24, 7), BLUE, { bev: 6, base: 0.58, spec: 0.24 });
      line(curve([[125, 72], [125, 92], [131, 110], [136, 126]], 6), "#a4e0ff", 2);
      solid(sTube([[133, 110], [139, 132]], 4.5, 5.5), "a8b4d8 dce4f8 ffffff", { bev: 4, base: 0.6 });
      for (let i = 0; i < 4; i++) line([[131 + i, 114 + i * 5], [138 + i, 113 + i * 5]], "#12369c");
    }, "#08103c", true);
    ox = oy = 0;
  }
  function bubble(x, y, r) {
    if (r < 2) return;
    part(() => {
      ball(x, y, r, r, "88b4e0 b8dcf4 e0f4ff ffffff", { spec: 0.3 });
      if (r > 4) {
        flat(sEll(x - r * 0.38, y - r * 0.4, r * 0.24, r * 0.2), "#ffffff");
        dot(x + r * 0.4, y + r * 0.34, 1, "#ffffff");
      }
    }, "#3c74b0");
  }

  function scene(t) {
    tooth();
    const scrub = Math.sin(t / 12 * Math.PI * 2);
    const dy = Math.round(scrub * 9), dx = Math.round(Math.abs(Math.cos(t / 12 * Math.PI * 2)) * 2);
    brush(dx, dy);
    // 泡はブラシの動きに合わせてふくらむ
    const pulse = i => Math.sin(t / 48 * Math.PI * 8 + i * 1.7);
    const foam = [[94, 40, 8], [99, 52, 10], [92, 63, 7], [100, 74, 9], [93, 83, 6], [89, 52, 5]];
    foam.forEach((f, i) => bubble(f[0] + Math.round(pulse(i + 2) * 2), Math.round(f[1] + dy * 0.5 + pulse(i) * 2), f[2] + pulse(i) * 1.2));
    // 浮かぶ泡
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 32) bubble([104, 96, 108][i] + Math.round(Math.sin(k / 5) * 3), 44 - Math.round(k * 0.9), k < 24 ? 5 - i * 0.5 : 5 - (k - 24) * 0.5);
    }
    if (t % 12 < 6) {
      for (const [x, y] of [[100, 96], [106, 103]]) line([[x, y + dy * 0.4], [x + 7, y + dy * 0.4 + 2]], "#5cb8f8", 2);
    }
    twinkle(t, 4, 28, 38, 13, "#8ce4ff", "#2a5a94");
    twinkle(t, 18, 71, 74, 9, "#8ce4ff", "#2a5a94");
    twinkle(t, 28, 22, 112, 9);
    twinkle(t, 40, 61, 130, 8, "#8ce4ff", "#2a5a94");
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
return body_strong_tooth_hi;
},
function(){
const body_foot_steps_hi = (() => {
  // 歩く左右の足　12fps・48コマ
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

  const DIM = "0c1850 142878 1c40a0 2a5cc0 4480d8 70a8e8 a4ccf4";
  const LIT = "0c4898 1470c4 20a0e4 3cc8f4 74e4fc b4f8ff eafffc";
  const SOLE = "5a608c 8e96bc c0c8e0 e8ecf8 ffffff";

  // 靴底。side=1 は右足（左右反転）
  function sole(side, on) {
    const cx = side < 0 ? 53 : 111, cy = side < 0 ? 94 : 70, tilt = side * 0.13;
    const P = p => turn(p.map(q => [cx - side * q[0], cy + q[1]]), cx, cy, tilt);
    const shape = sPoly(P(curve([[0, -48], [15, -45], [24, -31], [24, -14], [18, 0], [16, 13], [20, 28], [18, 41], [9, 48], [-5, 48], [-15, 41], [-17, 28], [-16, 14], [-21, -2], [-25, -20], [-21, -37], [-11, -46], [0, -48]], 4)));
    const grow = n => ({ box: [shape.box[0] - n, shape.box[1] - n, shape.box[2] + n, shape.box[3] + n], d: (x, y) => shape.d(x, y) - n });
    const ramp = on ? LIT : DIM, dark = on ? "#0c58a8" : "#0c1c60", bright = on ? "#d8ffff" : "#6c9ce0";
    still("sole" + side + on, () => {
      solid(grow(4), SOLE, { bev: 4, base: on ? 0.74 : 0.56, g: 0.34 });
      flat(grow(-0.5), on ? "#0a3c84" : "#080f38");
      solid(grow(-2), ramp, { bev: 6, base: 0.54, g: 0.3, tex: (x, y) => ((x % 4 === 0 && y % 4 === 0) ? -0.16 : 0) });
      const inner = grow(-5);
      const groove = (pts, w) => {
        const q = curve(P(pts), 8);
        for (let i = 1; i < q.length; i++) {
          if (inner.d(q[i][0], q[i][1]) > 0) continue;
          line([q[i - 1], q[i]], dark, w);
          line([[q[i - 1][0], q[i - 1][1] + w], [q[i][0], q[i][1] + w]], bright);
        }
      };
      // つま先の波形と、かかとの溝
      for (const y of [-34, -23, -12]) groove([[-22, y], [-11, y - 5], [0, y], [11, y + 4], [22, y - 2]], 4);
      for (const y of [25, 34]) groove([[-18, y], [-6, y + 3], [6, y + 3], [18, y]], 4);
      groove([[-14, 6], [0, 1], [14, -2]], 2);
      const [pad] = P([[1, 12]]);
      ball(pad[0], pad[1], 6.5, 6.5, on ? "c87c10 f4b41c ffe04c fff8b0 ffffff" : "44549c 6478b8 90a4d4 c0d0ec", { spec: 0.25 });
      line(P(curve([[-19, -30], [-12, -41], [-1, -44]], 5)), on ? "#ffffff" : "#a4ccf4", 2);
    }, on ? "#062458" : "#04081e");
  }

  function scene(t) {
    const left = t % 24 < 12;
    for (const side of [1, -1]) {
      const on = side < 0 ? left : !left;
      const k = t % 12;
      const bounce = on ? Math.round(Math.sin(Math.min(1, k / 8) * Math.PI) * 7) : 0;
      const land = !on && k < 3 ? [2, 1, 0][k] : 0;
      oy = land - bounce;
      sole(side, on ? 1 : 0);
      oy = 0;
      if (on && k >= 6) {
        const cx = side < 0 ? 53 : 111, cy = side < 0 ? 94 : 70, r = (k - 6) * 0.6;
        const marks = side < 0 ? [[-31 - r, -16, -36 - r, -20], [-31 - r, 2, -37 - r, 2], [-27 - r, 22, -32 - r, 27]] : [[31 + r, -16, 36 + r, -20], [31 + r, 2, 37 + r, 2], [27 + r, 22, 32 + r, 27]];
        for (const m of marks) part(() => line([[cx + m[0], cy + m[1]], [cx + m[2], cy + m[3]]], "#48d0f8", 3), "#0c58a8");
      }
    }
    twinkle(t, 4, 22, 40, 10, "#8ce8ff", "#1a4a90");
    twinkle(t, 16, 144, 24, 10, "#8ce8ff", "#1a4a90");
    twinkle(t, 28, 74, 38, 8);
    twinkle(t, 40, 94, 134, 8);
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
return body_foot_steps_hi;
},
function(){
const sci_volcano_model_hi = (() => {
  // 火山断面の模型　12fps・48コマ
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

  const GRASS = "0c3c24 145a2c 227c34 3a9c3a 64bc44 98d858 c8ee7c";
  const WOOD = "3c1a0c 5c2c12 844418 ac6424 cc8a3c e8b060 f8d490";
  const MAGMA = "7a0c10 b81c10 e83c10 fc6c14 ff9c1c ffcc30 ffee70 fffcd0";
  const STRATA = [["8c7468", "b49c8c", "d4c0ac"], ["6c3c24", "945834", "b87848"], ["a8641c", "d08c2c", "ecb04c"], ["54281c", "7c3c28", "a05838"], ["9c7c50", "c4a470", "e4c894"], ["4c3438", "6c4c4c", "8c6860"]];
  const mountain = sPoly(curve([[10, 134], [28, 120], [46, 90], [62, 57], [70, 50], [82, 53], [94, 49], [102, 57], [118, 90], [136, 120], [154, 134], [82, 138], [10, 134]], 3));
  const cut = sPoly([[70, 55], [94, 55], [102, 66], [120, 100], [136, 124], [146, 134], [46, 134], [52, 112], [62, 80]]);
  const chamber = sEll(85, 112, 27, 15, -0.06);
  const pipe = sTube([[85, 106], [81, 92], [84, 76], [82, 54]], 9, 5.5);
  const branch = sTube([[83, 90], [97, 80], [105, 74]], 4, 2);
  const lava = sJoin(4, chamber, pipe, branch);
  let mask = null;

  function base() {
    still("stand", () => {
      solid(sPoly([[12, 134], [152, 134], [149, 149], [15, 149]]), WOOD, { bev: 4, base: 0.46, g: 0.3, tex: (x, y) => (noise(x * 0.08, y * 0.9) - 0.5) * 0.28 });
      line([[14, 135], [150, 135]], "#f8d490");
      solid(sBox(82, 142, 17, 4, 1.5), "7a4a08 b87c10 e8ac24 ffd850 fff6b0", { bev: 2, spec: 0.2 });
      for (const x of [22, 142]) ball(x, 142, 2.6, 2.6, "7a4a08 e8ac24 fff6b0", { spec: 0.3 });
    }, "#1e0a04");
    still("hill", () => {
      solid(mountain, GRASS, { bev: 10, base: 0.5, g: 0.42, tex: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.24 + (noise(x * 0.9 + y * 0.4, y * 0.3) - 0.5) * 0.14 });
      // 山肌の木と岩
      for (const [x, y, s] of [[27, 124, 6], [38, 113, 5], [36, 128, 5], [46, 100, 4.5], [50, 86, 4], [58, 70, 3], [20, 130, 4], [134, 124, 6], [124, 110, 4.5], [113, 88, 3.5], [143, 131, 4]]) {
        part(() => {
          solid(sPoly([[x, y - s * 1.7], [x + s * 0.85, y], [x - s * 0.85, y]]), "06281c 0c4428 186430 30863a 58a844", { bev: 3, base: 0.46 });
          line([[x, y], [x, y + 2]], "#5c2c12", 2);
        }, "#041a14");
      }
      for (const [x, y] of [[66, 60], [99, 60], [110, 106]]) ball(x, y, 3.5, 2.5, "54404c 807078 b0a0a0 d8ccc4");
    }, "#06241a");
    still("section", () => {
      const s = sClip(cut, { box: cut.box, d: (x, y) => mountain.d(x, y) + 2 });
      fill(s.box[0], s.box[1], s.box[2], s.box[3], (x, y) => {
        if (s.d(x, y) > 0) return 0;
        const wave = y + Math.sin(x * 0.085) * 3.2 + (noise(x * 0.14, y * 0.05) - 0.5) * 5;
        const k = clamp(Math.floor((wave - 55) / 13.5), 0, 5);
        const seam = ((wave - 55) % 13.5 + 13.5) % 13.5;
        const grain = hash(x, y);
        let v = 0.58 - (x - 90) / 220 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.4;
        if (seam < 1.4) v = 0.05;
        else if (seam < 3) v += 0.3;
        if (grain > 0.95) v = 0.95;
        if (grain < 0.04) v = 0.08;
        return tone(R(STRATA[k].join(" ")), v, x, y);
      });
      // 火道のまわりの焼けた岩
      flat(sClip({ box: lava.box, d: (x, y) => lava.d(x, y) - 3.5 }, s), "#341418");
    }, "#2a1008");
    still("vent", () => {
      solid(sEll(82, 53, 13, 4.5), "2a0c10 541418 8c2414 c84414", { bev: 3, base: 0.5, g: -0.4 });
    }, "#1e0a08");
  }

  function molten(t) {
    if (!mask) {
      mask = [];
      fill(lava.box[0], lava.box[1], lava.box[2], lava.box[3], (x, y) => {
        const d = lava.d(x, y);
        if (d <= 0) mask.push(x, y, d, noise(x * 0.16, y * 0.16), noise(x * 0.4, y * 0.4));
        return 0;
      });
    }
    const r = R(MAGMA), a = t / 48 * Math.PI * 2;
    const beat = Math.sin(a * 2);
    for (let i = 0; i < mask.length; i += 5) {
      const x = mask[i], y = mask[i + 1], d = mask[i + 2];
      const depth = clamp(-d / 7, 0, 1);
      let v = 0.18 + depth * 0.44;
      // 下から上へ昇る帯
      const band = (((y + t * 24 / 12 + mask[i + 3] * 10) % 16) + 16) % 16;
      if (band < 6) v += 0.24 * Math.sin(band / 6 * Math.PI) + 0.05;
      v += (mask[i + 4] - 0.5) * 0.3 + beat * 0.07;
      if (y > 100) {
        const swirl = Math.sin((x - 85) * 0.22 + a * 2) + Math.sin((y - 112) * 0.4 - a * 3);
        v += swirl * 0.08;
        if (d > -2) v -= 0.08;
      }
      put(x, y, tone(r, v, x, y));
    }
    // 泡
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 24;
      const x = 66 + i * 7 + Math.round(hash(i, 2) * 4), y = 120 - Math.round(k * 0.6);
      if (chamber.d(x, y) < -3) dot(x, y, k < 16 ? 2 : 1, k % 8 < 4 ? "#ffee70" : "#ffcc30");
    }
  }

  function scene(t) {
    base();
    part(() => molten(t), "#4c0c10");
    // 噴き出す溶岩
    for (let i = 0; i < 5; i++) {
      const k = (t + i * 5) % 16;
      const dir = [-1, 0.7, -0.4, 1.1, 0.2][i];
      const x = 82 + dir * k * 1.5, y = 51 - k * 2.4 + k * k * 0.16;
      if (k < 13) part(() => ball(x, y, k < 8 ? 2.6 : 1.6, k < 8 ? 2.6 : 1.6, "e83c10 ff9c1c ffee70", { spec: 0.3 }), "#7a0c10");
    }
    // 煙
    const puffs = [];
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      puffs.push([k, 82 + Math.sin(k / 9 + i) * 3 + k * 0.55, 44 - k * 0.72, k < 30 ? 4 + k * 0.23 : 10.9 - (k - 30) * 0.42]);
    }
    puffs.sort((a, b) => b[0] - a[0]);
    for (const [k, x, y, r] of puffs) {
      if (r < 2) continue;
      part(() => {
        const ramp = k < 8 ? "7c5860 b08880 d8bcae f4e4d8" : "6c6c90 9c9cb8 c8c8dc ececf6 ffffff";
        ball(x, y, r, r * 0.86, ramp, { spec: 0.1 });
        if (r > 5) {
          ball(x - r * 0.65, y + r * 0.25, r * 0.55, r * 0.5, ramp, { spec: 0.1 });
          ball(x + r * 0.6, y - r * 0.2, r * 0.6, r * 0.55, ramp, { spec: 0.1 });
        }
      }, "#48486c");
    }
    twinkle(t, 10, 22, 60, 7);
    twinkle(t, 34, 142, 86, 7);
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
return sci_volcano_model_hi;
},
function(){
const sci_weather_vane_hi = (() => {
  // 屋根の風見鶏　12fps・48コマ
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

  const IRON = "07060f 131122 211e36 343050 4e4a70 747098 a8a4c8";
  const TILE = "4c0c18 74161c a02822 c8422c e86a3c fc9858 ffc488";
  const GILT = "6a3c08 a06c10 d8a020 ffd448 fff4a8";
  const CX = 82;

  function roof() {
    still("roof", () => {
      const s = sPoly([[82, 119], [146, 149], [146, 152], [18, 152], [18, 149]]);
      fill(18, 119, 146, 152, (x, y) => {
        if (s.d(x, y) > 0) return 0;
        const row = Math.floor((y - 119) / 7), u = x + (row & 1) * 6, col = Math.floor(u / 12);
        const fx = ((u % 12) + 12) % 12, fy = (y - 119) % 7;
        let v = (x < CX ? 0.64 : 0.44) + (hash(col, row) - 0.5) * 0.2;
        const lip = 5.2 - Math.pow((fx - 5.5) / 5.5, 2) * 2.4;
        if (fy > lip) v = 0.08;
        else if (fy > lip - 1.3) v += 0.22;
        if (fx < 1) v -= 0.34;
        return tone(R(TILE), v + (noise(x * 0.7, y * 0.7) - 0.5) * 0.08, x, y);
      });
      for (const side of [-1, 1]) {
        part(() => solid(sTube([[CX, 119], [CX + side * 64, 149]], 3.6), "2c2a4c 4c4a70 74729a a4a2c4 d4d2e8", { bev: 3.6 }), "#180c20");
      }
      part(() => {
        solid(sBox(CX, 119, 11, 6, 3), "2c2a4c 4c4a70 74729a a4a2c4 d4d2e8", { bev: 4, spec: 0.2 });
        line([[73, 119], [91, 119]], "#d4d2e8");
      }, "#180c20", true);
    }, "#2a0610");
    still("pole", () => {
      solid(sTube([[CX, 116], [CX, 68]], 2.8), IRON, { bev: 2.8, base: 0.62 });
      // 東西南北の十字
      for (const [dx, dy] of [[-40, 0], [40, 0], [-17, -9], [17, 9]]) {
        part(() => {
          solid(sTube([[CX, 95], [CX + dx, 95 + dy]], 2.2), IRON, { bev: 2, base: 0.6 });
          ball(CX + dx, 95 + dy, 5, 5, GILT, { spec: 0.3 });
        }, "#06040e");
        line([[CX, 94], [CX + dx * 0.85, 94 + dy * 0.85]], "#a8a4c8");
      }
      for (const y of [83, 106]) ball(CX, y, 5.5, 4, IRON, { spec: 0.35 });
      ball(CX, 95, 6, 6, GILT, { spec: 0.3 });
      line([[CX - 1, 112], [CX - 1, 72]], "#a8a4c8");
    }, "#06040e");
  }

  // 矢と風見鶏。w は横方向の見かけの幅（負なら裏返り）
  function vane(w) {
    const P = p => p.map(q => [CX + q[0] * w, q[1]]);
    const thin = Math.abs(w) < 0.5;
    part(() => {
      part(() => solid(sTube(P([[-46, 68], [44, 68]]), 2.6), IRON, { bev: 2.6, base: 0.64 }), "#06040e");
      part(() => solid(sPoly(P([[62, 68], [40, 55], [45, 68], [40, 81]])), IRON, { bev: 4, base: 0.6 }), "#06040e");
      part(() => {
        solid(sPoly(P([[-34, 68], [-46, 55], [-62, 55], [-52, 68], [-62, 81], [-46, 81]])), IRON, { bev: 4, base: 0.56 });
        line(P([[-56, 58], [-44, 68], [-56, 78]]), "#747098");
        line(P([[-50, 58], [-38, 68], [-50, 78]]), "#747098");
      }, "#06040e");
      for (const x of [-9, 7]) {
        part(() => {
          line(P([[x, 50], [x + 1, 64]]), "#343050", 3);
          line(P([[x - 3, 66], [x + 1, 63], [x + 6, 66]]), "#343050", 2);
        }, "#06040e");
      }
      part(() => {
        const bird = curve([[24, 25], [20, 20], [14, 18], [9, 21], [7, 28], [4, 35], [-3, 37], [-8, 33], [-13, 22], [-21, 14], [-31, 12], [-38, 17], [-40, 26], [-34, 22], [-29, 22], [-34, 28], [-34, 37], [-29, 31], [-24, 31], [-25, 40], [-18, 38], [-13, 48], [-4, 54], [7, 53], [16, 47], [20, 39], [19, 31], [23, 29], [24, 25]], 3);
        solid(sPoly(P(bird)), IRON, { bev: 7, base: 0.52, g: 0.3, spec: 0.22 });
        if (!thin) {
          line(P(curve([[-8, 42], [0, 39], [10, 41], [6, 47], [-2, 48], [-8, 42]], 6)), "#747098");
          line(P([[-5, 44], [6, 43]]), "#4e4a70");
          line(P([[-2, 46], [4, 46]]), "#4e4a70");
          line(P(curve([[-35, 20], [-27, 16], [-19, 20], [-13, 30], [-10, 37]], 5)), "#747098");
          line(P(curve([[-31, 29], [-24, 26], [-18, 31], [-14, 40]], 5)), "#4e4a70");
        }
      }, "#06040e");
      // とさか・くちばし・肉垂れ・目
      part(() => {
        for (const [x, y, r] of [[10, 16, 3.6], [15, 13, 4], [20, 16, 3.4]]) ball(CX + x * w, y, Math.max(1, r * Math.abs(w)), r, "74101c b81c24 e83c30 ff7450 ffb080", { spec: 0.3 });
        flat(sEll(CX + 20 * w, 32, Math.max(1, 2.8 * Math.abs(w)), 4.5), "#d82c28");
      }, "#3c040c");
      part(() => solid(sPoly(P([[23, 22], [33, 26], [23, 30]])), GILT, { bev: 2, base: 0.64 }), "#3a1c04");
      if (!thin) {
        dot(CX + 17 * w, 23, 2.4, "#ffd448");
        put(CX + 17 * w, 23, hex("#06040e"));
      }
    }, "#a8a4c8");
    part(() => ball(CX, 68, 5.5, 5.5, GILT, { spec: 0.3 }), "#3a1c04");
  }

  function scene(t) {
    roof();
    const theta = Math.sin(t / 48 * Math.PI * 2) * 2.15 + 0.35;
    const c = Math.cos(theta);
    const w = Math.round((c < 0 ? -1 : 1) * (0.4 + 0.6 * Math.sqrt(Math.abs(c))) * 20) / 20;
    still("vane" + w, () => vane(w));
    // 風の流れ
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 24;
      if (k > 17) continue;
      const y = [40, 88, 58, 106][i], x0 = [8, 112, 130, 12][i] + k * 1.3;
      const len = Math.sin(k / 17 * Math.PI) * 22;
      if (len < 4) continue;
      const p = [];
      for (let j = 0; j <= 8; j++) {
        const x = x0 + len * j / 8;
        p.push([Math.min(154, x), y + Math.sin(x * 0.16) * 2.4]);
      }
      part(() => line(p, "#a4e0ff", 2), "#3c74b0");
    }
    twinkle(t, 5, 130, 30, 9);
    twinkle(t, 27, 30, 34, 9);
    twinkle(t, 40, 124, 122, 6);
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
return sci_weather_vane_hi;
},
function(){
const sci_rain_gauge_hi = (() => {
  // 雨量計のガラス筒　12fps・48コマ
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

  const GLASS = "7ca4d0 9cc4e4 bcdcf0 d8eefa ecf8ff ffffff";
  const WATER = "08246c 0c3c9c 1460c4 228ce0 48b4f4 88d8fc ccf4ff";
  const METAL = "2c2c4c 4c4e70 747898 a4aac4 d4d8e8 ffffff";
  const CX = 82, W = 31, TOP = 34, FOOT = 134;
  const tube = sJoin(0, sBox(CX, (TOP + FOOT) / 2, W, (FOOT - TOP) / 2, 0), sEll(CX, FOOT, W, 7));

  function gauge() {
    still("base", () => {
      solid(sJoin(0, sEll(CX, 145, 46, 8), sBox(CX, 142, 46, 3, 0), sEll(CX, 139, 46, 8)), METAL, { bev: 4, base: 0.36, g: 0.5 });
      solid(sEll(CX, 139, 45, 7.5), METAL, { bev: 4, base: 0.6, g: 0.4, spec: 0.2 });
      flat(sEll(CX, 137.5, 36, 6), "#3c3e60");
    }, "#14122a");
    still("glass", () => {
      fill(CX - W, TOP, CX + W, FOOT + 7, (x, y) => {
        if (tube.d(x, y) > 0) return 0;
        const u = (x - CX) / W;
        let v = 0.52 + Math.pow(Math.abs(u), 3) * -0.34 - u * 0.08;
        if (u > -0.74 && u < -0.5) v = 0.94;
        if (u > -0.44 && u < -0.36) v = 0.78;
        if (u > 0.66 && u < 0.76) v = 0.82;
        if (u > 0.9) v = 0.16;
        if (u < -0.92) v = 0.3;
        return tone(R(GLASS), v, x, y);
      });
    }, "#244878");
  }
  function water(level, t) {
    const a = t / 48 * Math.PI * 2;
    const surf = x => level + Math.sin((x - CX) * 0.16 + a * 4) * 1.4;
    const r = R(WATER);
    fill(CX - W + 2, level - 8, CX + W - 2, FOOT + 5, (x, y) => {
      const u = (x - CX) / (W - 2), edge = 6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > FOOT + edge - 1) return 0;
      const top = surf(x);
      if (y < top - edge) return 0;
      if (y <= top + edge) return tone(r, y < top - edge + 1.6 ? 0.96 : 0.72 - u * 0.1 + (noise(x * 0.2 - t * 0.5, y * 0.5) - 0.5) * 0.24, x, y);
      let v = 0.54 - (y - top) / (FOOT - level) * 0.3 - Math.pow(Math.abs(u), 3) * 0.24;
      v += Math.max(0, Math.sin(x * 0.21 + Math.sin(y * 0.13 + a * 2) * 2.2)) * 0.1;
      if (u > -0.74 && u < -0.5) v += 0.3;
      if (u > 0.66 && u < 0.76) v += 0.2;
      return tone(r, v, x, y);
    });
    for (let i = 0; i < 7; i++) {
      const k = (t + i * 7) % 48, x = CX - 20 + hash(i, 7) * 40 + Math.sin(k / 5 + i) * 2;
      const y = FOOT - k * 0.75;
      if (y > level + 10) {
        dot(x, y, i % 3 === 0 ? 2.2 : 1.4, "#88d8fc");
        put(x - 1, y - 1, hex("#ffffff"));
      }
    }
  }
  function marks() {
    still("marks", () => {
      for (let i = 0; i <= 8; i++) {
        const y = 50 + i * 10, long = i % 2 === 0 ? 20 : 11;
        line([[CX + 27 - long, y + 2], [CX + 27, y + 2]], "#103c70", 2);
        line([[CX + 27 - long, y], [CX + 27, y]], "#ffffff", 2);
      }
      line([[CX - 20, 42], [CX - 20, 74]], "#ffffff", 3);
      line([[CX - 20, 80], [CX - 20, 86]], "#ffffff", 3);
    });
  }
  function rim() {
    still("rim", () => {
      const ring = sCut(sEll(CX, TOP, W + 6, 10), sEll(CX, TOP, W - 2, 6));
      solid(ring, METAL, { bev: 3.5, base: 0.64, g: 0.5, spec: 0.22 });
    }, "#14122a", true);
    still("collar", () => {
      solid(sCut(sJoin(0, sEll(CX, FOOT + 3, W + 5, 8), sBox(CX, FOOT - 1, W + 5, 4, 0)), sEll(CX, FOOT - 5, W + 5, 8)), METAL, { bev: 3, base: 0.54, g: 0.5 });
    }, "#14122a");
  }
  function drop(x, y, s) {
    part(() => {
      const shape = sJoin(2.5 * s, sEll(x, y, 4.2 * s, 4.2 * s), sTube([[x, y - 2], [x, y - 10 * s]], 2.6 * s, 0.4));
      solid(shape, "0c3c9c 1460c4 228ce0 48b4f4 88d8fc ccf4ff", { bev: 3, base: 0.6, g: 0.4, spec: 0.2 });
      put(x - 1.5 * s, y - 1, hex("#ffffff")); put(x - 1.5 * s, y, hex("#ffffff"));
    }, "#08246c");
  }

  function scene(t) {
    const level = Math.round(96 - Math.sin(t / 48 * Math.PI) * 3);
    gauge();
    water(level, t);
    marks();
    // 筒の中を落ちる雨粒と波紋
    for (const [phase, x] of [[0, 72], [16, 88], [32, 78]]) {
      const k = (t - phase + 48) % 48;
      const y = 26 + k * k * 0.5 + k * 3;
      if (y < level - 2) drop(x, Math.round(y), 1);
      const hit = k - 9;
      if (hit >= 0 && hit < 10) {
        const rx = 4 + hit * 2, ry = 1.5 + hit * 0.45;
        const ring = [];
        for (let i = 0; i <= 24; i++) {
          const q = i / 24 * Math.PI * 2;
          ring.push([clamp(x + Math.cos(q) * rx, CX - W + 4, CX + W - 4), level + Math.sin(q) * ry]);
        }
        line(ring, hit < 6 ? "#ffffff" : "#ccf4ff");
        if (hit < 5) {
          for (const s of [-1, 1]) dot(x + s * (3 + hit * 1.8), level - 8 + (hit - 2) * (hit - 2) * 1.2, 1.4, "#ccf4ff");
        }
      }
    }
    rim();
    // 外を降る雨
    for (const [x, off, s] of [[30, 0, 1], [139, 10, 1.1], [42, 22, 0.75], [126, 30, 0.75], [146, 38, 0.65], [20, 34, 0.65]]) {
      const k = (t + off) % 48;
      const y = 24 + k * 2.6;
      if (y < 128) drop(x, Math.round(y), s);
    }
    twinkle(t, 10, 60, 52, 7, "#a8e4ff", "#1a4a90");
    twinkle(t, 26, 102, level + 6, 8, "#a8e4ff", "#1a4a90");
    twinkle(t, 40, 58, 120, 6, "#a8e4ff", "#1a4a90");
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
return sci_rain_gauge_hi;
},
function(){
const sci_planet_saturn_hi = (() => {
  // 環のある土星　12fps・48コマ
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

  const CX = 82, CY = 82, RB = 40, IN = 47, OUT = 76;
  const BODY = R("3c1c28 6c3828 9c5c2c c88834 e8ac44 f8c85c ffe084 fff0b0 fffae0");
  const RING = R("4c3040 7c5c58 a88868 ccb080 e8d09c f8e8bc fff8dc ffffff");
  // 北から南への縞の明るさ
  const BANDS = [-0.2, -0.16, -0.08, -0.13, 0.0, -0.04, 0.1, 0.06, -0.07, 0.12, 0.16, 0.07, 0.2, 0.2, 0.1, -0.06, 0.08, 0.13, -0.02, 0.06, -0.1, -0.04, -0.14, -0.18];
  // 環の内側から外側（-1 はすき間）
  const PROFILE = (() => {
    const out = [];
    for (let i = 0; i <= (OUT - IN) * 4; i++) {
      const r = IN + i / 4;
      let v = -1;
      if (r < 53) v = 0.28 + (hash(Math.floor(r * 1.3), 3) - 0.5) * 0.22;
      else if (r < 65) v = 0.72 + (hash(Math.floor(r * 0.9), 5) - 0.5) * 0.34 + (r > 57 && r < 62 ? 0.1 : 0);
      else if (r < 67.5) v = -1;
      else if (r < 72.5) v = 0.6 + (hash(Math.floor(r), 8) - 0.5) * 0.2;
      else if (r < 73.2) v = -1;
      else if (r < OUT) v = 0.5;
      out.push(v);
    }
    return out;
  })();
  const LX = -0.52, LY = -0.62, LZ = 0.59;

  function planet(roll, sin, spin) {
    const cos = Math.sqrt(1 - sin * sin), cr = Math.cos(roll), sr = Math.sin(roll);
    // 光の向きも惑星の座標に合わせて回す
    const lu = LX * cr + LY * sr, lv = LY * cr - LX * sr;
    const nl = -lv * cos + LZ * sin;
    for (let y = CY - 58; y <= CY + 58; y++) {
      for (let x = CX - 76; x <= CX + 76; x++) {
        const dx = x - CX, dy = y - CY;
        const u = dx * cr + dy * sr, v = dy * cr - dx * sr;
        const d2 = u * u + v * v, rho = Math.sqrt(u * u + v * v / (sin * sin));
        const inBody = d2 <= RB * RB;
        let ring = -1;
        if (rho >= IN && rho < OUT) ring = PROFILE[Math.floor((rho - IN) * 4)];
        // 手前側の環（下半分）は本体より前
        if (ring >= 0 && (v > 0 || !inBody)) {
          const z = v * cos / sin;
          const b = u * lu + v * lv + z * LZ, c = u * u + v * v + z * z - RB * RB;
          let t = ring + 0.06 - u / 420;
          if (b < 0 && b * b - c > 0) t = t * 0.35 - 0.02;
          const a = Math.atan2(v / sin, u);
          t += (noise(a * 9 - spin, rho * 0.8) - 0.5) * 0.16;
          put(x, y, tone(RING, t, x, y));
          continue;
        }
        if (!inBody) continue;
        const z = Math.sqrt(RB * RB - d2);
        const lat = Math.asin(clamp((-v * cos + z * sin) / RB, -1, 1));
        const lon = Math.atan2(u, z * cos + v * sin);
        const wave = lat + (noise(lon * 3 + spin, lat * 9) - 0.5) * 0.14;
        const f = clamp((0.5 - wave / Math.PI) * (BANDS.length - 1), 0, BANDS.length - 1.001);
        const k = Math.floor(f);
        const band = BANDS[k] + (BANDS[k + 1] - BANDS[k]) * ease((f - k - 0.3) / 0.4);
        const light = (u * lu + v * lv + z * LZ) / RB;
        let t = 0.14 + Math.max(0, light) * 0.62 + band * 0.75;
        if (light > 0.93) t += 0.07;
        if (d2 > (RB - 2.5) * (RB - 2.5) && u * lu + v * lv < -8) t += 0.1;
        // 環が本体に落とす影
        const s = -(-v * cos + z * sin) / nl;
        if (s > 0) {
          const qu = u + s * lu, qv = v + s * lv, qz = z + s * LZ;
          const q = Math.sqrt(qu * qu + qv * qv + qz * qz);
          if (q >= IN && q < OUT && PROFILE[Math.floor((q - IN) * 4)] >= 0.4) t -= 0.3;
        }
        put(x, y, tone(BODY, t, x, y));
      }
    }
  }

  function scene(t) {
    const a = t / 48 * Math.PI * 2;
    const roll = -0.38 + Math.sin(a) * 0.075, sin = 0.36 + Math.cos(a) * 0.035;
    // 背景の小さな星
    for (const [x, y, p] of [[34, 30, 0], [136, 134, 20], [128, 24, 33], [24, 124, 10]]) {
      const k = (t + p) % 48;
      if (k < 30) {
        part(() => {
          put(x, y, hex("#fff8d0"));
          if (k > 6 && k < 24) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, hex("#ffe078"));
        }, "#6c5490");
      }
    }
    part(() => planet(roll, sin, t / 48 * 6), "#2c1428");
    // 環の上を流れるきらめき
    for (const [at, r, q] of [[0, 59, 2.4], [8, 70, 0.5], [17, 57, 1.35], [26, 61, 3.0], [33, 69, 2.0], [41, 58, 0.15]]) {
      const u = Math.cos(q) * r, v = Math.sin(q) * r * sin;
      const x = Math.round(CX + u * Math.cos(roll) - v * Math.sin(roll)), y = Math.round(CY + u * Math.sin(roll) + v * Math.cos(roll));
      twinkle(t, at, x, y, 7, "#ffe9a0", "#8a6430", 10);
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
return sci_planet_saturn_hi;
}
]);
