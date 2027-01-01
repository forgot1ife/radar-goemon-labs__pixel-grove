window.pixelBatch("9671-mono",[
function(){
const toy_plush_dog_brown_mono = (() => {
  // 子犬ぬいぐるみ　1bit 12fps 36コマ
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

  const LOOP = 36;
  // 短い毛足の刺繍風テクスチャ
  function pile(cx, cy, rx, ry, base) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry;
      const l = base - clamp((a * 0.55 + b * 0.75 - 0.05) / 0.8) * 0.42 + clamp((-a * 0.55 - b * 0.75 - 0.25) / 0.6) * 0.28;
      const tx = Math.round(u + 300), ty = Math.round(v + 300);
      if (((tx + (ty >> 2) * 5) % 9 === 0) && ty % 4 < 2) return 1;
      return dith(l, x, y);
    };
  }
  function fluffy(cx, cy, rx, ry, bumps) {
    return [cx - rx * 1.06, cy - ry * 1.06, cx + rx * 1.06, cy + ry * 1.06, (u, v) => {
      const a = (u - cx) / rx, b = (v - cy) / ry;
      return Math.hypot(a, b) <= 0.975 + 0.045 * Math.abs(Math.sin(Math.atan2(b, a) * bumps / 2));
    }];
  }
  const cream = (cx, cy, rx, ry) => ball(cx, cy, rx * 1.15, ry * 1.15, 0.55, 1.6);
  const body = bake(() => {
    at();
    P(fluffy(78, 111, 32, 30, 34), pile(78, 111, 32, 30, 0.66), 3);
    P(fluffy(78, 108, 17, 21, 24), cream(78, 108, 17, 21), 2);
    stroke([[72, 110], [74, 115], [78, 111], [82, 115], [84, 110]], 1.3);
    for (const x of [48, 108]) {
      P(fluffy(x, 130, 16, 12, 20), pile(x, 130, 16, 12, 0.6), 3);
      P(oval(x, 134, 10, 7), cream(x, 134, 10, 7), 2);
      stroke([[x - 3, 135], [x - 3, 140]], 1.5);
      stroke([[x + 3, 135], [x + 3, 140]], 1.5);
    }
    for (const x of [66, 90]) {
      P(cap(x, 104, x, 130, 8.5, 8), pile(x, 118, 10, 24, 0.74), 3);
      P(oval(x, 134, 11, 8.5), cream(x, 134, 11, 8.5), 2);
      stroke([[x - 4, 136], [x - 4, 141]], 1.6);
      stroke([[x + 3, 136], [x + 3, 141]], 1.6);
    }
  });
  function head(shut) {
    P(fluffy(78, 57, 37, 34, 40), pile(78, 57, 37, 34, 0.7), 3);
    // 額の白い筋と口元
    P(join(poly([[73, 25], [83, 25], [86, 62], [70, 62]]), oval(78, 75, 23, 16.5)), cream(78, 70, 25, 28), 0);
    stroke([[72, 30], [71, 54], [64, 63], [56, 70]], 1.4, (u, v) => (((u + v) % 5) < 3 ? 1 : 0));
    stroke([[84, 30], [85, 54], [92, 63], [100, 70]], 1.4, (u, v) => (((u + v) % 5) < 3 ? 1 : 0));
    // 目と眉
    for (const x of [60, 96]) {
      if (shut) stroke([[x - 6, 58], [x, 62], [x + 6, 58]], 2.6);
      else {
        P(oval(x, 59, 6, 7), K, 1);
        P(oval(x - 1.8, 56, 2.3, 2.5), W, 0);
        P(oval(x + 2.4, 62.5, 1.2, 1.2), W, 0);
      }
      P(oval(x + (x < 78 ? 2 : -2), 45, 3.6, 2.6), W, 1);
    }
    // 鼻・口・舌
    P(oval(78, 70, 9, 6), K, 1);
    P(oval(75, 68, 2.8, 1.4), W, 0);
    P(poly([[72, 81], [84, 81], [83, 89], [78, 92], [73, 89]]), flat(0.55), 2);
    stroke([[78, 83], [78, 89]], 1.4);
    stroke([[78, 75], [78, 80], [73, 83], [67, 80]], 2);
    stroke([[78, 80], [83, 83], [89, 80]], 2);
  }
  const HEADS = [false, true].map(shut => bake(() => { at(); head(shut); }));
  function ear(s, swing) {
    const px = 78 + s * 27, py = 34;
    at(0, 0, -s * swing, px, py);
    P(join(cap(px, py, px + s * 14, py + 17, 9, 14), cap(px + s * 14, py + 17, px + s * 17, py + 41, 14, 12)), (u, v, x, y) => {
      const d = (u - px) * s;
      if (((Math.round(u * 2 + v) + 600) % 11 === 0) && v > 42) return 2;
      return dith(d < 8 && v < 62 ? 0.42 : d > 19 ? 0.1 : 0.22, x, y);
    }, 3);
    stroke([[px + s * 3, py - 2], [px + s * 13, py + 7], [px + s * 19, py + 18]], 2.2, W);
    at();
  }
  function scene(f) {
    const hop = -Math.round(2.4 * Math.abs(Math.sin(Math.PI * f / 18)));
    const wag = Math.sin(TAU * f / 9);
    at();
    // しっぽ
    const tx = 134 + wag * 5, ty = 101 + Math.abs(wag) * 7;
    P(join(cap(103, 126, 122, 121 + wag * 2, 8, 7.5), cap(122, 121 + wag * 2, tx, ty, 7.5, 6)), (u, v, x, y) =>
      (Math.hypot(u - tx, v - ty) < 9 ? dith(0.96, x, y) : dith(0.46, x, y)), 3);
    blit(body, 0, 0);
    // 首輪と名札
    at(0, hop);
    P(path([[53, 87], [64, 93], [78, 95], [92, 93], [103, 87]], 8), (u, v, x, y) => (Math.abs(v - (95 - ((u - 78) / 25) ** 2 * 8)) < 0.8 && ((u | 0) % 5) < 2 ? 2 : dith(0.34, x, y)), 2);
    blit(HEADS[f >= 26 && f < 29 ? 1 : 0], 0, hop);
    const swing = 0.11 * Math.sin(TAU * f / 18);
    at(0, hop);
    P(oval(78, 101, 7, 7), ball(78, 101, 7, 7, 0.5, 1.6), 2);
    P(oval(78, 101, 2.4, 2.4), K, 0);
    for (const s of [-1, 1]) {
      ear(s, swing);
    }
    // しっぽの振り
    if (Math.abs(wag) > 0.6) {
      stroke([[143, 108], [146, 115], [145, 122]], 1.7);
      stroke([[126, 92], [132, 89], [139, 90]], 1.7);
    }
    twinkle(f, 5, LOOP, 22, 108, 8);
    twinkle(f, 22, LOOP, 132, 26, 9);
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
return toy_plush_dog_brown_mono;
},
function(){
const toy_toy_car_yellow_mono = (() => {
  // 黄色いミニカー　1bit 12fps 24コマ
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

  const LOOP = 24;
  function cockpit() {
    // 風防
    P(poly([[88, 80], [83, 50], [88, 46], [96, 49], [113, 78]]), W, 3);
    P(poly([[89, 54], [95, 54], [106, 74], [93, 75]]), (u, v, x, y) => dith(v > 67 ? 0.7 : 0.97, x, y), 1);
    stroke([[92, 66], [97, 58]], 1.6);
    stroke([[97, 71], [100, 66]], 1.4);
    // 赤いシート
    for (const x of [46, 66]) {
      P(join(rrect(x, 51, 14, 34, 6), rrect(x, 70, 19, 14, 4)), (u, v, X, Y) => dith(u < x + 5 && v < 72 ? 0.5 : 0.14, X, Y), 3);
      stroke([[x + 3, 57], [x + 3, 67]], 2, W);
    }
    // ハンドル
    stroke([[94, 80], [87, 66]], 3);
    P(oval(86, 65, 3.6, 8, -0.55), flat(0.2), 2);
  }
  const paint = (u, v, x, y) => dith(1.16 - clamp((v - 90) / 22) * 0.66 - clamp((u - 128) / 18) * 0.2, x, y);
  function chassis() {
    cockpit();
    const shell = join(
      poly([[15, 92], [20, 76], [34, 73], [92, 77], [104, 73], [126, 75], [140, 86], [143, 103], [136, 112], [20, 112], [14, 105]]),
      oval(32, 87, 17, 14), oval(122, 89, 20, 15));
    P(shell, paint, 3);
    // ボンネットとドアの線
    stroke([[22, 80], [34, 77], [92, 81], [105, 77], [124, 79], [135, 85]], 2.4, W);
    stroke([[54, 82], [51, 94], [56, 108], [95, 108], [101, 94], [96, 81]], 1.5);
    stroke([[85, 89], [93, 89]], 2.6);
    // タイヤハウス
    for (const x of [41, 114]) P([x - 25, 87, x + 25, 112, (u, v) => (u - x) ** 2 + (v - 112) ** 2 <= 625 && v <= 112], K, 0);
    // 丸いマーク
    P(oval(73, 95, 9.5, 9.5), W, 2);
    const star = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.2 : 7.4;
      star.push([73 + r * Math.cos(a), 96 + r * Math.sin(a)]);
    }
    P(poly(star), K, 0);
    // ライトとバンパー
    P(oval(137, 90, 6, 7), ball(137, 90, 6, 7, 0.6, 1.6), 2);
    P(oval(18, 90, 3.4, 5), flat(0.25), 2);
    P(cap(134, 107, 145, 107, 4.5), (u, v, x, y) => dith(v < 107 ? 1 : 0.4, x, y), 2);
    P(cap(11, 106, 20, 106, 4.5), (u, v, x, y) => dith(v < 106 ? 1 : 0.4, x, y), 2);
  }
  const carBody = bake(() => { at(0, 0, 0, 78, 114, 0.92, 0.92); chassis(); });
  function wheel(cx, cy, rot) {
    P(oval(cx, cy, 21, 21), (u, v, x, y) => {
      const dx = u - cx, dy = v - cy, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) - rot;
      if (r > 14.5) {
        const tread = ((a % (TAU / 12)) + TAU / 12) % (TAU / 12) < 0.14 && r > 17.5;
        if (tread) return 2;
        return r > 15.5 && r < 17 && dx + dy < -12 ? dith(0.6, x, y) : 1;
      }
      if (r > 11) return 1;
      if (r > 9) return dx + dy < 0 ? 2 : dith(0.6, x, y);
      if (r < 3.4) return r < 1.4 ? 2 : 1;
      const s = ((a % (TAU / 5)) + TAU / 5) % (TAU / 5);
      return s < 0.5 ? 1 : dith(dx + dy > 3 ? 0.75 : 1, x, y);
    }, 3);
  }
  function scene(f) {
    const dy = -Math.round(3 * Math.abs(Math.sin(Math.PI * f / 12)));
    at();
    blit(carBody, 0, dy);
    at(0, 0, 0, 78, 114, 0.92, 0.92);
    wheel(41, 113, f * TAU / 24);
    wheel(114, 113, f * TAU / 24 + 0.4);
    at();
    // 流れる地面と走行線
    for (let k = 0; k < 6; k++) {
      const x = 18 + k * 24 - f;
      stroke([[Math.max(14, x), 139], [Math.max(14, x + 11), 139]], 2);
    }
    const s = (f % 8);
    stroke([[22 - s, 56], [34 - s, 56]], 2.4);
    stroke([[28 - s, 65], [40 - s, 65]], 2.4);
    // 土けむり
    const t = f % 12;
    P(oval(19 - t * 0.3, 126 - t * 0.6, 5 - t * 0.3, 4 - t * 0.25), W, 2);
    twinkle(f, 3, LOOP, 126, 56, 10);
    twinkle(f, 15, LOOP, 62, 38, 7);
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
return toy_toy_car_yellow_mono;
},
function(){
const toy_marbles_bag_mono = (() => {
  // ビー玉の集まり　1bit 12fps 48コマ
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

  const LOOP = 48;
  // 玉の中心・半径・ガラスの濃さ・模様の色・腕の数
  const MARBLES = [
    { x: 53, y: 53, r: 26, tone: 0.36, ink: 2, arms: 2, twist: 4.6 },
    { x: 103, y: 50, r: 25, tone: 0.66, ink: 1, arms: 3, twist: 3.2 },
    { x: 40, y: 100, r: 27, tone: 0.14, ink: 2, arms: 3, twist: -3.8 },
    { x: 114, y: 100, r: 26, tone: 0.92, ink: 1, arms: 2, twist: -4.6 },
    { x: 77, y: 109, r: 32, tone: 0.54, ink: 0, arms: 2, twist: 5.2 }
  ];
  function glass(m, cx, cy, phase) {
    return (u, v, x, y) => {
      const a = (u - cx) / m.r, b = (v - cy) / m.r, r = Math.hypot(a, b);
      // 窓の映り込み
      const ha = (a + 0.4) * 0.8 - (b + 0.44) * 0.6, hb = (a + 0.4) * 0.6 + (b + 0.44) * 0.8;
      if ((ha / 0.27) ** 2 + (hb / 0.15) ** 2 < 1) return 2;
      if ((ha / 0.34) ** 2 + (hb / 0.22) ** 2 < 1) return 1;
      if (Math.hypot(a + 0.02, b + 0.7) < 0.075) return 2;
      // 下側にたまる透過光
      const c = a * 0.55 + b * 0.83;
      if (r > 0.66 && r < 0.86 && c > 0.56) return dith(m.tone > 0.8 ? 1 : 0.86, x, y);
      // 渦巻き模様
      if (r < 0.7) {
        const t = Math.atan2(b, a) * m.arms + r * m.twist - phase;
        const s = Math.sin(t), wid = 0.62 + r * 0.45;
        if (s > wid) return m.ink || 2;
        if (s > wid - 0.3) return m.ink ? 3 - m.ink : 1;
        if (!m.ink && s < -wid) return 1;
      }
      let l = m.tone - clamp(c * 0.5) * 0.3 + clamp(-c * 0.5) * 0.2;
      if (r > 0.83) l = m.tone * 0.45;
      return dith(l, x, y);
    };
  }
  function scene(f) {
    const ph = TAU * f / LOOP;
    at();
    P(oval(77, 141, 62, 4.5), flat(0.28), 0);
    MARBLES.forEach((m, k) => {
      const x = m.x + Math.round(2 * Math.sin(ph + k * 1.4));
      const y = m.y - Math.round(3.4 * Math.max(0, Math.sin(ph * 2 + k * 1.26)));
      P(oval(x, y, m.r, m.r), glass(m, x, y, ph * (k % 2 ? -2 : 2)), 3);
    });
    MARBLES.forEach((m, k) => {
      twinkle(f, k * 9 + 2, LOOP, m.x - Math.round(m.r * 0.55), m.y - Math.round(m.r * 0.62), k === 4 ? 10 : 8);
    });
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
return toy_marbles_bag_mono;
},
function(){
const toy_windmill_stick_mono = (() => {
  // 赤い風車おもちゃ　1bit 12fps 24コマ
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

  const LOOP = 24;
  const HX = 77, HY = 63;
  const rod = bake(() => {
    at();
    P(cap(HX - 1, HY, 83.6, 140, 4.6), (u, v, x, y) => {
      const d = u - (HX - 1 + (v - HY) * 7.6 / 77);
      if (Math.abs(d - 0.6 - Math.sin(v * 0.17)) < 0.55 && ((v | 0) % 19) < 13) return 1;
      return dith(d > 1.6 ? 0.4 : d > -1 ? 0.8 : 1, x, y);
    }, 3);
    // 持ち手の巻き
    P(cap(81.9, 118, 83.1, 132, 5.4), (u, v, x, y) => ((((v + u * 0.6) % 5) + 5) % 5 < 2 ? 1 : dith(0.9, x, y)), 2);
  });
  const front = [[0, 0], [-7, -50], [6, -53], [37, -36], [17, -12]];
  const curl = [[0, 0], [37, -36], [30, -20], [17, -10]];
  function scene(f) {
    const turn = f * Math.PI / LOOP;
    at();
    blit(rod);
    // 風の線
    const s = f % 12;
    for (const [x, y, n] of [[13, 42, 17], [9, 86, 13], [124, 30, 11], [122, 101, 13]]) {
      stroke([[x + s, y], [x + s + n * 0.6, y], [x + s + n * 0.85, y - 2], [x + s + n * 0.85 - 3, y - 4]], 2);
      stroke([[x + 4 + s * 0.5, y + 7], [x + n * 0.7 + s * 0.5, y + 7]], 1.4);
    }
    // 四枚の羽根（赤と白が交互）
    for (let k = 0; k < 4; k++) {
      const red = k % 2 === 0;
      at(HX, HY, turn + k * Math.PI / 2);
      P(poly(front), (u, v, x, y) => {
        const r = Math.hypot(u, v), a = Math.atan2(u, -v);
        if (red) {
          if (Math.abs(a - 0.16) < 0.045 && r > 16 && r < 44) return 2;
          return dith(a < 0.3 ? 0.3 : 0.12, x, y);
        }
        return dith(a > 0.62 ? 0.82 : r < 20 ? 0.8 : 1, x, y);
      }, 3);
      P(poly(curl), (u, v, x, y) => {
        const t = Math.hypot(u - 17, v + 11);
        if (red) return dith(t < 12 ? 0.3 : 0.6, x, y);
        return (((u - v + 300) % 5) < 1.5 ? 1 : dith(t < 12 ? 0.55 : 0.95, x, y));
      }, 2);
      at();
    }
    // 中心の留め具
    P(oval(HX, HY, 7.5, 7.5), ball(HX, HY, 7.5, 7.5, 0.45, 1.5), 3);
    P(oval(HX, HY, 2.5, 2.5), K, 0);
    P(oval(HX - 1, HY - 1, 0.8, 0.8), W, 0);
    twinkle(f, 2, LOOP, 126, 62, 8);
    twinkle(f, 14, LOOP, 28, 118, 7);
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
return toy_windmill_stick_mono;
},
function(){
const toy_stacking_rings_mono = (() => {
  // 輪投げ積みリング　1bit 12fps 36コマ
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
  // 下から 赤・橙・黄・緑・青
  const RINGS = [
    { y: 117, w: 108, h: 20 },
    { y: 98, w: 93, h: 19 },
    { y: 80, w: 79, h: 18 },
    { y: 63, w: 65, h: 17 },
    { y: 47, w: 51, h: 16 }
  ];
  const TEX = [
    (l, u, v, x, y) => dith(l > 0.9 ? 0.42 : 0.12, x, y),
    (l, u, v, x, y) => (((x + y) % 5) < (l > 0.9 ? 2 : 3) ? 1 : 2),
    (l, u, v, x, y) => dith(l > 0.9 ? 1 : l * 0.95 + 0.08, x, y),
    (l, u, v, x, y) => {
      const px = ((Math.round(u) + 400) % 13) - 6, py = Math.round(v) % 9 - 4;
      if (px * px + py * py < 6) return 2;
      return dith(l > 0.9 ? 0.62 : 0.4, x, y);
    },
    (l, u, v, x, y) => (((y % 3) === 0 && l < 0.95) || (l < 0.55 && (x + y) % 2) ? 1 : 2)
  ];
  function ring(i, dy, squash) {
    const r = RINGS[i], w = r.w + squash * 2, h = r.h - squash, x0 = 78 - w / 2, y0 = r.y - r.h / 2 + dy + squash;
    P(rrect(x0, y0, w, h, h / 2), (u, v, x, y) => {
      const n = (v - y0) / h * 2 - 1, e = Math.min(u - x0, x0 + w - u);
      let l = 1 - clamp((n + 0.1) / 1.1) * 0.75;
      if (e < 9 && u > 78) l *= 0.55 + e * 0.05;
      return TEX[i](l, u - 78, v - y0, x, y);
    }, 3);
    stroke([[x0 + h * 0.55, y0 + h * 0.3], [x0 + h * 0.8, y0 + h * 0.22], [78 - w * 0.08, y0 + h * 0.2]], 2.6, W);
    P(oval(78 - w * 0.01 + 4, y0 + h * 0.21, 1.6, 1.3), W, 0);
  }
  const wood = (u, v, x, y) => (((v * 1.6 + 2.4 * Math.sin(u * 0.09) + 300) % 6) < 1.1 && ((u + v * 7 + 900) % 37) < 27 ? 1 : dith(u < 78 ? 1 : 0.8, x, y));
  const stand = bake(() => {
    at();
    // 台座
    P(join(rrect(16, 128, 124, 14, 7), oval(78, 130, 62, 8)), (u, v, x, y) => (v < 134 ? wood(u, v, x, y) : dith(u < 100 ? 0.45 : 0.25, x, y)), 3);
    stroke([[21, 134], [34, 136.5], [78, 137.5], [122, 136.5], [135, 134]], 1.6);
    // 支柱と先端の玉
    P(rrect(72, 28, 12, 104, 4), (u, v, x, y) => {
      if (Math.abs(u - 77 - Math.sin(v * 0.13) * 1.3) < 0.55) return 1;
      return dith(u > 80 ? 0.35 : u > 76 ? 0.8 : 1, x, y);
    }, 3);
    P(oval(78, 20, 11.5, 11), ball(78, 20, 11.5, 11, 0.25, 1.45), 3);
    stroke([[70, 22], [75, 25], [83, 25]], 1.2);
  });
  function scene(f) {
    at();
    blit(stand);
    let hop = 0;
    if (f >= 2 && f < 18) hop = -Math.round(10 * Math.sin(Math.PI * (f - 2) / 16));
    for (let i = 0; i < 5; i++) {
      const after = f - 18 - (4 - i);
      const sq = after === 0 ? (i === 4 ? 3 : 1) : after === 1 ? (i === 4 ? 2 : 1) : 0;
      ring(i, i === 4 ? hop : 0, i === 4 && (f === 0 || f === 1) ? 2 : sq);
    }
    if (f >= 18 && f < 22) {
      for (const s of [-1, 1]) {
        stroke([[78 + s * 33, 45], [78 + s * 41, 41]], 2);
        stroke([[78 + s * 34, 52], [78 + s * 43, 53]], 2);
      }
    }
    if (hop < -5) {
      for (const s of [-1, 1]) stroke([[78 + s * 17, 55], [78 + s * 17, 51]], 1.6);
    }
    twinkle(f, 6, LOOP, 28, 74, 10);
    twinkle(f, 18, LOOP, 124, 50, 9);
    twinkle(f, 28, LOOP, 41, 28, 8);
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
return toy_stacking_rings_mono;
},
function(){
const toy_spring_clown_mono = (() => {
  // バネ飛び出しピエロ　1bit 12fps 36コマ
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
  function starPts(cx, cy, R, rot = 0) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.45 : R;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return p;
  }
  const red = (u, v, x, y) => dith(0.13, x, y);
  const box = bake(() => {
    at();
    // 開いたふた
    P(poly([[42, 111], [15, 92], [29, 77], [57, 99]]), (u, v, x, y) => dith(u < 30 ? 0.78 : 0.5, x, y), 3);
    stroke([[41, 106], [21, 92], [30, 82], [52, 99]], 1.6, W);
    P(poly(starPts(35, 94, 8, -0.6)), W, 2);
    // 箱の内側
    P(poly([[42, 111], [57, 99], [130, 99], [116, 111]]), flat(0.1), 3);
    // 右側面
    P(poly([[116, 111], [130, 99], [130, 132], [116, 144]]), (u, v, x, y) => dith(0.42, x, y), 3);
    P(poly(starPts(123, 122, 6.5, 0.2)), W, 1);
  });
  const front = bake(() => {
    at();
    P(rrect(42, 111, 74, 33, 2), red, 3);
    stroke([[47, 116], [111, 116], [111, 139], [47, 139], [47, 116]], 2.2, W);
    P(poly(starPts(79, 128, 12)), W, 2);
    P(poly(starPts(79, 129, 5.5)), (u, v, x, y) => dith(0.6, x, y), 0);
    P(poly(starPts(58, 123, 6, -0.4)), W, 1);
    P(poly(starPts(100, 132, 6, 0.4)), W, 1);
    P(oval(101, 122, 1.6, 1.6), W, 0);
    P(oval(58, 134, 1.6, 1.6), W, 0);
  });
  // 輪を重ねたコイルばね
  function spring(topX, topY) {
    for (let k = 0; k < 4; k++) {
      const s = k / 3.4, cx = 79 + (topX - 79) * s, cy = 111 + (topY - 111) * s;
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = i * TAU / 20;
        pts.push([cx + 13 * Math.cos(a), cy + 3.6 * Math.sin(a) - 1.4 * Math.cos(a)]);
      }
      stroke(pts, 2.2, W, 2);
    }
  }
  function clown(f) {
    // 髪
    for (const s of [-1, 1]) {
      const cx = 79 + s * 23;
      P(join(oval(cx, 62, 10, 10), oval(cx + s * 5, 71, 8, 8), oval(cx + s * 4, 54, 7, 7)),
        (u, v, x, y) => ((((Math.hypot(u - cx, v - 63) % 4.5) < 1.3) && u * s > cx * s - 4) ? 2 : dith(0.2, x, y)), 3);
    }
    // 顔
    P(oval(79, 62, 22, 22), ball(79, 62, 24, 24, 0.62, 1.65), 3);
    // 目とほお
    const wink = f >= 22 && f < 26;
    for (const s of [-1, 1]) {
      const x = 79 + s * 9;
      stroke([[x, 45.5], [x, 48]], 1.8);
      if (wink && s > 0) stroke([[x - 4, 56], [x, 52.5], [x + 4, 56]], 2.2);
      else {
        P(oval(x, 54.5, 3.8, 4.6), K, 0);
        P(oval(x - 1.2, 52.8, 1.5, 1.5), W, 0);
      }
      P(oval(79 + s * 16, 64.5, 3.4, 2.6), flat(0.5), 0);
    }
    // 大きく開いた笑顔（歯と舌）
    const grin = (u, v) => ((u - 79) / 13.5) ** 2 + ((v - 69) / 12.5) ** 2 <= 1 && v >= 68.5 + ((u - 79) / 13.5) ** 2 * 2;
    P([65, 68, 93, 82, grin], (u, v, x, y) => {
      if (v < 73.2 && Math.abs(u - 79) < 10.5) return 2;
      return ((u - 79) / 7.5) ** 2 + ((v - 80) / 3.8) ** 2 < 1 ? dith(0.62, x, y) : 1;
    }, 1);
    stroke([[61, 68], [65, 70.5]], 1.8);
    stroke([[97, 68], [93, 70.5]], 1.8);
    // 鼻
    P(oval(79, 62, 5, 4.6), red, 2);
    P(oval(77.5, 60.5, 1.6, 1.3), W, 0);
    // ひだ襟
    const ruff = [[53, 86]];
    for (let k = 0; k <= 6; k++) ruff.push([53 + k * 8.7, 94 + (k % 2 ? 4 : 0)], [57.3 + k * 8.7, 98 - (k % 2 ? 0 : 2)]);
    ruff.push([105, 94], [105, 86], [79, 89]);
    P(poly(ruff), (u, v, x, y) => ((((u - 79) * (1 + 2 / (v - 73)) % 6) + 6) % 6 < 1.2 ? 1 : dith(v > 94 ? 0.7 : 1, x, y)), 3);
    P(oval(79, 92, 3.6, 3.6), red, 2);
    // とんがり帽子
    P(poly([[62, 45], [96, 43], [85, 17]]), (u, v, x, y) => {
      const du = ((u + (v > 33 ? 6 : 0) + 300) % 12) - 6, dv = ((v + 300) % 11) - 5.5;
      if (du * du + dv * dv < 9) return 2;
      return dith(u > 86 ? 0.14 : 0.38, x, y);
    }, 3);
    P(cap(63, 45, 95, 43, 3.6), W, 2);
    P(oval(85, 16, 6.5, 6.5), ball(85, 16, 6.5, 6.5, 0.45, 1.6), 3);
  }
  function scene(f) {
    const a = TAU * f / 18;
    const lift = Math.round(7 * Math.sin(a)), sway = Math.round(5 * Math.sin(TAU * f / 36));
    const tilt = 0.12 * Math.sin(TAU * f / 36 - 0.6);
    at();
    blit(box);
    spring(79 + sway, 91 - lift);
    at(sway, -lift - 4, tilt, 79, 92, 0.86, 0.86);
    clown(f);
    at();
    blit(front);
    // 飛び散る紙吹雪
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 6) % 36, s = k % 2 ? 1 : -1;
      const x = 79 + s * (40 + (k >> 1) * 7 + t * 0.2), y = 40 + (k >> 1) * 13 + t * 0.7 - 6;
      if (t < 24) {
        if (k % 3 === 0) P(poly(starPts(x, y, 5.5, t * 0.25)), W, 2);
        else if (k % 3 === 1) P(oval(x, y, 3, 2 + Math.abs(Math.sin(t * 0.6))), K, 0);
        else stroke([[x - 3, y], [x, y - 3 * Math.cos(t * 0.5)], [x + 3, y]], 2);
      }
    }
    twinkle(f, 2, LOOP, 126, 22, 9);
    twinkle(f, 20, LOOP, 30, 36, 9);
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
return toy_spring_clown_mono;
},
function(){
const play_board_pawn_set_mono = (() => {
  // ゲームコマ四色　1bit 12fps 48コマ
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
  const XS = [30, 62, 94, 126];
  // 赤・青・黄・緑を模様の違いで表す
  const SKIN = [
    (l, x, y) => dith(l * 0.34 - 0.04, x, y),
    (l, x, y) => (((x + y) % 4) < 2 && l < 0.92 ? 1 : dith(l * 1.1, x, y)),
    (l, x, y) => dith(l * 0.45 + 0.66, x, y),
    (l, x, y) => (y % 3 === 0 && l < 0.86 ? 1 : dith(l * 0.62 + 0.34, x, y))
  ];
  function lit(cx, half, i) {
    return (u, v, x, y) => {
      const n = clamp((u - cx) / half * 0.5 + 0.5) * 2 - 1;
      return SKIN[i](clamp(-0.62 * n + 0.72 * Math.sqrt(1 - n * n) + 0.08), x, y);
    };
  }
  function pawn(i) {
    const cx = XS[i];
    // 胴
    P(poly([[cx - 6, 77], [cx + 6, 77], [cx + 7, 92], [cx + 10, 107], [cx + 13, 122], [cx - 13, 122], [cx - 10, 107], [cx - 7, 92]]), lit(cx, 13, i), 3);
    // 台座
    P(join(rrect(cx - 14, 123, 28, 11, 4), oval(cx, 123, 14, 5)), lit(cx, 15, i), 3);
    stroke([[cx - 12, 125.5], [cx - 6, 127.5], [cx + 6, 127.5], [cx + 12, 125.5]], 1.4);
    // えり
    P(oval(cx, 77, 11.5, 5), lit(cx, 12, i), 3);
    stroke([[cx - 8, 76], [cx - 3, 74.5], [cx + 1, 74.5]], 1.4, W);
    // 丸い頭
    P(oval(cx, 60, 13.5, 13.5), (u, v, x, y) => {
      const a = (u - cx) / 14, b = (v - 60) / 14;
      return SKIN[i](clamp(-0.5 * a - 0.62 * b + 0.66 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.06), x, y);
    }, 3);
    // つや
    P(oval(cx - 5, 55, 3.6, 4.6, 0.7), K, 0);
    P(oval(cx - 5, 55, 2.6, 3.6, 0.7), W, 0);
    P(oval(cx - 1.5, 50.5, 1, 1), W, 0);
    stroke([[cx - 5, 87], [cx - 6, 100], [cx - 8.5, 115]], 2.6, W);
  }
  const PAWNS = XS.map((x, i) => bake(() => { at(); pawn(i); }));
  const SQUASH = XS.map((x, i) => bake(() => { at(0, 0, 0, x, 134, 1.08, 0.9); pawn(i); }));
  function scene(f) {
    at();
    for (let i = 0; i < 4; i++) {
      const t = (f - i * 10 + LOOP) % LOOP;
      const h = t < 14 ? Math.round(26 * Math.sin(Math.PI * t / 14)) : 0;
      const low = t === 14 || t === 15 || t === LOOP - 1 || t === LOOP - 2;
      P(oval(XS[i], 139, 15 - h * 0.25, 3.6), flat(h > 8 ? 0.5 : 0.28), 0);
      blit(low ? SQUASH[i] : PAWNS[i], 0, -h);
      if (t >= 3 && t <= 10) {
        stroke([[XS[i] - 9, 137 - h + 4], [XS[i] - 9, 137 - h + 9]], 1.6);
        stroke([[XS[i] + 9, 137 - h + 4], [XS[i] + 9, 137 - h + 9]], 1.6);
      }
      if (t === 14 || t === 15 || t === 16) {
        for (const s of [-1, 1]) stroke([[XS[i] + s * 15, 140], [XS[i] + s * (17 + t - 14), 137 - t + 14]], 1.8);
      }
    }
    twinkle(f, 7, LOOP, 30, 26, 10);
    twinkle(f, 19, LOOP, 76, 36, 8);
    twinkle(f, 31, LOOP, 94, 22, 10);
    twinkle(f, 43, LOOP, 136, 44, 8);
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
return play_board_pawn_set_mono;
},
function(){
const play_card_spade_ace_mono = (() => {
  // スペードのカード　1bit 12fps 48コマ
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
  function rrect(x, y, w, h, r) {
    return [x, y, x + w, y + h, (u, v) => {
      if (u < x || v < y || u > x + w || v > y + h) return false;
      const dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r));
      return dx * dx + dy * dy <= r * r;
    }];
  }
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
  // 中心(0,0)・幅約 2 のスペード形
  function spade(a, b) {
    if (((a + 0.45) ** 2 + (b - 0.18) ** 2 < 0.29) || ((a - 0.45) ** 2 + (b - 0.18) ** 2 < 0.29)) return true;
    if (b >= -1 && b < 0.08) return Math.abs(a) < 0.93 * Math.pow((b + 1) / 1.08, 0.82);
    return false;
  }
  const stem = (a, b) => b > 0.3 && b < 1.02 && Math.abs(a) < 0.07 + 0.34 * Math.pow(clamp((b - 0.45) / 0.57), 1.7);
  const spadeAll = (a, b) => spade(a, b) || stem(a, b);
  function face() {
    return (u, v, x, y) => {
      // 中央の大きなスペード
      const a = (u - 78) / 29, b = (v - 74) / 29;
      if (spadeAll(a, b)) {
        if (spade(a / 0.8, (b - 0.04) / 0.8) && !spade(a / 0.71, (b - 0.045) / 0.71)) return 2;
        if (spade(a / 0.36, (b - 0.06) / 0.36)) return spade(a / 0.24, (b - 0.07) / 0.24) ? dith(0.45, x, y) : 2;
        return 1;
      }
      // 角の小さなスペード
      if (spadeAll((u - 48) / 6.6, (v - 33) / 6.6) || spadeAll((108 - u) / 6.6, (123 - v) / 6.6)) return 1;
      // 下の飾り罫（ひし形と先細りの線）
      const fu = Math.abs(u - 78), fv = Math.abs(v - 116);
      if (fu + fv < 6 && (fu + fv > 3.4 || fu + fv < 1.5)) return 1;
      if (fu > 8 && fu < 27 && fv < 1.7 - (fu - 8) * 0.06) return 1;
      if (Math.hypot(fu - 30, v - 116) < 1.3) return 1;
      // 内側の枠
      const inX = u > 42 && u < 114, inY = v > 25 && v < 131;
      if (inX && inY && (u < 43.5 || u > 112.5 || v < 26.5 || v > 129.5)) {
        const corner = (u < 58 || u > 98) && (v < 45 || v > 111);
        if (!corner) return 1;
      }
      if (u > 114 || v > 134) return dith(0.7, x, y);
      if (u > 108 || v > 130) return dith(0.94, x, y);
      return 2;
    };
  }
  const poses = {}; // 傾きごとのカード
  function scene(f) {
    const step = Math.round(8 * Math.sin(TAU * f / LOOP)), tilt = step * 0.0125;
    const bob = Math.round(2 * Math.sin(TAU * f / 24));
    at();
    P(oval(78, 147, 34 + bob * 2, 3), flat(0.3), 0);
    blit(poses[step] || (poses[step] = bake(() => {
      at(5, 4, tilt, 78, 80); // 厚み
      P(rrect(35, 17, 86, 120, 9), flat(0.35), 3);
      at(0, 0, tilt, 78, 80);
      P(rrect(35, 17, 86, 120, 9), face(), 3);
    })), 0, bob);
    if (f >= 8 && f < 30) { // スペードを走る光
      const g = 30 + (f - 8) * 6.5;
      at(0, bob, tilt, 78, 80);
      P([49, 45, 107, 105, (u, v) => spadeAll((u - 78) / 29, (v - 74) / 29)], (u, v) => {
        const d = u + v * 0.55 - g;
        return d > -6 && d < 3 || d > 6 && d < 9 ? 2 : 0;
      }, -1);
    }
    at();
    twinkle(f, 18, LOOP, 128, 24, 11);
    twinkle(f, 30, LOOP, 66, 62, 9);
    twinkle(f, 40, LOOP, 24, 112, 9);
    twinkle(f, 6, LOOP, 135, 108, 7);
    twinkle(f, 0, LOOP, 23, 34, 8);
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
return play_card_spade_ace_mono;
},
function(){
const play_card_heart_ace_mono = (() => {
  // ハートのカード　1bit 12fps 36コマ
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
  // 中心(0,0)・幅約 2 のハート形
  function heart(a, b) {
    const x = a * 1.14, y = -b * 1.14 + 0.12, q = x * x + y * y - 1;
    return q * q * q - x * x * y * y * y <= 0;
  }
  // 右上の角が折れたカード
  const sheet = [[38, 29], [42, 24], [48, 22], [99, 22], [118, 41], [118, 126], [114, 132], [108, 134], [48, 134], [42, 132], [38, 127]];
  function face(beat) {
    return (u, v, x, y) => {
      // 中央の立体的な赤いハート
      const k = 29 * beat, a = (u - 78) / k, b = (v - 78) / k;
      if (heart(a, b)) {
        if (!heart(a / 0.9, b / 0.9)) return 1;
        const gl = Math.hypot((a + 0.46) / 0.2, (b + 0.34) / 0.3);
        if (gl < 1 && a + b * 0.9 < -0.5) return 2;
        if (Math.hypot(a + 0.56, b - 0.02) < 0.07) return 2;
        const rim = heart(a / 0.82, (b + 0.01) / 0.82);
        if (!rim && a > 0.1 && b > -0.1) return dith(0.72, x, y);
        return dith(clamp(0.46 - (a * 0.55 + b * 0.7 + 0.35) * 0.62), x, y);
      }
      // 角の小さなハート
      if (heart((u - 49) / 7, (v - 35) / 7) || heart((107 - u) / 7, (121 - v) / 7)) return dith(0.06, x, y);
      // 点線の枠とすみ飾り
      const inX = u > 43 && u < 113, inY = v > 27 && v < 129;
      if (inX && inY && (u < 44.6 || u > 111.4 || v < 28.6 || v > 127.4)) {
        const corner = (u < 60 && v < 47) || (u > 96 && v > 109) || (u > 94 && v < 47);
        if (!corner && ((((u < 44.6 || u > 111.4) ? v : u) | 0) % 5) < 3) return 1;
      }
      for (const [px, py] of [[50, 121], [105, 52]]) {
        for (const [ox, oy] of [[0, -3], [-3, 2], [3, 2]]) if (Math.hypot(u - px - ox, v - py - oy) < 1.5) return 1;
      }
      if (u > 111 || v > 130) return dith(0.72, x, y);
      return 2;
    };
  }
  const TILT = -0.09;
  function card(beat, squash) {
    const sx = squash ? 1.03 : 1, sy = squash ? 0.97 : 1;
    at(4, 3, TILT, 78, 136, sx, sy);
    P(poly(sheet), flat(0.3), 3);
    at(0, 0, TILT, 78, 136, sx, sy);
    P(poly(sheet), face(beat), 3);
    // 折れた角
    P(poly([[99, 22], [101, 39], [118, 41]]), (u, v, x, y) => dith(v > 35 ? 0.55 : 0.85, x, y), 2);
  }
  // 通常・着地・ふくらみ・踏み切り前の4姿勢
  const POSES = [[1, false], [1.09, true], [1.04, false], [1, true]].map(([b, q]) => bake(() => card(b, q)));
  function scene(f) {
    const p = f % 18, h = Math.round(8 * Math.sin(Math.PI * p / 18));
    at();
    P(oval(78, 143, 34 - h * 1.6, 2.6), flat(h < 4 ? 0.3 : 0.45), 0);
    blit(POSES[p < 2 ? 1 : p < 4 ? 2 : p > 16 ? 3 : 0], 0, -h);
    twinkle(f, 4, LOOP, 55, 60 - h, 9);
    twinkle(f, 12, LOOP, 23, 46, 10);
    twinkle(f, 22, LOOP, 135, 76, 10);
    twinkle(f, 30, LOOP, 29, 112, 8);
    if (p === 0 || p === 1 || p === 2) {
      for (const s of [-1, 1]) {
        stroke([[78 + s * 48, 134], [78 + s * 56, 130]], 2);
        stroke([[78 + s * 46, 142], [78 + s * 56, 143]], 2);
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
return play_card_heart_ace_mono;
},
function(){
const play_darts_three_mono = (() => {
  // 三本のダーツ矢　1bit 12fps 36コマ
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
  const ANG = -0.63; // 矢先は左下、羽根は右上
  const FLIGHT = [
    (u, v, x, y, shade) => dith(shade ? 0.06 : 0.22, x, y),
    (u, v, x, y, shade) => (((Math.round(u + v * 0.8) + 400) % 5) < (shade ? 3 : 2) ? 1 : 2),
    (u, v, x, y, shade) => dith(shade ? 0.72 : 0.98, x, y)
  ];
  const TIPS = [[21, 88], [36, 111], [52, 133]];
  function dart(i) {
    // 針
    P(poly([[0, 0], [20, -2.4], [20, 2.4]]), W, 2);
    // 銀の胴（溝つき）
    P(rrect(23, -6, 34, 12, 4), (u, v, x, y) => {
      if (u > 30 && u < 49 && ((u - 30) % 4) < 1.4) return v < -2.5 ? dith(0.5, x, y) : 1;
      return v < -2.6 ? dith(0.9, x, y) : v < -0.4 ? 2 : v < 2.6 ? dith(0.6, x, y) : dith(0.24, x, y);
    }, 3);
    P(rrect(18, -3.5, 7, 7, 2), flat(0.3), 2);
    // 軸
    P(rrect(57, -3, 22, 6, 2), flat(0.12), 2);
    stroke([[60, -1.2], [74, -1.2]], 1.4, W);
    P(rrect(56, -4.4, 4, 8.8, 1), W, 1);
    // 羽根
    for (const s of [-1, 1]) {
      P(poly([[73, s * 1.5], [85, s * 13.5], [105, s * 14], [99, s * 7], [101, s * 1.5]]), (u, v, x, y) => {
        if (Math.abs(Math.abs(v) - 8.5) < 0.6 && u > 84 && u < 97) return 2;
        return FLIGHT[i](u, v, x, y, s > 0);
      }, 3);
    }
    P(poly([[73, 0], [88, -3], [106, -1], [106, 1], [88, 3]]), W, 2);
    stroke([[80, 0], [104, 0]], 1.2);
  }
  const DARTS = TIPS.map(([x, y], i) => bake(() => { at(x, y, ANG, 0, 0, 0.92, 0.92); dart(i); }));
  function scene(f) {
    const ca = Math.cos(ANG), sa = Math.sin(ANG);
    at();
    for (let i = 0; i < 3; i++) {
      const s = 3 * Math.sin(TAU * f / LOOP - i * TAU / 3);
      const dx = Math.round(ca * s), dy = Math.round(sa * s);
      blit(DARTS[i], dx, dy);
      const t = (f - i * 12 + LOOP) % LOOP;
      if (t < 9) { // 胴を走る反射
        const g = 22 + t * 4.5;
        at(TIPS[i][0] + dx, TIPS[i][1] + dy, ANG, 0, 0, 0.92, 0.92);
        P(rrect(23, -6, 34, 12, 4), (u, v) => (Math.abs(u - g + v * 0.5) < 2.4 ? 2 : 0), -1);
        at();
      }
      // 風を切る線
      const k = (f + i * 4) % 12;
      const bx = TIPS[i][0] + ca * (101 + k * 0.7), by = TIPS[i][1] + sa * (101 + k * 0.7);
      if (k < 8) stroke([[bx + dx, by + dy], [bx + dx + ca * 6, by + dy + sa * 6]], 1.6);
    }
    for (let i = 0; i < 3; i++) twinkle(f, i * 12, LOOP, TIPS[i][0] + 1, TIPS[i][1] - 1, 11);
    twinkle(f, 6, LOOP, 46, 34, 8);
    twinkle(f, 24, LOOP, 122, 116, 9);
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
return play_darts_three_mono;
}
]);
