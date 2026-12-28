window.pixelBatch("6321-hi",[
function(){
const retro_tram_bell_car_hi = (() => {
  // 赤いレトロ路面車両　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const RED = pal("3e0814 64101e 8e1a28 b8262e dc3c36 f4624a ffa07c ffd8bc");
  const CRM = pal("8a6648 b4906a d6b88c eed8aa fcefcc fffbe8");
  const GLS = pal("173252 255078 3a78a4 5ea6cc 98d4ea e0f8ff");
  const BRS = pal("5a3408 8a5a10 bc8a1c e8bc32 ffe26a fff8c0");
  const MET = pal("12101c 242236 3a3852 575874 8486a2 b6bacc e4e8f0");
  const OL = hex("1c0a14");
  function art(f, k) {
    const T = k * TAU;
    const j = [0, 0, -1, -2, -1, 0, 0, 1, 0, 0, -1, 0][f % 12];
    // 枕木とレール（流れる）
    for (let x = 14 - (f % 6) * 3; x < 150; x += 18) {
      if (x < 10) continue;
      begin(); rect(x, 146, 8, 5, (a, b) => tone(pal("2e1c18 4c3024 6e4a34 946c48"), 0.75 - (b - 146) / 8, a, b)); end(OL);
    }
    begin(); rect(10, 142, 144, 4, (x, y) => y === 142 ? MET[6] : y === 143 ? MET[4] : MET[3]); end(OL);
    keep("car", 0, j, () => {
      // パンタグラフの台と屋根
      begin();
      poly([[30, 46], [40, 38], [124, 38], [134, 46], [137, 54], [27, 54]], (x, y) => tone(MET, 0.8 - (x - 82) / 220 - (y - 38) / 36, x, y));
      end(OL);
      begin(); rect(56, 32, 52, 7, (x, y) => tone(CRM, 0.7 - (x - 82) / 90 - (y - 32) / 22, x, y)); for (let x = 60; x < 106; x += 7) rect(x, 35, 4, 2, GLS[1]); end(OL);
      // 車体
      begin();
      poly([[26, 54], [138, 54], [142, 62], [142, 122], [136, 128], [28, 128], [22, 122], [22, 62]], (x, y) => {
        const u = (x - 82) / 60;
        let s = 0.6 - u * 0.18 - Math.pow(Math.abs(u), 6) * 0.3;
        if (y < 61) return tone(RED, s + (y === 55 ? 0.35 : 0), x, y);
        if (y < 94) return tone(CRM, s + 0.14, x, y);
        if (y < 97) return tone(BRS, s + (y === 94 ? 0.3 : 0), x, y);
        if (y > 120) s -= 0.2;
        return tone(RED, s + (y > 100 && y < 103 ? 0.16 : 0), x, y);
      });
      end(OL);
      // 窓
      for (const x of [28, 56, 84, 112]) {
        const w = x === 112 ? 24 : 23;
        begin();
        poly([[x, 68], [x + 3, 64], [x + w - 3, 64], [x + w, 68], [x + w, 90], [x, 90]], (a, b) => {
          const s = (a - x) + (b - 64);
          return tone(GLS, 0.62 - (b - 64) / 60 + (s > 12 && s < 19 ? 0.36 : s > 23 && s < 26 ? 0.25 : 0), a, b);
        });
        end(RED[1]);
        line(x, 74, x + w, 74, RED[3]); line(x, 73, x + w, 73, CRM[5]);
        line(x - 1, 91, x + w + 1, 91, CRM[5]); line(x - 1, 92, x + w + 1, 92, CRM[0]);
      }
      // 乗客の影と吊り革
      ell(68, 84, 4, 4, GLS[0]); rect(63, 87, 11, 4, GLS[0]);
      for (const x of [40, 96]) { line(x, 75, x, 79, CRM[2]); ell(x, 82, 2.4, 2.4, (u, v, a, b) => u * u + v * v > 0.2 ? CRM[4] : 0); }
      // 金の飾り線と番号札
      for (let x = 30; x <= 134; x++) { px(x, 116, BRS[3]); px(x, 117, BRS[1]); }
      begin(); rect(70, 102, 25, 11, (x, y) => tone(CRM, 0.8 - (x - 70) / 90, x, y)); end(BRS[2]);
      ["111001111100111", "010110010010111"].forEach((d, n) => { for (let i = 0; i < 15; i++) if (d[i] === "1") rect(75 + n * 9 + (i % 3) * 2, 103 + ((i / 3) | 0) * 2 - 0, 2, 2, RED[2]); });
      // 丸い前照灯
      begin(); ell(36, 108, 10, 10, ball(BRS)); end(OL);
      // バンパーと床下
      begin(); rect(18, 126, 128, 7, (x, y) => tone(MET, 0.62 - (y - 126) / 14 - (x - 82) / 420, x, y)); end(OL);
      begin(); rect(36, 133, 34, 4, MET[2]); rect(96, 133, 34, 4, MET[2]); end(OL);
      // 屋根のベル
      begin(); tube([[36, 38], [36, 28], [42, 24]], 1.8, ball(MET)); end(OL);
    });
    // 前照灯の光
    begin();
    ell(36, 108 + j, 6, 6, (u, v, x, y) => tone(pal("ffb830 ffd858 ffee94 fffbd8 ffffff"), 1.05 - (u * u + v * v) * 0.75 - (u + v) * 0.12, x, y));
    end(BRS[0]);
    if (f % 12 < 6) spark(34, 106 + j, 8 - (f % 6), hex("ffffff"), BRS[4]);
    // 揺れる真鍮ベル
    const sw = Math.round(Math.sin(T * 2) * 3);
    begin();
    poly([[40 + sw * 0.4, 25 + j], [46 + sw * 0.4, 25 + j], [48 + sw, 33 + j], [52 + sw, 37 + j], [36 + sw, 37 + j], [39 + sw, 33 + j]], (x, y) => tone(BRS, 0.66 - (x - 43 - sw) / 16 + (x === 41 + sw ? 0.3 : 0), x, y));
    ell(44 + sw * 1.6, 39 + j, 2, 2, ball(BRS));
    end(OL);
    // 車輪
    for (const x of [52, 112]) {
      begin(); ell(x, 134, 9, 9, ball(MET)); end(OL);
      ell(x, 134, 6, 6, (u, v, a, b) => u * u + v * v > 0.6 ? MET[5] : MET[2]);
      for (let i = 0; i < 4; i++) { const a = T * 2 + i * TAU / 4; line(x, 134, x + Math.cos(a) * 5, 134 + Math.sin(a) * 5, MET[4]); }
      ell(x, 134, 2, 2, ball(BRS));
    }
    // パンタグラフ
    begin();
    tube([[72, 32 + j], [92, 22 + j], [76, 13]], 1.6, ball(MET));
    tube([[94, 32 + j], [74, 22 + j], [90, 13]], 1.6, ball(MET));
    tube([[64, 13], [104, 13]], 2, ball(MET));
    end(OL);
    begin(); tube([[10, 9], [154, 9]], 0.8, MET[3]); end(0);
    // 青い火花
    if (f % 8 < 5) {
      const big = f % 8 < 3;
      const sx = 72 + (Math.floor(f / 8) * 13) % 26;
      spark(sx, 11, big ? 7 : 4, hex("ffffff"), hex("3cc8ff"));
      for (let i = 0; i < 4; i++) {
        const dir = i % 2 ? 1 : -1, d = 6 + (f % 8) * 3 + i;
        line(sx + dir * d, 12 + i * 2 + (f % 8), sx + dir * (d + 3), 14 + i * 3 + (f % 8), hex(i < 2 ? "8ae8ff" : "2a8cf0"));
      }
    }
    // 走行の風と砂ぼこり
    for (let i = 0; i < 3; i++) {
      const p = (k * 2 + i / 3) % 1;
      if (p < 0.75) rect(Math.round(143 + p * 8), 78 + i * 18, Math.round(8 - p * 6), 2, CRM[2]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return retro_tram_bell_car_hi;
},
function(){
const stamina_wheel_ring_hi = (() => {
  // 緑の円形スタミナ輪　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const GRN = pal("063a1c 0a5e2a 118a38 1fb844 46e052 84f86c c4ff9c f4ffe4");
  const DRK = pal("0a1418 132228 1d333a 2a4850 3c626a");
  const RIM = pal("1c2a34 344654 536a7a 7c96a4 aec4cc e2f0f2");
  const OL = hex("040c10");
  function art(f, k) {
    const cx = 82, cy = 82;
    // 0〜29で減り、30〜37で一気に回復、以降は満タン
    let level;
    if (f < 4) level = 1;
    else if (f < 30) level = 1 - (f - 3) / 26 * 0.82;
    else if (f < 37) level = 0.18 + 0.82 * Math.pow((f - 29) / 8, 0.75);
    else level = 1;
    const full = level * TAU;
    const low = f >= 22 && f < 30 && f % 4 < 2;
    keep("frame", 0, 0, () => {
      begin();
      ell(cx, cy, 63, 63, (u, v, x, y) => {
        const r = Math.sqrt(u * u + v * v), d = -(u * 0.6 + v * 0.8) / (r || 1);
        if (r > 0.94) return tone(RIM, 0.5 + d * 0.45, x, y);
        if (r > 0.9) return DRK[0];
        if (r > 0.6) return tone(DRK, 0.45 + (r - 0.75) * 1.2, x, y);
        if (r > 0.56) return DRK[0];
        if (r > 0.5) return tone(RIM, 0.5 - d * 0.45, x, y);
        return tone(DRK, 0.75 - r * 0.9 - (u + v) * 0.25, x, y);
      });
      end(OL);
    });
    // ゲージ本体
    for (let y = cy - 57; y <= cy + 57; y++) for (let x = cx - 57; x <= cx + 57; x++) {
      const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy;
      if (r2 > 3136 || r2 < 1521) continue;
      let a = Math.atan2(dx, -dy);
      if (a < 0) a += TAU;
      if (a > full) continue;
      const r = Math.sqrt(r2), q = (r - 47.5) / 8.5;
      const d = -(dx * 0.6 + dy * 0.8) / r;
      let t = 0.68 - q * q * 0.42 - q * d * 0.3 + d * 0.06;
      if (q * d > 0.25 && q * d < 0.45) t += 0.16;
      if (((a * 24 / TAU) % 1) < 0.07) t -= 0.28;
      const run = (a / TAU - k * 2 + 4) % 1;
      if (run < 0.05) t += 0.2;
      if (low) { px(x, y, tone(pal("5a2c04 9a5204 d88408 ffb614 ffd840 fff07c fffbb8 ffffff"), t, x, y)); continue; }
      px(x, y, tone(GRN, t, x, y));
    }
    // 先端の光
    if (level < 0.999) {
      const ex = cx + Math.sin(full) * 47.5, ey = cy - Math.cos(full) * 47.5;
      ell(ex, ey, 3.5, 3.5, GRN[7]);
      spark(ex, ey, 9, hex("ffffff"), GRN[5]);
      for (let i = 0; i < 4; i++) {
        const p = ((f + i * 3) % 12) / 12, a = full + 0.12 + p * 0.3, rr = 47.5 + (i - 1.5) * 5 + p * 6;
        rect(Math.round(cx + Math.sin(a) * rr), Math.round(cy - Math.cos(a) * rr), p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, GRN[p < 0.5 ? 6 : 4]);
      }
    }
    // 中央の稲妻
    const flash = f >= 37 && f < 42;
    const bolt = [[88, 60], [68, 86], [79, 86], [74, 105], [97, 77], [85, 77], [94, 60]];
    begin();
    poly(bolt, (x, y) => flash ? (x + y < 162 ? hex("ffffff") : GRN[7]) : tone(low ? pal("9a5204 d88408 ffb614 ffd840 fff07c") : GRN.slice(2), 0.75 - ((x - 82) + (y - 82)) / 55, x, y));
    end(OL);
    line(88, 62, 71, 84, hex("ffffff"));
    // 満タンの光輪
    if (f >= 37) {
      const p = (f - 37) / 11, R = 64 + p * 11;
      for (let a = 0; a < TAU; a += 0.008) {
        if (p > 0.45 && Math.floor(a * 24 / TAU * 2) % 2) continue;
        if (p > 0.75 && Math.floor(a * 120) % 3) continue;
        px(cx + Math.cos(a) * R, cy + Math.sin(a) * R, p < 0.4 ? hex("ffffff") : GRN[6]);
        if (p < 0.5) px(cx + Math.cos(a) * (R - 1), cy + Math.sin(a) * (R - 1), GRN[7]);
        if (p < 0.25) px(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), GRN[5]);
      }
      if (f < 45) for (const [x, y] of [[36, 36], [128, 40], [124, 128], [40, 126]]) spark(x, y, 9 - (f - 37), hex("ffffff"), GRN[5]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stamina_wheel_ring_hi;
},
function(){
const glass_clock_pavilion_hi = (() => {
  // 硝子屋根の時計あずまや　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const IRON = pal("4a5478 6c789c 929ebc bac4da dde4f0 f8faff");
  const GLS = pal("1c4a7a 2a6aa0 4290c2 68b4da 9cd6ee d2f1fa ffffff");
  const STN = pal("3a3c52 57596e 76788c 9a9aaa bcbcc6 dedee2");
  const BRS = pal("6a4208 9a6a10 cc9c20 f0c838 ffe878 fffad0");
  const LEAF = pal("12402a 1e6434 318c3e 58b04a 8cd25c c6ec84");
  const OL = hex("171c34");
  function art(f, k) {
    const T = k * TAU, cx = 82;
    keep("base", 0, 0, () => {
      // 石の段
      for (const [y, w, h] of [[140, 64, 8], [132, 55, 8], [126, 48, 6]]) {
        begin();
        poly([[cx - w, y], [cx + w, y], [cx + w, y + h], [cx - w, y + h]], (x, yy) => {
          const joint = (x + y) % 17 === 0 && yy > y + 2;
          return tone(STN, 0.62 - (x - cx) / 260 + (yy < y + 3 ? 0.3 : 0) - (joint ? 0.35 : 0) + (noise(x * 0.4, yy * 0.4) - 0.5) * 0.18, x, yy);
        });
        end(OL);
      }
      // 奥の柱と手すり
      for (const x of [62, 102]) { begin(); rect(x - 2, 70, 5, 56, (a, b) => tone(IRON, 0.35 - (a - x) / 14, a, b)); end(OL); }
      for (let x = 46; x <= 118; x += 6) rect(x, 108, 2, 16, IRON[1]);
      rect(42, 106, 80, 3, IRON[2]);
      // ベンチ
      begin(); rect(66, 107, 33, 5, (x, y) => tone(pal("5a2c1c 82442a ac6436 d28c4c eeb66e"), y < 109 ? 0.85 : 0.45, x, y)); rect(66, 115, 33, 4, pal("ac6436")[0]); rect(69, 119, 3, 7, IRON[0]); rect(93, 119, 3, 7, IRON[0]); end(OL);
      // 手前の柱
      for (const x of [42, 122]) {
        begin();
        rect(x - 4, 70, 9, 56, (a, b) => tone(IRON, 0.74 - (a - x) / 10 + (a === x - 2 ? 0.2 : 0), a, b));
        rect(x - 6, 120, 13, 6, (a, b) => tone(IRON, 0.66 - (a - x) / 15, a, b));
        rect(x - 6, 70, 13, 4, (a, b) => tone(IRON, 0.8 - (a - x) / 15, a, b));
        end(OL);
        // 唐草の持ち送り
        const s = x < cx ? 1 : -1;
        begin();
        tube(bez([x + s * 4, 94], [x + s * 6, 80], [x + s * 14, 76], [x + s * 26, 74]), 1.6, ball(IRON));
        tube(bez([x + s * 5, 82], [x + s * 16, 78], [x + s * 18, 90], [x + s * 11, 87]), 1.2, ball(IRON));
        end(OL);
      }
      // 植え込み
      for (const [x, y, r] of [[24, 134, 9], [33, 138, 7], [140, 134, 9], [131, 139, 7]]) {
        begin(); ell(x, y, r, r * 0.85, (u, v, a, b) => tone(LEAF, lum(u, v) + (noise(a * 0.55, b * 0.55) - 0.5) * 0.7, a, b)); end(OL);
        px(x - 3, y - 3, hex("ff9ab8")); px(x + 3, y, hex("fff0a0")); px(x, y + 2, hex("ff9ab8"));
      }
    });
    // 硝子ドーム
    keep("dome", 0, 0, () => {
      begin();
      const dome = [];
      for (let i = 0; i <= 32; i++) { const a = Math.PI + i / 32 * Math.PI; dome.push([cx + Math.cos(a) * 56, 66 + Math.sin(a) * 36]); }
      poly(dome, (x, y) => {
        const u = (x - cx) / 57, v = (y - 66) / 38;
        return tone(GLS, lum(u, v) * 0.82 + 0.08 + (y > 58 ? 0.12 : 0), x, y);
      });
      end(OL);
      for (const r of [-56, -40, -21, 0, 21, 40, 56]) {
        const pts = bez([cx + r, 66], [cx + r, 44], [cx + r * 0.62, 30], [cx, 30], 24);
        for (let i = 1; i < pts.length; i++) { line(pts[i - 1][0] + 1, pts[i - 1][1], pts[i][0] + 1, pts[i][1], IRON[1]); line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], IRON[4]); }
      }
      for (let x = cx - 49; x <= cx + 49; x++) { const y = 49 + Math.pow((x - cx) / 49, 2) * 5; px(x, y, IRON[4]); px(x, y + 1, IRON[1]); }
      // 軒
      begin();
      rect(cx - 60, 64, 121, 7, (x, y) => tone(IRON, 0.82 - (x - cx) / 240 - (y - 64) / 14, x, y));
      end(OL);
      for (let x = cx - 56; x <= cx + 56; x += 8) { begin(); ell(x, 71, 3, 3, (u, v, a, b) => v > 0 ? tone(IRON, 0.62 - u * 0.3, a, b) : 0); end(OL); }
    });
    // 陽光の反射
    const g = k * 170 - 20;
    for (let y = 32; y < 63; y++) for (let x = 28; x <= 136; x++) {
      const u = (x - cx) / 53, v = (y - 66) / 34;
      if (u * u + v * v > 1) continue;
      const d = x - 26 + (y - 30) * 0.7 - g;
      if ((d > 0 && d < 7) || (d > 11 && d < 14)) px(x, y, (d < 7 && d > 2) || (x + y) % 2 ? GLS[6] : GLS[5]);
    }
    // 頂上の時計
    keep("clock", 0, 0, () => {
      begin(); rect(cx - 6, 29, 13, 7, (x, y) => tone(IRON, 0.75 - (x - cx) / 14, x, y)); end(OL);
      begin(); ell(cx, 20, 14, 14, ball(BRS)); end(OL);
      ell(cx, 20, 10.5, 10.5, (u, v, x, y) => tone(pal("c8bca0 e8dfc4 fbf6e4 ffffff"), 0.85 - (u + v) * 0.2 - (v < -0.65 ? 0.3 : 0), x, y));
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; px(cx + Math.sin(a) * 9, 20 - Math.cos(a) * 9, i % 3 ? BRS[2] : OL); }
      begin(); ell(cx, 6, 1.8, 1.8, ball(BRS)); end(OL);
    });
    const ma = T, ha = TAU * 10 / 12;
    line(cx, 20, cx + Math.sin(ma) * 8, 20 - Math.cos(ma) * 8, OL);
    line(cx, 20, cx + Math.sin(ha) * 5, 20 - Math.cos(ha) * 5, hex("a0202c"), 2);
    px(cx, 20, BRS[4]);
    [[52, 42], [118, 48], [96, 34]].forEach(([x, y], i) => {
      const p = (k * 2 + i / 3) % 1;
      if (p < 0.3) spark(x, y, Math.round(Math.sin(p / 0.3 * Math.PI) * 7), GLS[6], GLS[5]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_clock_pavilion_hi;
},
function(){
const lunar_chakram_ring_hi = (() => {
  // 銀月の双刃チャクラム　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const SIL = pal("20244a 373f6a 566290 7d8cb4 a9b8d4 d2deee eef4fc ffffff");
  const BLU = pal("1a3a8a 2a66c8 48a0f0 86d0ff d4f4ff");
  const WRAP = pal("140f30 241c50 3a2e78 58489c 8470c4");
  const OL = hex("10132e");
  // 一周分のコマは一度描いたら使い回す
  function art(f, k) { keep("frame" + f, 0, 0, () => paint(f, k)); }
  function paint(f, k) {
    const cx = 82, cy = 82;
    const rot = k * Math.PI;
    // 蒼い光の軌跡
    for (let s = 0; s < 2; s++) {
      const head = rot * 1 + s * Math.PI - 0.35;
      for (let y = 10; y <= 154; y++) for (let x = 10; x <= 154; x++) {
        const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy;
        if (r2 < 3600 || r2 > 4900) continue;
        let d = (head - Math.atan2(dy, dx)) % TAU;
        if (d < 0) d += TAU;
        if (d > 2.2) continue;
        const r = Math.sqrt(r2), t = 1 - d / 2.2;
        const w = 1 + t * 6, off = Math.abs(r - (66 - d * 1.6));
        if (off > w / 2) continue;
        if (t < 0.4 && (x + y) % 2) continue;
        px(x, y, off < w * 0.18 && t > 0.5 ? BLU[4] : t > 0.66 ? BLU[3] : t > 0.33 ? BLU[2] : BLU[1]);
      }
    }
    // 双刃（三日月形）
    for (let s = 0; s < 2; s++) {
      const a0 = rot + s * Math.PI;
      const P2 = (a, r) => [cx + Math.cos(a0 + a) * r, cy + Math.sin(a0 + a) * r];
      const pts = [];
      for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(P2(-1.15 + t * 2.3, 48 + Math.sin(t * Math.PI * 0.86) * 18 + t * 4)); }
      for (let i = 18; i >= 0; i--) { const t = i / 18; pts.push(P2(-1.15 + t * 2.3, 46 + Math.sin(t * Math.PI) * 4)); }
      begin();
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        const d = -(dx * 0.6 + dy * 0.8) / r;
        return tone(SIL, r > 58 ? 0.78 + d * 0.3 : r > 55 ? 0.3 + d * 0.1 : 0.55 + d * 0.28, x, y);
      });
      end(OL);
      let prev = P2(-0.8, 58);
      for (let i = 1; i <= 16; i++) { const p = P2(-0.8 + i * 0.1, 58 + Math.sin(i / 16 * Math.PI) * 4); line(prev[0], prev[1], p[0], p[1], SIL[7]); prev = p; }
    }
    // 円環
    for (let y = cy - 50; y <= cy + 50; y++) for (let x = cx - 50; x <= cx + 50; x++) {
      const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy;
      if (r2 > 2450 || r2 < 841) continue;
      const r = Math.sqrt(r2), q = (r - 39.2) / 10.3, nx = dx / r * q, ny = dy / r * q;
      let t = lum(nx * 0.92, ny * 0.92);
      const a = Math.atan2(dy, dx) - rot;
      t += Math.sin(a * 2 + 1) * 0.08;
      if (Math.abs(q) > 0.62 && Math.abs(q) < 0.74) t -= 0.3;
      px(x, y, tone(SIL, t, x, y));
    }
    for (let a = 0; a < TAU; a += 0.02) { px(cx + Math.cos(a) * 50.5, cy + Math.sin(a) * 50.5, OL); px(cx + Math.cos(a) * 28.5, cy + Math.sin(a) * 28.5, OL); }
    // 三日月の彫り
    for (let i = 0; i < 4; i++) {
      const a = rot + i * Math.PI / 2 + Math.PI / 4;
      const mx = cx + Math.cos(a) * 39, my = cy + Math.sin(a) * 39;
      const ox = mx + Math.cos(a + 1.4) * 3.6, oy = my + Math.sin(a + 1.4) * 3.6;
      ell(mx, my, 6, 6, (u, v, x, y) => (x - ox) * (x - ox) + (y - oy) * (y - oy) > 27 ? BLU[1] : 0);
      ell(mx, my, 4.5, 4.5, (u, v, x, y) => (x - ox) * (x - ox) + (y - oy) * (y - oy) > 36 ? BLU[3] : 0);
    }
    // 握りの革巻き
    for (let s = 0; s < 2; s++) {
      const a0 = rot + s * Math.PI;
      const arc = [];
      for (let i = 0; i <= 10; i++) { const a = a0 - 0.32 + i * 0.064; arc.push([cx + Math.cos(a) * 39.5, cy + Math.sin(a) * 39.5]); }
      begin();
      tube(arc, 11, (u, v, x, y, q) => tone(WRAP, lum(u * 0.85, v * 0.85) + ((q * 7) % 1 < 0.3 ? -0.3 : 0.04), x, y));
      end(OL);
      for (const e of [arc[0], arc[10]]) { const a = Math.atan2(e[1] - cy, e[0] - cx); line(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, cx + Math.cos(a) * 49, cy + Math.sin(a) * 49, SIL[5], 2); }
    }
    // 固定した月光の反射
    for (let a = 3.5; a < 4.35; a += 0.015) { px(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45, SIL[7]); if (a > 3.7 && a < 4.15) px(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, SIL[7]); }
    spark(cx - 30, cy - 34, 4 + Math.round(Math.abs(Math.sin(k * TAU)) * 5), SIL[7], BLU[3]);
    for (let i = 0; i < 6; i++) {
      const p = (k + i / 6) % 1, a = i * 1.9 + 0.6, r = 20 * p;
      if (p < 0.8) spark(cx + Math.cos(a) * (4 + r), cy + Math.sin(a) * (4 + r), Math.round(Math.sin(p / 0.8 * Math.PI) * 3), BLU[4], BLU[2]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return lunar_chakram_ring_hi;
},
function(){
const dewdrop_fern_spiral_hi = (() => {
  // 朝露光るゼンマイの渦　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const FRN = pal("0e3214 1a501a 2c7020 479228 6cb432 96d23e c4ea62 ecfca4");
  const BRN = pal("3a2410 5e3c18 8a5e26 b4863a d8b060");
  const DEW = pal("2a7a8a 4aa8c0 82d2e4 bceef6 e8fcff ffffff");
  const OL = hex("0a200e");
  // 渦を巻く茎の中心線
  function curl(base, ctrl, cx, cy, r0, a0, turns, dir) {
    const start = [cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0];
    const tan = [-Math.sin(a0) * dir, Math.cos(a0) * dir];
    const pts = bez(base, ctrl, [start[0] - tan[0] * r0 * 1.4, start[1] - tan[1] * r0 * 1.4], start, 20);
    const n = 44;
    for (let i = 1; i <= n; i++) {
      const t = i / n, a = a0 + dir * t * turns * TAU, r = r0 * (1 - t * 0.74);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }
  function fiddle(pts, w, dim, leaves) {
    const skin = (u, v, x, y, s) => tone(FRN, lum(u, v) * 0.95 + dim + (noise(x * 0.35, y * 0.35) - 0.5) * 0.14 + s * 0.08, x, y);
    // 小葉の芽
    for (let i = leaves[0]; i < pts.length - 6; i += 4) {
      const p = pts[i], q = pts[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const s = i / pts.length, r = w * (1 - s * 0.62);
      const nx = dy / l * leaves[1], ny = -dx / l * leaves[1];
      begin();
      ell(p[0] + nx * (r + 1.5), p[1] + ny * (r + 1.5), r * 0.62 + 0.6, r * 0.62 + 0.6, (u, v, x, y) => tone(FRN, lum(u, v) + dim + 0.06, x, y));
      end(OL);
    }
    begin();
    tube(pts, s => w * (s > 0.92 ? 0.55 : 1 - s * 0.52), skin);
    end(OL);
    for (let i = 3; i < pts.length - 2; i++) line(pts[i - 1][0] - 1.4, pts[i - 1][1] - 1.4, pts[i][0] - 1.4, pts[i][1] - 1.4, FRN[dim < 0 ? 4 : 6]);
    // 産毛と鱗片
    for (let i = 2; i < pts.length - 4; i += 3) {
      const p = pts[i], q = pts[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const s = i / pts.length, r = w * (1 - s * 0.52) + 1;
      const x = p[0] - dy / l * r * leaves[1], y = p[1] + dx / l * r * leaves[1];
      line(x, y, x - dy / l * 2 * leaves[1] - dx / l * 2, y + dx / l * 2 * leaves[1] - dy / l * 2, BRN[i % 2 ? 3 : 4]);
    }
  }
  function art(f, k) {
    const T = k * TAU;
    const sx = Math.round(Math.sin(T) * 1.6);
    // 奥の小さな芽
    keep("small", -sx, 0, () => fiddle(curl([88, 142], [98, 126], 117, 82, 16, Math.PI, 1.35, 1), 5.4, -0.18, [8, 1]));
    // 根元の葉
    keep("leaves", 0, 0, () => {
      for (const [bx, by, tx, ty, w] of [[80, 146, 30, 116, 9], [84, 148, 136, 128, 8], [80, 148, 42, 142, 7]]) {
        const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
        begin();
        tube(bez([bx, by], [bx + dx * 0.3, by + dy * 0.3 - 10], [bx + dx * 0.7, by + dy * 0.7 - 7], [tx, ty], 20), s => 1 + w * Math.sin(Math.min(1, s * 0.92 + 0.04) * Math.PI) * (1 - 0.2 * ((s * 6) % 1)),
          (u, v, x, y, s) => {
            const q = u * nx + v * ny;
            return tone(FRN, (q < 0 ? 0.56 : 0.34) + ((s * 9 - Math.abs(q) * 1.6 + 9) % 1 < 0.14 ? 0.2 : 0) + (Math.abs(q) < 0.1 ? 0.3 : 0), x, y);
          });
        end(OL);
      }
    });
    // 主役のゼンマイ
    keep("main", sx, 0, () => fiddle(curl([80, 144], [88, 114], 74, 64, 31, 0.15, 1.55, -1), 9.5, 0.02, [6, -1]));
    // 根元の土と苔
    keep("moss", 0, 0, () => {
      for (const [x, y, rx, ry] of [[68, 149, 14, 5], [96, 149, 13, 5], [83, 147, 12, 7]]) {
        begin(); ell(x, y, rx, ry, (u, v, a, b) => tone(noise(a * 0.3, b * 0.5) > 0.55 ? FRN : BRN, lum(u, v) * 0.8 + (noise(a * 0.8, b * 0.8) - 0.5) * 0.6, a, b)); end(OL);
      }
    });
    // 朝露
    const wob = Math.sin(T * 3) * Math.max(0, Math.sin(T)) * 0.12 + Math.sin(T * 2) * 0.04;
    const dx = 74 + sx, rx = 11 * (1 + wob), ry = 11 * (1 - wob), dy = 34 - ry + 1;
    begin();
    ell(dx, dy, rx, ry, (u, v, x, y) => {
      const r = u * u + v * v;
      let t = 0.4 + (u + v) * 0.28 - (r > 0.78 ? 0.28 : 0);
      if (v > 0.35 && r < 0.75) t += 0.25;
      return tone(DEW, t, x, y);
    });
    end(hex("14505c"));
    ell(dx - rx * 0.36, dy - ry * 0.4, 3, 2.2, DEW[5]);
    px(dx + rx * 0.45, dy + ry * 0.4, DEW[5]); px(dx + rx * 0.45 + 1, dy + ry * 0.4 - 1, DEW[5]);
    // 葉先の小さな露
    [[36, 116, 0], [131, 126, 0.5]].forEach(([x, y, ph]) => {
      const p = Math.sin(T + ph * TAU);
      begin(); ell(x, y + p, 3, 3.4, ball(DEW)); end(hex("14505c"));
      px(x - 1, y - 1 + p, DEW[5]);
    });
    // 朝日の反射
    if (f % 24 < 14) spark(dx - 5, dy - 5, Math.round(Math.sin(f % 24 / 14 * Math.PI) * 9), DEW[5], hex("fff2a0"));
    [[30, 46], [128, 34], [136, 62], [32, 84], [114, 20]].forEach(([x, y], i) => {
      const p = (k + i * 0.21) % 1;
      if (p < 0.4) spark(x, y - p * 8, Math.round(Math.sin(p / 0.4 * Math.PI) * 4), DEW[5], hex("ffe468"));
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dewdrop_fern_spiral_hi;
},
function(){
const leather_stitch_awl_hi = (() => {
  // 革細工の丸柄千枚通し　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wood = R("3a1a16 5e2c1a 854220 ab5f2a cd8338 e8a84e f7cd7c");
  const brass = R("4a2a12 7a4c14 a9731c d29f2c f0c94a fde98a fffbd6");
  const steel = R("232338 3f4560 626c88 8b96b0 b7c1d4 dfe6f0 ffffff");
  const K = 0.7071;
  function at(s, d) { return [28 + (s - d) * K, 28 + (s + d) * K]; }
  const grain = (x, y) => {
    const d = (y - x) * K, s = (x + y - 56) * K;
    const w = d * 0.62 + noise(s * 0.045, d * 0.12) * 5.5;
    return (Math.abs(((w % 3) + 3) % 3 - 1.5) < 0.34 ? -0.15 : 0.01) + (noise(s * 0.2, d * 0.9) - 0.5) * 0.1;
  };
  function scene(t, w) {
    const slide = Math.round(5 * Math.sin(w));
    part("needle", () => {
      turn(28, 28, 134, 134, [[78, 4], [126, 3.2], [142, 1.6], [150, 0.4]], steel, { sp: 1.2 });
      const a = at(84, -1.4), b = at(136, -0.9);
      line(a[0], a[1], b[0], b[1], "#ffffff");
    }, "#1f1c34", slide, slide);
    part("grip", () => {
      turn(28, 28, 134, 134, [[-6, 3], [-3, 10], [3, 15], [12, 17.5], [22, 16], [36, 10.5], [46, 9.5], [56, 12.5], [62, 11]], wood, { tex: grain, sp: 0.7 });
      for (const s of [27, 31]) {
        const a = at(s, -12.5), m = at(s + 3, 0), b = at(s, 12.5);
        curve([a, m, b], "#55281a");
      }
      curve([at(2, -10), at(12, -12.5), at(24, -9.5)], "#ffe3a0", 2);
      curve([at(40, -6), at(50, -7.5)], "#f7cd7c", 1);
    }, "#2a1014", slide, slide);
    part("ferrule", () => {
      turn(28, 28, 134, 134, [[61, 11], [64, 12.5], [67, 10], [76, 8], [79, 9], [83, 6]], brass, { sp: 1 });
      for (const s of [66, 77]) curve([at(s, -9), at(s + 2.2, 0), at(s, 9)], "#8a5a16");
      curve([at(67, -6.5), at(75, -5.2)], "#fff6b8", 1);
    }, "#3a200e", slide, slide);
    const tip = at(150, 0), p = pulse(t, 8, 15, 21, 30), q = pulse(t, 30, 34, 37, 43);
    spark(tip[0] + slide, tip[1] + slide, 11 * p);
    spark(tip[0] + slide - 17, tip[1] + slide + 2, 6 * q);
    spark(tip[0] + slide + 1, tip[1] + slide - 18, 5 * q);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return leather_stitch_awl_hi;
},
function(){
const teacup_cloud_sprite_hi = (() => {
  // 湯呑みに住む雲の精　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const china = R("5e5878 8b86a4 b5b2c8 d8d6e2 ecebf0 fbfaf6 ffffff");
  const indigo = R("14204a 1f3470 2c4c96 3f6cba 6394d4 9cc0ea");
  const cloud = R("8a9cc8 aabbe0 c9d8f2 e2ecfc f4f8ff ffffff");
  const tea = R("2e4412 4c661c 6d8a2a 93ad3e bccf60");
  const rimY = x => 90 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 44) ** 2));
  function scene(t, w) {
    part("back", () => {
      ell(82, 90, 44, 11, china, { k: 0.12 });
      ell(82, 91, 39, 8, "#8b86a4");
      ell(82, 92.5, 38, 6.5, tea, { k: -0.05 });
      curve([[52, 93], [66, 96], [84, 97]], "#bccf60");
    }, "#2c2444");
    const bob = Math.round(5 * Math.sin(w)), sway = Math.round(2 * Math.cos(w));
    part(null, () => {
      const o = { clip: (x, y) => y < rimY(x) - 2, k: 0.12 };
      const puffs = [[60, 80, 17, 15], [104, 81, 17, 14], [66, 62, 18, 17], [98, 61, 17, 16], [82, 50, 20, 18], [82, 75, 30, 24]];
      for (const [x, y, rx, ry] of puffs) ell(x + sway, y + bob, rx, ry, cloud, o);
      tube([[84 + sway, 34 + bob], [86 + sway, 24 + bob], [96 + sway * 2, 23 + bob], [94 + sway * 2, 30 + bob]], 5.5, 2.2, cloud, o);
      const cx = 82 + sway, cy = 67 + bob;
      for (const [x, y, a] of [[-19, -8, 1], [17, -18, 1]]) curve([[cx + x - 6 * a, cy + y], [cx + x - 2, cy + y - 6], [cx + x + 5, cy + y - 5]], "#c9d8f2", 2);
      const shut = t === 20 || t === 21 || t === 24 || t === 25;
      for (const s of [-1, 1]) {
        const ex = cx + s * 12;
        if (shut) curve([[ex - 4, cy + 1], [ex, cy + 3], [ex + 4, cy + 1]], "#2a2250", 2);
        else {
          ell(ex, cy, 4.5, 6, "#2a2250");
          ell(ex, cy + 2.5, 3, 2.5, "#4a5ca8");
          ell(ex - 1.5, cy - 2.5, 1.8, 1.8, "#ffffff");
          px(ex + 2, cy + 2, C("#cfe4ff"));
        }
        ell(cx + s * 21, cy + 9, 5.5, 2.8, "#ffaac0");
        line(cx + s * 21 - 2, cy + 8, cx + s * 21 - 3, cy + 10, "#f27a9a");
        line(cx + s * 21 + 2, cy + 8, cx + s * 21 + 1, cy + 10, "#f27a9a");
      }
      ell(cx, cy + 9, 3.5, 3, "#7a2c50");
      ell(cx, cy + 10, 2, 1.4, "#f06a88");
    }, "#4a4a80");
    part("cup", () => {
      turn(82, 90, 82, 147, [[0, 44], [14, 43], [34, 39], [46, 33], [49, 27], [53, 26], [57, 26]], china, { clip: (x, y) => y >= rimY(x), k: 0.06, sp: 0.8 });
      const band = (y0, y1, m) => turn(82, 90, 82, 147, [[y0, 45], [y1, 45]], m, {
        clip: (x, y) => { const s = y - rimY(x) + 10; return s >= y0 && s <= y1 && get(x, y) !== 0; }, k: -0.02
      });
      band(17, 30, indigo);
      band(34, 36, indigo);
      for (let i = -3; i <= 3; i++) {
        const x = 82 + Math.round(Math.sin(i * 0.4) * 41), y = rimY(x) + 13;
        const s = Math.cos(i * 0.4);
        curve([[x - 5 * s, y + 3], [x - 2 * s, y - 2], [x + 2 * s, y - 2], [x + 4 * s, y + 2], [x + s, y + 2]], "#e8f2ff", 1);
      }
      const front = [];
      for (let x = 39; x <= 125; x += 2) front.push([x, rimY(x)]);
      path(front, "#ffffff", 2);
      path(front.map(p => [p[0], p[1] + 2]), "#b5b2c8");
      curve([[46, 104], [47, 118], [52, 130]], "#ffffff", 3);
      line(56, 144, 108, 144, "#a8806a", 3);
    }, "#2c2444");
    for (const s of [-1, 1]) {
      part(null, () => ell(82 + sway + s * 27, 95 + bob * 0.4, 8, 6, cloud, { k: 0.15 }), "#4a4a80");
    }
    steam(34, 76, 40, t, 0.1);
    steam(132, 74, 46, t, 0.55);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return teacup_cloud_sprite_hi;
},
function(){
const clockmaker_apprentice_hi = (() => {
  // 拡大鏡の時計見習い　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const skin = R("8a4038 b86450 d98a68 f0ac84 fbcaa0 ffe0bc fff0d8");
  const hair = R("1e0e12 351a18 52281c 723a22 96542c bc783c dca058");
  const vest = R("0e2428 16383a 21524c 2f6e5e 468c72 66aa88");
  const shirt = R("7c7490 a8a0b4 cfc8d0 e8e2de f8f4ea ffffff");
  const brass = R("4a2a12 7a4c14 a9731c d29f2c f0c94a fde98a fffbd6");
  const steel = R("34384e 5a627a 8892aa b8c2d2 e4eaf2 ffffff");
  const strand = (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.14) - 0.5) * 0.34;
  const cloth = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + ((x + y) % 4 === 0 ? -0.04 : 0);
  function gear(cx, cy, r, a) {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const q = a + i / 40 * TAU, rr = i % 4 < 2 ? r : r - 3.6;
      pts.push([cx + Math.cos(q) * rr, cy + Math.sin(q) * rr]);
    }
    poly(pts, brass, { t: 0.66, gr: 0.5, b: 2, bk: 0.35 });
    for (let k = 0; k < 4; k++) {
      const q = a + k * PI / 2 + PI / 4;
      ell(cx + Math.cos(q) * r * 0.42, cy + Math.sin(q) * r * 0.42, r * 0.16, r * 0.16, "#5a3410");
    }
    ell(cx, cy, r * 0.2, r * 0.2, brass, { sp: 1 });
    px(Math.round(cx), Math.round(cy), C("#3a200e"));
  }
  function scene(t, w) {
    const b = Math.round(1.5 * Math.sin(w));
    part("body", () => {
      poly([[26, 151], [30, 118], [41, 103], [58, 96], [86, 96], [103, 103], [112, 119], [114, 151]], shirt, { tex: cloth, b: 6 });
      poly([[36, 151], [37, 108], [52, 99], [68, 134], [69, 151]], vest, { tex: cloth, b: 5 });
      poly([[76, 151], [77, 134], [92, 99], [105, 107], [106, 151]], vest, { tex: cloth, b: 5 });
      poly([[56, 96], [72, 108], [62, 116]], shirt, { t: 0.82, b: 2 });
      poly([[88, 96], [72, 108], [83, 116]], shirt, { t: 0.72, b: 2 });
      poly([[72, 108], [79, 113], [75, 118], [78, 132], [72, 139], [67, 131], [70, 118], [66, 113]], R("4a1020 7a1a2c a82a38 d04a48 ee7a60"), { b: 3 });
      for (const y of [130, 141]) { ell(81, y, 2.6, 2.6, brass, { sp: 1 }); }
      curve([[84, 141], [92, 147], [101, 137]], "#f0c94a", 1);
      curve([[84, 142], [92, 148], [101, 138]], "#8a5a16", 1);
      curve([[44, 112], [46, 124], [42, 140]], "#0e2428", 1);
    }, "#1c1224");
    part("face" + (t === 33 || t === 34), () => {
      cap(72, 90, 72, 101, 9, 10, skin, { k: -0.14 });
      ell(72, 66, 31, 31, skin, { k: 0.14 });
      poly([[43, 68], [48, 86], [62, 97], [72, 99], [83, 96], [97, 85], [101, 68]], skin, { t: 0.74, gr: 0.3, b: 5, bk: 0.22 });
      ell(41, 72, 5.5, 8, skin);
      curve([[41, 69], [43, 73], [41, 76]], "#b86450");
      // 右目（見る側の左）
      const shut = t === 33 || t === 34;
      if (shut) curve([[51, 72], [57, 74], [63, 72]], "#2a1418", 2);
      else {
        ell(57, 72, 4.6, 5.8, "#ffffff");
        ell(58, 72.5, 3.6, 5, "#3a2014");
        ell(58, 74, 2.2, 2.6, "#8a5428");
        ell(58, 72, 1.6, 2, "#140a0c");
        ell(56.5, 69.5, 1.4, 1.4, "#ffffff");
        curve([[50, 68], [57, 65], [64, 68]], "#2a1418", 2);
      }
      curve([[48, 60], [56, 57], [65, 60]], "#52281c", 2);
      curve([[80, 56], [89, 53], [97, 57]], "#52281c", 2);
      curve([[72, 76], [75, 81], [71, 82]], "#c87458", 1);
      curve([[64, 87], [72, 91], [80, 86]], "#7a2c30", 2);
      curve([[67, 90], [72, 92], [77, 90]], "#ffe0bc");
      ell(51, 83, 5, 2.6, "#f79a8a");
      ell(95, 82, 4, 2.6, "#f79a8a");
    }, "#4a1c20", 0, b);
    part("hair", () => {
      poly([[40, 72], [35, 56], [39, 39], [50, 28], [66, 21], [86, 22], [100, 30], [108, 44], [108, 60], [103, 74], [99, 60], [93, 48], [85, 55], [87, 45], [72, 56], [74, 47], [60, 55], [52, 57], [49, 53], [46, 62]], hair, { tex: strand, t: 0.52, gr: 0.45, b: 6 });
      tube([[72, 22], [76, 13], [88, 14]], 4.5, 1, hair, { tex: strand });
      curve([[47, 42], [58, 31], [72, 28]], "#dca058", 2);
      curve([[56, 45], [68, 37], [82, 34]], "#bc783c", 1);
      curve([[90, 34], [99, 44], [101, 56]], "#96542c", 1);
      curve([[68, 51], [76, 40], [88, 34]], "#351a18", 1);
    }, "#160a10", 0, b);
    // 真鍮ルーペ
    const gl = Math.round(pulse(t % 24, 6, 10, 12, 18) * 3);
    part("loupe" + gl, () => {
      curve([[98, 65], [102, 60], [106, 54]], "#4a2a12", 3);
      ell(87, 71, 13.5, 13.5, brass, { sp: 1 });
      ell(87, 71, 9.5, 9.5, "#1e3c5c");
      ell(87, 72, 8.5, 8, "#4a8cb8");
      ell(87, 73, 6.5, 5.6, "#7cc4dc");
      ell(87, 72, 3.2, 4, "#2a1a1c");
      line(81, 70 - gl, 85, 66 - gl, "#ffffff", 2);
      line(91, 77, 93, 75, "#e8fbff");
      for (let k = 0; k < 4; k++) px(Math.round(87 + Math.cos(k * PI / 2 + 0.7) * 11.6), Math.round(71 + Math.sin(k * PI / 2 + 0.7) * 11.6), C("#5a3410"));
    }, "#2a1408", 0, b);
    const lift = Math.round(3.5 * Math.sin(w - 0.6));
    part("arm" + lift, () => {
      tube([[104, 139], [129, 132], [133, 112 + lift]], 11, 7.5, shirt, { tex: cloth });
      cap(133, 114 + lift, 133, 108 + lift, 9, 9, vest);
    }, "#1c1224");
    part("tw" + lift, () => {
      line(128, 102 + lift, 127, 74 + lift, "#b8c2d2", 3);
      line(127, 74 + lift, 130, 66 + lift, "#e4eaf2", 2);
      line(135, 101 + lift, 137, 76 + lift, "#8892aa", 3);
      line(137, 76 + lift, 134, 66 + lift, "#b8c2d2", 2);
      line(127, 98 + lift, 126, 78 + lift, "#ffffff");
    }, "#1f1c34");
    part("gear" + t % 12, () => gear(132, 55, 15, (t % 12) / 12 * PI / 2), "#3a200e", 0, lift);
    part("hand" + lift, () => {
      ell(132, 104 + lift, 9, 8.5, skin, { k: 0.08 });
      tube([[127, 100 + lift], [123, 94 + lift], [127, 90 + lift]], 4, 2.8, skin, { k: 0.1 });
      tube([[138, 101 + lift], [141, 94 + lift], [136, 91 + lift]], 3.6, 2.6, skin);
      curve([[128, 107 + lift], [133, 109 + lift], [138, 106 + lift]], "#b86450");
    }, "#4a1c20");
    spark(143, 40 + lift, 8 * pulse(t, 6, 11, 14, 20));
    spark(120, 42 + lift, 5 * pulse(t, 26, 30, 33, 39));
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return clockmaker_apprentice_hi;
},
function(){
const dark_mode_moon_bar_hi = (() => {
  // 月太陽のテーマ切替バー　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const rim = R("2a2c48 454a6e 6c7498 9aa2c0 c8cede eef1f8 ffffff");
  const sun = R("a85408 d97c0c f5a414 ffc428 ffdc48 ffee84 fffbd0");
  const moon = R("474c70 6a7298 939cc0 bbc3de dde3f4 f6f8ff ffffff");
  const ease = k => k * k * (3 - 2 * k);
  function capsule(x0, x1, y, r, m, o) { cap(x0, y, x1, y, r, r, m, o); }
  function scene(t, w) {
    const p = ease(pulse(t, 6, 20, 30, 44));
    const q = Math.round(p * 12) / 12;
    part("frame", () => {
      capsule(47, 117, 82, 36, rim, { sp: 0.6 });
      capsule(47, 117, 82, 30.5, "#454a6e");
      curve([[26, 62], [40, 49], [60, 46.5], [100, 46.5]], "#ffffff", 2);
    }, "#1c1a34");
    const sky = [mix("#2f86dc", "#0c0c30", q), mix("#4aa4ea", "#171848", q), mix("#6cc0f4", "#252862", q), mix("#96d6fa", "#38387e", q), mix("#c2eafc", "#524a94", q)];
    const hill = mix("#eef9ff", "#6a68ac", q), hillLow = mix("#c4e2fa", "#47468a", q);
    const inside = (x, y) => { const cx = Math.max(47, Math.min(117, x)); return (x - cx) ** 2 + (y - 82) ** 2 <= 29 * 29; };
    scan(16, 52, 148, 112, (x, y) => inside(x, y) ? tone(sky, (y - 52) / 60, x, y) : 0);
    const drift = 3 * Math.sin(w);
    // 雲（夜は薄れて沈む）
    const cy = 108 + p * 9;
    for (const [x, dy, r] of [[58, 4, 12], [74, 0, 10], [96, 5, 11], [112, -3, 13], [128, -8, 11], [40, 8, 11]]) ell(x + drift, cy + dy, r, r, hillLow, { clip: inside });
    for (const [x, dy, r] of [[66, 9, 11], [86, 9, 10], [106, 6, 11], [124, 1, 10], [138, -5, 9]]) ell(x - drift, cy + dy, r, r, hill, { clip: inside });
    // 星
    if (p > 0.3) {
      const stars = [[34, 66, 0], [52, 92, 9], [62, 62, 17], [44, 80, 29], [76, 76, 5], [84, 100, 23], [70, 98, 37], [92, 62, 41]];
      for (const [x, y, s] of stars) {
        const k = (t + s) % 16;
        if (x > 30 + (1 - p) * 70) continue;
        px(x, y, C("#fff6c8"));
        if (k < 8) { px(x - 1, y, C("#c8c0f0")); px(x + 1, y, C("#c8c0f0")); px(x, y - 1, C("#c8c0f0")); px(x, y + 1, C("#c8c0f0")); }
        if (k > 2 && k < 6) { px(x - 2, y, C("#8880c0")); px(x + 2, y, C("#8880c0")); px(x, y - 2, C("#8880c0")); px(x, y + 2, C("#8880c0")); }
      }
    }
    // 溝の内側の影
    scan(16, 52, 148, 66, (x, y) => inside(x, y) && !inside(x - 2, y - 5) ? mix(get(x, y), "#101038", 0.34) : 0);
    const kx = Math.round(47 + p * 70), ky = 82;
    if (p < 0.5) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + w / 8, L = 34 + (i % 2 ? Math.sin(w * 3) : -Math.sin(w * 3)) * 1.5;
        cap(kx + Math.cos(a) * 27, ky + Math.sin(a) * 27, kx + Math.cos(a) * L, ky + Math.sin(a) * L, 1.8, 0.6, "#ffd83c", { clip: inside });
      }
    } else {
      ell(kx, ky, 30, 30, mix("#38387e", "#a8a0e8", 0.25), { clip: (x, y) => inside(x, y) && (x + y) % 2 === 0 && (x - kx) ** 2 + (y - ky) ** 2 > 25 * 25 });
    }
    part(null, () => {
      if (p < 0.5) {
        ell(kx, ky, 24, 24, sun, { k: 0.14, sp: 0.6 });
        curve([[kx - 17, ky - 6], [kx - 11, ky - 15], [kx - 1, ky - 18]], "#fffbd0", 3);
        for (const [dx, dy, r] of [[7, 7, 3], [-6, 11, 2], [11, -3, 1.5]]) ell(kx + dx, ky + dy, r, r, "#f5a414");
      } else {
        const bite = (x, y) => (x - kx - 12) ** 2 + (y - ky + 9) ** 2 > 20 * 20;
        ell(kx, ky, 24, 24, moon, { k: 0.16, clip: bite, sp: 0.6 });
        for (const [dx, dy, r] of [[-13, 2, 4], [-5, 13, 3], [7, 16, 2.2], [-10, -12, 2]]) {
          ell(kx + dx, ky + dy, r, r, "#939cc0", { clip: bite });
          ell(kx + dx + 1, ky + dy + 1, r * 0.55, r * 0.55, "#bbc3de", { clip: bite });
        }
      }
    }, p < 0.5 ? "#8a4a08" : "#2c2c58");
    if (p > 0.95) spark(kx + 9, ky - 9, 7 * pulse(t, 20, 24, 26, 31), "#c8d0ff", "#4a4a90");
    if (p < 0.05) spark(128, 68, 6 * pulse(t, 0, 3, 4, 8), "#ffffff", "#2c70c0");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return dark_mode_moon_bar_hi;
},
function(){
const sleeping_red_fox_hi = (() => {
  // 丸まって眠る子キツネ　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const fur = R("4a1410 74240e 9e3a10 c65416 e6721e f79634 ffbc5c");
  const white = R("8a6a72 b89890 dcc4ae f2e2c8 fff4e0 ffffff");
  const dark = R("140a12 26121a 3c1e22 56302c 70443a");
  const flow = (x, y) => {
    const a = Math.atan2(y - 100, x - 88), r = Math.hypot(x - 88, y - 100);
    return (noise(a * 26, r * 0.13) - 0.5) * 0.3 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08;
  };
  const soft = (x, y) => (noise(x * 0.3 + y * 0.6, y * 0.25 - x * 0.1) - 0.5) * 0.22;
  function tufts(list, c) { for (const [x, y, dx, dy] of list) line(x, y, x + dx, y + dy, c); }
  function scene(t, w) {
    const up = Math.round((1 - Math.cos(w)) * 2), br = up / 4;
    part("body" + up, () => {
      ell(90, 100 - br * 2, 57, 39 + br * 2.5, fur, { tex: flow });
      ell(112, 104 - br, 33, 33 + br, fur, { tex: flow });
      curve([[84, 80 - up], [96, 92 - up], [100, 110], [92, 124]], "#74240e", 2);
      curve([[58, 70 - up], [82, 61 - up], [106, 66 - up]], "#ffbc5c", 2);
      for (let i = 0; i < 34; i++) {
        const x = 52 + hash(i, 1) * 86, y = 66 - up + hash(i, 2) * 42;
        if (get(Math.round(x), Math.round(y))) line(x, y, x + 3 + hash(i, 3) * 2, y + 2, i % 3 ? "#f79634" : "#9e3a10");
      }
    }, "#3a0e10");
    // 耳
    const er = Math.round(br * 3);
    for (const s of [0, 1]) {
      const bx = s ? 68 : 26, tip = s ? 82 : 20, ty = 46 - er;
      part("ear" + s + er, () => {
        poly([[bx, 82 - er], [tip, ty], [bx + 24, 76 - er]], fur, { tex: soft, b: 4, t: s ? 0.5 : 0.62 });
        poly([[bx + 6, 77 - er], [(tip * 2 + bx + 10) / 3, ty + 13], [bx + 18, 74 - er]], white, { t: 0.45, b: 3 });
        poly([[tip - (s ? 5 : -2), ty + 11], [tip, ty], [tip + (s ? 3 : 9), ty + 10]], dark, { b: 2 });
        tufts([[bx + 8, 76 - er, -1, -7], [bx + 12, 75 - er, 1, -9], [bx + 15, 75 - er, 3, -6]], "#fff4e0");
      }, "#2a0c10");
    }
    const hy = -Math.round(br * 2);
    part("head", () => {
      ell(54, 101, 34, 29, fur, { tex: soft, k: 0.04 });
      poly([[21, 100], [17, 116], [30, 122], [45, 132], [66, 129], [82, 115], [70, 108], [54, 112], [40, 102]], white, { tex: soft, t: 0.74, b: 6 });
      poly([[46, 80], [56, 78], [58, 96], [48, 118], [38, 112], [44, 98]], fur, { tex: soft, t: 0.66, b: 5 });
      for (const x of [33, 66]) {
        curve([[x - 8, 103], [x - 3, 107], [x + 3, 107], [x + 8, 101]], "#2a0c10", 2);
        line(x - 8, 103, x - 11, 102, "#2a0c10", 2);
        curve([[x - 6, 98], [x, 96], [x + 6, 97]], "#ffbc5c");
      }
      ell(45, 118, 6, 4.5, dark, { sp: 1.4 });
      line(43, 116, 45, 116, "#b08890");
      curve([[45, 123], [42, 126], [37, 125]], "#8a6a72");
      for (const [x, y, dx, dy] of [[28, 115, -12, 1], [29, 118, -11, 5], [62, 118, 12, 3], [61, 121, 10, 7]]) line(x, y, x + dx, y + dy, "#b89890");
    }, "#3a0e10", 0, hy);
    // 鼻先へ巻いた尾
    part("tail" + up, () => {
      tube([[142, 92 - up * 0.5], [147, 118], [128, 134], [104, 137], [82, 136]], 12, 17, fur, { tex: flow });
      tube([[82, 136], [66, 135], [52, 131]], 17, 9, white, { tex: soft });
      tube([[52, 131], [45, 128], [39, 124]], 8, 2, white, { tex: soft });
      for (let i = 0; i < 6; i++) {
        const y = 122 + i * 5.4;
        poly([[84, y], [72 - (i % 2) * 7, y + 2], [84, y + 6]], fur, { b: 0, t: 0.62 - i * 0.06, clip: (x, yy) => get(x, yy) !== 0 });
      }
      curve([[138, 104], [138, 122], [122, 129], [100, 128]], "#f79634", 2);
      curve([[134, 116], [124, 125], [108, 124]], "#ffbc5c", 1);
      curve([[144, 126], [126, 143], [102, 146]], "#9e3a10", 2);
    }, "#3a0e10");
    // ねむりの Z
    for (let k = 0; k < 2; k++) {
      const ph = ((t + k * 24) % 48) / 48;
      const s = Math.round(3 + ph * 5), x = Math.round(110 + ph * 18 + Math.sin(ph * TAU) * 4), y = Math.round(54 - ph * 34);
      if (ph > 0.06 && ph < 0.92) part(null, () => path([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], "#c8dcff", 2), "#3a4480");
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return sleeping_red_fox_hi;
}
]);
