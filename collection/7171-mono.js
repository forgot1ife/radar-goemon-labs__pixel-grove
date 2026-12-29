window.pixelBatch("7171-mono",[
function(){
const pyrite_sun_mineral_disc_mono = (() => {
  // 放射状に輝く黄鉄鉱の太陽円盤　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      const c = Math.max(1, Math.floor(r * 0.34));
      for (let j = -c; j <= c; j++) {
        for (let i = -c; i <= c; i++) {
          if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
        }
      }
    }, 1);
  }

  const cx = 78, cy = 79;
  const rx = 56, ry = 48;
  const RAYS = 44;
  const rayLens = [];
  for (let i = 0; i < RAYS; i++) {
    const s = Math.sin(i * 19.317 + 1.2) * 43758.5453;
    rayLens.push(0.84 + (s - Math.floor(s)) * 0.24);
  }

  // 静的な頁岩母岩と円盤影を事前生成
  const staticBg = new Uint32Array(N * N);
  cur = staticBg;
  const shaleRock = [
    [16, 70], [21, 41], [38, 22], [60, 24], [83, 16], [112, 24],
    [131, 41], [140, 66], [137, 98], [123, 121], [100, 136], [76, 133],
    [52, 138], [30, 126], [17, 100]
  ];
  part(() => {
    poly(shaleRock, (x, y) => {
      const u = (x - cx) / 62, v = (y - cy) / 60;
      const ledge = Math.sin(x * 0.14 + y * 0.22) * 0.14;
      const strata = ((y + Math.round(x * 0.25)) % 9 === 0) ? 0.28 : 0;
      const l = 0.24 - 0.30 * u - 0.34 * v + ledge;
      const d = Math.max(0.08, Math.min(0.95, 0.72 - l + strata));
      const hLine = ((x + y * 2) % 6 === 0) && d > 0.32;
      const cross = ((x * 2 - y) % 9 === 0) && d > 0.62;
      if (d > 0.86 || hLine || cross) return K;
      return bayer(x, y) < d * 0.7 ? K : W;
    });
    line(23, 44, 52, 24, W, 2);
    line(84, 19, 113, 27, W, 2);
    line(20, 95, 38, 123, K, 2);
    line(106, 128, 132, 99, K, 2);
    line(125, 45, 135, 68, W, 1);
    line(56, 133, 76, 129, K, 2);
  }, 3);
  part(() => {
    for (let y = cy + 2; y <= cy + ry + 11; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 1), v = (y - (cy + 8)) / (ry - 2);
        if (u * u + v * v <= 1) {
          px(x, y, u > 0.25 || y > cy + 36 ? K : ((x - y) % 4 === 0 ? W : K));
        }
      }
    }
  }, 2);
  // staticBg に main をコピーしてから円盤輪郭を先に焼き付ける
  staticBg.set(main);
  main.fill(0);
  cur = main;

  // 太陽円盤の幾何情報を1次元配列にキャッシュ（描画を超高速化）
  const dIdx = [];
  const dAng = [];
  const dBase = [];
  const dSharp = [];
  const dType = []; // 0 normal, 1 groove, 2 ring, 3 core
  const dBay = [];
  const dNx = [];
  const dNy = [];
  const discMask = new Uint8Array(N * N);

  const yMin = cy - ry - 9, yMax = cy + ry + 9;
  const xMin = cx - rx - 9, xMax = cx + rx + 9;
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const dx = x - cx, dy = (y - cy) * (rx / ry);
      const dist = Math.hypot(dx, dy);
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      const idxF = (ang / (Math.PI * 2)) * RAYS;
      const i0 = Math.floor(idxF) % RAYS;
      const frac = idxF - Math.floor(idxF);
      const spike = 1 - Math.abs(frac - 0.5) * 2;
      const maxR = rx * (0.85 + 0.16 * rayLens[i0] * (0.4 + 0.6 * spike));
      if (dist > maxR) continue;
      const idx = y * N + x;
      discMask[idx] = 1;
      const rib = Math.cos(ang * RAYS * 0.5);
      const rn = dist / rx;
      const nx = dx / rx, ny = dy / rx;
      const dome = Math.sqrt(Math.max(0, 1 - rn * rn));
      const baseLight = 0.44 - 0.24 * nx - 0.28 * ny + 0.16 * dome + rib * 0.26 * (rn > 0.16 ? 1 : 0.3) - (rn > 0.88 ? 0.16 : 0);
      dIdx.push(idx);
      dAng.push(ang);
      dBase.push(baseLight);
      dSharp.push(0.42 + 0.52 * Math.pow(Math.max(0, rib), 2));
      dType.push(rn < 0.18 ? 3 : rn <= 0.23 ? 2 : (rn > 0.2 && rib < -0.58) ? 1 : 0);
      dBay.push(bayer(x, y));
      dNx.push(nx);
      dNy.push(ny);
    }
  }
  // 外輪郭3pxを静的焼き付け
  for (let y = yMin - 3; y <= yMax + 3; y++) {
    for (let x = xMin - 3; x <= xMax + 3; x++) {
      const i = y * N + x;
      if (discMask[i]) continue;
      for (let k = 1; k <= 3; k++) {
        if (discMask[i - k] || discMask[i + k] || discMask[i - k * N] || discMask[i + k * N]) {
          staticBg[i] = K;
          break;
        }
      }
    }
  }

  const glints = [
    [0, cx + 45, cy - 4], [6, cx + 29, cy + 31], [12, cx - 5, cy + 40],
    [18, cx - 42, cy + 23], [24, cx - 49, cy - 7], [30, cx - 28, cy - 35],
    [36, cx + 8, cy - 41], [42, cx + 40, cy - 26]
  ];

  function scene(f) {
    const sweep = (f / 48) * Math.PI * 2;
    main.set(staticBg);
    cur = main;

    for (let p = 0; p < dIdx.length; p++) {
      const idx = dIdx[p];
      const ang = dAng[p];
      const c = Math.cos(ang - sweep);
      const b1 = c > 0 ? Math.pow(c, 9) : 0;
      const b2 = c < 0 ? Math.pow(-c, 12) * 0.85 : 0;
      const beam = b1 > b2 ? b1 : b2;
      const tp = dType[p];
      const by = dBay[p];
      if (tp === 1) {
        main[idx] = beam > 0.65 && by > 0.5 ? W : K;
      } else if (tp === 2) {
        main[idx] = by < 0.78 ? K : W;
      } else if (tp === 3) {
        const cl = 0.72 - 0.35 * dNx[p] - 0.35 * dNy[p] + Math.sin(sweep * 2) * 0.08;
        main[idx] = cl > 0.52 || by > 0.82 - cl * 0.7 ? W : K;
      } else {
        const lum = dBase[p] + beam * dSharp[p];
        main[idx] = lum > 0.82 ? W : lum < 0.24 ? K : by < (1 - lum) * 0.92 ? K : W;
      }
    }

    for (let i = 0; i < RAYS; i++) {
      const ang = ((i + 0.5) / RAYS) * Math.PI * 2;
      const c = Math.cos(ang - sweep);
      const hit = Math.max(c > 0 ? Math.pow(c, 12) : 0, c < 0 ? Math.pow(-c, 15) : 0);
      const rMax = rx * (0.85 + 0.15 * rayLens[i]);
      if (hit > 0.42) {
        const r0 = 11 + (1 - hit) * 8;
        line(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * (ry / rx),
             cx + Math.cos(ang) * rMax, cy + Math.sin(ang) * rMax * (ry / rx),
             W, hit > 0.75 ? 2 : 1);
      } else if (i % 2 === 1) {
        line(cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12 * (ry / rx),
             cx + Math.cos(ang) * (rMax - 3), cy + Math.sin(ang) * (rMax - 3) * (ry / rx),
             K, 1);
      }
    }
    oval(cx - 4, cy - 3, 4.5, 3.2, W);

    for (const [at, gx, gy] of glints) {
      const t = (f - at + 48) % 48;
      if (t < 9) {
        const r = [0, 3, 6, 8, 8, 6, 4, 2, 0][t];
        if (r >= 2) star(gx, gy, r);
      }
    }
    const ct1 = (f - 15 + 48) % 48;
    if (ct1 < 7) star(cx - 5, cy - 3, [0, 3, 5, 6, 4, 2, 0][ct1]);
    const ct2 = (f - 39 + 48) % 48;
    if (ct2 < 7) star(cx + 6, cy + 3, [0, 3, 5, 5, 3, 2, 0][ct2]);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_sun_mineral_disc_mono;
},
function(){
const electric_desk_mug_warmer_mono = (() => {
  // 飲み物を保つ卓上カップ保温器　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const mist = [];

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function addSteam(baseX, baseY, height, f, seed) {
    for (let k = 0; k < height; k++) {
      const cyc = ((k - Math.floor(f * 1.1) + seed * 9) % 24 + 24) % 24;
      if (cyc >= 16) continue;
      const sx = Math.round(baseX + Math.sin(k * 0.19 - f * Math.PI / 12 + seed * 2.1) * 4.5);
      const sy = Math.round(baseY - k);
      const w = k < height - 6 ? 2 : 1;
      for (let dx = -w + 1; dx <= w - 1; dx++) mist.push([sx + dx, sy]);
    }
  }

  // 静的な本体（コード・木目コースター・マグ持ち手・マグ胴・飲み口）を初期化時に1度だけ焼き込み
  const wx = 73, wy = 111, wrx = 57, wry = 22;
  const mx = 73, yTop = 55, yBot = 106, mrx = 29.5;
  part(() => {
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const cx = 117 + u * 24;
      const cy = 115 + Math.sin(u * Math.PI * 0.92) * 8;
      oval(cx, cy, 3.0, 3.0, (x, y) => y < cy - 0.8 ? W : K);
    }
  }, 3);
  part(() => {
    for (let dy = 14; dy >= 0; dy--) {
      oval(wx, wy + dy, wrx, wry, (x, y) => {
        const u = (x - wx) / wrx;
        const grain = Math.sin(x * 0.18 + dy * 0.28) > 0.72 ? 0.25 : 0;
        const hatch = (x + dy) % 5 === 0 && u > -0.2;
        const shade = 0.26 + Math.max(0, u + 0.25) * 0.42 + dy * 0.025 + grain;
        if (hatch || shade > 0.76) return K;
        return bayer(x, y) < shade ? K : W;
      });
    }
    oval(wx, wy, wrx, wry, (x, y) => {
      const u = (x - wx) / wrx, v = (y - wy) / wry;
      const wave = Math.sin(y * 0.45 + Math.sin(x * 0.09) * 2.2);
      if (Math.abs(wave) > 0.88) return K;
      return bayer(x, y) < 0.16 + (u + 0.35) * 0.18 + (v + 0.35) * 0.12 ? K : W;
    });
    oval(wx, wy - 1, 47.5, 17.5, (x, y) => {
      const u = (x - wx) / 47.5, v = (y - (wy - 1)) / 17.5;
      const r = Math.hypot(u, v);
      if (r > 0.62) return K;
      return (x - y) % 13 === 0 ? W : K;
    });
  }, 3);
  part(() => {
    for (let i = 0; i <= 56; i++) {
      const a = -Math.PI * 0.48 + (i / 56) * Math.PI * 0.96;
      const hx = 96 + Math.cos(a) * 19.5;
      const hy = 80 + Math.sin(a) * 18.5;
      oval(hx, hy, 5.4, 4.9, (x, y) => {
        const inner = (x - hx) * 0.12 + (y - hy) * 0.18;
        if (inner < -0.25) return W;
        if (inner > 0.25) return K;
        return bayer(x, y) < 0.52 ? K : W;
      });
    }
    for (let i = 4; i <= 22; i++) {
      const a = -Math.PI * 0.46 + (i / 56) * Math.PI * 0.96;
      line(96 + Math.cos(a) * 20.5, 78.5 + Math.sin(a) * 18.0, 96 + Math.cos(a) * 21.2, 79.0 + Math.sin(a) * 18.4, W, 1);
    }
  }, 3);
  part(() => {
    for (let y = yBot; y >= yTop; y--) {
      const hr = (y - yTop) / (yBot - yTop);
      const w = mrx * (1 - Math.pow(hr, 4) * 0.08);
      const ry = 10.5 + hr * 1.4;
      oval(mx, y, w, ry, (x, y0) => {
        const u = (x - mx) / w;
        if (u > -0.68 && u < -0.34 && hr > 0.14 && hr < 0.88) return W;
        if (u > 0.62 && u < 0.72 && hr > 0.18 && hr < 0.82 && y0 % 3 !== 0) return W;
        const shade = 0.34 + (u + 0.3) * 0.45 + hr * 0.18;
        if (shade > 0.76) return K;
        if (shade > 0.52 && (x + y0) % 3 === 0) return K;
        return bayer(x, y0) < shade ? K : W;
      });
    }
    for (let x = mx - 28; x <= mx + 28; x++) {
      const u = (x - mx) / mrx;
      if (Math.abs(u) > 0.96) continue;
      const yy = Math.round(73 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      px(x, yy, u < -0.25 ? K : W);
      px(x, yy + 1, K);
    }
    for (let y = 66; y <= 99; y++) {
      rect(54, y, 5, 1, W);
      if (y < 93) px(61, y, y % 2 === 0 ? W : K);
    }
    oval(mx, yTop, mrx + 1.0, 11.6, (x, y) => {
      const u = (x - mx) / mrx, v = (y - yTop) / 11.6;
      return bayer(x, y) < 0.1 + Math.max(0, u * 0.18 + v * 0.12) ? K : W;
    });
    oval(mx, yTop + 0.8, mrx - 5.2, 8.2, (x, y) => {
      const v = (y - yTop) / 8.2;
      return bayer(x, y) < 0.82 - v * 0.35 ? K : W;
    });
    for (let x = 52; x <= 93; x++) {
      const u = (x - mx) / mrx;
      px(x, Math.round(yTop + Math.sqrt(Math.max(0, 1 - u * u)) * 10.6), W);
    }
  }, 3);
  baseBuf.set(main);

  // 動的領域の画素リスト（加熱リング・液面）
  const ringPts = [];
  for (let y = wy - 19; y <= wy + 17; y++) {
    for (let x = wx - 47; x <= wx + 47; x++) {
      const u = (x - wx) / 47.5, v = (y - (wy - 1)) / 17.5;
      const r = Math.hypot(u, v);
      if (r > 0.68 && r <= 0.94) {
        // マグの下に隠れる上半分はスキップ
        if (y < 109 && Math.abs(x - mx) < 28) continue;
        ringPts.push([y * N + x, r, Math.atan2(v, u), bayer(x, y)]);
      }
    }
  }
  const liqPts = [];
  const ly = yTop + 2.8, lrx = mrx - 6.0, lry = 6.6;
  for (let y = Math.ceil(ly - lry); y <= Math.floor(ly + lry); y++) {
    for (let x = Math.ceil(mx - lrx); x <= Math.floor(mx + lrx); x++) {
      const u = (x - mx) / lrx, v = (y - ly) / lry;
      const r = Math.hypot(u, v);
      if (r <= 1.0) liqPts.push([y * N + x, r, v, bayer(x, y)]);
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t));
    main.set(baseBuf);
    cur = main;

    // 脈動する加熱リング
    for (let p = 0; p < ringPts.length; p++) {
      const [idx, r, ang, by] = ringPts[p];
      const rp = glow * 0.62 + 0.35 + Math.sin(t + ang * 3) * 0.12;
      if (r > 0.74 && r < 0.88) {
        main[idx] = rp > 0.68 ? W : by < (1 - rp) * 0.75 ? K : W;
      } else {
        main[idx] = Math.round(ang * 14) % 2 === 0 && glow > 0.6 ? W : K;
      }
    }

    // 電源ランプ
    oval(wx, wy + 25, 3.8, 2.8, glow > 0.5 ? W : K);
    if (glow > 0.5) {
      oval(wx, wy + 25, 1.8, 1.2, W);
      px(wx - 4, wy + 25, W); px(wx + 4, wy + 25, W);
    }
    px(wx - 1, wy + 24, W);

    // 温かい飲み物の液面リップル
    for (let p = 0; p < liqPts.length; p++) {
      const [idx, r, v, by] = liqPts[p];
      const rip = Math.sin(r * 13 - t * 2);
      main[idx] = rip > 0.72 && r < 0.88 ? W : by < 0.72 + v * 0.16 ? K : W;
    }
    line(56, 56, 65, 54, W, 2);
    px(54, 57, W);

    // 穏やかに昇る湯気
    addSteam(61, 47, 26, f, 0);
    addSteam(74, 45, 31, f, 1);
    addSteam(88, 47, 25, f, 2);
  }

  return function(frame = 0) {
    mist.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (const [sx, sy] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = sx + dx, ny = sy + dy;
        if (nx >= 4 && ny >= 4 && nx <= N - 5 && ny <= N - 5 && !main[ny * N + nx]) main[ny * N + nx] = K;
      }
    }
    for (const [sx, sy] of mist) {
      if (sx >= 4 && sy >= 4 && sx <= N - 5 && sy <= N - 5) main[sy * N + sx] = W;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_desk_mug_warmer_mono;
},
function(){
const drag_reorder_cards_ui_mono = (() => {
  // カード順序を入れ替える二段札UI　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function roundRect(x, y, w, h, r, fn) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy <= r * r) {
          px(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function easeInOut(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      const c = Math.max(1, Math.floor(r * 0.35));
      rect(cx - c, cy - c, c * 2 + 1, c * 2 + 1, W);
    }, 1);
  }

  function drawCard(x, y, isDark, lift) {
    const w = 90, h = 40, r = 9;
    // 浮き上がり時の斜線網点ドロップシャドウ
    const sx = x + Math.round(2 + lift * 3);
    const sy = y + Math.round(4 + lift * 5);
    roundRect(sx, sy, w, h, r, (i, j) => ((i + j) % 3 === 0 || bayer(i, j) < 0.55) ? K : W);
    // 影の外縁を軽く締める
    part(() => {
      // 下端立体ベベル（濃インク帯）
      roundRect(x, y + 4, w, h, r, isDark ? K : (i, j) => ((i + j) % 2 === 0 ? K : W));
      // 本体面
      if (isDark) {
        roundRect(x, y, w, h - 2, r, (i, j) => {
          if (j <= 2) return W;
          if (j >= h - 5) return K;
          // 濃い版画トーン＋右上光抜け
          const grad = 0.66 + (j / h) * 0.24;
          if (((i * 2 - j) % 14 === 0) && j < 18) return W;
          return bayer(i, j) < grad ? K : W;
        });
        // 左上ツヤ線
        rect(x + 9, y + 4, w - 26, 2, W);
        // ドラッグ用6点グリップ（白抜け）
        for (let gy = 0; gy < 3; gy++) {
          rect(x + 9, y + 9 + gy * 9, 4, 4, W);
          rect(x + 16, y + 9 + gy * 9, 4, 4, W);
        }
        // 白いアイコン枠＋中抜きの黒ひし形
        roundRect(x + 26, y + 9, 18, 18, 4, W);
        for (let dy = -5; dy <= 5; dy++) {
          const hw = 5 - Math.abs(dy);
          rect(x + 35 - hw, y + 18 + dy, hw * 2 + 1, 1, K);
        }
        px(x + 35, y + 18, W);
        // 文字なしの見出しバー2本（白）
        roundRect(x + 50, y + 11, 26, 6, 2, W);
        roundRect(x + 50, y + 22, 19, 5, 2, (i, j) => bayer(i, j) < 0.22 ? K : W);
        // 右端ステータスドット
        roundRect(x + 80, y + 15, 4, 7, 1, W);
      } else {
        roundRect(x, y, w, h - 2, r, (i, j) => {
          if (j >= h - 5) return bayer(i, j) < 0.45 ? K : W;
          return bayer(i, j) < 0.06 + (j / h) * 0.08 ? K : W;
        });
        // ドラッグ用6点グリップ（黒）
        for (let gy = 0; gy < 3; gy++) {
          rect(x + 9, y + 9 + gy * 9, 4, 4, K);
          rect(x + 16, y + 9 + gy * 9, 4, 4, K);
        }
        // ハッチング＋黒枠のアイコン四角
        roundRect(x + 26, y + 9, 18, 18, 4, K);
        roundRect(x + 28, y + 11, 14, 14, 2, (i, j) => ((i + j) % 4 === 0 ? K : W));
        rect(x + 32, y + 15, 6, 6, K);
        rect(x + 33, y + 16, 2, 2, W);
        // 文字なしの見出しバー2本（黒＋ハッチ）
        roundRect(x + 50, y + 11, 26, 6, 2, K);
        roundRect(x + 50, y + 22, 19, 5, 2, (i, j) => bayer(i, j) < 0.5 ? K : W);
        // 右端ステータスドット
        roundRect(x + 80, y + 15, 4, 7, 1, K);
        px(x + 81, y + 16, W);
      }
    }, 3);
  }

  function drawArcArrow(cx, cy, dir, active) {
    part(() => {
      const len = active ? 22 : 16;
      const y0 = cy - dir * len * 0.5;
      const y1 = cy + dir * len * 0.5;
      line(cx, y0, cx, y1, active ? K : W, 3);
      if (!active) line(cx, y0, cx, y1, K, 1);
      // 矢じり
      for (let k = -6; k <= 6; k++) {
        line(cx + k, y1 - dir * Math.abs(k), cx + k, y1 - dir * (Math.abs(k) - 2), W, 1);
      }
      line(cx - 6, y1 - dir * 6, cx, y1, K, 2);
      line(cx + 6, y1 - dir * 6, cx, y1, K, 2);
    }, 2);
  }

  function scene(f) {
    const topY = 28, botY = 82, baseX = 33;

    // 背後を繋ぐ縦のガイド点線レール
    for (let y = 36; y <= 120; y += 9) {
      part(() => {
        rect(20, y, 4, 5, W);
        rect(132, y, 4, 5, W);
      }, 1);
    }

    // 位相計算（滑らかな弧を描いて上下へ入れ替わる）
    let p = 0, arcDir = 1, lift = 0;
    if (f < 5) {
      p = 0;
    } else if (f < 21) {
      const u = easeInOut((f - 5) / 16);
      p = u; arcDir = 1;
      lift = Math.sin(u * Math.PI);
    } else if (f < 29) {
      p = 1;
    } else if (f < 45) {
      const u = easeInOut((f - 29) / 16);
      p = 1 - u; arcDir = -1;
      lift = Math.sin(u * Math.PI);
    } else {
      p = 0;
    }

    const sArc = Math.sin(p * Math.PI);
    const settle1 = f >= 21 && f < 25 ? [0, -2, 2, 0][f - 21] : 0;
    const settle2 = f >= 45 && f < 48 ? [0, -2, 0][f - 45] : 0;
    const bounce = settle1 + settle2;

    const dx = baseX - Math.round(arcDir * sArc * 10);
    const dy = topY + Math.round((botY - topY) * p) - Math.round(lift * 4) + (p > 0.5 ? bounce : -bounce);
    const wx = baseX + Math.round(arcDir * sArc * 10);
    const wy = botY - Math.round((botY - topY) * p) + (p > 0.5 ? -bounce : bounce);

    // ガイド矢印（待機中は控えめに、入替中はくっきり点灯）
    const active = lift > 0.2;
    drawArcArrow(21, 78, active ? (arcDir > 0 ? 1 : -1) : 1, active);
    drawArcArrow(135, 78, active ? (arcDir > 0 ? -1 : 1) : -1, active);

    // 動いている濃いカードを手前にして重なり順を明快に見せる
    if (lift > 0.05) {
      drawCard(wx, wy, false, 0);
      drawCard(dx, dy, true, lift);
    } else if (p < 0.5) {
      drawCard(wx, wy, false, 0);
      drawCard(dx, dy, true, 0);
    } else {
      drawCard(dx, dy, true, 0);
      drawCard(wx, wy, false, 0);
    }

    // 入れ替え完了の小さなきらめき
    const sp1 = (f - 21 + 48) % 48;
    if (sp1 < 7) star(128, 26, [0, 3, 5, 6, 4, 2, 0][sp1]);
    const sp2 = (f - 45 + 48) % 48;
    if (sp2 < 7) star(26, 26, [0, 3, 5, 6, 4, 2, 0][sp2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drag_reorder_cards_ui_mono;
},
function(){
const cast_iron_garden_bench_mono = (() => {
  // 蔦模様の白い鉄製ガーデンベンチ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, typeof c === "function" ? c(Math.round(x), Math.round(y)) : c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function leafShape(cx, cy, ang, sz, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = -sz; j <= sz; j++) {
      for (let i = -sz; i <= sz; i++) {
        const u = (i * ca + j * sa) / sz;
        const v = (-i * sa + j * ca) / (sz * 0.56);
        if (u * u + v * v <= 1 && Math.abs(u) < 0.95) {
          const tx = Math.round(cx + i), ty = Math.round(cy + j);
          px(tx, ty, typeof fn === "function" ? fn(tx, ty) : fn);
        }
      }
    }
  }
  function ironTone(baseDark, sunX) {
    return (x, y) => {
      // 陽だまり帯の中はすっきり真っ白に抜ける
      const d = Math.abs((x + (y - 36) * 0.42) - sunX);
      if (d < 15) return W;
      const dSoft = d < 24 ? 0.5 : 1.0;
      return bayer(x, y) < baseDark * dSoft ? K : W;
    };
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      rect(cx - 1, cy - 1, 3, 3, W);
    }, 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const sunX = 28 + (f / 48) * 124;

    // 地面の木版ハッチング影と小さな草の芽
    oval(78, 129, 55, 7, (x, y) => {
      const dx = (x - 78) / 55, dy = (y - 129) / 7;
      const r = dx * dx + dy * dy;
      if (y % 2 === 0 && r < 0.85) return K;
      return bayer(x, y) < (1 - r) * 0.65 ? K : W;
    });
    part(() => {
      line(24, 128, 21, 118, K, 2);
      line(29, 130, 32, 119, K, 2);
      line(128, 128, 132, 118, K, 2);
      line(134, 129, 138, 121, K, 2);
    }, 0);

    // 後ろ脚（濃い影の網点）
    part(() => {
      line(34, 96, 29, 126, (x, y) => bayer(x, y) < 0.68 ? K : W, 5);
      line(122, 96, 127, 126, (x, y) => bayer(x, y) < 0.72 ? K : W, 5);
      oval(32, 127, 5, 3, K);
      oval(124, 127, 5, 3, K);
    }, 3);

    // 優雅な蔦と葉模様の白い鋳鉄背もたれ
    part(() => {
      // アーチ状上枠
      for (let x = 24; x <= 132; x++) {
        const u = (x - 78) / 54;
        const yy = 45 - (1 - u * u) * 17;
        oval(x, yy, 2.5, 2.8, ironTone(0.24, sunX));
        px(x, yy + 3, K);
      }
      // 左右縦柱
      for (let y = 45; y <= 88; y++) {
        rect(24, y, 5, 1, ironTone(0.28, sunX));
        rect(127, y, 5, 1, ironTone(0.36, sunX));
        px(28, y, K);
        px(127, y, K);
      }
      // 背もたれ下レール
      for (let x = 24; x <= 132; x++) {
        rect(x, 82, 1, 5, ironTone(0.30, sunX));
        px(x, 86, K);
      }
      // 左右対称の優美なS字蔦スクロール
      for (const sgn of [-1, 1]) {
        const cx = 78;
        for (let k = 0; k <= 64; k++) {
          const u = k / 64;
          const vx = cx + sgn * (9 + u * 41);
          const vy = 79 - Math.sin(u * Math.PI * 1.15) * 32 + u * 7;
          oval(vx, vy, 2.2, 2.2, ironTone(0.22, sunX));
        }
        // 大きなカール渦巻き
        arc(cx + sgn * 37, 60, 10.5, 9.5, sgn > 0 ? 0.5 : 1.0, sgn > 0 ? 5.2 : 5.7, ironTone(0.26, sunX), 4);
        arc(cx + sgn * 21, 70, 8.8, 7.8, 0, Math.PI * 1.65, ironTone(0.26, sunX), 4);
        // 鋳鉄の白い葉モチーフ
        leafShape(cx + sgn * 17, 52, sgn * -0.55, 7, ironTone(0.18, sunX));
        leafShape(cx + sgn * 31, 47, sgn * 0.4, 7, ironTone(0.22, sunX));
        leafShape(cx + sgn * 43, 71, sgn * -0.4, 7, ironTone(0.22, sunX));
        // 上部アーチに沿った小さな生きた蔦の葉（濃いインク対比）
        leafShape(cx + sgn * 27, 36, sgn * -0.68, 5, (x, y) => bayer(x, y) < 0.72 ? K : W);
        px(cx + sgn * 26, 35, W);
      }
      // 中央メダリオン（菱葉紋章）
      oval(78, 56, 10, 12.5, ironTone(0.20, sunX));
      oval(78, 56, 5.2, 7.2, K);
      oval(78, 56, 3.0, 4.6, W);
      leafShape(78, 36, -Math.PI / 2, 7, ironTone(0.16, sunX));
      leafShape(78, 74, Math.PI / 2, 6, ironTone(0.22, sunX));
    }, 3);

    // 座面のスラット（手前に傾斜した4本板）
    part(() => {
      for (let row = 0; row < 4; row++) {
        const y0 = 87 + row * 5;
        const inset = (3 - row) * 3;
        const x0 = 19 + inset, x1 = 137 - inset;
        rect(x0, y0, x1 - x0 + 1, 3, ironTone(row === 3 ? 0.34 : 0.22, sunX));
        rect(x0, y0 + 3, x1 - x0 + 1, 2, (x, y) => bayer(x, y) < 0.65 ? K : W);
      }
      rect(18, 107, 120, 2, K);
    }, 3);

    // 前脚と優雅に湾曲したアームレスト
    part(() => {
      for (const sgn of [-1, 1]) {
        const topX = 78 + sgn * 53;
        const botX = 78 + sgn * 56;
        const ax0 = 78 + sgn * 51, ax1 = 78 + sgn * 59;
        // 湾曲アームレスト
        line(ax0, 72, ax1, 82, ironTone(0.22, sunX), 5);
        line(ax1, 82, ax1, 103, ironTone(0.28, sunX), 5);
        // カブリオール風の前脚
        line(ax1, 103, botX, 116, ironTone(0.30, sunX), 5);
        line(botX, 116, botX + sgn * 2, 127, ironTone(0.38, sunX), 5);
        oval(botX + sgn * 2, 128, 5.2, 3.2, (x, y) => y < 127 ? W : K);
        // 肘掛け下の飾り渦巻き
        arc(topX + sgn * 2, 97, 6.5, 7.5, 0.2, Math.PI * 1.4, ironTone(0.25, sunX), 3);
      }
      // 脚を繋ぐ横貫バー
      rect(31, 116, 94, 2, W);
      rect(31, 118, 94, 2, K);
      // 右端に添えた生きた蔦の葉2枚
      leafShape(133, 79, 0.35, 6, (x, y) => bayer(x, y) < 0.72 ? K : W);
      line(130, 78, 136, 80, W, 1);
      leafShape(136, 88, -0.45, 5, K);
      px(135, 87, W);
    }, 3);

    // 陽だまりを漂う小さなきらめき粒
    const mx1 = Math.round(sunX - 4 + Math.sin(t) * 4);
    const my1 = Math.round(42 + Math.cos(t * 2) * 5);
    if (mx1 >= 26 && mx1 <= 130 && f % 16 < 10) star(mx1, my1, f % 16 < 5 ? 4 : 3);
    const mx2 = Math.round(sunX + 7 + Math.cos(t) * 3);
    const my2 = Math.round(74 + Math.sin(t * 2) * 5);
    if (mx2 >= 26 && mx2 <= 130 && f % 24 < 12) star(mx2, my2, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_garden_bench_mono;
},
function(){
const magnetic_field_filings_mono = (() => {
  // 鉄粉が描く棒磁石の磁力線　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function roundRect(x, y, w, h, r, fn) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy <= r * r) {
          px(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      rect(cx - 1, cy - 1, 3, 3, W);
    }, 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const pulse = Math.sin(t);

    // 白い観察板（角丸・厚みベベル＋版画ハッチング側面）
    part(() => {
      roundRect(14, 30, 128, 104, 11, (i, j) => ((i + j) % 3 === 0 ? W : K));
      roundRect(14, 22, 128, 104, 11, (i, j) => {
        if (j >= 98) return bayer(i, j) < 0.35 ? K : W;
        if (i >= 122) return bayer(i, j) < 0.25 ? K : W;
        return bayer(i, j) < 0.04 ? K : W;
      });
      // 内側の凹み枠ライン
      for (let x = 25; x <= 130; x++) {
        px(x, 31, K); px(x, 32, bayer(x, 32) < 0.4 ? K : W);
        px(x, 117, K);
      }
      for (let y = 31; y <= 117; y++) {
        px(25, y, K); px(26, y, bayer(26, y) < 0.4 ? K : W);
        px(130, y, K);
      }
      // 観察板の斜めツヤ筋（白く抜ける）
      line(31, 41, 44, 28, W, 2);
      line(110, 113, 124, 99, W, 2);
    }, 3);

    // 下に透ける棒磁石（文字なし：左極＝黒ベタ＋白ハイライト、右極＝白＋斜線ハッチ）
    part(() => {
      const mx = 37, my = 64, mw = 82, mh = 25;
      // 左半分（黒ベタ極）
      rect(mx, my, 38, mh, K);
      rect(mx + 4, my + 4, 30, 2, W);
      rect(mx + 2, my + 19, 34, 2, (x, y) => x % 2 === 0 ? W : K);
      // 極の小さな丸ドット記号（文字なし）
      rect(mx + 9, my + 11, 4, 4, W);
      // 中央の区切り帯
      rect(mx + 38, my, 6, mh, W);
      line(mx + 38, my, mx + 38, my + mh - 1, K, 1);
      line(mx + 43, my, mx + 43, my + mh - 1, K, 1);
      // 右半分（白＋斜線ハッチ極）
      rect(mx + 44, my, 38, mh, (x, y) => {
        if (y < my + 6) return W;
        if (y >= my + mh - 4) return K;
        return ((x + y) % 5 === 0) ? K : W;
      });
      // 右極の丸ドット記号
      rect(mx + 69, my + 11, 4, 4, K);
    }, 3);

    // 観察板の上の磁力線（黒い砂鉄の粒が美しい双極子ループを描く）
    const pL = 39, pR = 117, cy = 76.5;
    const loops = [
      { rH: 17, n: 46 },
      { rH: 27, n: 64 },
      { rH: 37, n: 78 }
    ];
    for (const sgn of [-1, 1]) {
      for (let li = 0; li < loops.length; li++) {
        const lp = loops[li];
        const amp = lp.rH + Math.sin(t + li * 0.9) * 2.4;
        for (let k = 0; k <= lp.n; k++) {
          const u = k / lp.n;
          const bulge = Math.sin(u * Math.PI);
          const wave = Math.sin(u * Math.PI * 3 - t * 2 + li) * 1.2;
          const spread = (li + 1) * 3.2;
          const xx = pL + (pR - pL) * u + (u - 0.5) * 2 * spread * bulge * 0.24;
          const yy = cy + sgn * (11 + amp * Math.pow(bulge, 0.72) + wave);
          const flow = ((u * 9 - f / 6 + li * 0.35) % 1 + 1) % 1;
          if (flow > 0.76) continue;
          const ix = Math.round(xx), iy = Math.round(yy);
          if (ix >= 27 && ix <= 128 && iy >= 33 && iy <= 115) {
            rect(ix - 1, iy, 2, 2, K);
            if (k % 3 === 0) px(ix + 1, iy + sgn, K);
            if (k % 5 === 2) px(ix, iy - sgn * 2, K);
          }
        }
      }
    }

    // 両極から外へ広がる扇状の砂鉄ひげ
    for (const [px0, dir] of [[pL - 3, -1], [pR + 3, 1]]) {
      for (const angDeg of [-50, -24, 0, 24, 50]) {
        const ang = (angDeg * Math.PI) / 180;
        const len = angDeg === 0 ? 15 : 19;
        for (let d = 2; d <= len; d += 1.5) {
          const flow = ((d / 6.5 - f / 12) % 1 + 1) % 1;
          if (flow > 0.78) continue;
          const wave = Math.sin(d * 0.4 - t * 2) * 0.8;
          const xx = Math.round(px0 + dir * d * Math.cos(ang));
          const yy = Math.round(cy + d * Math.sin(ang) + wave);
          if (xx >= 27 && xx <= 128 && yy >= 33 && yy <= 115) {
            rect(xx, yy, 2, 2, K);
          }
        }
      }
      // 極縁に密に引き寄せられた砂鉄の房
      for (let j = -12; j <= 12; j++) {
        const ex = px0 + dir * (1 + Math.round((Math.sin(j * 1.1 + f * 0.25) + 1) * 1.3));
        rect(ex, cy + j, 2, 2, K);
        if (Math.abs(j) <= 8) px(ex + dir * 2, cy + j, K);
      }
    }

    // 磁力ピーク時の小さなきらめき星
    if (pulse > 0.35) {
      star(78, 41, 4);
      star(78, 111, 4);
    }
    if (pulse < -0.35) {
      star(32, 76, 3);
      star(124, 76, 3);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_field_filings_mono;
},
function(){
const wooden_darning_mushroom_mono = (() => {
  // 靴下の穴を繕うキノコ型の木具　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);
  const cx0 = 74, cy0 = 70;
  function toLocal(x, y) {
    const dx = x - cx0, dy = y - cy0;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  }
  function toWorld(u, v) {
    return [cx0 + u * ca + v * sa, cy0 - u * sa + v * ca];
  }

  // キノコ本体（持ち手・裏側・白木の傘・下縫いステッチ）を1度だけ焼き込み
  part(() => {
    for (let v = 14; v <= 64; v += 0.8) {
      const u = (v - 14) / 50;
      let r = 10.5 + Math.sin(u * Math.PI * 0.92) * 7.2;
      if (v < 21) r = 11.8 - (v - 14) * 0.5;
      if (v > 56) r *= Math.sqrt(Math.max(0, 1 - Math.pow((v - 56) / 9.5, 2)));
      const [wx, wy] = toWorld(0, v);
      oval(wx, wy, r, r * 0.85, (x, y) => {
        const [lu, lv] = toLocal(x, y);
        const groove = Math.abs(lv - 24) < 1.6 || Math.abs(lv - 53) < 1.6;
        if (groove) return K;
        const grain = Math.sin(lu * 0.52 + Math.sin(lv * 0.14) * 1.4);
        const nx = lu / (r + 1);
        const dark = 0.16 + Math.max(0, nx + 0.32) * 0.62;
        if (nx < -0.35 && grain < 0.72) return W;
        if (grain > 0.86 || dark > 0.72) return K;
        if (dark > 0.48 && Math.round(lu + lv) % 4 === 0) return K;
        return bayer(x, y) < dark ? K : W;
      });
    }
    for (let v = 26; v <= 51; v++) {
      const [wx, wy] = toWorld(-5.5, v);
      oval(wx, wy, 1.3, 1.3, W);
    }
  }, 3);
  part(() => {
    for (let y = 30; y <= 132; y++) {
      for (let x = 18; x <= 132; x++) {
        const [u, v] = toLocal(x, y);
        const e = (u * u) / (52 * 52) + ((v - 9) * (v - 9)) / (22 * 22);
        if (e <= 1) {
          const cross = ((x + y) % 5 === 0) || ((x - y) % 6 === 0 && u > -8);
          px(x, y, cross || bayer(x, y) < 0.62 + (u / 52) * 0.25 ? K : W);
        }
      }
    }
  }, 3);
  part(() => {
    for (let y = 12; y <= 112; y++) {
      for (let x = 12; x <= 138; x++) {
        const [u, v] = toLocal(x, y);
        const rx = 55;
        const inDome = v <= 9.0 && (u * u) / (rx * rx) + ((v - 9.0) * (v - 9.0)) / (53 * 53) <= 1;
        const inRim = v > 9.0 && (u * u) / (rx * rx) + ((v - 9.0) * (v - 9.0)) / (13.5 * 13.5) <= 1;
        if (!inDome && !inRim) continue;
        const nx = u / rx, ny = (v + 8) / 53;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny * 0.55)));
        const ring = Math.sin(Math.hypot(u * 0.85, (v + 11) * 1.15) * 0.34);
        const lambert = Math.max(0, -0.48 * nx - 0.55 * ny + 0.68 * z);
        const dark = Math.max(0, 0.72 - lambert * 0.96);
        const spec = Math.hypot(nx + 0.38, ny + 0.28);
        if (spec < 0.28) { px(x, y, W); continue; }
        if (ring > 0.91 && lambert < 0.85 && spec > 0.32) { px(x, y, K); continue; }
        if (dark > 0.62) { px(x, y, (x + y) % 3 === 0 ? W : K); continue; }
        px(x, y, dark > 0.14 && bayer(x, y) < dark * 0.78 ? K : W);
      }
    }
    for (let k = 0; k < 14; k++) {
      const [wx, wy] = toWorld(-26 + k * 3.1, -19 + Math.abs(k - 6.5) * 1.5);
      oval(wx, wy, 2.2, 1.6, W);
    }
    for (const [u, v] of [[-19, -9], [-12, -14], [-5, -16], [2, -15]]) {
      const [wx, wy] = toWorld(u, v);
      line(wx - 3, wy + 2, wx + 5, wy - 2, K, 2);
      px(wx + 1, wy - 3, W);
    }
    for (const [u, v] of [[-15, -5], [-8, -8], [-1, -9]]) {
      const [wx, wy] = toWorld(u, v);
      line(wx - 3, wy - 3, wx + 3, wy + 3, K, 2);
    }
  }, 3);
  baseBuf.set(main);

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const stitch = f / 48;
    main.set(baseBuf);

    const slide = Math.sin(t) * 15;
    const dip = Math.sin(t * 2) * 2.8;
    const [tipX, tipY] = toWorld(4 + slide, -20 + dip);
    const [eyeX, eyeY] = toWorld(42 + slide, -35 + dip * 0.5);

    part(() => {
      let qx = eyeX, qy = eyeY;
      for (let k = 1; k <= 34; k++) {
        const u = k / 34;
        const nx = eyeX + u * (32 - slide * 0.48) + Math.sin(u * 4.5 - t * 2) * 5.2;
        const ny = eyeY + u * 50 + Math.cos(u * 3.5 - t) * 4.8;
        if (nx > 142 || ny > 142) continue;
        line(qx, qy, nx, ny, K, 3);
        if (k % 3 === 0) px(nx - 1, ny - 1, W);
        qx = nx; qy = ny;
      }
      const [ancX, ancY] = toWorld(0, -14);
      if (stitch < 0.78) {
        const midX = (ancX + eyeX) / 2 - 4;
        const midY = (ancY + eyeY) / 2 + 7 + Math.sin(t) * 3.2;
        line(ancX, ancY, midX, midY, K, 2);
        line(midX, midY, eyeX, eyeY, K, 2);
      }
    }, 1);

    part(() => {
      line(tipX, tipY, eyeX, eyeY, W, 4);
      const glintU = (f % 24) / 24;
      const gx = tipX + (eyeX - tipX) * glintU;
      const gy = tipY + (eyeY - tipY) * glintU;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(eyeX - tipX), Math.abs(eyeY - tipY))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(tipX + (eyeX - tipX) * i / n);
        const y = Math.round(tipY + (eyeY - tipY) * i / n);
        px(x, y, Math.hypot(x - gx, y - gy) < 5 ? W : bayer(x, y) < 0.16 ? K : W);
      }
      oval(eyeX - 3, eyeY + 1, 2.0, 1.3, K);
    }, 3);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_darning_mushroom_mono;
},
function(){
const laser_distance_measure_mono = (() => {
  // 赤い点を照射するレーザー距離計　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const ang = -0.48, ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = 58, oy = 95;
  function lw(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function scene(f) {
    let beamLen = 0, beamBright = 0, doneGlow = 0, pressed = 0;
    if (f >= 6 && f < 14) pressed = 1;
    if (f >= 9 && f < 17) {
      beamLen = (f - 8) / 8;
      beamBright = 1;
    } else if (f >= 17 && f < 34) {
      beamLen = 1;
      const blink = (f >= 21 && f <= 23) || (f >= 27 && f <= 29);
      beamBright = blink ? 0.5 : 1;
      doneGlow = f >= 24 ? 1 : 0.4;
    } else if (f >= 34 && f < 42) {
      beamLen = 1 - (f - 34) / 8;
      beamBright = 0.7;
    }

    // ストラップひも（左下）
    part(() => {
      const [sx, sy] = lw(-43, 2);
      line(sx, sy, sx - 8, sy + 12, K, 3);
      line(sx - 8, sy + 12, sx - 3, sy + 21, K, 3);
      line(sx, sy, sx - 7, sy + 11, W, 1);
    }, 1);

    // 頑丈な小型測距機器本体（耐衝撃ラバー黒ベタ＋明るい筐体白網点）
    part(() => {
      for (let v = -25; v <= 28; v += 0.75) {
        for (let u = -41; u <= 41; u += 0.75) {
          const corner = Math.max(0, Math.abs(u) - 33) + Math.max(0, Math.abs(v) - 17);
          if (corner > 8.5) continue;
          const [wx, wy] = lw(u, v);
          const ix = Math.round(wx), iy = Math.round(wy);

          // 下側厚み影
          if (v > 20.5) {
            px(ix, iy, K);
            continue;
          }
          // 黒い耐衝撃ラバーガード
          const isGuard = (Math.abs(u) > 31 && Math.abs(v) > 5.5) || Math.abs(v) > 18 || u < -35 || (u > 32 && v < 9);
          if (isGuard) {
            const rib = Math.abs(v) > 18.5 && (Math.round(u * 0.35) % 2 === 0);
            if (v < -16 && !rib) px(ix, iy, bayer(ix, iy) < 0.7 ? K : W);
            else if (rib && v < -18) px(ix, iy, W);
            else px(ix, iy, K);
            continue;
          }
          // 液晶とボタン周りの凹み枠縁
          if (u >= -25 && u <= 9 && v >= -15 && v <= 6) {
            px(ix, iy, K);
            continue;
          }
          // 明るい黄色ボディ相当（すっきり白〜細かな斜線ハッチ）
          if (v < -8) px(ix, iy, W);
          else if (v > 12) px(ix, iy, ((ix + iy) % 4 === 0) ? K : W);
          else px(ix, iy, bayer(ix, iy) < 0.14 ? K : W);
        }
      }

      // 液晶表示エリア（文字なし：バーグラフと完了ドット）
      for (let v = -12.5; v <= 3.5; v += 0.75) {
        for (let u = -22; u <= 6; u += 0.75) {
          const [wx, wy] = lw(u, v);
          const ix = Math.round(wx), iy = Math.round(wy);
          px(ix, iy, bayer(ix, iy) < (v < -7 ? 0.92 : 0.76) ? K : W);
        }
      }
      // 液晶内バーグラフ（白くくっきり表示）
      const barFill = doneGlow ? 10 : Math.max(1, Math.round(beamLen * 9));
      for (let k = 0; k < barFill; k++) {
        const [bx, by] = lw(-19 + k * 2.3, -5.5);
        oval(bx, by, 1.4, 2.0, W);
      }
      // 計測完了インジケータ四角
      const [ix0, iy0] = lw(-17, 0.5);
      if (doneGlow) oval(ix0, iy0, 2.2, 1.6, W);
      else px(ix0, iy0, W);
      // 液晶ガラスの斜めハイライト
      const [hx0, hy0] = lw(-20, -10.5);
      const [hx1, hy1] = lw(-8, -10.5);
      line(hx0, hy0, hx1, hy1, W, 1);

      // 測定ボタン（押下リアクション付き）
      const [rx, ry] = lw(20, pressed ? -3 : -5.5);
      oval(rx, ry + 1, 6.2, 6.2, K);
      oval(rx, ry - 0.5, 4.8, 4.6, pressed ? (x, y) => bayer(x, y) < 0.5 ? K : W : W);
      if (!pressed) oval(rx - 1, ry - 1.5, 1.8, 1.4, K);
      // 補助ボタン4個
      for (const [bu, bv] of [[15, 8], [24, 8], [-14, 12], [-2, 12]]) {
        const [kx, ky] = lw(bu, bv);
        oval(kx, ky, 3.0, 2.6, K);
        px(kx - 1, ky - 1, W);
      }
      // 先端レーザー射出レンズ
      const [lx, ly] = lw(40, -5.5);
      oval(lx, ly, 4.8, 4.8, K);
      if (f >= 8 && f < 38) oval(lx, ly, 2.8, 2.8, W);
      else oval(lx - 1, ly - 1, 1.2, 1.2, W);
    }, 3);

    // 真っ直ぐ右上へ伸びるレーザー光線と着弾点
    if (beamLen > 0.02) {
      const [s0x, s0y] = lw(44, -5.5);
      const tx = 138, ty = 28;
      const ex = s0x + (tx - s0x) * beamLen;
      const ey = s0y + (ty - s0y) * beamLen;
      part(() => {
        if (beamBright > 0.7) {
          line(s0x, s0y, ex, ey, W, 4);
        } else {
          // 点滅時は破線表現でリズムを演出
          const segs = 16;
          for (let i = 0; i < segs; i += 2) {
            const u0 = i / segs, u1 = (i + 1.1) / segs;
            line(s0x + (ex - s0x) * u0, s0y + (ey - s0y) * u0,
                 s0x + (ex - s0x) * u1, s0y + (ey - s0y) * u1, W, 3);
          }
        }
        // 光点バースト
        if (beamLen > 0.85) {
          const rDot = beamBright > 0.7 ? 5.8 : 3.5;
          oval(tx, ty, rDot, rDot, W);
          if (beamBright > 0.7) {
            line(tx - 10, ty, tx + 10, ty, W, 2);
            line(tx, ty - 10, tx, ty + 10, W, 2);
          }
        }
      }, 2);
    }

    // 計測完了時の確認リング
    if (f >= 24 && f < 32) {
      const rad = 6 + (f - 24) * 1.4;
      const tx = 138, ty = 28;
      part(() => {
        for (let a = 0; a < 10; a++) {
          const th = (a / 10) * Math.PI * 2;
          oval(tx + Math.cos(th) * rad, ty + Math.sin(th) * rad, 1.3, 1.3, W);
        }
      }, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) + 18) % 48 + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_distance_measure_mono;
},
function(){
const dragonfly_compound_eye_mono = (() => {
  // 六角網目が輝く複眼　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      const c = Math.max(1, Math.floor(r * 0.3));
      rect(cx - c, cy - c, c * 2 + 1, c * 2 + 1, W);
    }, 1);
  }

  function hexCell(u, v) {
    const s = 10.6;
    const h = s * 0.866;
    const row = Math.round(v / h);
    let bestD = 999, secondD = 999, bestX = 0, bestY = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      const cy = r * h;
      const off = (r & 1) ? s * 0.5 : 0;
      const col = Math.round((u - off) / s);
      for (let c = col - 1; c <= col + 1; c++) {
        const cx = c * s + off;
        const d = Math.hypot(u - cx, v - cy);
        if (d < bestD) { secondD = bestD; bestD = d; bestX = cx; bestY = cy; }
        else if (d < secondD) secondD = d;
      }
    }
    return { edge: secondD - bestD, cx: bestX, cy: bestY, dist: bestD };
  }

  // 静的な外縁キチン質眼窩と六角格子マップを事前計算（超高速）
  const cx = 81, cy = 76, rx = 55, ry = 53;
  const socketBuf = new Uint32Array(N * N);
  cur = socketBuf;
  for (let y = 26; y <= 140; y++) {
    for (let x = 16; x <= 136; x++) {
      const u = (x - 74) / 54, v = (y - 83) / 53;
      if (u * u + v * v <= 1 && (u < 0.25 || v > -0.1)) {
        const shade = 0.52 + u * 0.28 + v * 0.22;
        const hatch = ((x + y) % 5 === 0) || ((x - y) % 7 === 0 && shade > 0.6);
        px(x, y, hatch || bayer(x, y) < shade ? K : W);
      }
    }
  }
  for (let y = 108; y <= 134; y++) {
    for (let x = 32; x <= 74; x++) {
      if ((x - 51) * (x - 51) / 480 + (y - 122) * (y - 122) / 170 <= 1) {
        px(x, y, y < 118 ? ((x + y) % 4 === 0 ? K : W) : K);
      }
    }
  }
  cur = main;

  // 六角セル情報のキャッシュ
  const hexMask = new Uint8Array(N * N); // 0 outside, 1 seam, 2 cell
  const hexLum = new Float32Array(N * N);
  const cellDist = new Float32Array(N * N);
  const cellX = new Float32Array(N * N);
  const cellY = new Float32Array(N * N);
  const specMask = new Uint8Array(N * N);
  const rimBounce = new Uint8Array(N * N);

  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const squash = nx + ny * 0.14;
      const r2 = squash * squash + ny * ny;
      if (r2 > 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      const warp = 1 + (1 - z) * 0.42;
      const hc = hexCell((x - cx) * warp, (y - cy) * warp);
      const i = y * N + x;
      const isSeam = hc.edge < 1.5;
      hexMask[i] = isSeam ? 1 : 2;
      const diff = Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z);
      const rim = r2 > 0.74 ? (r2 - 0.74) * 0.55 : 0;
      hexLum[i] = 0.12 + diff * 0.78 + rim + (hc.dist < 2.6 && diff > 0.36 ? 0.18 : 0);
      cellDist[i] = hc.dist;
      cellX[i] = cx + hc.cx / warp;
      cellY[i] = cy + hc.cy / warp;
      const sp = Math.hypot((nx + 0.38) * 1.1, (ny + 0.36) * 0.9);
      if (sp < 0.25 && !isSeam) specMask[i] = sp < 0.13 ? 2 : 1;
      if (nx > 0.42 && ny > 0.30 && r2 > 0.62 && r2 < 0.87 && !isSeam) rimBounce[i] = 1;
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const orbX = cx + Math.cos(t) * 32;
    const orbY = cy + Math.sin(t) * 28;

    // 外側のキチン質眼窩プレート
    part(() => {
      for (let y = 26; y <= 140; y++) {
        for (let x = 16; x <= 136; x++) {
          const v = socketBuf[y * N + x];
          if (v) px(x, y, v);
        }
      }
    }, 3);

    // 大きな複眼本体（六角網目＋球面ハイライト＋巡る光点）
    part(() => {
      for (let y = cy - ry; y <= cy + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const i = y * N + x;
          const m = hexMask[i];
          if (!m) continue;

          if (specMask[i]) {
            px(x, y, W);
            continue;
          }

          const dOrb = Math.hypot(x - orbX, y - orbY);
          const dCell = Math.hypot(cellX[i] - orbX, cellY[i] - orbY);

          if (m === 1) {
            // 暗部の網目は白抜き筋を少し見せて宝石感を出す
            const lv = hexLum[i];
            if (lv < 0.26 && dCell > 24 && bayer(x, y) > 0.85) px(x, y, W);
            else px(x, y, K);
            continue;
          }

          // 巡る光点周辺のセルは真っ白にきらめく
          if (dCell < 23) {
            if (dOrb < 5.5) { px(x, y, W); continue; }
            if (dCell < 13 && cellDist[i] < 4.1) { px(x, y, W); continue; }
            if (dCell < 21 && cellDist[i] < 3.4 && bayer(x, y) > 0.3) { px(x, y, W); continue; }
          }

          if (rimBounce[i] && bayer(x, y) > 0.42) {
            px(x, y, W);
            continue;
          }

          // 個々の六角ファセット内の陰影と中央ハイライト点
          const lv = hexLum[i] + (dCell < 24 ? 0.28 : 0);
          if (lv > 0.72) px(x, y, W);
          else if (lv < 0.28) px(x, y, cellDist[i] < 1.5 && bayer(x, y) > 0.72 ? W : K);
          else px(x, y, bayer(x, y) < (1 - lv) * 0.94 ? K : W);
        }
      }
    }, 3);

    // 巡る光点の鋭い十字星ハイライト
    if (f % 16 < 9) {
      const r = [2, 4, 7, 8, 6, 4, 2, 0, 0][f % 16];
      if (r >= 2) star(orbX, orbY, r);
    }
    const f2 = (f + 24) % 48;
    if (f2 % 16 < 8) {
      const r = [2, 4, 6, 6, 4, 2, 0, 0][f2 % 16];
      if (r >= 2) star(55, 48, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfly_compound_eye_mono;
},
function(){
const hot_spiced_hibiscus_mug_mono = (() => {
  // 八角が香る温かいハイビスカス茶　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const mist = [];

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function addSteam(baseX, baseY, height, f, seed) {
    for (let k = 0; k < height; k++) {
      const cyc = ((k - Math.floor(f * 1.1) + seed * 9) % 24 + 24) % 24;
      if (cyc >= 16) continue;
      const sx = Math.round(baseX + Math.sin(k * 0.19 - f * Math.PI / 12 + seed * 1.8) * 4.6);
      const sy = Math.round(baseY - k);
      const w = k < height - 6 ? 2 : 1;
      for (let dx = -w + 1; dx <= w - 1; dx++) mist.push([sx + dx, sy]);
    }
  }

  // 静的な白マグ本体と持ち手、リムを1度だけ焼き込み
  const cx = 71, yTop = 69, yBot = 123;
  const ly = yTop + 4.8;
  part(() => {
    for (let i = 0; i <= 52; i++) {
      const a = -Math.PI * 0.48 + (i / 52) * Math.PI * 0.96;
      const hx = 108 + Math.cos(a) * 22;
      const hy = 94 + Math.sin(a) * 20.5;
      oval(hx, hy, 6.2, 5.8, (x, y) => (y - hy) * 0.16 + (x - hx) * 0.08 > 0.3 ? (bayer(x, y) < 0.65 ? K : W) : W);
    }
    for (let i = 4; i <= 20; i++) {
      const a = -Math.PI * 0.45 + (i / 52) * Math.PI * 0.96;
      oval(108 + Math.cos(a) * 23, 91.5 + Math.sin(a) * 19.8, 1.5, 1.5, W);
    }
  }, 3);
  part(() => {
    for (let y = yBot; y >= yTop; y--) {
      const hr = (y - yTop) / (yBot - yTop);
      const bulge = 1 + Math.sin(hr * Math.PI * 0.92) * 0.14 - Math.pow(hr, 4) * 0.18;
      const rx = 42 * bulge;
      const ry = 19.2 - hr * 3.2;
      oval(cx, y, rx, ry, (x, y0) => {
        const u = (x - cx) / rx;
        if (u < -0.25) return W;
        const dark = Math.max(0, (u - 0.1) * 0.56 + hr * 0.25);
        if (dark > 0.65 && (x + y0) % 3 === 0) return K;
        return bayer(x, y0) < dark ? K : W;
      });
    }
    const fx = 71, fy = 110;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      oval(fx + Math.cos(a) * 5.2, fy + Math.sin(a) * 4.0, 3.0, 2.5, K);
      oval(fx + Math.cos(a) * 4.8, fy + Math.sin(a) * 3.6, 1.2, 1.0, W);
    }
    oval(fx, fy, 2.2, 1.8, W);
    for (let y = 90; y <= 118; y++) rect(36 + (y > 106 ? 2 : 0), y, 4, 1, W);
    oval(cx, yTop, 43.2, 21.0, (x, y) => {
      const u = (x - cx) / 43.2, v = (y - yTop) / 21.0;
      return bayer(x, y) < 0.08 + Math.max(0, u * 0.14 + v * 0.1) ? K : W;
    });
    oval(cx, yTop + 1.0, 36.8, 17.5, (x, y) => {
      const v = (y - yTop) / 17.5;
      return bayer(x, y) < 0.36 - v * 0.22 ? K : W;
    });
  }, 3);
  baseBuf.set(main);

  // 液面の静的座標リスト
  const teaPts = [];
  for (let y = Math.ceil(ly - 15.8); y <= Math.floor(ly + 15.8); y++) {
    for (let x = Math.ceil(cx - 35.8); x <= Math.floor(cx + 35.8); x++) {
      const u = (x - cx) / 35.8, v = (y - ly) / 15.8;
      const r = Math.hypot(u, v);
      if (r <= 1.0) teaPts.push([y * N + x, r, 0.56 + r * 0.35 + u * 0.1 + v * 0.1, bayer(x, y)]);
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 2.0;
    const rot = Math.sin(t * 2) * 0.08;
    main.set(baseBuf);
    cur = main;

    for (let p = 0; p < teaPts.length; p++) {
      const [idx, r, shade, by] = teaPts[p];
      const rip = Math.sin(r * 13 - t * 2);
      main[idx] = rip > 0.72 && r < 0.92 ? W : shade > 0.85 ? K : by < shade ? K : W;
    }
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * 0.85 + (i / 26) * Math.PI * 0.52;
      oval(cx + Math.cos(a) * 28.0, ly + Math.sin(a) * 11.4, 1.4, 1.2, W);
    }
    oval(48, ly + 3.5 + Math.sin(t + 1) * 1.1, 4.2, 2.5, K);
    oval(47, ly + 3.0 + Math.sin(t + 1) * 1.1, 2.2, 1.2, W);
    oval(94, ly - 3.2 - Math.sin(t) * 1.1, 3.8, 2.2, K);
    oval(93, ly - 3.6 - Math.sin(t) * 1.1, 1.8, 1.0, W);

    const ax = cx + 1, ay = ly + 0.5 + bob;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + rot;
      const ex = ax + Math.cos(a) * 17.5;
      const ey = ay + Math.sin(a) * 9.5;
      line(ax, ay, ex, ey, K, 5);
      line(ax, ay, ax + Math.cos(a) * 14.8, ay + Math.sin(a) * 8.0, W, 2);
      const mx = ax + Math.cos(a) * 8.6, my = ay + Math.sin(a) * 4.7;
      oval(mx, my, 2.5, 1.6, K);
      px(mx - 1, my - 1, W);
    }
    oval(ax, ay, 4.2, 2.8, K);
    oval(ax - 1, ay - 1, 1.6, 1.1, W);

    const spPhase = f % 24;
    if (spPhase < 7) {
      const sx = 54, sy = ly - 5;
      const r = [1, 2, 4, 4, 3, 2, 1][spPhase];
      for (let k = -r; k <= r; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
    }
    if ((f + 12) % 24 < 6) {
      const sx = 88, sy = ly + 6;
      for (let k = -2; k <= 2; k++) { px(sx + k, sy, W); px(sx, sy + k, W); }
    }

    addSteam(53, 47, 25, f, 0);
    addSteam(71, 45, 29, f, 1);
    addSteam(90, 47, 25, f, 2);
  }

  return function(frame = 0) {
    mist.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (const [sx, sy] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = sx + dx, ny = sy + dy;
        if (nx >= 4 && ny >= 4 && nx <= N - 5 && ny <= N - 5 && !main[ny * N + nx]) main[ny * N + nx] = K;
      }
    }
    for (const [sx, sy] of mist) {
      if (sx >= 4 && sy >= 4 && sx <= N - 5 && sy <= N - 5) main[sy * N + sx] = W;
    }
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spiced_hibiscus_mug_mono;
},
function(){
const canal_lock_wheel_gate_mono = (() => {
  // 運河の水門を開ける手動輪っか柱　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, typeof c === "function" ? c(Math.round(x), Math.round(y)) : c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, thick = 3) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = thick;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = K;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) { px(cx + k, cy, W); px(cx, cy + k, W); }
      rect(cx - 1, cy - 1, 3, 3, W);
    }, 1);
  }

  function scene(f) {
    const raw = (f / 48) * Math.PI * 2;
    const theta = raw + 0.08 * Math.sin(raw * 6);
    const gearAng = -theta * 2;
    const rackShift = Math.sin(raw * 6) * 1.4;
    const chug = Math.sin(raw * 6) > 0.78 ? 2 : 0;

    // 運河の水際と石堤土台
    part(() => {
      // 右端下部の運河水面（黒トーン＋動く白波紋筋）
      rect(96, 123, 44, 16, K);
      rect(96, 123, 44, 3, (x, y) => bayer(x, y) < 0.45 ? K : W);
      for (let x = 100; x <= 134; x += 9) {
        const sx = x + ((Math.floor(f / 3) + x) % 6) - 2;
        line(sx, 127, sx + 5, 127, W, 1);
        line(sx - 2, 134, sx + 2, 134, W, 1);
      }
      // 石堤ブロック
      rect(18, 112, 100, 27, (x, y) => {
        if (y < 116) return W;
        if (y >= 134) return K;
        return bayer(x, y) < 0.25 + (y - 112) * 0.015 ? K : W;
      });
      // 石目地
      line(18, 124, 118, 124, K, 2);
      for (const mx of [46, 78, 105]) line(mx, 112, mx, 124, K, 2);
      for (const mx of [32, 62, 94]) line(mx, 124, mx, 139, K, 2);
      // 苔の濃いアクセント
      oval(28, 135, 6, 3.5, K); px(26, 133, W);
      oval(112, 117, 5, 3, K); px(110, 116, W);
      oval(111, 133, 5.5, 3.5, K); px(113, 131, W);
    }, 3);

    // 鋳鉄の歯車支柱
    part(() => {
      // 基礎フランジとボルト
      rect(41, 103, 50, 9, (x, y) => y < 106 ? W : K);
      oval(47, 107, 2.2, 2.2, W);
      oval(85, 107, 2.2, 2.2, W);
      // 支柱本体（濃い鋳鉄トーン＋左の白光沢帯）
      for (let y = 36; y <= 103; y++) {
        const w = y < 50 ? 28 : y > 92 ? 34 : 30;
        const x0 = 66 - Math.floor(w / 2);
        for (let x = x0; x < x0 + w; x++) {
          const u = (x - 66) / (w / 2);
          if (u < -0.52 && u > -0.78) px(x, y, W);
          else if (u > 0.35) px(x, y, K);
          else px(x, y, bayer(x, y) < 0.54 + u * 0.28 ? K : W);
        }
      }
      // 支柱の飾り帯リング
      rect(48, 79, 36, 3, W);
      rect(48, 82, 36, 4, K);
      // 上部丸頭ハウジング
      oval(66, 35, 16.5, 10, (x, y) => {
        const u = (x - 66) / 16.5, v = (y - 35) / 10;
        return bayer(x, y) < 0.45 + u * 0.3 + v * 0.2 ? K : W;
      });
      oval(62, 31, 6, 2.8, W);
      // 中央の縦ラック歯付きシャフト
      const ry = Math.round(rackShift);
      rect(61, 18 + ry, 10, 20, (x, y) => x < 65 ? W : bayer(x, y) < 0.55 ? K : W);
      for (let k = 0; k < 4; k++) {
        rect(68, 20 + k * 5 + ry, 4, 2, K);
      }
      oval(66, 18 + ry, 6.2, 3.2, W);
      px(64, 17 + ry, K);
    }, 3);

    // 支柱の窓から見えて噛み合う真鍮風歯車（白抜き面でくっきり）
    const gx = 73, gy = 57 + chug;
    part(() => {
      const teeth = 8;
      for (let i = 0; i < teeth; i++) {
        const a = gearAng + (i / teeth) * Math.PI * 2;
        const tx = gx + Math.cos(a) * 15.6;
        const ty = gy + Math.sin(a) * 15.6;
        oval(tx, ty, 3.8, 3.8, Math.sin(a) < 0 ? W : (x, y) => bayer(x, y) < 0.42 ? K : W);
      }
      oval(gx, gy, 12.6, 12.6, (x, y) => bayer(x, y) < 0.22 ? K : W);
      oval(gx - 1.5, gy - 1.5, 8.2, 8.2, W);
      oval(gx, gy, 4.8, 4.8, K);
      oval(gx, gy, 2.2, 2.2, W);
    }, 3);

    // 大きな手動鉄製ハンドル車輪（ぎしぎし回転）
    const wx = 98, wy = 66, wr = 32;
    part(() => {
      // 6本スポーク
      for (let i = 0; i < 6; i++) {
        const a = theta + (i / 6) * Math.PI * 2;
        const ex = wx + Math.cos(a) * (wr - 3);
        const ey = wy + Math.sin(a) * (wr - 3);
        line(wx, wy, ex, ey, Math.sin(a) < 0 ? W : (x, y) => bayer(x, y) < 0.55 ? K : W, 5);
      }
      // 外側リム（重厚な黒鉄＋左上白ハイライト弧）
      for (let i = 0; i < 84; i++) {
        const a = (i / 84) * Math.PI * 2;
        const rx = wx + Math.cos(a) * wr;
        const ry = wy + Math.sin(a) * wr;
        const light = -0.45 * Math.cos(a) - 0.65 * Math.sin(a);
        oval(rx, ry, 4.8, 4.8, light > 0.3 ? W : light > -0.2 ? (x, y) => ((x + y) % 3 === 0 ? K : W) : K);
      }
      // 中央ハブ
      oval(wx, wy, 9.6, 9.6, K);
      oval(wx - 1.5, wy - 1.5, 6.2, 6.2, W);
      oval(wx, wy, 3.6, 3.6, K);
      px(wx - 1, wy - 1, W);
      // 木製クランクハンドル
      const kx = wx + Math.cos(theta) * (wr + 1);
      const ky = wy + Math.sin(theta) * (wr + 1);
      oval(kx, ky, 6.0, 6.0, (x, y) => (y < ky - 1 && x < kx + 2) ? W : K);
      oval(kx - 1.5, ky - 1.5, 2.2, 2.2, W);
    }, 3);

    // 歯車噛み合い瞬間のきらめき
    if (chug) {
      star(gx - 14, gy - 7, 5);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canal_lock_wheel_gate_mono;
}
]);
