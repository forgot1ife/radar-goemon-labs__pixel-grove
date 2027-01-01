window.pixelBatch("9661-mono",[
function(){
const sport_baseball_bat_mono = (() => {
  // 木製バットと球　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo = 0.1, hi = 1.2) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry;
      const l = clamp(-0.45 * a - 0.6 * b + 0.66 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
      return dith(lo + (hi - lo) * l, x, y);
    };
  }
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 36;
  const BAT = Math.atan2(-101, 97); // グリップ端(24,130)から先端へ向かう角度
  function halfW(u) {
    if (u < -3 || u > 140) return -1;
    if (u < 7) return u < 0 ? 9 + u : 9;
    if (u < 46) return 5.2;
    if (u < 96) { const t = (u - 46) / 50; return 5.2 + 8.8 * t * t * (3 - 2 * t); }
    if (u < 130) return 14;
    return 14 * Math.sqrt(Math.max(0, 1 - ((u - 130) / 10) ** 2));
  }
  const batShape = [-3, -15, 141, 15, (u, v) => Math.abs(v) <= halfW(u)];
  function wood() {
    return (u, v, x, y) => {
      const w = halfW(u), n = v / (w || 1);
      if (u > 12 && u < 45) return ((u + v * 0.9 + 60) % 6) < 2.6 ? 1 : dith(n > 0.35 ? 0.5 : 1, x, y); // 滑り止めの巻き
      if (u >= 45 && u < 47.5) return 1;
      if (u > 6.5 && u < 9) return 1;
      const oa = ((u - 108) / 13) ** 2 + (v / 7.5) ** 2; // 焼き印
      if (oa < 1) {
        if (oa > 0.62) return 1;
        return Math.abs(v) < 1 && Math.abs(u - 108) < 7 || Math.abs(Math.abs(u - 108) - 3) < 0.8 && Math.abs(v) < 3.2 ? 1 : 2;
      }
      if (n > 0.86) return dith(0.72, x, y);
      for (const g of [-0.42, 0.12, 0.55]) { // 木目
        const line = g * w + 1.7 * Math.sin(u * 0.075 + g * 9);
        if (Math.abs(v - line) < 0.62 && u > 50 && ((u + g * 90) % 37) < 29) return 1;
      }
      if (n > 0.55) return dith(0.3, x, y);
      if (n > 0.15) return dith(0.68, x, y);
      if (n < -0.78) return dith(0.85, x, y);
      return 2;
    };
  }
  function ballArt(cx, cy, r, rot) {
    P(oval(cx, cy, r, r), ball(cx, cy, r, r, 0.3, 1.55), 3);
    for (const side of [-1, 1]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      const ox = cx + side * 1.2 * r * c, oy = cy + side * 1.2 * r * s, R = 0.86 * r;
      const mid = Math.atan2(cy - oy, cx - ox);
      const pts = [];
      for (let k = -4; k <= 4; k++) pts.push([ox + Math.cos(mid + k * 0.2) * R, oy + Math.sin(mid + k * 0.2) * R]);
      stroke(pts, 1.3, (u, v) => (Math.hypot(u - cx, v - cy) < r - 1 ? 1 : 0));
      for (let k = -3; k <= 3; k++) { // V字の縫い目
        const a = mid + k * 0.24, px = ox + Math.cos(a) * R, py = oy + Math.sin(a) * R;
        for (const d of [-0.85, 0.85]) {
          const q = [px + Math.cos(a + d) * 5.4, py + Math.sin(a + d) * 5.4];
          stroke([[px, py], q], 1.7, (u, v) => (Math.hypot(u - cx, v - cy) < r - 1.5 ? 1 : 0));
        }
      }
    }
  }
  const bat = bake(() => {
    at(24, 130, BAT);
    P(batShape, wood(), 3);
    P(oval(-2.5, 0, 3.5, 8.5), flat(0.45), 2);
  });
  const balls = {}; // 高さと潰れ具合ごとの球
  function scene(f) {
    let h = 0;
    if (f < 18) h = Math.round(64 * (f / 18) * (1 - f / 18));
    else if (f < 28) h = Math.round(24 * ((f - 18) / 10) * (1 - (f - 18) / 10));
    const squash = f === 18 || f === 19 || f === 28 || f === 0;
    // 球の影
    at();
    P(oval(107, 141, 25 - h * 0.6, 4), flat(0.3), 0);
    blit(bat);
    if (f >= 6 && f < 26) { // 木肌を走る光
      const g = (f - 6) * 9;
      at(24, 130, BAT);
      P(batShape, (u, v) => (Math.abs(u - g - v * 0.7) < 3.5 && v < halfW(u) * 0.8 ? 2 : 0), -1);
    }
    const key = h * 2 + (squash ? 1 : 0);
    blit(balls[key] || (balls[key] = bake(() => {
      at(3, 0, 0, 104, 139, squash ? 1.07 : 1, squash ? 0.92 : 1);
      ballArt(104, 110, 29, -0.18 + h * 0.025);
    })), 0, -h);
    at();
    if (squash) {
      for (const s of [-1, 1]) {
        stroke([[107 + s * 33, 136], [107 + s * 39, 133]], 2);
        stroke([[107 + s * 31, 143], [107 + s * 38, 144]], 2);
      }
    }
    twinkle(f, 19, LOOP, 126, 18, 9);
    twinkle(f, 3, LOOP, 140, 96, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_baseball_bat_mono;
},
function(){
const sport_ice_skates_mono = (() => {
  // 白いスケート靴　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 36;
  const upper = [[39, 4], [45, 1], [70, 2], [75, 7], [73, 24], [76, 40], [79, 54], [78, 66], [6, 66], [1, 60], [1, 52], [7, 46], [18, 41], [28, 36], [36, 26], [39, 14]];
  function skate(far) {
    // 舌革
    P(poly([[39, 8], [39, -3], [47, -5], [55, -1], [53, 10]]), flat(0.82), 2);
    P(poly(upper), (u, v, x, y) => {
      let l = 1.12 - clamp((u - 58) / 20) * 0.45 - clamp((v - 50) / 16) * 0.3 - (far ? 0.14 : 0);
      if (u < 14 && v < 54) l -= 0.1;
      if (Math.hypot(u - 12, v - 51) < 4.5) l = 1;
      return dith(l, x, y);
    }, 3);
    // 縫い線
    for (const line of [[[17, 43], [23, 52], [24, 64]], [[46, 36], [52, 46], [55, 63]], [[60, 10], [62, 34], [68, 47], [77, 50]]]) {
      stroke(line, 1.3, (u, v) => (((u + v) % 5) < 3.2 ? 1 : 0));
    }
    // 足首のクッション
    P(path([[44, 3], [56, 5], [72, 4]], 6), (u, v, x, y) => (v > 5.5 ? dith(0.55, x, y) : 2), 2);
    // ひも
    const a = [[41, 12], [39, 20], [35, 28], [29, 35], [21, 40]], b = [[55, 14], [53, 22], [49, 30], [43, 37], [34, 43]];
    for (let i = 0; i < 4; i++) {
      stroke([a[i], b[i + 1]], 2.4);
      stroke([b[i], a[i + 1]], 2.4);
    }
    for (const [x, y] of a.concat(b)) P(oval(x, y, 1.8, 1.8), W, 1);
    // ちょう結び
    P(oval(32, 5, 8, 4.6, 0.45), W, 2);
    P(oval(56, 7, 8, 4.4, -0.35), W, 2);
    P(oval(32, 5, 3.4, 1.4, 0.45), K, 0);
    P(oval(56, 7, 3.4, 1.4, -0.35), K, 0);
    stroke([[43, 11], [36, 18], [30, 19]], 2.6, W, 1);
    stroke([[46, 11], [52, 19], [59, 20]], 2.6, W, 1);
    P(oval(44, 10, 4, 3.4), W, 2);
    // 底とかかと
    P(poly([[2, 66], [79, 66], [78, 71], [5, 71]]), (u, v, x, y) => (v < 68 ? 2 : dith(0.35, x, y)), 2);
    P(poly([[55, 72], [78, 72], [76, 78], [58, 78]]), flat(0.22), 2);
    P(poly([[9, 72], [29, 72], [27, 76], [12, 76]]), flat(0.22), 2);
    // 支柱と刃
    P(cap(19, 76, 19, 82, 3), flat(0.75), 2);
    P(cap(68, 78, 68, 82, 3), flat(0.75), 2);
    P(poly([[0, 76], [4, 74], [5, 77], [8, 76], [8, 80], [12, 81], [74, 81], [82, 79], [83, 83], [78, 87], [12, 87], [4, 85]]), (u, v, x, y) => {
      if (v > 84.2) return dith(0.45, x, y);
      if (v > 82.8 && v < 84.2 && u > 9 && u < 76) return 1;
      return 2;
    }, 2);
  }
  const back = bake(() => { at(61, 16); skate(true); });
  const front = bake(() => { at(11, 53); skate(false); });
  function scene(f) {
    const hop = p => -Math.round(4 * Math.abs(Math.sin(Math.PI * p / 18)));
    const d1 = hop(f + 9), d2 = hop(f);
    blit(back, 0, d1);
    blit(front, 0, d2);
    if (f >= 4 && f < 20) spark(22 + (f - 4) * 4, 137 + d2, f < 7 || f > 16 ? 4 : 7);
    if (f >= 22 && f < 34) spark(84 + (f - 22) * 4, 100 + d1, f < 24 || f > 31 ? 3 : 6);
    twinkle(f, 0, LOOP, 26, 30, 10);
    twinkle(f, 18, LOOP, 43, 18, 6);
    twinkle(f, 27, LOOP, 126, 123, 9);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_ice_skates_mono;
},
function(){
const sport_inline_skates_mono = (() => {
  // インラインスケート　1bit 12fps 24コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 24;
  const shell = [[35, 10], [72, 6], [77, 14], [75, 36], [80, 50], [79, 61], [74, 66], [8, 66], [2, 59], [3, 50], [12, 43], [27, 37], [33, 28]];
  function boot(far) {
    // 内側のライナー
    P(poly([[36, 13], [37, 2], [46, -2], [52, 2], [68, -2], [73, 3], [72, 12]]), flat(0.8), 2);
    stroke([[39, 5], [48, 3], [56, 6], [70, 3]], 1.4);
    // 硬い外殻（青＝濃いめの網点）
    P(poly(shell), (u, v, x, y) => {
      const edge = Math.hypot((u - 16) / 1.6, v - 55);
      if (edge > 7.5 && edge < 9.6 && u < 22 && v < 55) return 2;
      let l = 0.56 - clamp((v - 44) / 22) * 0.34 - clamp((u - 62) / 16) * 0.2 - (far ? 0.08 : 0);
      if (u + v * 0.35 > 41 && u + v * 0.35 < 46 && v > 14) l = 1;
      return dith(l, x, y);
    }, 3);
    // くるぶしの丸いパーツ
    P(oval(58, 37, 9, 9), flat(0.85), 2);
    P(oval(58, 37, 3.5, 3.5), K, 0);
    P(oval(57, 36, 1, 1), W, 0);
    // 甲のひも
    for (let i = 0; i < 4; i++) stroke([[20 + i * 5, 40 - i * 3.4], [27 + i * 5, 48 - i * 4]], 3, W, 1);
    // 足首のベルトと留め具
    P(poly([[32, 17], [77, 13], [77, 23], [31, 27]]), (u, v) => (Math.abs(v - (22 - (u - 32) * 0.09)) < 0.9 && ((u | 0) % 5) < 3 ? 2 : 1), 2);
    P(rrect(55, 13, 15, 11, 3), W, 2);
    stroke([[58, 18.5], [67, 18]], 2.4);
    // 甲のベルト
    P(poly([[27, 36], [36, 31], [52, 54], [43, 60]]), K, 2);
    P(rrect(37, 43, 11, 9, 2), W, 1);
    stroke([[40, 46], [45, 49]], 2);
    // かかとの補強
    stroke([[66, 62], [70, 50], [78, 48]], 1.6, W);
    // レール
    P(poly([[5, 68], [78, 68], [80, 73], [73, 80], [65, 77], [12, 77], [5, 74]]), (u, v, x, y) => (v < 70.5 ? 2 : v > 75 ? dith(0.4, x, y) : dith(0.85, x, y)), 2);
    for (const x of [22, 42, 62]) P(oval(x, 73.5, 3.5, 2), K, 0);
  }
  function wheel(cx, cy, rot) {
    P(oval(cx, cy, 10, 10), (u, v, x, y) => {
      const dx = u - cx, dy = v - cy, r = Math.hypot(dx, dy);
      if (r > 8.6) return 1;
      if (r > 6.2) return (dx + dy < -5 ? 2 : dith(0.8, x, y));
      if (r > 5.2) return 1;
      if (r < 2.4) return r < 1 ? 2 : 1;
      const a = ((Math.atan2(dy, dx) - rot) % (TAU / 3) + TAU) % (TAU / 3);
      return a < 0.6 ? 1 : 2;
    }, 2);
  }
  const back = bake(() => { at(63, 13); boot(true); });
  const front = bake(() => { at(11, 49); boot(false); });
  function skate(layer, ox, oy, f, phase) {
    blit(layer, 0, oy.d);
    at();
    for (let i = 0; i < 4; i++) wheel(ox + 12 + i * 20, oy.y + 83 + oy.d, f * TAU / 36 + i * 0.7 + phase);
  }
  function scene(f) {
    const hop = p => -Math.round(4 * Math.abs(Math.sin(Math.PI * p / 12)));
    skate(back, 63, { y: 13, d: hop(f + 6) }, f, 1);
    skate(front, 11, { y: 49, d: hop(f) }, f, 0);
    // 走る勢いの線
    const s = f % 6;
    stroke([[141 - s, 122], [149 - s, 122]], 2);
    stroke([[133 - s, 131], [147 - s, 131]], 2);
    stroke([[12 + 5 - s, 30], [26 - s, 30]], 2);
    stroke([[20 - s, 40], [34 - s, 40]], 2);
    twinkle(f, 2, LOOP, 32, 56, 8);
    twinkle(f, 14, LOOP, 140, 40, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_inline_skates_mono;
},
function(){
const sport_surfboard_stripe_mono = (() => {
  // ストライプサーフボード　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }

  const LOOP = 36;
  function widthAt(u) {
    const t = u / 138;
    if (t < 0 || t > 1) return -1;
    if (t < 0.46) return 24 * Math.pow(Math.sin(Math.PI / 2 * (t + 0.1) / 0.56), 0.6);
    return 24 * Math.pow(Math.cos(Math.PI / 2 * (t - 0.46) / 0.54), 0.75);
  }
  const HW = Float32Array.from({ length: 277 }, (_, i) => widthAt(i / 2));
  const halfW = u => (u < 0 || u > 138 ? -1 : HW[(u * 2 + 0.5) | 0]);
  const CREST = new Float32Array(S);
  const board = [0, -25, 138, 25, (u, v) => Math.abs(v) <= halfW(u)];
  function deck(glint) {
    return (u, v, x, y) => {
      const w = halfW(u), s = u - Math.abs(v) * 0.55, shade = v > w - 7;
      if (Math.abs(u - glint - v * 0.8) < 3.2) return 2;
      if (Math.abs(v - w + 3.6) < 0.7) return 1;
      if (s > 38 && s < 40 || s > 56 && s < 58 || s > 70 && s < 72 || s > 82 && s < 84) return 1;
      if (s >= 40 && s <= 56) return dith(shade ? 0.3 : 0.56, x, y); // 水色の帯
      if (s >= 72 && s <= 82) return ((x + y * 2) % 5) < 3 ? 1 : 2; // 橙の帯
      if (s > 104 && s < 107) return dith(0.5, x, y);
      if (Math.abs(v) < 0.8 && u > 8 && u < 126) return 1;
      return dith(shade ? 0.6 : v > w - 11 ? 0.86 : 1, x, y);
    };
  }
  const crest = (x, f) => 122 - 6 * Math.sin(TAU * (x + f) / 36) - Math.max(0, 40 - x) * 0.45;
  function wave(f) {
    for (let x = 0; x < S; x++) CREST[x] = crest(x, f);
    const body = [14, 92, 142, 146, (u, v) => u >= 14 && u <= 142 && v >= CREST[u | 0] && v <= 143 - Math.pow(Math.max(0, Math.abs(u - 78) - 42) / 22, 2) * 12];
    P(body, (u, v, x, y) => {
      const d = v - CREST[u | 0], row = Math.floor((d - 6) / 6);
      if (d < 4) return 2;
      if (row >= 0 && ((d - 6) % 6) < 1.8 && ((u + f * (row % 2 ? 2 : 1) + row * 13 + 720) % 36) < 19) return 2;
      return dith(0.52 - clamp(d / 24) * 0.34, x, y);
    }, 3);
    // 左の巻き波
    const curl = [14, 88, 56, 130, (u, v) => Math.hypot(u - 34, v - 109) <= 19 && Math.hypot(u - 41, v - 112) > 10 && (u < 40 || v < 104)];
    P(curl, (u, v, x, y) => {
      const r = Math.hypot(u - 34, v - 109);
      if (r > 14.5) return 2;
      return r > 12.8 ? 1 : dith(0.5, x, y);
    }, 3);
    for (const [x, y, r] of [[50, 100, 3.6], [52, 107, 2.6], [40, 92, 3]]) P(oval(x, y + ((f / 3) | 0) % 2, r, r), W, 2);
    // 泡
    const s = f % 18;
    for (let k = 0; k < 8; k++) {
      const x = 46 + k * 13 - (s * 13 / 18);
      const r = 5.4 + 1.2 * Math.sin(x * 0.21);
      if (x < 137) P(oval(x, crest(x, f) + 2, r, r * 0.72), W, 2);
    }
    for (let k = 0; k < 7; k++) {
      const x = 53 + k * 13 - (s * 13 / 18);
      if (x < 131) P(oval(x, crest(x, f) + 5, 4, 2.6), W, 0);
    }
  }
  function scene(f) {
    const ph = TAU * f / LOOP;
    const tilt = 0.06 * Math.sin(ph), bob = Math.round(3 * Math.sin(ph + 1.1));
    const base = Math.atan2(-113, 74);
    // 傾いて揺れる板
    const cx = 46 + 37, cy = 130 - 56.5 + bob;
    const a = base + tilt;
    at(cx - Math.cos(a) * 69, cy - Math.sin(a) * 69, a);
    P(board, deck(f >= 6 && f < 24 ? (f - 6) * 9 : -99), 3);
    P(oval(122, 0, 5, 3.2), K, 0);
    at();
    wave(f);
    // しぶき
    for (const [x, y, lag, r] of [[128, 104, 0, 3], [138, 110, 9, 2.2], [112, 100, 18, 2.4], [52, 100, 27, 2.8]]) {
      const t = (f - lag + LOOP) % LOOP;
      if (t < 14) P(oval(x + t * 0.5, y - 14 * Math.sin(Math.PI * t / 18), r, r), W, 2);
    }
    twinkle(f, 24, LOOP, 126, 24 + bob, 10);
    twinkle(f, 8, LOOP, 36, 50, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_surfboard_stripe_mono;
},
function(){
const sport_yoga_mat_mono = (() => {
  // 丸めたヨガマット　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }

  const LOOP = 36;
  const arc = v => Math.sqrt(Math.max(0, 1 - ((v - 96) / 30) ** 2)); // 円筒の丸み
  const body = [44, 66, 146, 126, (u, v) => Math.abs(v - 96) <= 30 && u >= 46 && u <= 126 + 14 * arc(v)];
  function skin(glint) {
    return (u, v, x, y) => {
      const n = (v - 96) / 30, s = u - 14 * arc(v);
      for (const b of [53, 99]) { // 固定ベルト
        if (s >= b && s <= b + 11) {
          if (Math.abs(s - b - 5.5) < 0.7 && ((v | 0) % 5) < 3) return 2;
          return n < -0.62 && s > b + 1.5 && s < b + 9.5 ? dith(0.35, x, y) : 1;
        }
        if (Math.abs(s - b + 1.5) < 1.5 || Math.abs(s - b - 12.5) < 1.5) return 1;
      }
      if (Math.abs(u - glint + (v - 96) * 0.55) < 4 && n < 0.75) return 2;
      let l = 0.66 - n * 0.52;
      if (n < -0.5 && n > -0.78) l = 1;
      if (n > 0.78) l = 0.45;
      if (((u | 0) * 3 + (v | 0) * 7) % 23 === 0) l = 0;
      return dith(l, x, y);
    };
  }
  function scene(f) {
    let h = 0, sq = false;
    if (f < 14) h = Math.round(11 * Math.sin(Math.PI * f / 14));
    else if (f < 17) sq = true;
    at();
    P(oval(82, 139, 52 - h, 4.5), flat(0.3), 0);
    at(-1, -h - 1, -0.11, 88, 126, sq ? 1.025 : 1, sq ? 0.94 : 1);
    // 持ち手
    const handle = [[62, 68], [64, 52], [74, 40], [94, 38], [108, 50], [112, 68]];
    stroke(handle, 9, K, 1);
    stroke(handle, 1.8, (u, v) => (((u + v) % 7) < 4 ? 2 : 0));
    P(rrect(58, 61, 12, 9, 3), W, 2);
    P(rrect(106, 61, 12, 9, 3), W, 2);
    P(oval(64, 65.5, 2, 2), K, 0);
    P(oval(112, 65.5, 2, 2), K, 0);
    P(body, skin(f >= 17 && f < 33 ? 50 + (f - 17) * 7 : -99), 3);
    // 巻き口の渦
    P(oval(46, 96, 17, 30), (u, v, x, y) => {
      const a = (u - 46) / 17, b = (v - 96) / 30, r = Math.hypot(a, b);
      if (r > 0.86) return dith(0.55 - b * 0.3, x, y);
      const t = ((r * 3.5 - (Math.atan2(b, a) + Math.PI) / TAU) % 1 + 1) % 1;
      if (t < 0.24 && r > 0.12) return 1;
      if (r < 0.2) return 1;
      return dith(t > 0.78 ? 0.55 : 0.97, x, y);
    }, 3);
    at();
    twinkle(f, 14, LOOP, 130, 40, 9);
    twinkle(f, 24, LOOP, 24, 50, 7);
    twinkle(f, 32, LOOP, 134, 124, 6);
    if (sq) {
      for (const s of [-1, 1]) {
        stroke([[82 + s * 62, 132], [82 + s * 68, 129]], 2);
        stroke([[82 + s * 60, 139], [82 + s * 68, 139]], 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_yoga_mat_mono;
},
function(){
const sport_kettlebell_blue_mono = (() => {
  // 青いケトルベル　1bit 12fps 32コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 32;
  function bell() {
    // 持ち手（太いアーチ）
    const grip = [[54, 82], [47, 66], [47, 52], [52, 41], [62, 33], [72, 31], [84, 31], [94, 33], [104, 41], [109, 52], [109, 66], [102, 82]];
    P(path(grip, 17), (u, v, x, y) => dith(u + v < 108 ? 0.66 : u > 98 ? 0.12 : 0.34, x, y), 3);
    stroke([[46, 62], [49, 45], [57, 35], [68, 30], [84, 29]], 2.4, W);
    stroke([[105, 46], [110, 60], [106, 74]], 1.4, flat(0.6));
    // 本体
    const ball0 = [36, 62, 120, 137, (u, v) => (u - 78) ** 2 + (v - 101) ** 2 <= 1764 && v <= 133];
    P(ball0, (u, v, x, y) => {
      const a = (u - 78) / 42, b = (v - 101) / 42, r = Math.hypot(a, b);
      const l = clamp(-0.45 * a - 0.6 * b + 0.66 * Math.sqrt(Math.max(0, 1 - r * r)));
      if (r > 0.8 && r < 0.89 && a * 0.55 + b * 0.83 > 0.66) return dith(0.75, x, y); // 下側の照り返し
      return dith(Math.pow(l, 1.5) * 0.95 - 0.02, x, y);
    }, 3);
    P(rrect(54, 130, 48, 9, 3), (u, v, x, y) => (v < 133 ? dith(0.5, x, y) : 1), 2);
    // 光の筋
    const shine = [];
    for (let k = 0; k <= 6; k++) {
      const a = 3.35 + k * 0.17;
      shine.push([78 + 34 * Math.cos(a), 101 + 34 * Math.sin(a)]);
    }
    stroke(shine, 4.2, W);
    P(oval(45, 114, 2, 2), W, 0);
    // 星の紋章
    P(oval(79, 103, 18, 18), W, 2);
    P(oval(79, 103, 15, 15), (u, v, x, y) => {
      const d = Math.hypot(u - 79, v - 103);
      return d > 13.6 ? 1 : dith(u + v > 190 ? 0.8 : 1, x, y);
    }, 0);
    const star = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4.8 : 11.5;
      star.push([79 + r * Math.cos(a), 104 + r * Math.sin(a)]);
    }
    P(poly(star), K, 0);
  }
  const still = bake(bell);
  const squashed = bake(() => { at(0, 0, 0, 78, 139, 1.06, 0.93); bell(); });
  function scene(f) {
    const p = f % 16, lift = Math.round(6 - 6 * Math.cos(TAU * p / 16));
    at();
    P(oval(78, 143, 38 - lift, 4), flat(lift > 6 ? 0.45 : 0.25), 0);
    blit(lift < 2 ? squashed : still, 0, -lift);
    if (p >= 3 && p <= 9) { // 持ち上げの勢い
      const k = p - 3;
      stroke([[30, 118 + k], [30, 134 + k]], 2);
      stroke([[126, 118 + k], [126, 134 + k]], 2);
      stroke([[22, 126 + k], [22, 134 + k]], 2);
      stroke([[134, 126 + k], [134, 134 + k]], 2);
    }
    if (p >= 14 || p < 2) {
      for (const s of [-1, 1]) {
        stroke([[78 + s * 46, 136], [78 + s * 54, 132]], 2);
        stroke([[78 + s * 42, 144], [78 + s * 52, 145]], 2);
      }
    }
    twinkle(f, 6, LOOP, 124, 48, 9);
    twinkle(f, 22, LOOP, 30, 62, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_kettlebell_blue_mono;
},
function(){
const sport_archery_target_mono = (() => {
  // アーチェリーの的　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 36;
  const CX = 71, CY = 83;
  const stand = bake(() => {
    at();
    const timber = (u, v, x, y) => (((u * 2 + v + 400) % 9) < 1.4 ? 1 : dith(u < CX ? 0.9 : 0.55, x, y));
    P(cap(50, 108, 25, 143, 4.5), timber, 3);
    P(cap(94, 108, 119, 143, 4.5), timber, 3);
    // 厚みのある側面（わら）
    P(oval(CX + 6, CY + 3, 53, 53), (u, v, x, y) => (((u - v + 400) % 5) < 2 ? 1 : dith(0.6, x, y)), 3);
    P(oval(CX, CY, 53, 53), (u, v, x, y) => {
      const a = u - CX, b = v - CY, r = Math.hypot(a, b), lit = -(a * 0.6 + b * 0.8) / (r || 1);
      if (r > 43) return dith(a + b > 40 ? 0.7 : a + b > 10 ? 0.9 : 1, x, y); // 白
      if (r > 42) return 1;
      if (r > 33) return r > 37 && r < 39 && lit > 0.55 ? 2 : 1; // 黒
      if (r > 32) return 2;
      if (r > 23) return dith(lit > 0.3 ? 0.62 : 0.48, x, y); // 青
      if (r > 21.5) return 1;
      if (r > 12) return ((x + y) % 4) < 3 ? 1 : 2; // 赤
      if (r > 10.5) return 2;
      return dith(a + b > 3 ? 0.78 : 0.96, x, y); // 黄
    }, 3);
  });
  function arrow(wob) {
    at(CX, CY, -0.74 + wob, 0, 0);
    P(cap(0, 0, 70, 0, 1.8), W, 2);
    stroke([[6, 1.3], [46, 1.3]], 1, flat(0.5));
    for (const s of [-1, 1]) {
      P(poly([[47, s], [57, s * 13], [75, s * 13], [66, s]]), (u, v, x, y) => {
        if (((u - Math.abs(v) * 0.75 + 200) % 5) < 1.2) return 1;
        return dith(s < 0 ? 0.72 : 0.45, x, y);
      }, 2);
      stroke([[47, s * 2], [57, s * 12], [74, s * 12]], 1.4, W);
    }
    P(cap(46, 0, 73, 0, 1.6), W, 1);
    P(rrect(71, -3.5, 7, 7, 2), K, 1);
    at();
  }
  function scene(f) {
    at();
    blit(stand);
    const wob = f < 20 ? 0.13 * Math.sin(f * 2.3) * Math.exp(-f / 6.5) : 0;
    // 刺さった穴とひび
    for (const [x, y] of [[-7, 4], [-4, -6], [3, 7]]) stroke([[CX, CY], [CX + x, CY + y]], 1.4);
    P(oval(CX, CY, 4, 4), K, 1);
    arrow(wob);
    if (f < 8) { // 命中の衝撃
      const r = 7 + f * 2;
      for (let k = 0; k < 6; k++) {
        const a = 0.5 + k * 0.82;
        if (a > 5.2) continue;
        stroke([[CX + Math.cos(a) * r, CY + Math.sin(a) * r], [CX + Math.cos(a) * (r + 6), CY + Math.sin(a) * (r + 6)]], 2, W, 1);
      }
    }
    if (f > 1 && f < 11) {
      stroke([[132, 48], [137, 53], [139, 60]], 1.6);
      stroke([[108, 14], [115, 13], [120, 16]], 1.6);
    }
    twinkle(f, 18, LOOP, 128, 27, 10);
    twinkle(f, 27, LOOP, 34, 45, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_archery_target_mono;
},
function(){
const sport_gold_trophy_cup_mono = (() => {
  // 優勝トロフィー杯　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 48;
  const bowlPts = [[40, 37], [116, 37], [114, 54], [108, 69], [98, 80], [87, 87], [69, 87], [58, 80], [48, 69], [42, 54]];
  // 金属の縦じま反射
  function gold(x0, x1) {
    return (u, v, x, y) => {
      const t = (u - x0) / (x1 - x0);
      const l = t < 0.08 ? 0.62 : t < 0.28 ? 1 : t < 0.34 ? 0.75 : t < 0.42 ? 0.32 : t < 0.52 ? 0.86 : t < 0.72 ? 1 : t < 0.82 ? 0.8 : t < 0.93 ? 0.34 : 0.62;
      return dith(l, x, y);
    };
  }
  const cup = bake(() => {
    at();
    // 取っ手
    for (const s of [-1, 1]) {
      const h = [[34, 46], [46, 43], [56, 49], [57, 60], [50, 69], [36, 72], [27, 70]].map(([d, y]) => [78 + s * d, y]);
      stroke(h, 9, gold(s < 0 ? 18 : 102, s < 0 ? 54 : 138), 3);
    }
    // 台座
    P(rrect(46, 116, 64, 27, 3), (u, v, x, y) => (v < 119 ? dith(0.75, x, y) : u < 50 ? dith(0.5, x, y) : u > 104 ? 1 : dith(0.14, x, y)), 3);
    P(rrect(57, 106, 42, 10, 3), (u, v, x, y) => (v < 109 ? 2 : dith(0.3, x, y)), 3);
    P(rrect(61, 123, 34, 13, 2), W, 2);
    stroke([[66, 127], [90, 127]], 1.4);
    stroke([[70, 132], [86, 132]], 1.4, (u) => (((u | 0) % 4) < 3 ? 1 : 0));
    // 脚
    P(poly([[70, 86], [86, 86], [82, 98], [87, 108], [69, 108], [74, 98]]), gold(68, 88), 3);
    P(oval(78, 97, 11, 5), gold(66, 90), 2);
    // 器
    P(poly(bowlPts), gold(40, 116), 3);
    stroke([[46, 58], [52, 69], [61, 78]], 2.2, W);
    // 口
    P(oval(78, 37, 40, 7.5), gold(38, 118), 3);
    P(oval(78, 37.5, 33, 4.4), (u, v, x, y) => (v < 37 ? 1 : dith(0.4, x, y)), 1);
    // 赤いリボン
    const red = (u, v, x, y) => dith(0.14, x, y);
    for (const s of [-1, 1]) {
      const m = p => p.map(([d, y]) => [78 + s * d, y]);
      P(poly(m([[1, 71], [6, 74], [14, 92], [8, 89], [4, 95], [0, 78]])), red, 2);
      P(poly(m([[2, 68], [13, 61], [18, 63], [18, 74], [13, 77], [3, 73]])), red, 2);
      stroke(m([[6, 68], [12, 65], [15, 66]]), 1.8, W);
      stroke(m([[4, 77], [8, 88]]), 1.4, W);
    }
    P(oval(78, 70.5, 5.5, 5.5), red, 2);
    P(oval(76.5, 68.5, 1.8, 1.4), W, 0);
  });
  function scene(f) {
    at();
    const dy = Math.round(-1.5 + 1.5 * Math.cos(TAU * f / 24));
    P(oval(78, 145, 40, 2.4), flat(0.25), 0);
    blit(cup, 0, dy);
    if (f >= 6 && f < 24) { // 器を走る光
      const g = 26 + (f - 6) * 8;
      at(0, dy);
      P(poly(bowlPts), (u, v) => {
        const d = u + (v - 60) * 0.6 - g;
        return (d > -5 && d < 2) || (d > 5 && d < 7.5) ? 2 : 0;
      }, -1);
      at();
    }
    // 頭上の光条
    const phase = ((f / 6) | 0) % 2;
    for (let k = -2; k <= 2; k++) {
      if (((k + 4) % 2) !== phase) continue;
      const a = -Math.PI / 2 + k * 0.42;
      stroke([[78 + Math.cos(a) * 22, 36 + Math.sin(a) * 17 + dy], [78 + Math.cos(a) * 30, 36 + Math.sin(a) * 24 + dy]], 2.4);
    }
    twinkle(f, 0, LOOP, 28, 26, 11);
    twinkle(f, 12, LOOP, 129, 30, 9);
    twinkle(f, 24, LOOP, 128, 96, 10);
    twinkle(f, 36, LOOP, 28, 100, 8);
    twinkle(f, 18, LOOP, 57, 45, 7);
    twinkle(f, 42, LOOP, 103, 21, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_gold_trophy_cup_mono;
},
function(){
const toy_wooden_horse_mono = (() => {
  // 木馬のゆりかご　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 36;
  // 木目: 流れる細い線と下側の陰
  function grainTone(cy, ry, dir) {
    return (u, v, x, y) => {
      const w = v + u * dir + 2.2 * Math.sin(u * 0.11 + v * 0.05);
      const n = (v - cy) / ry;
      if (((w % 8) + 8) % 8 < 1.1 && ((u * 3 + v + 900) % 41) < 30) return 1;
      return dith(n > 0.55 ? 0.38 : n > 0.15 ? 0.7 : n > -0.55 ? 0.92 : 1, x, y);
    };
  }
  function rocker(dy, r0, r1, tone) {
    const hit = (u, v) => {
      const d = Math.hypot(u - 78, v - 36 - dy), a = Math.atan2(u - 78, v - 36 - dy);
      return d >= r0 && d <= r1 && Math.abs(a) <= 0.55;
    };
    const x = Math.sin(0.55) * r1;
    P(join([78 - x, 36 + dy + Math.cos(0.55) * r0, 78 + x, 36 + dy + r1, hit],
      oval(78 - Math.sin(0.55) * (r0 + r1) / 2, 36 + dy + Math.cos(0.55) * (r0 + r1) / 2, (r1 - r0) / 2, (r1 - r0) / 2),
      oval(78 + Math.sin(0.55) * (r0 + r1) / 2, 36 + dy + Math.cos(0.55) * (r0 + r1) / 2, (r1 - r0) / 2, (r1 - r0) / 2)), tone, 3);
  }
  function horse() {
    // 奥の揺り板と脚
    rocker(-10, 92, 99, flat(0.3));
    P(cap(62, 96, 58, 122, 5.5, 4), flat(0.34), 2);
    P(cap(90, 96, 102, 122, 5.5, 4), flat(0.34), 2);
    // しっぽ
    P(join(cap(46, 76, 33, 75, 5, 8), cap(33, 75, 23, 86, 8, 9), cap(23, 86, 21, 101, 9, 6), cap(21, 101, 27, 113, 6, 1.5), cap(25, 90, 32, 101, 6, 1.5)),
      (u, v, x, y) => {
        const r = Math.hypot(u - 45, v - 103);
        return ((r % 6) + 6) % 6 < 1.4 ? 2 : dith(u + v < 108 ? 0.4 : 0.14, x, y);
      }, 3);
    // 首
    P(poly([[84, 80], [95, 48], [103, 35], [116, 40], [112, 62], [109, 84], [98, 92]]), grainTone(62, 34, 0.9), 3);
    // 胴
    P(oval(74, 84, 38, 21), grainTone(84, 21, 0.12), 3);
    // 手前の脚
    P(cap(50, 96, 41, 126, 7, 4.5), grainTone(108, 30, 1.6), 3);
    P(cap(100, 96, 113, 126, 7, 4.5), grainTone(108, 30, -1.6), 3);
    // 耳
    P(poly([[101, 36], [99, 17], [111, 31]]), flat(0.9), 3);
    P(poly([[112, 33], [118, 17], [122, 37]]), flat(0.9), 3);
    P(poly([[115, 31], [117, 23], [119, 33]]), flat(0.3), 0);
    // 頭
    P(join(cap(111, 45, 130, 61, 13, 9), oval(110, 43, 13, 13)), grainTone(52, 17, -0.6), 3);
    P(oval(130, 62, 8, 7.5), flat(0.62), 2);
    P(oval(133, 60, 1.6, 2), K, 0);
    stroke([[125, 68], [130, 70], [136, 67]], 1.6);
    P(oval(114, 45, 3.6, 4.4), K, 0);
    P(oval(112.8, 43.4, 1.4, 1.4), W, 0);
    stroke([[109, 38], [115, 36], [119, 39]], 1.6);
    // たてがみ
    P(poly([[106, 30], [96, 30], [97, 36], [88, 40], [91, 46], [81, 52], [86, 58], [76, 66], [84, 69], [80, 76], [92, 72], [95, 58], [100, 45], [111, 32]]),
      (u, v, x, y) => ((((u - v * 0.55) % 5.5) + 5.5) % 5.5 < 1.3 ? 2 : dith(0.16, x, y)), 3);
    // 鞍と腹帯
    P(rrect(70, 80, 7, 26, 2), flat(0.3), 2);
    P(poly([[61, 66], [66, 68], [79, 68], [86, 63], [89, 70], [86, 81], [79, 85], [63, 85], [59, 76]]), (u, v, x, y) => {
      if (v > 77.5 && v < 81) return ((u | 0) % 6) < 3 ? 2 : 1;
      return dith(v < 71 ? 0.34 : 0.13, x, y);
    }, 3);
    stroke([[65, 71.5], [75, 72.5], [84, 69.5]], 1.6, (u) => (((u | 0) % 5) < 3 ? 2 : 0));
    stroke([[73, 85], [73, 101]], 2);
    P(oval(73, 105, 6, 5), W, 2);
    P(oval(73, 104, 3, 2), K, 0);
    // 手綱と握り棒
    stroke([[127, 64], [110, 70], [87, 66]], 2.6, K, 1);
    P(cap(104, 52, 99, 58, 3), flat(0.6), 2);
    P(oval(98, 59, 5, 5), flat(0.45), 2);
    P(oval(96.5, 57.5, 1.4, 1.4), W, 0);
    // 手前の揺り板
    rocker(0, 93, 102, (u, v, x, y) => {
      const d = Math.hypot(u - 78, v - 36);
      if (d > 99) return dith(0.3, x, y);
      if (Math.abs(d - 96.5) < 0.6 && ((u | 0) % 23) < 17) return 1;
      return dith(d < 95 ? 1 : 0.72, x, y);
    });
    for (const x of [42, 112]) {
      P(oval(x, 127, 4, 3.4), flat(0.6), 2);
      P(oval(x, 127, 1.2, 1.2), K, 0);
    }
  }
  const poses = {}; // 傾きごとの絵
  function scene(f) {
    const step = Math.round(8 * Math.sin(TAU * f / LOOP));
    blit(poses[step] || (poses[step] = bake(() => { at(0, 5, step * 0.011, 78, 50, 0.93, 0.93); horse(); })));
    at();
    // 揺れの勢い
    const t = f % 18;
    if (t < 6) {
      const s = f < 18 ? -1 : 1;
      const x = 78 + s * 61;
      stroke([[x, 92 - t], [x + s * 4, 101 - t], [x + s * 4, 110 - t]], 2);
      stroke([[x + s * 2, 74 - t], [x + s * 6, 80 - t]], 2);
    }
    twinkle(f, 7, LOOP, 36, 40, 9);
    twinkle(f, 25, LOOP, 134, 28, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_horse_mono;
},
function(){
const toy_plush_cat_calico_mono = (() => {
  // 三毛猫ぬいぐるみ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const scr = new Uint8Array(N), mk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const ids = new Int32Array(N), vals = new Uint8Array(N), discs = [];
  let buf = scr;
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (l, x, y) => (l * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const K = () => 1, W = () => 2;
  // 局所座標から画面座標への変換（px,py を中心に拡大・回転してから移動）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0, stick = true;
  function at(dx = 0, dy = 0, ang = 0, px = 0, py = 0, sx = 1, sy = 1) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = -s * sy; C = s * sx; D = c * sy;
    E = px + dx - A * px - B * py; F = py + dy - C * px - D * py;
    stick = ang === 0 && sx === 1 && sy === 1;
  }
  // 形を塗り、外側に太さ line の黒輪郭を付ける（line<0 は描画済みの面の内側だけ）
  function P(shape, tone, line = 2) {
    const x0 = shape[0], y0 = shape[1], x1 = shape[2], y1 = shape[3], hit = shape[4];
    const xa = Math.max(1, Math.floor(Math.min(A * x0, A * x1) + Math.min(B * y0, B * y1) + E));
    const xb = Math.min(S - 2, Math.ceil(Math.max(A * x0, A * x1) + Math.max(B * y0, B * y1) + E));
    const ya = Math.max(1, Math.floor(Math.min(C * x0, C * x1) + Math.min(D * y0, D * y1) + F));
    const yb = Math.min(S - 2, Math.ceil(Math.max(C * x0, C * x1) + Math.max(D * y0, D * y1) + F));
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
    const tx = stick ? Math.round(E) : 0, ty = stick ? Math.round(F) : 0;
    let n = 0;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !buf[i]) continue;
        const u = ia * (X - E) + ib * (Y - F), v = ic * (X - E) + id * (Y - F);
        if (!hit(u, v)) continue;
        const c = tone(u, v, X - tx, Y - ty);
        if (!c) continue;
        ids[n] = i; vals[n++] = c; mk[i] = 1;
      }
    }
    if (line > 0) {
      let d = discs[line];
      if (!d) {
        d = discs[line] = [];
        for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (a * a + b * b <= line * line + 0.5) d.push([a, b]);
      }
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let j = 0; j < d.length; j++) {
          const x = X + d[j][0], y = Y + d[j][1];
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !mk[y * S + x]) buf[y * S + x] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { buf[ids[k]] = vals[k]; mk[ids[k]] = 0; }
  }
  function oval(cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry);
    return [cx - R, cy - R, cx + R, cy + R, (u, v) => {
      const x = u - cx, y = v - cy, a = (x * c + y * s) / rx, b = (y * c - x * s) / ry;
      return a * a + b * b <= 1;
    }];
  }
  function poly(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (u, v) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > v) !== (yj > v) && u < (p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]) r = !r;
      }
      return r;
    }];
  }
  // 両端の半径が違う丸棒
  function cap(x0, y0, x1, y1, r0, r1 = r0) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    return [Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = clamp(((u - x0) * ax + (v - y0) * ay) / L);
      const ex = u - x0 - t * ax, ey = v - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function join(...s) {
    return [Math.min(...s.map(q => q[0])), Math.min(...s.map(q => q[1])), Math.max(...s.map(q => q[2])), Math.max(...s.map(q => q[3])),
      (u, v) => { for (let i = 0; i < s.length; i++) if (s[i][4](u, v)) return true; return false; }];
  }
  // 太さ w の折れ線
  function path(p, w) {
    return join(...p.slice(1).map((q, i) => cap(p[i][0], p[i][1], q[0], q[1], w / 2)));
  }
  function stroke(p, w = 2, tone = K, line = 0) { P(path(p, w), tone, line); }
  const flat = l => (u, v, x, y) => dith(l, x, y);
  // 左上から光が当たる球面の網点
  function ball(cx, cy, rx, ry, lo = 0.1, hi = 1.2) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry;
      const l = clamp(-0.45 * a - 0.6 * b + 0.66 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
      return dith(lo + (hi - lo) * l, x, y);
    };
  }
  // 黒ふち付きの四方向の星
  function spark(cx, cy, r) {
    if (r < 2) return;
    at();
    P([cx - r, cy - r, cx + r, cy + r, (u, v) => (Math.abs(u - cx) + 1) * (Math.abs(v - cy) + 1) <= r + 1.5], W, 2);
  }
  function twinkle(f, start, loop, x, y, r = 7) {
    const t = (f - start + loop) % loop;
    if (t < 10) spark(x, y, Math.round(r * [0.4, 0.65, 0.9, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(fn) {
    const prev = buf;
    buf = new Uint8Array(N);
    fn();
    const i = [], c = [];
    for (let k = 0; k < N; k++) if (buf[k]) { i.push(k); c.push(buf[k]); }
    buf = prev;
    return { i: Int32Array.from(i), c: Uint8Array.from(c) };
  }
  function blit(L, dx = 0, dy = 0) {
    const o = dy * S + dx;
    for (let k = 0; k < L.i.length; k++) buf[L.i[k] + o] = L.c[k];
  }

  const LOOP = 48;
  // もこもこした縁の楕円
  function fur(cx, cy, rx, ry, bumps) {
    return [cx - rx * 1.05, cy - ry * 1.05, cx + rx * 1.05, cy + ry * 1.05, (u, v) => {
      const a = (u - cx) / rx, b = (v - cy) / ry;
      return Math.hypot(a, b) <= 0.978 + 0.04 * Math.abs(Math.sin(Math.atan2(b, a) * bumps / 2));
    }];
  }
  const BLACKFUR = (u, v, x, y) => (((u * 5 + v * 3) % 17) < 1 ? 2 : dith(0.1, x, y));
  const TEAFUR = (u, v, x, y) => (((u - v + 600) % 6) < 1.4 ? 1 : dith(0.62, x, y));
  const inPatch = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 < 1 + 0.12 * Math.sin(u * 0.55 + v * 0.4);
  function coat(cx, cy, rx, ry, patches) {
    const base = ball(cx, cy, rx * 1.1, ry * 1.1, 0.42, 1.55);
    return (u, v, x, y) => {
      for (const p of patches) if (inPatch(u, v, p[0], p[1], p[2], p[3])) return p[4](u, v, x, y);
      return base(u, v, x, y);
    };
  }
  function stitches(p) { stroke(p, 1.3, (u, v) => (((u + v * 1.3 + 400) % 6) < 3.4 ? 1 : 0)); }
  const body = bake(() => {
    at();
    P(fur(78, 113, 34, 31, 40), coat(78, 113, 34, 31, [[104, 108, 17, 19, BLACKFUR], [51, 101, 16, 15, TEAFUR]]), 3);
    stitches([[78, 108], [78, 138]]);
    // 後ろ足
    for (const [x, s] of [[48, -1], [108, 1]]) {
      P(fur(x, 132, 16, 11.5, 22), coat(x, 132, 16, 12, s > 0 ? [[118, 126, 11, 9, TEAFUR]] : []), 3);
      P(oval(x + s * 2, 134, 6, 4.4), flat(0.55), 1);
      for (let k = -1; k <= 1; k++) P(oval(x + s * 2 + k * 6, 127.5, 2.2, 2), flat(0.55), 1);
    }
    // 前足
    for (const x of [66, 90]) {
      P(join(cap(x, 102, x, 132, 8.5, 9), oval(x, 135, 10.5, 8)), coat(x - 3, 120, 14, 28, []), 3);
      stroke([[x - 3.5, 137], [x - 3.5, 142]], 1.6);
      stroke([[x + 3.5, 137], [x + 3.5, 142]], 1.6);
    }
  });
  const ribbon = bake(() => {
    at();
    const red = (u, v, x, y) => dith(0.16, x, y);
    P(path([[54, 90], [66, 95], [78, 96], [90, 95], [102, 90]], 7), red, 2);
    for (const s of [-1, 1]) {
      P(poly([[78, 96], [78 + s * 17, 88], [78 + s * 19, 100], [78 + s * 15, 104]]), red, 2);
      stroke([[78 + s * 7, 95], [78 + s * 15, 92]], 1.6, W);
    }
    P(oval(78, 105, 7.5, 7.5), ball(78, 105, 7.5, 7.5, 0.5, 1.5), 2);
    stroke([[72, 106], [84, 106]], 1.2);
    P(oval(78, 109, 1.8, 2), K, 0);
    P(oval(78, 96, 5, 4.4), red, 2);
  });
  function head(shut) {
    // 耳
    P(poly([[39, 46], [40, 17], [44, 14], [68, 28]]), coat(50, 30, 22, 22, [[46, 30, 26, 24, TEAFUR]]), 3);
    P(poly([[117, 46], [116, 17], [112, 14], [88, 28]]), BLACKFUR, 3);
    P(poly([[45, 36], [45, 22], [59, 30]]), flat(0.86), 2);
    P(poly([[111, 36], [111, 22], [97, 30]]), flat(0.72), 2);
    P(fur(78, 59, 43, 35, 46), coat(78, 59, 43, 35, [[111, 34, 29, 27, BLACKFUR], [42, 37, 27, 23, TEAFUR]]), 3);
    stitches([[77, 26], [77, 40]]);
    // 目
    for (const x of [60, 96]) {
      if (shut) {
        stroke([[x - 6, 61], [x - 2, 65], [x + 2, 65], [x + 6, 61]], 2.6, K, x > 90 ? 1 : 0);
      } else {
        P(oval(x, 62, 6.4, 7.6), K, x > 90 ? 1 : 0);
        P(oval(x - 2, 59, 2.4, 2.6), W, 0);
        P(oval(x + 2.5, 66, 1.2, 1.2), W, 0);
      }
    }
    // 鼻と口
    P(poly([[74, 70], [82, 70], [78, 75]]), flat(0.2), 1);
    stroke([[78, 75], [78, 78], [74, 81], [70, 79]], 1.8);
    stroke([[78, 78], [82, 81], [86, 79]], 1.8);
    // ほお
    for (const x of [50, 106]) for (let k = -1; k <= 1; k++) stroke([[x + k * 4 + 1.5, 70], [x + k * 4 - 1.5, 75]], 1.3);
    // ひげ
    for (const s of [-1, 1]) {
      stroke([[78 + s * 34, 73], [78 + s * 49, 71]], 1.5);
      stroke([[78 + s * 33, 79], [78 + s * 47, 82]], 1.5);
    }
  }
  function scene(f) {
    const sway = Math.sin(TAU * f / 24);
    at();
    // しっぽ
    const t1 = [123 + sway * 2, 132], t2 = [133 + sway * 3, 118], t3 = [129 + sway * 6, 101];
    P(join(cap(102, 130, t1[0], t1[1], 9.5), cap(t1[0], t1[1], t2[0], t2[1], 9.5, 8.5), cap(t2[0], t2[1], t3[0], t3[1], 8.5, 7.5)),
      (u, v, x, y) => (v < 108 ? BLACKFUR(u, v, x, y) : v < 119 ? dith(1, x, y) : u > 115 ? TEAFUR(u, v, x, y) : dith(0.9, x, y)), 3);
    blit(body);
    const tilt = 0.085 * Math.sin(TAU * f / LOOP);
    at(0, 0, tilt, 78, 90);
    head(f >= 34 && f < 37);
    at();
    blit(ribbon);
    twinkle(f, 4, LOOP, 24, 62, 8);
    twinkle(f, 26, LOOP, 136, 70, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    scr.fill(0);
    at();
    scene(f);
    for (let i = 0; i < N; i++) out[i] = scr[i] === 2 ? PAPER : scr[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_cat_calico_mono;
}
]);
