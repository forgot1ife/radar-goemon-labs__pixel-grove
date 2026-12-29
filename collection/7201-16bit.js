window.pixelBatch("7201-16bit",[
function(){
const puppet_shadow_performer_16bit = (() => {
  // 影絵棒を操る黒衣の影絵師 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 黒衣（藍がかった落ち着いた墨色ランプ）
    D0: "#171423", D1: "#28233a", D2: "#3c3554", D3: "#564e74", D4: "#766c96",
    // 肌と目
    S0: "#b87866", S1: "#dfa288", S2: "#f7c8ae", S3: "#ffe6d4",
    // 帯の差し色
    O0: "#5a1626", O1: "#962436", O2: "#cc3b44", O3: "#f0685c",
    // 竹棒
    B0: "#5a3d1c", B1: "#8d6328", B2: "#c29240", B3: "#e8be62", B4: "#fff0a8",
    // 赤い影絵の鳥（透けるような朱〜金の灯り感）
    R0: "#4c101e", R1: "#7e1828", R2: "#b42830", R3: "#df4034", R4: "#f76c44", R5: "#ffa462", R6: "#ffe09a",
    // きらめき
    W: "#fff8e8", Y: "#ffdf78"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let yy = by0; yy <= by1; yy++) {
      temp.fill(0, yy * N + bx0, yy * N + bx1 + 1);
    }
  }
  function tone(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }
  const DARK = [C.D0, C.D1, C.D2, C.D3, C.D4];
  const SKIN = [C.S0, C.S1, C.S2, C.S3];
  const RED_BACK = [C.R0, C.R1, C.R2, C.R3];
  const RED_FRONT = [C.R1, C.R2, C.R3, C.R4, C.R5];

  function drawBird(cx, cy, flapL, flapR, tailWave, shineT) {
    // 奥の尾羽（すっきり軽やかな2本の吹き流し）
    part(() => {
      poly([
        [cx - 6, cy + 1],
        [cx - 15, cy + 2 + tailWave * 0.8],
        [cx - 19, cy + 5 + tailWave],
        [cx - 12, cy + 5 + tailWave * 0.5],
        [cx - 5, cy + 4]
      ], (x, y) => tone(RED_BACK, 0.3 + (cx - x) / 28 + (cy + 5 - y) / 10));
      poly([
        [cx - 6, cy + 3],
        [cx - 15, cy + 6 + tailWave * 0.7],
        [cx - 17, cy + 9 + tailWave * 0.9],
        [cx - 10, cy + 7 + tailWave * 0.4],
        [cx - 4, cy + 5]
      ], C.R2);
    }, C.K);

    // 奥の翼（右上へ軽やかに羽ばたく）
    part(() => {
      const tipY = cy - 7 + flapL * 0.85;
      poly([
        [cx, cy - 1],
        [cx - 4, tipY],
        [cx - 10, tipY + 2],
        [cx - 6, cy - 1 + flapL * 0.4],
        [cx - 4, cy + 2]
      ], (x, y) => tone(RED_BACK, 0.35 + (cy + 2 - y) / 12));
      seg(cx - 2, cy - 1, cx - 7, tipY + 2, C.R5);
    }, C.K);

    // 胴体・伸びる首・冠羽・くちばし
    part(() => {
      oval(cx - 1, cy + 2, 6.2, 3.6, (x, y, u, v) => tone(RED_FRONT, 0.58 - 0.3 * v - 0.2 * u));
      // 伸びた優美な首
      poly([
        [cx + 3, cy],
        [cx + 9, cy - 3],
        [cx + 12, cy - 2],
        [cx + 5, cy + 3]
      ], (x, y) => tone(RED_FRONT, 0.55 + (cy + 3 - y) / 10));
      // 丸い頭と冠羽
      oval(cx + 11, cy - 3, 3.2, 2.7, (x, y, u, v) => tone(RED_FRONT, 0.72 - 0.32 * v));
      poly([[cx + 9, cy - 5], [cx + 6, cy - 8], [cx + 9, cy - 4]], C.R4);
      // 鋭く美しいくちばし
      poly([[cx + 14, cy - 3], [cx + 19, cy - 2], [cx + 14, cy - 1]], (x) => x > cx + 16 ? C.R6 : C.R5);
      // 透かし目と飾り切り抜き
      px(cx + 11, cy - 3, C.R6);
      px(cx - 3, cy + 2, C.R6);
      px(cx, cy + 3, C.R5);
      // 走る光沢
      const sx = cx - 9 + shineT * 25;
      for (let k = -3; k <= 3; k++) {
        const tx = Math.round(sx + k * 0.5), ty = Math.round(cy + k);
        if (tx >= 6 && ty >= 6 && tx <= N - 7 && ty <= N - 7 && temp[ty * N + tx]) {
          px(tx, ty, C.R6);
        }
      }
    }, C.K);

    // 手前の大きな翼（くっきりした3段羽先）
    part(() => {
      const tipY = cy - 7 + flapR;
      const midY = cy - 4 + flapR * 0.55;
      poly([
        [cx + 2, cy],
        [cx - 4, midY - 2],
        [cx - 12, tipY],
        [cx - 16, tipY + 2],
        [cx - 9, midY + 2],
        [cx - 12, midY + 5],
        [cx - 4, midY + 4],
        [cx + 3, cy + 2]
      ], (x, y) => tone(RED_FRONT, 0.3 + (cy + 4 - y) / 14 * 0.6 + (cx - x) / 28 * 0.18));
      seg(cx, cy, cx - 12, tipY + 1, C.R6);
      seg(cx, cy + 1, cx - 8, midY + 3, C.R1);
      px(cx - 2, cy + 1, C.Y);
    }, C.K);
  }

  function sparkle(x, y, r, c = C.Y) {
    if (r <= 0) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const bodyBob = Math.round(Math.sin(ph * 2) * 0.8);
    const armL = Math.round(Math.sin(ph * 2) * 2.2);
    const armR = Math.round(-Math.sin(ph * 2) * 2.2);

    const birdX = 34 + Math.round(Math.sin(ph) * 1.2);
    const birdY = 18 + Math.round(Math.sin(ph * 2 - 0.5) * 1.4);
    const flapL = Math.round(Math.sin(ph * 2) * 3.8);
    const flapR = Math.round(-Math.sin(ph * 2 - 0.35) * 4.2);
    const tailWave = Math.sin(ph * 2 - 1.0) * 2.0;
    const shineT = (f % 48) / 48;

    const pxCenter = 34;
    const footY = 59;
    const handLX = 19, handLY = 40 + bodyBob + armL;
    const handRX = 49, handRY = 39 + bodyBob + armR;
    const stickLX = birdX - 10, stickLY = birdY - 2 + flapL * 0.65;
    const stickRX = birdX + 1, stickRY = birdY + 1 + flapR * 0.15;

    // 1. 二本の細い竹棒
    part(() => {
      seg(handLX, handLY, stickLX, stickLY, (x, y, t) => t > 0.7 ? C.B3 : C.B2, 2);
      px(stickLX, stickLY, C.B4);
      px(Math.round((handLX + stickLX) / 2), Math.round((handLY + stickLY) / 2), C.B4);
    }, C.K);
    part(() => {
      seg(handRX, handRY, stickRX, stickRY, (x, y, t) => t > 0.65 ? C.B3 : C.B2, 2);
      px(stickRX, stickRY, C.B4);
      px(Math.round((handRX + stickRX) / 2), Math.round((handRY + stickRY) / 2), C.B4);
    }, C.K);

    // 2. 頭上で軽やかに羽ばたく赤い影絵鳥
    drawBird(birdX, birdY, flapL, flapR, tailWave, shineT);

    // 3. 黒衣の演者の袴・足
    part(() => {
      oval(pxCenter - 6, footY, 4.0, 2.0, C.D1);
      oval(pxCenter + 6, footY, 4.0, 2.0, C.D1);
      rect(pxCenter - 9, footY - 1, 3, 1, C.D3);
      rect(pxCenter + 3, footY - 1, 3, 1, C.D3);
      poly([
        [pxCenter - 8, 46 + bodyBob],
        [pxCenter + 8, 46 + bodyBob],
        [pxCenter + 11, 58],
        [pxCenter + 2, 58],
        [pxCenter, 54],
        [pxCenter - 2, 58],
        [pxCenter - 11, 58]
      ], (x, y) => {
        const shade = (pxCenter - x + 11) / 22 * 0.45 + (58 - y) / 14 * 0.3;
        if (Math.abs(x - (pxCenter - 5)) === 0 || Math.abs(x - (pxCenter + 5)) === 0) return C.D0;
        return tone(DARK, shade + 0.15);
      });
    }, C.K);

    // 4. 胴体と紅い帯
    part(() => {
      poly([
        [pxCenter - 8, 38 + bodyBob],
        [pxCenter + 8, 38 + bodyBob],
        [pxCenter + 9, 48 + bodyBob],
        [pxCenter - 9, 48 + bodyBob]
      ], (x, y) => tone(DARK, 0.2 + (pxCenter + 8 - x) / 20 * 0.5 + (47 + bodyBob - y) / 14 * 0.25));
      rect(pxCenter - 8, 44 + bodyBob, 17, 3, C.O1);
      rect(pxCenter - 7, 44 + bodyBob, 12, 1, C.O2);
      rect(pxCenter - 3, 45 + bodyBob, 6, 2, C.O3);
      seg(pxCenter - 4, 38 + bodyBob, pxCenter + 1, 43 + bodyBob, C.D4);
      seg(pxCenter + 4, 38 + bodyBob, pxCenter, 42 + bodyBob, C.D3);
    }, C.K);

    // 5. 左右の袖と手
    part(() => {
      poly([
        [pxCenter - 8, 39 + bodyBob],
        [handLX + 2, handLY - 2],
        [handLX + 2, handLY + 3],
        [pxCenter - 10, 46 + bodyBob + Math.round(armL * 0.5)]
      ], (x, y) => tone(DARK, 0.3 + (handLY + 6 - y) / 12 * 0.45));
      oval(handLX, handLY, 2.4, 2.2, (x, y, u, v) => tone(SKIN, 0.65 - 0.35 * v - 0.2 * u));
      poly([
        [pxCenter + 8, 39 + bodyBob],
        [handRX - 2, handRY - 2],
        [handRX - 2, handRY + 3],
        [pxCenter + 10, 46 + bodyBob + Math.round(armR * 0.5)]
      ], (x, y) => tone(DARK, 0.15 + (handRY + 5 - y) / 12 * 0.45));
      oval(handRX, handRY, 2.4, 2.2, (x, y, u, v) => tone(SKIN, 0.65 - 0.35 * v - 0.2 * u));
    }, C.K);

    // 6. 頭巾と上を見守る演者の顔
    const headY = 33 + bodyBob;
    part(() => {
      oval(pxCenter, headY, 8.0, 7.0, (x, y, u, v) => tone(DARK, 0.15 + (0.6 - 0.45 * v - 0.4 * u) * 0.78));
      poly([
        [pxCenter + 5, headY - 3],
        [pxCenter + 10, headY + 1 + Math.round(Math.sin(ph) * 0.8)],
        [pxCenter + 9, headY + 5],
        [pxCenter + 6, headY + 4]
      ], (x, y) => tone(DARK, 0.2 + (headY + 5 - y) / 10 * 0.35));
      oval(pxCenter, headY + 1.5, 5.2, 3.4, (x, y, u, v) => tone(SKIN, 0.58 - 0.3 * v - 0.2 * u));
      px(pxCenter - 4, headY + 3, C.O3);
      px(pxCenter + 4, headY + 3, C.O3);
      seg(pxCenter - 6, headY - 1, pxCenter + 6, headY - 1, C.D4);
      const blink = f >= 30 && f <= 32;
      if (blink) {
        rect(pxCenter - 3, headY + 2, 2, 1, C.K);
        rect(pxCenter + 2, headY + 2, 2, 1, C.K);
      } else {
        rect(pxCenter - 3, headY + 1, 2, 2, C.K);
        rect(pxCenter + 2, headY + 1, 2, 2, C.K);
        px(pxCenter - 3, headY + 1, C.W);
        px(pxCenter + 2, headY + 1, C.W);
      }
      px(pxCenter, headY + 4, C.S0);
    }, C.K);

    // 7. 舞台の光粒（黒枠なしの小さなきらめき）
    const t1 = (f + 4) % 48;
    if (t1 < 8) sparkle(birdX + 16, birdY - 6, [0, 1, 2, 2, 1, 1, 0, 0][t1], C.R6);
    const t2 = (f + 26) % 48;
    if (t2 < 8) sparkle(birdX - 15, birdY - 5, [0, 1, 2, 1, 1, 0, 0, 0][t2], C.Y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return puppet_shadow_performer_16bit;
},
function(){
const pomegranate_blossom_bud_16bit = (() => {
  // 朱色の花びらが開くザクロの花 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 枝
    W0: "#3e1e1a", W1: "#6a3628", W2: "#96543a", W3: "#bc7a58",
    // 葉（艶のある深緑〜若葉ハイライト）
    G0: "#173c22", G1: "#285e2c", G2: "#428636", G3: "#6ab044", G4: "#9ed462", G5: "#d2ee90",
    // 萼・丸い蕾（厚肉で艶やかな朱赤）
    C0: "#54101a", C1: "#8a1e20", C2: "#c23426", C3: "#e85430", C4: "#ff8646", C5: "#ffc478",
    // しわのある鮮やかな赤い花弁
    P0: "#601024", P1: "#981c2c", P2: "#d2302e", P3: "#f25438", P4: "#ff844e", P5: "#ffb882",
    // 黄金色の花芯
    Y0: "#a85610", Y1: "#dc8a1c", Y2: "#ffc63e", Y3: "#fff098", Y4: "#fffbe0"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const GREEN = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];
  const CALYX = [C.C0, C.C1, C.C2, C.C3, C.C4, C.C5];
  const PETAL = [C.P0, C.P1, C.P2, C.P3, C.P4, C.P5];
  const GOLD = [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4];

  // 細長いザクロの葉（先端がそよ風で揺れる）
  function leaf(bx, by, len, wid, ang, sway) {
    const a = ang + sway;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const w = Math.sin(Math.pow(t, 0.78) * Math.PI) * wid;
      pts.push([bx + ca * len * t + nx * w, by + sa * len * t + ny * w]);
    }
    for (let i = 6; i >= 0; i--) {
      const t = i / 6;
      const w = -Math.sin(Math.pow(t, 0.78) * Math.PI) * wid;
      pts.push([bx + ca * len * t + nx * w, by + sa * len * t + ny * w]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - bx, dy = y - by;
        const along = (dx * ca + dy * sa) / len;
        const across = (dx * nx + dy * ny) / (wid || 1);
        const l = 0.25 + 0.42 * (1 - Math.abs(across)) + 0.22 * along + (across < 0 ? 0.14 : -0.06);
        return tone(GREEN, l);
      });
      // 中央脈
      seg(bx + ca * 2, by + sa * 2, bx + ca * (len - 2), by + sa * (len - 2), C.G4);
    }, C.K);
  }

  // しわ模様のある赤い花弁
  function petal(cx, cy, ang, len, wid, bright, ruffleSeed) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const side = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
      const wave = t > 0.55 ? Math.sin(t * 16 + ruffleSeed) * 1.15 : 0;
      pts.push([cx + ca * len * t + nx * (side + wave), cy + sa * len * t + ny * (side + wave)]);
    }
    for (let i = 8; i >= 0; i--) {
      const t = i / 8;
      const side = -Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
      const wave = t > 0.55 ? Math.cos(t * 15 + ruffleSeed) * 1.15 : 0;
      pts.push([cx + ca * len * t + nx * (side + wave), cy + sa * len * t + ny * (side + wave)]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const t = (dx * ca + dy * sa) / len;
        const s = (dx * nx + dy * ny) / (wid || 1);
        // しわの縦筋模様
        const crinkle = Math.sin(s * 5.2 + t * 1.8 + ruffleSeed) * 0.14;
        const l = bright + t * 0.36 - s * s * 0.15 + crinkle;
        return tone(PETAL, l);
      });
      // しわの細い影筋・光筋
      seg(cx + ca * 4, cy + sa * 4, cx + ca * (len - 3) + nx * 2, cy + sa * (len - 3) + ny * 2, C.P1);
      seg(cx + ca * 5, cy + sa * 5, cx + ca * (len - 4) - nx * 2, cy + sa * (len - 4) - ny * 2, C.P5);
    }, C.P0);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const swayA = Math.sin(ph) * 0.09;
    const swayB = Math.sin(ph - 1.1) * 0.11;
    const bloomBreath = Math.sin(ph * 2) * 0.6;
    const bob = Math.sin(ph) * 1.0;

    // 1. 背景側の細い緑の葉
    leaf(26, 44, 21, 4.6, -2.55, swayA);
    leaf(28, 39, 20, 4.4, -2.05, swayB);
    leaf(40, 43, 19, 4.3, -0.35, -swayA);
    leaf(39, 47, 18, 4.2, 0.38, swayB * 0.8);
    leaf(22, 48, 17, 4.0, 2.35, -swayB);

    // 2. しなる木の枝
    part(() => {
      seg(9, 57, 24, 48, (x, y, t) => t > 0.5 ? C.W2 : C.W1, 3);
      seg(24, 48, 42, 44, C.W2, 3);
      seg(42, 44, 53, 47, C.W1, 2);
      // 枝のハイライト
      seg(10, 56, 24, 47, C.W3);
      seg(24, 47, 41, 43, C.W3);
      // 花柄・蕾柄
      seg(36, 45, 38, 35, C.C1, 3);
      seg(21, 49, 17, 40, C.C1, 2);
    }, C.K);

    // 3. 左下の艶やかな朱色の丸い蕾
    const bx = 17, by = 33 + Math.round(bob * 0.7);
    part(() => {
      // ふっくら丸い蕾本体
      oval(bx, by + 1, 7.6, 8.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.16 + 0.84 * Math.max(0, -0.5 * u - 0.55 * v + 0.65 * z);
        return tone(CALYX, l);
      });
      // 先端の星形に尖った萼片
      for (let i = -1; i <= 1; i++) {
        poly([
          [bx + i * 3 - 2, by - 5],
          [bx + i * 4.5, by - 10 + Math.abs(i)],
          [bx + i * 3 + 2, by - 5]
        ], i < 0 ? C.C4 : C.C2);
      }
      // 艶やかなハイライト豆
      oval(bx - 3, by - 2, 2.0, 2.8, C.C5, -0.3);
      px(bx - 3, by - 3, C.Y4);
    }, C.K);

    // 4. 開いたザクロの花：後ろ側のしわ花弁
    const fx = 39 + Math.round(Math.sin(ph) * 0.8);
    const fy = 26 + Math.round(bob * 0.9);
    const open = 1 + bloomBreath * 0.04;

    // 肉厚の赤い萼カップ（花の下部）
    part(() => {
      poly([
        [fx - 9, fy + 4],
        [fx + 9, fy + 4],
        [fx + 5, fy + 16],
        [fx - 5, fy + 16]
      ], (x, y) => tone(CALYX, 0.2 + (fx + 8 - x) / 18 * 0.55 + (fy + 16 - y) / 16 * 0.2));
      oval(fx, fy + 15, 5.2, 3.0, (x, y, u, v) => tone(CALYX, 0.45 - 0.3 * u - 0.2 * v));
      // 萼の照り
      seg(fx - 5, fy + 7, fx - 3, fy + 13, C.C5);
      // 尖った萼の裂片
      poly([[fx - 10, fy + 3], [fx - 15, fy + 8], [fx - 7, fy + 8]], C.C2);
      poly([[fx + 10, fy + 3], [fx + 15, fy + 7], [fx + 7, fy + 8]], C.C1);
    }, C.K);

    // 奥の花弁
    petal(fx, fy, -Math.PI * 0.52 + swayA * 0.5, 16.5 * open, 8.2, 0.22, 0.4);
    petal(fx, fy, -Math.PI * 0.86 + swayB * 0.4, 16.0 * open, 7.6, 0.36, 1.8);
    petal(fx, fy, -Math.PI * 0.16 - swayA * 0.4, 16.2 * open, 7.8, 0.18, 3.1);

    // 手前・左右にふわっと広がる花弁
    petal(fx, fy + 1, Math.PI * 0.92 + swayB * 0.4, 15.2 * open, 7.4, 0.44, 2.2);
    petal(fx, fy + 1, Math.PI * 0.08 - swayB * 0.35, 15.2 * open, 7.2, 0.28, 4.5);
    petal(fx, fy + 2, Math.PI * 0.52 + swayA * 0.3, 12.2 * open, 7.8, 0.34, 5.2);

    // 5. 黄金色に光る花芯と雄しべ
    part(() => {
      oval(fx, fy - 1, 6.4, 5.0, (x, y, u, v) => {
        const d = Math.sqrt(u * u + v * v);
        return tone(GOLD, 0.85 - d * 0.55);
      });
      // 放射線状の雄しべ粒
      const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.2;
        const r = 4.2 + (i % 2) * 1.4;
        const sx = fx + Math.cos(a) * r;
        const sy = fy - 1 + Math.sin(a) * r * 0.78;
        seg(fx, fy - 1, sx, sy, C.Y1);
        px(sx, sy, (i + Math.floor(f / 6)) % 3 === 0 ? C.Y4 : C.Y3);
      }
      oval(fx, fy - 1, 2.2, 1.8, pulse > 0.5 ? C.Y4 : C.Y3);
    }, C.C0);

    // 6. 手前の小さな艶葉
    leaf(29, 49, 15, 3.8, 0.72, swayA * 1.1);
    leaf(47, 45, 13, 3.4, 0.88, -swayB);

    // 7. 花芯と蕾からきらめく花粉光粒
    const g1 = (f + 2) % 48;
    if (g1 < 18) {
      const ly = fy - 6 - Math.floor(g1 * 0.7);
      const lx = fx + Math.round(Math.sin(g1 * 0.5) * 3) + 2;
      px(lx, ly, g1 < 12 ? C.Y4 : C.Y3);
    }
    const g2 = (f + 26) % 48;
    if (g2 < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][g2];
      part(() => {
        px(fx - 1, fy - 1, C.Y4);
        for (let k = 1; k <= r; k++) {
          const col = k === r ? C.Y2 : C.Y4;
          px(fx - 1 - k, fy - 1, col); px(fx - 1 + k, fy - 1, col);
          px(fx - 1, fy - 1 - k, col); px(fx - 1, fy - 1 + k, col);
        }
      }, C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pomegranate_blossom_bud_16bit;
},
function(){
const pelican_throat_pouch_16bit = (() => {
  // ぷっくり膨らむ喉袋 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 白〜クリームの頭・首羽毛
    F0: "#7a7284", F1: "#aba2ae", F2: "#d8cfc9", F3: "#f0e8dc", F4: "#fffcf2",
    // 長い橙色のくちばし
    B0: "#6b2016", B1: "#a63a1e", B2: "#d86424", B3: "#f69236", B4: "#ffc45a", B5: "#ffeca0",
    // くちばし先の赤いフック
    R0: "#821c22", R1: "#c23430", R2: "#eb624e",
    // 柔らかなクリーム〜桃色の喉袋（伸縮するひだと水気ツヤ）
    P0: "#8e5456", P1: "#b87464", P2: "#dc9a7c", P3: "#f4be9a", P4: "#fde0be", P5: "#fff6e2",
    // 水しぶき・しずく
    W0: "#5494b8", W1: "#8fd4ec", W2: "#e8fbff",
    // 目
    E0: "#ffcf48", W: "#fffefd"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const FEATHER = [C.F0, C.F1, C.F2, C.F3, C.F4];
  const BEAK = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];
  const POUCH = [C.P0, C.P1, C.P2, C.P3, C.P4, C.P5];

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // 膨張リズム（0=しぼむ、1=水を含んでぷっくり大膨張）
    const swell = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.9);
    const wobble = Math.sin(ph * 3) * (1.2 * swell);
    const headBob = Math.round(swell * -1.2);
    const pouchDrop = 14 + swell * 11; // 14px -> 25px でぷっくり
    const pouchLeft = 20 - swell * 1.5;
    const pouchRight = 56;

    // 1. 喉袋（長い橙色の下くちばしに連なる柔らかいクリーム色の袋）
    part(() => {
      const topY = 28 + headBob;
      const pts = [];
      pts.push([pouchLeft, topY + 2]);
      pts.push([pouchRight, topY + 1]);
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const x = pouchRight - t * (pouchRight - pouchLeft);
        const arch = Math.sin(Math.pow(t, 0.85) * Math.PI);
        const slosh = Math.sin(t * Math.PI * 2 - ph * 2) * (1.5 * swell);
        const y = topY + 2 + arch * pouchDrop + t * (3.5 + swell * 1.5) + slosh;
        pts.push([x, y]);
      }
      poly(pts, (x, y) => {
        const u = (x - pouchLeft) / (pouchRight - pouchLeft);
        const bottomEst = topY + 2 + Math.sin(Math.pow(1 - u, 0.85) * Math.PI) * pouchDrop + (1 - u) * 4.5;
        const v = (y - topY) / Math.max(8, bottomEst - topY);
        const fold = Math.sin(u * 18 + Math.sin(ph) * 0.5) * (0.14 * (1 - swell * 0.65));
        const waterShade = (v > 0.72 ? -0.18 : 0) + (u < 0.25 ? -0.05 : 0);
        // 袋の内側に水を含んだような柔らかいクリームツヤ
        const sheen = (u > 0.28 && u < 0.65 && v > 0.32 && v < 0.58) ? 0.24 : 0;
        const l = 0.78 - v * 0.56 + fold + waterShade + sheen;
        return tone(POUCH, l);
      });
      // 伸縮するひだ線（しぼんだ時ほど濃い）
      for (let i = 1; i <= 4; i++) {
        const fx = pouchLeft + 6 + i * 6.8;
        const depth = Math.sin((1 - (fx - pouchLeft) / (pouchRight - pouchLeft)) * Math.PI) * pouchDrop;
        seg(fx, topY + 4, fx - 1.5, topY + 3 + depth * 0.72, swell > 0.6 ? C.P2 : C.P1);
      }
      // 袋の膨らみ腹面ハイライト（常に袋の内側に収まる！）
      const gx = 37 + Math.round(wobble * 0.6);
      const gy = topY + 6 + Math.round(pouchDrop * 0.42);
      oval(gx, gy, 3.6 + swell * 2.0, 1.5 + swell * 0.6, C.P5);
      // 下くちばし付け根の細い橙リム
      seg(21, topY + 1, 56, topY + 1, C.B2, 2);
      seg(22, topY, 55, topY, C.B4);
    }, C.K);

    // 2. 頭と首の丸い羽毛バスト（目がくっきり見える配置）
    const hx = 17, hy = 21 + headBob;
    part(() => {
      poly([
        [9, 46],
        [9, 25 + headBob],
        [22, 23 + headBob],
        [23, 47]
      ], (x, y) => tone(FEATHER, 0.25 + (23 - x) / 18 * 0.35 + (46 - y) / 28 * 0.32));
      poly([[9, 46], [13, 50], [17, 46], [21, 49], [24, 44]], C.F1);
      seg(11, 44, 16, 48, C.F2);
      oval(hx, hy, 8.8, 8.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return tone(FEATHER, 0.2 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      // 後頭部の可愛い羽房
      poly([[11, hy - 3], [7, hy - 6], [10, hy]], C.F3);
      poly([[10, hy - 1], [7, hy - 1], [10, hy + 2]], C.F2);
      oval(hx - 2, hy - 4, 3.2, 1.8, C.F4);
      // 目の周りのやわらかい肌色リングと明るい目（くちばしの外に完全表示！）
      oval(hx + 1.5, hy - 1, 3.3, 3.1, C.P3);
      const blink = f >= 18 && f <= 21;
      if (blink) {
        rect(hx, hy - 1, 4, 1, C.K);
      } else {
        oval(hx + 1.8, hy - 1, 2.2, 2.2, C.E0);
        rect(hx + 1, hy - 2, 2, 2, C.K);
        px(hx + 1, hy - 2, C.W);
      }
    }, C.K);

    // 3. 長い橙色の上くちばしと先端の赤いフック
    part(() => {
      const topY = 20 + headBob;
      poly([
        [23, topY],
        [56, topY + 2],
        [58, topY + 6],
        [56, topY + 8],
        [23, topY + 8]
      ], (x, y) => tone(BEAK, 0.92 - (y - topY) / 8 * 0.72));
      poly([
        [54, topY + 2],
        [58, topY + 3],
        [60, topY + 8],
        [57, topY + 9],
        [55, topY + 7]
      ], (x, y) => y < topY + 5 ? C.R2 : (y < topY + 7 ? C.R1 : C.R0));
      seg(25, topY + 2, 53, topY + 3, C.B5);
      rect(27, topY + 4, 3, 1, C.B1);
      seg(24, topY + 6, 55, topY + 6, C.B1);
      const sx = 26 + ((f * 1.3) % 30);
      if (sx < 53) {
        px(sx, topY + 1, C.W);
        px(sx + 1, topY + 2, C.B5);
      }
    }, C.K);

    // 4. 水しぶきの小さな雫（喉袋が絞られるときにくちばし先からぽろっ）
    const d1 = (f - 28 + 48) % 48;
    if (d1 < 14) {
      const dy = 31 + headBob + Math.floor(d1 * d1 * 0.1);
      const dx = 58;
      if (dy <= 58) {
        px(dx, dy, C.W1);
        px(dx, dy - 1, C.W2);
        px(dx, dy + 1, C.W0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pelican_throat_pouch_16bit;
},
function(){
const an_butter_brioche_16bit = (() => {
  // 厚切りバターを挟むあんバターパン 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 黄金色のブリオッシュ皮
    C0: "#582410", C1: "#8a3c16", C2: "#bc5f1e", C3: "#e28c2c", C4: "#f8be4c", C5: "#ffe488", C6: "#fff6cc",
    // ふっくら内側のパン生地
    M0: "#b88a58", M1: "#dcba84", M2: "#f5e0b0", M3: "#fff5d8",
    // 艶やかな小豆餡
    A0: "#280e1c", A1: "#4a1b2a", A2: "#702c38", A3: "#9a444a", A4: "#c66a68", A5: "#ec9c94",
    // 厚切り黄色バター
    B0: "#a86c10", B1: "#d49820", B2: "#f2c844", B3: "#ffe678", B4: "#fff9c4", B5: "#ffffff"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }
  const CRUST = [C.C0, C.C1, C.C2, C.C3, C.C4, C.C5];
  const CRUMB = [C.M0, C.M1, C.M2, C.M3];
  const AZUKI = [C.A0, C.A1, C.A2, C.A3, C.A4];

  function star(x, y, r) {
    if (r <= 0) return;
    part(() => {
      px(x, y, C.B5);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.B3 : C.B5;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, C.K);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // 弾む動き（ふっくら着地→ぽよんと跳ねる）
    const bounceWave = Math.sin(ph * 2);
    const lift = Math.max(0, bounceWave) * 3.0;
    const squash = bounceWave < 0 ? Math.abs(bounceWave) : 0;
    const cx = 34;
    const baseY = 47 - Math.round(lift * 0.7);
    const rx = 25 + Math.round(squash * 1.4);
    const gapLift = Math.round(lift * 0.8);

    // 1. 下半分の焼き上げたブリオッシュパン
    part(() => {
      oval(cx, baseY, rx, 11 - squash * 0.6, (x, y, u, v) => {
        if (v < -0.15) return null;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.1 + 0.85 * Math.max(0, -0.4 * u - 0.35 * v + 0.62 * z);
        return tone(CRUST, l);
      });
      // 下パンの切り口（クリーム色のふっくら生地）
      oval(cx, baseY - 1, rx - 1, 7.6, (x, y, u, v) => {
        const pore = ((x * 13 + y * 7) % 19 === 0) ? -0.25 : 0;
        return tone(CRUMB, 0.72 - v * 0.25 - Math.abs(u) * 0.2 + pore);
      });
      // 焼き目の照りライン
      seg(cx - 18, baseY + 6, cx + 10, baseY + 8, C.C1);
    }, C.K);

    // 2. たっぷり溢れる艶やかな小豆餡
    const beanY = baseY - 5 - Math.round(gapLift * 0.25);
    const beans = [
      [-15, 2], [-8, 4], [0, 5], [9, 4], [16, 2],
      [-12, -1], [-4, 1], [4, 0], [13, -1], [-18, 0]
    ];
    part(() => {
      oval(cx, beanY, 22.5, 7.5, (x, y, u, v) => {
        const l = 0.55 - v * 0.45 - u * 0.15;
        return tone(AZUKI, l);
      });
      // 丸い小豆粒のぼこぼこ質感とツヤ
      for (let i = 0; i < beans.length; i++) {
        const bx = cx + beans[i][0], by = beanY + beans[i][1];
        oval(bx, by, 3.2, 2.3, (x, y, u, v) => {
          const l = 0.55 - v * 0.48 - u * 0.3;
          return tone(AZUKI, l);
        });
        // つやつやの反射ハイライト
        if ((i + Math.floor(f / 8)) % 3 !== 0) {
          px(bx - 1, by - 1, C.A5);
        }
      }
      // 溶け出したバターの艶ライン
      seg(cx - 7, beanY + 3, cx + 8, beanY + 2, C.B1);
    }, C.K);

    // 3. 厚切りで角が立った黄色い四角バター
    const by = beanY - 5 - Math.round(gapLift * 0.45);
    part(() => {
      // 上面（明るいクリームゴールド）
      poly([
        [cx - 10, by - 3],
        [cx + 6, by - 7],
        [cx + 18, by - 2],
        [cx + 2, by + 3]
      ], (x, y) => {
        const t = (x - (cx - 10)) / 28;
        return t < 0.35 ? C.B4 : (t < 0.72 ? C.B3 : C.B2);
      });
      // 左前面（しっかり厚みの断面）
      poly([
        [cx - 10, by - 3],
        [cx + 2, by + 3],
        [cx + 2, by + 11],
        [cx - 10, by + 5]
      ], (x, y) => {
        return y < by + 2 ? C.B3 : (y < by + 6 ? C.B2 : C.B1);
      });
      // 右側面（落ち着いた黄金影）
      poly([
        [cx + 2, by + 3],
        [cx + 18, by - 2],
        [cx + 18, by + 5],
        [cx + 2, by + 11]
      ], (x, y) => y < by + 3 ? C.B1 : C.B0);
      // 鋭くきらめく手前の角ハイライト
      seg(cx - 10, by - 3, cx + 2, by + 3, C.B4);
      seg(cx + 2, by + 3, cx + 2, by + 10, C.B4);
      // スイープ光沢
      const sx = cx - 12 + ((f * 1.1) % 34);
      if (sx > cx - 10 && sx < cx + 16) {
        seg(sx, by - 6, sx - 2, by + 8, C.B5);
      }
      px(cx + 2, by + 3, C.B5);
    }, C.K);

    // 4. 丸くふっくら焼けた上パンのドーム
    const topY = beanY - 12 - gapLift;
    part(() => {
      // 上パン底側のクリーム色の切れ目エッジ
      poly([
        [cx - 24, topY + 6],
        [cx + 23, topY + 2],
        [cx + 24, topY + 6],
        [cx - 22, topY + 11]
      ], (x, y) => tone(CRUMB, 0.72 - (x - cx + 24) / 60));
      // ふっくらドーム皮
      for (let y = topY - 16; y <= topY + 8; y++) {
        for (let x = cx - 25; x <= cx + 25; x++) {
          const u = (x - cx) / 24.0;
          const v = (y - (topY + 4)) / 18.0;
          if (v > 0.25 - u * 0.14) continue;
          if (u * u + v * v > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const bake = 0.08 + 0.92 * Math.max(0, -0.38 * u - 0.52 * v + 0.76 * z);
          px(x, y, tone(CRUST, bake));
        }
      }
      // 焼き上がり卵液のツヤ弧
      seg(cx - 14, topY - 7, cx - 5, topY - 11, C.C6, 2);
      seg(cx - 16, topY - 4, cx - 14, topY - 6, C.C5);
      px(cx + 2, topY - 10, C.C5);
      // こんがり焼き目の斑点
      px(cx + 12, topY - 4, C.C1);
      px(cx + 15, topY - 1, C.C1);
      px(cx + 8, topY - 7, C.C2);
    }, C.K);

    // 5. バターの角がきらりと艶めく星
    const tw1 = (f - 6 + 48) % 48;
    if (tw1 < 10) star(cx + 2, by + 3, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][tw1]);
    const tw2 = (f - 30 + 48) % 48;
    if (tw2 < 8) star(cx - 12, topY - 9, [0, 1, 2, 2, 1, 1, 0, 0][tw2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return an_butter_brioche_16bit;
},
function(){
const smart_door_peephole_cam_16bit = (() => {
  // 玄関扉用の小型ドアモニター機 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 本体のヘアライン銀〜濃紺フレーム
    M0: "#283042", M1: "#44506a", M2: "#6b7994", M3: "#98a6be", M4: "#c8d4e6", M5: "#eef4fc",
    // レンズ筒の金属ツヤ
    L0: "#1a2030", L1: "#303a52", L2: "#505d78", L3: "#7c8ca8", L4: "#b4c4dc", L5: "#f0f6ff",
    // カメラガラス
    G0: "#0c182e", G1: "#163458", G2: "#246094", G3: "#4aa0d8", G4: "#9ce6ff", G5: "#ffffff",
    // 四角いモニター画面（暗青液晶＋走査線）
    S0: "#081224", S1: "#0e2240", S2: "#163862", S3: "#286ca4", S4: "#52b6ee", S5: "#b4f4ff",
    // 緑の待機灯
    E0: "#18462c", E1: "#247e42", E2: "#3ad268", E3: "#a4ffb4"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(r - i, i - (w - 1 - r), 0);
      const dy = Math.max(r - j, j - (h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.5) {
        const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
        px(x + i, y + j, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const METAL = [C.M0, C.M1, C.M2, C.M3, C.M4, C.M5];

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const scanPos = ((f + 10) % 24) / 24; // 1周期24コマで2回走査（0コマ目から画面中央に走査線）
    const ledGlow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. 本体の奥行き側面（3/4立体感）
    part(() => {
      rrect(10, 12, 50, 44, 5, (x, y, i, j) => {
        return j < 3 ? C.M2 : (i > 44 ? C.M0 : C.M1);
      });
      // 下端の取付台エッジ
      rect(13, 55, 44, 2, C.M0);
    }, C.K);

    // 2. 正面アルミ銀パネル
    part(() => {
      rrect(7, 13, 50, 41, 5, (x, y, i, j) => {
        // ヘアライン微細テクスチャ＋左上からの金属グラデ
        const brushed = (j % 4 === 0) ? 0.06 : 0;
        const grad = 0.86 - i / 50 * 0.34 - j / 41 * 0.34 + brushed;
        return tone(METAL, grad);
      });
      // 上縁・左縁の光る面取りハイライト
      rect(12, 14, 39, 1, C.M5);
      rect(8, 18, 1, 31, C.M4);
      // 下縁・右縁の暗ベベル
      rect(12, 52, 39, 1, C.M0);
      rect(55, 18, 1, 31, C.M1);
      // 四隅の精密小ネジ
      for (const [nx, ny] of [[10, 16], [53, 16], [10, 50], [53, 50]]) {
        px(nx, ny, C.M0);
        px(nx + 1, ny, C.M4);
      }
      // マイク・スピーカーの細いスリット（レンズ下部）
      for (let k = 0; k < 4; k++) {
        rect(11, 41 + k * 2, 13, 1, C.M0);
        px(11, 41 + k * 2 + 1, C.M4);
      }
    }, C.K);

    // 3. 左側の丸い銀カメラレンズ（立体的バレル）
    const lx = 18, ly = 28;
    part(() => {
      // 外リング影側
      oval(lx + 1, ly + 1, 9.6, 9.6, C.L0);
      // メタリック銀ベゼル
      oval(lx, ly, 9.5, 9.5, (x, y, u, v) => {
        const d = Math.sqrt(u * u + v * v);
        const l = 0.45 - 0.52 * u - 0.52 * v + (d > 0.78 ? 0.15 : -0.1);
        return tone([C.L0, C.L1, C.L2, C.L3, C.L4, C.L5], l);
      });
      // 内側溝
      oval(lx, ly, 6.8, 6.8, (x, y, u, v) => {
        return tone([C.L0, C.L1, C.L2], 0.4 + 0.4 * u + 0.4 * v);
      });
      // ガラス球レンズ
      oval(lx, ly, 5.2, 5.2, (x, y, u, v) => {
        const d = Math.sqrt(u * u + v * v);
        const l = 0.18 + (1 - d) * 0.42 - u * 0.32 - v * 0.32;
        if (d < 0.32) return C.G0;
        return tone([C.G0, C.G1, C.G2, C.G3, C.G4], l);
      });
      // レンズ表面のきらめきハイライト
      const reflex = Math.sin(ph) * 0.8;
      px(lx - 2 + Math.round(reflex), ly - 2, C.G5);
      px(lx - 1 + Math.round(reflex), ly - 3, C.G4);
      px(lx + 2, ly + 2, C.G3);
      // 赤外線センサー小窓（レンズ上の小さな黒丸）
      oval(lx, ly - 12, 2.0, 2.0, C.L0);
      px(lx - 1, ly - 12, C.G2);
    }, C.K);

    // 4. 右側の四角いモニター画面（暗青液晶＋走査線＋人影グリッド）
    const sx = 30, sy = 19, sw = 23, sh = 24;
    part(() => {
      // 凹んだ黒枠ベゼル
      rrect(sx - 1, sy - 1, sw + 2, sh + 2, 2, (x, y, i, j) => {
        return (j === 0 || i === 0) ? C.L0 : C.M3;
      });
      // 液晶画面
      const scanY = Math.floor(scanPos * sh);
      rect(sx, sy, sw, sh, (x, y, i, j) => {
        let col = C.S1;
        // 背景の玄関グリッド（微かなセキュリティライン）
        if (i % 6 === 0 || j % 6 === 0) col = C.S0;
        // 画面中央のドアフレーム・来客アイコン風の淡い青表示
        const cx = 11, cy = 12;
        const dist = Math.abs(i - cx) + Math.abs(j - cy);
        if (i >= 5 && i <= 17 && j >= 4 && j <= 20) {
          if (i === 5 || i === 17 || j === 4 || j === 20) col = C.S2;
        }
        if ((i - cx) * (i - cx) + (j - 9) * (j - 9) <= 9) col = C.S2;
        if (j >= 13 && j <= 19 && Math.abs(i - cx) <= 4 + (j - 13) * 0.2) col = C.S2;
        if (dist === 0) col = C.S3;
        // 走る青い走査線と残光帯
        const dy = j - scanY;
        if (dy === 0) col = C.S5;
        else if (dy === -1) col = C.S4;
        else if (dy === -2 || dy === -3) col = C.S3;
        else if (dy >= -5 && dy < -3 && col === C.S1) col = C.S2;
        // 左上角の斜めガラス反射
        if (i + j <= 6 && (i + j) % 2 === 0 && dy !== 0) col = C.S3;
        // 画面右上の小さな REC / 待機マーカー
        if (j === 2 && i >= 18 && i <= 20) col = ledGlow > 0.5 ? C.E3 : C.E1;
        return col;
      });
    }, C.K);

    // 5. 緑の待機灯（LED）と呼び出しタッチボタン
    const ledX = 33, ledY = 48;
    // LED発光ランプ
    part(() => {
      oval(ledX, ledY, 2.3, 2.3, C.E0);
      if (ledGlow > 0.65) {
        oval(ledX, ledY, 1.8, 1.8, C.E2);
        px(ledX, ledY - 1, C.E3);
        px(ledX - 1, ledY, C.E3);
      } else if (ledGlow > 0.28) {
        oval(ledX, ledY, 1.6, 1.6, C.E1);
        px(ledX, ledY, C.E2);
      } else {
        px(ledX, ledY, C.E1);
      }
    }, C.K);
    // 右側の丸い通話・確認ボタン
    rrect(39, 45, 13, 6, 2, (x, y, i, j) => {
      return j === 0 ? C.M5 : (j === 5 ? C.M0 : (j < 3 ? C.M3 : C.M2));
    });
    // 小さなベル・通話マーク
    rect(44, 47, 3, 2, C.S4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_door_peephole_cam_16bit;
},
function(){
const mountain_funicular_car_16bit = (() => {
  // 斜めに傾いた赤い急坂ケーブル車 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 線路・枕木・基礎
    T0: "#302834", T1: "#504656", T2: "#786e82", T3: "#a6a0b4", T4: "#d6d4e2",
    W0: "#3a221c", W1: "#643a2a", W2: "#8c563a",
    // 赤い登山車両の車体
    R0: "#541020", R1: "#8a1c2a", R2: "#c22e30", R3: "#e84a3c", R4: "#ff7e5c", R5: "#ffb894",
    // クリームの段々屋根・帯
    C0: "#9c8f88", C1: "#c8bdb0", C2: "#eae0d0", C3: "#fffcf0",
    // 金のトリム・ライト
    Y0: "#a86a18", Y1: "#dfa42c", Y2: "#ffdc64", Y3: "#fff8c4",
    // 窓ガラス（空色〜暖室内）
    G0: "#1a304c", G1: "#2a567e", G2: "#5092be", G3: "#94d2ee", G4: "#e8f8ff",
    // 台車・車輪
    I0: "#1e1c28", I1: "#38364a", I2: "#605e76", I3: "#9696b0"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // 斜めレールに沿ってすーっと滑らかに往復
    const travel = Math.sin(ph) * 3.4;
    const slopeDX = 44, slopeDY = -31; // (9,55) -> (53,24)
    const slopeLen = Math.hypot(slopeDX, slopeDY);
    const ux = slopeDX / slopeLen, uy = slopeDY / slopeLen;
    const glintPos = (f % 32) / 32;

    // 1. 急坂の鋼鉄レールと枕木（背景土台）
    part(() => {
      // 枕木と石橋梁トラスのシルエット
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const bx = 9 + t * 49;
        const by = 56 - t * 34;
        seg(bx - 1, by + 1, bx + 4, by + 5, i % 2 === 0 ? C.W2 : C.W1, 2);
      }
      // 下側の鋼鉄桁
      seg(8, 57, 58, 22, C.T1, 3);
      seg(8, 56, 58, 21, C.T3, 2);
      seg(8, 55, 58, 20, C.T4);
      // 牽引ケーブル（中央の細い光る線）
      seg(9, 54, 58, 19, C.I2);
      seg(9, 53, 58, 18, C.T4);
    }, C.K);

    // 車両中心の基準座標
    const cx = Math.round(33 + ux * travel);
    const cy = Math.round(34 + uy * travel);

    // 2. 斜めの台車フレームと車輪
    part(() => {
      // 三角くさび形の台車骨組み
      poly([
        [cx - 17, cy + 12],
        [cx + 18, cy - 11],
        [cx + 19, cy - 5],
        [cx - 15, cy + 17]
      ], (x, y) => y > cy + 2 ? C.I0 : C.I1);
      // 車輪2組（坂に沿った前後）
      for (const [wx, wy] of [[cx - 10, cy + 14], [cx + 12, cy - 1]]) {
        oval(wx, wy, 3.6, 3.6, C.I0);
        oval(wx, wy, 2.3, 2.3, C.I2);
        const spoke = Math.round(Math.sin(f * 0.4) * 1.2);
        px(wx + spoke, wy, C.I3);
        px(wx, wy - 1, C.I3);
      }
    }, C.K);

    // 3. 階段状に3段並んだ可愛らしい赤い登山車両ボディ
    const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
    const tiers = [
      { x: cx - 18, y: cy - 2, w: 13, h: 17 },
      { x: cx - 6,  y: cy - 10, w: 13, h: 17 },
      { x: cx + 6,  y: cy - 18, w: 13, h: 17 }
    ];

    part(() => {
      for (let idx = 0; idx < tiers.length; idx++) {
        const t = tiers[idx];
        // 下半分の赤い側面
        rect(t.x, t.y + 8, t.w, t.h - 7, (x, y, i, j) => {
          const l = 0.72 - j / 12 * 0.48 + (idx === 2 && i > 8 ? -0.15 : 0);
          return tone(RED, l);
        });
        // クリームと金の帯トリム
        rect(t.x, t.y + 8, t.w, 2, C.C2);
        rect(t.x, t.y + 10, t.w, 1, C.Y1);
        // 窓枠周りの赤い柱
        rect(t.x, t.y, t.w, 8, (x, y, i, j) => {
          return i < 2 ? C.R4 : (i > t.w - 3 ? C.R1 : C.R2);
        });
        // 大きなパノラマ窓ガラス
        rect(t.x + 2, t.y + 1, t.w - 4, 6, (x, y, i, j) => {
          let col = j < 2 ? C.G2 : (j < 4 ? C.G1 : C.G0);
          // 明るい空映り
          if (i + j <= 4) col = C.G3;
          // 滑るガラス光沢
          const gp = glintPos * 46 - 8;
          const dist = Math.abs((x - (cx - 18)) + j * 0.6 - gp);
          if (dist < 1.3) col = C.G4;
          else if (dist < 2.6) col = C.G3;
          return col;
        });
        // 丸みのあるクリーム色の段々屋根
        rect(t.x - 1, t.y - 3, t.w + 2, 3, (x, y, i, j) => {
          return j === 0 ? C.C3 : (j === 1 ? C.C2 : C.C1);
        });
        // 屋根の角丸み（端ピクセルを落とさず光沢）
        px(t.x - 1, t.y - 3, C.C1);
        px(t.x + t.w, t.y - 3, C.C0);
        // 窓下のドア合わせ筋（中央車両）
        if (idx === 1) {
          seg(t.x + 6, t.y + 1, t.x + 6, t.y + 15, C.R0);
          px(t.x + 4, t.y + 11, C.Y2);
        }
        // 車体番号の小さな金バッジ
        if (idx === 0) rect(t.x + 4, t.y + 12, 4, 2, C.Y1);
      }
      // 前面上端の丸いヘッドライト
      const lx = tiers[2].x + tiers[2].w - 1;
      const ly = tiers[2].y + 11;
      oval(lx, ly, 2.0, 2.0, C.Y2);
      px(lx, ly, C.Y3);
      // パンタグラフ／天井通気ベンチレーター
      rect(tiers[1].x + 3, tiers[1].y - 5, 6, 2, C.C1);
      rect(tiers[1].x + 4, tiers[1].y - 5, 4, 1, C.C3);
      // 前面・後面のバンパー
      rect(tiers[0].x - 2, tiers[0].y + 13, 2, 3, C.I1);
      rect(tiers[2].x + tiers[2].w, tiers[2].y + 13, 2, 3, C.I2);
    }, C.K);

    // 4. 先頭ライトのきらめき & 車体上を走る小さな光沢星
    const tw = (f + 6) % 48;
    if (tw < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][tw];
      const sx = tiers[2].x + tiers[2].w;
      const sy = tiers[2].y + 11;
      part(() => {
        px(sx, sy, C.Y3);
        for (let k = 1; k <= r; k++) {
          const col = k === r ? C.Y2 : C.Y3;
          px(sx - k, sy, col); px(sx + k, sy, col);
          px(sx, sy - k, col); px(sx, sy + k, col);
        }
      }, C.K);
    }
    const tw2 = (f + 30) % 48;
    if (tw2 < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][tw2];
      const sx = tiers[1].x + 3;
      const sy = tiers[1].y - 3;
      if (r > 0) {
        part(() => {
          px(sx, sy, C.G4);
          for (let k = 1; k <= r; k++) {
            px(sx - k, sy, C.G4); px(sx + k, sy, C.G4);
            px(sx, sy - k, C.G4); px(sx, sy + k, C.G4);
          }
        }, C.K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_funicular_car_16bit;
},
function(){
const airport_windsock_pole_16bit = (() => {
  // 風向きを示す赤白縞の吹き流し柱 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 白い細高いポール（冷たい金属ホワイト）
    P0: "#4c566e", P1: "#7b86a0", P2: "#aeb8cc", P3: "#dbe3f0", P4: "#f7faff",
    // コンクリート土台
    B0: "#4a4858", B1: "#727084", B2: "#a09fb2", B3: "#cccad8",
    // 吹き流し 赤の縞
    R0: "#601424", R1: "#9a202c", R2: "#d43436", R3: "#f45c4c", R4: "#ff9a7e",
    // 吹き流し 白の縞
    W0: "#8c92a6", W1: "#bcc2d4", W2: "#e2e6f2", W3: "#ffffff",
    // 航空灯・風線
    Y0: "#d45c20", Y1: "#ff9e38", Y2: "#fff2a4",
    A0: "#7ec8ec", A1: "#e6f8ff"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const WHT = [C.W0, C.W1, C.W2, C.W3];

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const poleX = 14;

    // 1. 台座コンクリートと白い細高いポール
    part(() => {
      // 台座プレート
      rect(8, 56, 14, 5, (x, y, i, j) => {
        return j === 0 ? C.B3 : (j < 3 ? C.B2 : (i > 10 ? C.B0 : C.B1));
      });
      // 台座ボルト
      px(9, 57, C.P0); px(20, 57, C.P0);
      // テーパー基部カラー
      rect(11, 51, 8, 5, (x, y, i) => i < 2 ? C.P4 : (i < 5 ? C.P2 : C.P0));
      // 白い細高いポール本体
      rect(poleX - 1, 13, 4, 39, (x, y, i, j) => {
        // 赤白の小さな航空標識リング（下と中央）
        if (j >= 26 && j <= 28) return i === 0 ? C.R3 : (i < 3 ? C.R2 : C.R0);
        return i === 0 ? C.P4 : (i === 1 ? C.P3 : (i === 2 ? C.P2 : C.P0));
      });
      // 上端キャップと小さな回転アーム金具
      rect(poleX - 2, 12, 6, 2, C.P3);
      rect(poleX, 10, 2, 2, C.Y1);
      px(poleX, 10, (f % 24) < 12 ? C.Y2 : C.Y1);
    }, C.K);

    // 2. 支持金具・ワイヤーと吹き流し口リング
    part(() => {
      // 回転アームの棒
      seg(poleX + 2, 14, poleX + 8, 13, C.P2);
      seg(poleX + 2, 24, poleX + 8, 25, C.P1);
      seg(poleX + 2, 19, poleX + 7, 19, C.P3);
      // 開口部の鉄リング
      oval(22, 19, 2.2, 8.2, C.P1);
      oval(22, 19, 1.4, 6.8, C.R0);
    }, C.K);

    // 3. 強い風を受けて先端まで大きく波打つ赤白5段縞の円錐布筒
    const sockX0 = 22;
    const sockLen = 38; // x: 22..60
    part(() => {
      for (let i = 0; i <= sockLen; i++) {
        const t = i / sockLen;
        const x = sockX0 + i;
        // 先端に向かって強風で大きくうねる波形
        const amp = 1.0 + t * 5.8;
        const droop = t * t * 3.0;
        const wave = Math.sin(t * 5.4 - ph * 3.0) * amp;
        const ripple = Math.sin(t * 11.5 - ph * 6.0) * (0.4 + t * 1.4);
        const cy = 19 + droop + wave + ripple;
        // 円錐テーパー＋布の膨らみ脈動
        const puff = Math.sin(t * 7.0 - ph * 3.0) * (0.6 + t * 0.5);
        const halfH = Math.max(2.6, 8.4 - t * 5.4 + puff);
        const band = Math.min(4, Math.floor(t * 5));
        const isRed = (band % 2 === 0);
        const ramp = isRed ? RED : WHT;
        // 布の縫い目境界ライン
        const frac = (t * 5) - Math.floor(t * 5);
        const seam = (band > 0 && frac < 0.08);

        for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y++) {
          const v = (y - (cy - halfH)) / Math.max(1, halfH * 2); // 0=上, 1=下
          // 筒状の丸みライティング（上からの光＋先端側の波形照り返し）
          const slopeShade = Math.cos(t * 5.4 - ph * 3.0) * 0.16 * t;
          const lum = 0.88 - v * 0.72 + (v > 0.12 && v < 0.34 ? 0.14 : 0) + slopeShade;
          if (seam && band < 5) px(x, y, isRed ? C.R0 : C.W0);
          else px(x, y, tone(ramp, lum));
        }
      }
      // 吹き流し口側の内側の暗影（筒の奥行き感）
      oval(sockX0, 19, 1.5, 6.4, C.R0);
      // 口元の縁リング
      for (let y = 11; y <= 27; y++) {
        if (Math.abs(y - 19) >= 6.5) px(sockX0, y, C.P3);
      }
    }, C.K);

    // 4. 先端を吹き抜ける風筋（強い風を視覚化）
    for (let k = 0; k < 2; k++) {
      const wf = (f + k * 24) % 48;
      if (wf < 22) {
        const t = wf / 22;
        const sx = 50 + Math.round(t * 10);
        const sy = 10 + k * 21 + Math.round(Math.sin(t * Math.PI * 2) * 1.4);
        const len = 5 + Math.round(Math.sin(t * Math.PI) * 3);
        for (let j = 0; j < len; j++) {
          if (sx + j <= 62) px(sx + j, sy, j < len - 2 ? C.A1 : C.A0);
        }
      }
    }
    // 5. 航空灯の上の静かな瞬き光
    if ((f % 24) >= 2 && (f % 24) <= 6) {
      part(() => {
        px(poleX, 8, C.Y2);
        px(poleX - 1, 9, C.Y1); px(poleX + 1, 9, C.Y1);
      }, C.K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_windsock_pole_16bit;
},
function(){
const kite_reel_spool_play_16bit = (() => {
  // 糸を巻き取る木製凧糸巻き 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 木製の六角糸巻き枠
    W0: "#422114", W1: "#6e3c20", W2: "#9c5e32", W3: "#ca884c", W4: "#e8b472", W5: "#fce0a6",
    // 鮮やかな赤い凧糸
    R0: "#54101e", R1: "#8e1c2a", R2: "#c62e32", R3: "#ea4a42", R4: "#ff7e66", R5: "#ffb8a4",
    // 持ち手・留め金具
    G0: "#6a4c28", G1: "#b88a38", G2: "#f0c858", G3: "#fff2a8"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const WOOD = [C.W0, C.W1, C.W2, C.W3, C.W4, C.W5];
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function hexPts(cx, cy, r, ang) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      pts.push([cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const rot = ph; // 48コマで1回転（くるくる回る持ち手と六角枠）
    const fx = 28, fy = 38; // 手前の六角枠中心
    const bx = 37, by = 29; // 奥の六角枠中心
    const R = 19.5;

    // 1. 奥側の木製六角フランジ枠
    part(() => {
      const backOuter = hexPts(bx, by, R, rot);
      poly(backOuter, (x, y) => {
        const l = 0.25 + (by + R - y) / (R * 2) * 0.35 + (bx + R - x) / (R * 2) * 0.2;
        return tone(WOOD, l);
      });
      // 奥側の枠リム（立体感）
      for (let i = 0; i < 6; i++) {
        const a = backOuter[i], b = backOuter[(i + 1) % 6];
        seg(a[0], a[1], b[0], b[1], i >= 3 ? C.W3 : C.W1);
      }
    }, C.K);

    // 2. たっぷり巻かれた赤い凧糸ドラム（螺旋模様＋艶めき）
    part(() => {
      poly([
        [fx - 10, fy - 12],
        [bx - 10, by - 12],
        [bx + 12, by + 11],
        [fx + 12, fy + 11]
      ], (x, y) => {
        // 軸方向に並ぶ赤い巻き糸の畝
        const u = (x - fx) * 0.72 + (y - fy) * 0.69;
        const v = -(x - fx) * 0.69 + (y - fy) * 0.72;
        const ridge = Math.sin((u + f * 0.55) * 1.9) * 0.16;
        const curve = 0.78 - (v + 16) / 32 * 0.58;
        return tone(RED, curve + ridge);
      });
      // 巻き始め〜終わりの艶ハイライト束
      seg(fx - 7, fy - 8, bx - 7, by - 8, C.R4, 2);
      seg(fx - 4, fy - 5, bx - 4, by - 5, C.R5);
    }, C.K);

    // 3. ぴんと張って右上へ伸びる赤い凧糸（繊細な1px張りと光沢点）
    const twang = Math.round(Math.sin(ph * 4) * 0.5);
    part(() => {
      seg(bx + 6, by - 9, 59, 10 + twang, C.R3, 1);
      // 糸の上をすーっと走る張り光沢
      const gt = (f % 16) / 16;
      const gx = bx + 6 + (59 - (bx + 6)) * gt;
      const gy = (by - 9) + (10 + twang - (by - 9)) * gt;
      px(gx, gy, C.R5);
      // 糸先の小さな真鍮スイベル環
      px(59, 10 + twang, C.G2);
      px(60, 9 + twang, C.G3);
    }, C.K);

    // 4. 手前の木製六角枠（回転するスポークと木目）
    part(() => {
      const outer = hexPts(fx, fy, R, rot);
      poly(outer, (x, y) => {
        const l = 0.35 + (fy + R - y) / (R * 2) * 0.38 + (fx + R - x) / (R * 2) * 0.2;
        return tone(WOOD, l);
      });
      // 六角枠の各辺に沿って赤い巻き糸が覗く6つの窓（扇形スリット）
      for (let i = 0; i < 6; i++) {
        const a0 = rot + i * Math.PI / 3 + 0.16;
        const a1 = rot + (i + 1) * Math.PI / 3 - 0.16;
        const rIn = 5.8, rOut = 13.6;
        poly([
          [fx + Math.cos(a0) * rIn * 0.96, fy + Math.sin(a0) * rIn],
          [fx + Math.cos(a0) * rOut * 0.96, fy + Math.sin(a0) * rOut],
          [fx + Math.cos(a1) * rOut * 0.96, fy + Math.sin(a1) * rOut],
          [fx + Math.cos(a1) * rIn * 0.96, fy + Math.sin(a1) * rIn]
        ], (x, y) => {
          const coil = Math.sin(((x - fx) * 0.7 + (y - fy) * 0.7 + f * 0.7) * 1.9) * 0.18;
          const lum = 0.56 - (y - fy) / 22 * 0.35 + coil;
          return tone(RED, lum);
        });
      }
      // 枠外周の面取りハイライト
      for (let i = 0; i < 6; i++) {
        const a = outer[i], b = outer[(i + 1) % 6];
        seg(a[0], a[1], b[0], b[1], (a[1] + b[1]) / 2 < fy ? C.W4 : C.W1);
      }
      // 中央ハブの丸い木座と真鍮留め鋲
      oval(fx, fy, 5.2, 5.2, (x, y, u, v) => tone(WOOD, 0.55 - 0.35 * v - 0.25 * u));
      oval(fx, fy, 2.2, 2.2, C.G1);
      px(fx - 1, fy - 1, C.G3);
    }, C.K);

    // 5. くるくる回る赤い持ち手ノブ
    const handleAng = rot + 0.3;
    const hx = fx + Math.cos(handleAng) * 13.5;
    const hy = fy + Math.sin(handleAng) * 13.5;
    part(() => {
      // 木製の短い軸
      seg(hx, hy, hx - 4, hy + 4, C.W2, 2);
      // 持ちやすい丸い赤塗りの握り玉
      oval(hx - 4, hy + 4, 3.8, 3.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return tone(RED, 0.18 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z));
      });
      px(hx - 5, hy + 2, C.R5);
    }, C.K);

    // 6. 張り詰めた糸先の小さなきらめき（黒縁なし）
    const tw = (f + 12) % 48;
    if (tw < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][tw];
      if (r > 0) {
        px(59, 10 + twang, C.G3);
        for (let k = 1; k <= r; k++) {
          px(59 - k, 10 + twang, C.G3); px(59 + k, 10 + twang, C.G3);
          px(59, 10 + twang - k, C.G3); px(59, 10 + twang + k, C.G3);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kite_reel_spool_play_16bit;
},
function(){
const fig_milk_smoothie_jar_16bit = (() => {
  // 果肉がマーブルのイチジクミルク 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 透明ガラス瓶（涼やかな水色リム）
    G0: "#4c6684", G1: "#7d9cb8", G2: "#b6d2e6", G3: "#e4f4fc", G4: "#ffffff",
    // 乳白色のミルク
    M0: "#b8a8b6", M1: "#dbd0d6", M2: "#f2ecea", M3: "#fffdf9",
    // 紫紅色のイチジク果肉層（マーブル）
    F0: "#3e1028", F1: "#6e1c42", F2: "#a42e5c", F3: "#d45074", F4: "#f2889c", F5: "#ffc4cc",
    // プチプチ種粒
    E0: "#ffd884", E1: "#fff6cc",
    // 赤いストロー
    S0: "#781426", S1: "#b82432", S2: "#e84644", S3: "#ff8678", S4: "#fff2ee",
    // 縁のイチジク皮（緑紫）
    P0: "#3a223c", P1: "#683c5c", P2: "#98647c"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
      px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, (y - cy) / ry) : fn;
        px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, fn, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const c = typeof fn === "function" ? fn(x, y, t) : fn;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(r, v) {
    return r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];
  }

  const MILK = [C.M0, C.M1, C.M2, C.M3];
  const FIG = [C.F0, C.F1, C.F2, C.F3, C.F4];

  function star(x, y, r) {
    if (r <= 0) return;
    px(x, y, C.G4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.F5 : C.G4;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 32;
    const slosh = Math.sin(ph * 2) * 1.6;
    const gleamX = cx - 14 + ((f % 48) / 48) * 30;

    // 1. 赤いストロー（瓶の口から斜め上へ元気に伸びる）
    const strawTopX = 48 + Math.round(Math.sin(ph * 2) * 0.6);
    const strawTopY = 7;
    part(() => {
      seg(cx + 3, 29, strawTopX, strawTopY, (x, y, t) => {
        const stripe = Math.floor(t * 9) % 2 === 0;
        const dx = x - (cx + 3 + (strawTopX - (cx + 3)) * t);
        if (stripe && dx < 1) return C.S3;
        return dx < 0 ? C.S2 : C.S1;
      }, 4);
      // 飲み口の楕円穴
      oval(strawTopX + 1, strawTopY + 1, 2.2, 1.3, C.S0);
      // ストロー光沢筋
      seg(cx + 3, 28, strawTopX, strawTopY + 1, C.S4);
    }, C.K);

    // 2. 広口の透明ガラス瓶とマーブル果肉スムージー
    part(() => {
      // ガラス瓶の外ボディ（丸みある広口ジャー）
      oval(cx, 54, 15.5, 5.2, C.G1);
      rect(cx - 16, 28, 33, 27, (x, y, i, j) => {
        const u = (x - cx) / 16;
        return Math.abs(u) > 0.88 ? C.G2 : C.G1;
      });
      // 肩の絞り
      poly([
        [cx - 16, 28],
        [cx + 16, 28],
        [cx + 13, 22],
        [cx - 13, 22]
      ], (x) => Math.abs(x - cx) > 12 ? C.G2 : C.G1);

      // 中身のマーブル・イチジクミルク（液体がぷるんと波打つ）
      const surfBase = 30;
      for (let y = surfBase - 3; y <= 56; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          const u = (x - cx) / 14;
          if (y > 53 && u * u + ((y - 53) / 3.8) ** 2 > 1.0) continue;
          const surfY = surfBase + Math.sin(u * 2.5 + ph * 2) * slosh * 0.7;
          if (y < surfY) continue;
          const t = (y - surfBase) / 26;
          // 紫紅色のイチジク層と乳白色ミルクのリッチなマーブル模様
          const waveA = Math.sin(u * 2.6 + t * 7.2 + Math.sin(ph) * 0.55) * 0.35;
          const waveB = Math.cos(u * 3.1 - t * 5.8 + Math.cos(ph) * 0.35) * 0.25;
          const marble = waveA + waveB;
          const isFig = (t > 0.64 + waveA * 0.26) || (t > 0.22 && t < 0.58 && marble > 0.04) || (t > 0.34 && t < 0.48 && u > -0.15);
          const isBlush = !isFig && (marble > -0.16 && t > 0.14);
          if (isFig) {
            const lum = 0.72 - t * 0.32 - Math.abs(u) * 0.22 + (u < -0.25 && u > -0.7 ? 0.18 : 0);
            let col = tone(FIG, lum);
            if (Math.abs(x - gleamX) <= 1.2 && t > 0.2 && t < 0.88) col = C.F5;
            px(x, y, col);
          } else if (isBlush) {
            px(x, y, C.F5);
          } else {
            const lum = 0.9 - Math.abs(u) * 0.28 - t * 0.22;
            px(x, y, tone(MILK, lum));
          }
        }
      }

      // プチプチしたイチジクの種粒（下層・中層）
      const seeds = [[-9, 49], [-4, 52], [3, 50], [9, 48], [-6, 39], [6, 38], [0, 54], [-10, 44], [11, 52]];
      for (const [sx, sy] of seeds) {
        px(cx + sx, sy, C.E0);
      }
      px(cx - 4, 52, C.E1);
      px(cx + 3, 50, C.E1);

      // ぷるんと揺れる液体の上面（ミルク面とストロー入り）
      oval(cx, surfBase + Math.round(slosh * 0.35), 14, 3.2, (x, y, u, v) => {
        if (Math.abs(u + 0.15) < 0.32 && v > -0.2) return C.F4;
        return tone(MILK, 0.92 - v * 0.25 - Math.abs(u) * 0.18);
      });
      // 液体内に浸かった赤いストローのうっすら透過
      seg(cx + 3, 29, cx + 1, 33, C.S3, 2);

      // ガラス瓶の厚底と透明ハイライト
      oval(cx, 56, 15.0, 3.4, (x, y, u, v) => v > 0.1 ? C.G0 : (Math.abs(u) < 0.5 ? C.G3 : C.G2));
      seg(cx - 13, 30, cx - 13, 52, C.G4, 2);
      seg(cx - 10, 32, cx - 10, 46, C.G3);
      seg(cx + 12, 31, cx + 12, 51, C.G2);

      // 広口ガラス瓶のねじ口リム（上端の厚縁）
      rect(cx - 14, 19, 29, 5, (x, y, i, j) => {
        if (j === 2) return C.G1; // ねじ溝
        return i < 5 ? C.G4 : (i > 22 ? C.G1 : C.G2);
      });
      oval(cx, 20, 14.5, 3.2, (x, y, u, v) => Math.abs(v) > 0.45 ? C.G3 : C.G1);
      // 縁の開口内（ストローが通る暗奥）
      oval(cx, 20, 11.8, 2.0, C.G0);
    }, C.K);

    // 3. 左縁にちょこんと乗せた生イチジクの半切り（ひと目でイチジクとわかる！）
    const fx = 19, fy = 22 + Math.round(Math.sin(ph) * 0.4);
    part(() => {
      oval(fx, fy, 7.2, 6.2, (x, y, u, v) => {
        const d = Math.sqrt(u * u + v * v);
        if (d > 0.78) return v < 0 ? C.P2 : C.P0;
        if (d > 0.62) return C.M2;
        return tone(FIG, 0.9 - d * 0.55);
      });
      px(fx - 2, fy - 1, C.E1);
      px(fx + 1, fy + 1, C.E0);
      px(fx + 2, fy - 1, C.E0);
      px(fx - 1, fy + 2, C.E1);
    }, C.K);

    // 4. ストローを縁の後ろに隠れないよう口元だけ再描画
    seg(cx + 3, 21, cx + 6, 17, (x, y, t) => Math.floor(t * 2) === 0 ? C.S3 : C.S2, 3);

    // 5. 果肉層・ガラス瓶のきらめき星
    const t1 = (f + 4) % 48;
    if (t1 < 10) star(cx - 12, 37, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t1]);
    const t2 = (f + 26) % 48;
    if (t2 < 8) star(cx + 9, 49, [0, 1, 2, 2, 1, 0, 0, 0][t2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fig_milk_smoothie_jar_16bit;
},
function(){
const lotus_pond_morning_mist_16bit = (() => {
  // 朝霧の蓮池に咲く桃色の大輪 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    // 池の枠・苔むした岸辺
    S0: "#1e2a28", S1: "#30483e", S2: "#486a52", S3: "#6b9464",
    // 静かな朝の水面
    W0: "#142a42", W1: "#1e4260", W2: "#2c6482", W3: "#4890aa", W4: "#88c2d4", W5: "#f0d4dc",
    // 大きな緑の蓮の丸葉
    G0: "#143828", G1: "#225a34", G2: "#368040", G3: "#5ba84e", G4: "#8cce64", G5: "#c8ee8e",
    // 桃色の蓮の花弁
    P0: "#68183e", P1: "#a63060", P2: "#d85884", P3: "#f488aa", P4: "#ffc2d6", P5: "#fff0f4",
    // 花芯の黄金
    Y0: "#b87414", Y1: "#f0b82c", Y2: "#fff298",
    // 朝霧の白と露の輝き
    M0: "#b4cad8", M1: "#d8e8f2", M2: "#eff7fc", M3: "#ffffff"
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function clipInside(x, y) {
    // 角丸の蓮池ビネット枠の内側か判定 (x:6..61, y:8..59)
    const cx0 = 7, cx1 = 60, cy0 = 9, cy1 = 58, r = 9;
    const dx = Math.max(cx0 + r - x, x - (cx1 - r), 0);
    const dy = Math.max(cy0 + r - y, y - (cy1 - r), 0);
    return x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1 && (dx * dx + dy * dy <= r * r + 0.5);
  }
  function cpx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!clipInside(x, y) || !c) return;
    px(x, y, c);
  }
  function pad(cx, cy, rx, ry, notchAng, bob) {
    const y0 = cy + bob;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(y0 - b); y <= Math.ceil(y0 + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        if (!clipInside(x, y)) continue;
        const u = (x - cx) / rx, v = (y - y0) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // 葉の切り込み（V字ノッチ）
        let ang = Math.atan2(v, u) - notchAng;
        while (ang > Math.PI) ang -= Math.PI * 2;
        while (ang < -Math.PI) ang += Math.PI * 2;
        if (Math.abs(ang) < 0.28) continue;
        // 縁取り・葉脈
        if (d2 > 0.86) { cpx(x, y, v < 0 ? C.G4 : C.G0); continue; }
        const vein = Math.abs(Math.sin(ang * 4.5)) < 0.08 && d2 < 0.72;
        if (vein) { cpx(x, y, C.G4); continue; }
        const lum = 0.65 - v * 0.38 - Math.sqrt(d2) * 0.16;
        const ramp = [C.G1, C.G2, C.G3, C.G4];
        cpx(x, y, ramp[Math.max(0, Math.min(3, Math.floor(lum * 4)))]);
      }
    }
    // 葉の中心点
    cpx(cx, y0, C.G5);
  }
  function lotus(cx, cy, scale, bob) {
    const y0 = cy + bob;
    const layers = [
      { n: 7, r: 9.5 * scale, w: 4.0 * scale, col: C.P1, hi: C.P2, off: 0.2 },
      { n: 6, r: 7.4 * scale, w: 3.4 * scale, col: C.P2, hi: C.P4, off: 0.6 },
      { n: 5, r: 4.8 * scale, w: 2.6 * scale, col: C.P3, hi: C.P5, off: 0.1 }
    ];
    for (const ly of layers) {
      for (let i = 0; i < ly.n; i++) {
        const a = ly.off + i / ly.n * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pxEnd = cx + ca * ly.r;
        const pyEnd = y0 + sa * ly.r * 0.66;
        for (let t = 0; t <= 8; t++) {
          const k = t / 8;
          const x = cx + (pxEnd - cx) * k;
          const y = y0 + (pyEnd - y0) * k;
          const w = Math.sin(k * Math.PI) * ly.w * 0.55;
          for (let s = -w; s <= w; s++) {
            const xx = x - sa * s, yy = y + ca * s * 0.66;
            const col = k > 0.72 ? ly.hi : (k < 0.28 ? C.P0 : ly.col);
            cpx(xx, yy, col);
          }
        }
      }
    }
    // 黄金の花芯
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j <= 4 * scale * scale) {
        cpx(cx + i, y0 + j, j < 0 ? C.Y2 : C.Y1);
      }
    }
    cpx(cx, y0, C.Y2);
  }
  function mistRibbon(xStart, yBase, w, h, f) {
    for (let i = 0; i < w; i++) {
      const t = i / w;
      const arch = Math.sin(t * Math.PI);
      const thick = Math.max(0, Math.round(arch * h + Math.sin(i * 0.45 + f * 0.2) * 0.9));
      const x = xStart + i;
      for (let j = 0; j < thick; j++) {
        const y = yBase + j - Math.floor(thick / 2);
        const col = j === 0 ? C.M3 : (j < thick - 1 ? C.M2 : C.M1);
        cpx(x, y, col);
      }
    }
  }
  function dew(x, y, f, phase) {
    const t = (f + phase) % 48;
    cpx(x, y, C.M2);
    cpx(x, y + 1, C.W3);
    if (t < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t];
      cpx(x, y, C.M3);
      for (let k = 1; k <= r; k++) {
        cpx(x - k, y, C.M3); cpx(x + k, y, C.M3);
        cpx(x, y - k, C.M3); cpx(x, y + k, C.M3);
      }
    }
  }
  function part(draw, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob1 = Math.round(Math.sin(ph) * 0.7);
    const bob2 = Math.round(Math.sin(ph + 1.8) * 0.7);

    // 1. 角丸ビネット型の静かな朝霧の池と水面反射
    part(() => {
      for (let y = 8; y <= 59; y++) {
        for (let x = 6; x <= 61; x++) {
          if (!clipInside(x, y)) continue;
          // 岸に近い所は濃い影＋苔緑の縁
          const edgeDist = Math.min(x - 7, 60 - x, y - 9, 58 - y);
          if (edgeDist === 0) { px(x, y, y < 30 ? C.S3 : C.S0); continue; }
          if (edgeDist === 1) { px(x, y, y < 30 ? C.S2 : C.S1); continue; }
          // 静かな朝の水面グラデーション
          const t = (y - 9) / 48;
          const rip = Math.sin(y * 0.75 + x * 0.14 + ph) * 0.5;
          let col = t < 0.25 ? C.W2 : (t < 0.65 ? C.W1 : C.W0);
          if (rip > 0.38 && (x + Math.floor(f / 4)) % 11 < 4) {
            col = t < 0.35 ? C.W5 : C.W3;
          }
          px(x, y, col);
        }
      }

      // 2. 水面を埋め尽くす大きな緑の蓮の丸葉
      pad(18, 22, 11.5, 7.6, 0.8, bob2);
      pad(48, 22, 10.5, 7.0, 2.4, bob1);
      pad(18, 49, 12.2, 8.2, -0.7, bob1);
      pad(48, 48, 12.0, 7.8, -2.1, bob2);
      pad(33, 39, 13.0, 8.6, 1.4, bob1);
      pad(34, 17, 9.6, 6.4, 2.8, bob2);
      pad(11, 36, 7.5, 5.8, 0.2, bob2);
      pad(56, 35, 8.0, 5.8, 3.0, bob1);

      // 3. 後ろを静かに漂う白い朝霧（奥レイヤー）
      const m1 = -8 + Math.round(((f * 1.1) % 72));
      mistRibbon(m1, 20, 22, 4, f);
      mistRibbon(m1 - 44, 25, 20, 3, f);

      // 4. 点在する桃色の蓮の花（奥に小花、手前に大輪！）
      lotus(49, 20, 0.78, bob2);
      lotus(47, 46, 0.82, bob1);
      lotus(28, 34, 1.18, bob1);

      // 5. 手前を静かに漂う白い朝霧（帯状にゆっくり流す）
      const m2 = 60 - Math.round((((f + 16) * 0.9) % 76));
      mistRibbon(m2, 45, 26, 4, f);
      mistRibbon(m2 + 38, 16, 18, 3, f);

      // 6. 大きな葉の上できらりと光る朝露
      dew(17, 48, f, 4);
      dew(39, 41, f, 20);
      dew(18, 22, f, 34);
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lotus_pond_morning_mist_16bit;
}
]);
