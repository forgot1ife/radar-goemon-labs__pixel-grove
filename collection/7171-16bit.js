window.pixelBatch("7171-16bit",[
function(){
const pyrite_sun_mineral_disc_16bit = (() => {
  // 放射状に輝く黄鉄鉱の太陽円盤　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const SHALE = ["#1e2330", "#2c3345", "#3f4860", "#55607d", "#717e9e"].map(rgb);
  const GOLD = ["#472f12", "#6e4b19", "#996c21", "#c7962c", "#e6be45", "#f7dc6a", "#fff3ad", "#ffffff"].map(rgb);
  const CW = rgb("#ffffff");
  const CY = rgb("#fff09c");
  const CB = rgb("#2b1e10");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = CY) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, CW);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? col : CW;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      if (r >= 3) {
        px(x - 1, y - 1, CW); px(x + 1, y - 1, CW);
        px(x - 1, y + 1, CW); px(x + 1, y + 1, CW);
      }
    }, CK);
  }
  function twinkle(f, at, x, y, maxR = 3) {
    const t = (f - at + 48) % 48;
    if (t < 8) {
      const sz = [0, 1, 2, maxR, maxR, 2, 1, 0][t];
      if (sz > 0) star(x, y, sz);
    }
  }

  // 結晶の針を32本ずつランダム長で固定配置
  const RAYS = 36;
  const rayLens = [];
  for (let i = 0; i < RAYS; i++) {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    rayLens.push(0.86 + (seed - Math.floor(seed)) * 0.24);
  }

  function poly(p, fn) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }

  function scene(f) {
    const cx = 34, cy = 35;
    const rx = 25, ry = 21;
    const sweep = (f / 48) * Math.PI * 2;

    // 頁岩（母岩）の角張った板状破片を背後に重ねて鉱物標本らしさを演出
    part(() => {
      const rock = [
        [9, 31], [11, 18], [19, 10], [27, 11], [37, 8], [49, 11],
        [57, 18], [60, 29], [59, 42], [53, 52], [44, 58], [33, 57],
        [23, 59], [14, 54], [8, 43]
      ];
      poly(rock, (x, y) => {
        const u = (x - cx) / 26, v = (y - cy) / 25;
        const ledge = Math.sin(x * 0.25 + y * 0.35) * 0.14;
        const l = 0.24 - 0.34 * u - 0.38 * v + ledge;
        return pick(SHALE, Math.max(0.05, Math.min(0.95, l + 0.35)), x, y, 0.7);
      });
      // 頁岩の劈開段差ライン
      line(12, 19, 25, 12, SHALE[4]);
      line(38, 10, 50, 13, SHALE[3]);
      line(10, 41, 19, 53, SHALE[0]);
      line(46, 54, 57, 41, SHALE[1]);
      line(54, 21, 58, 30, SHALE[2]);
    }, CK);

    // 頁岩の厚み縁（下側）
    part(() => {
      for (let y = 36; y <= 55; y++) {
        for (let x = 10; x <= 57; x++) {
          const u = (x - cx) / (rx + 1), v = (y - (cy + 3.5)) / (ry - 1);
          if (u * u + v * v <= 1) {
            px(x, y, pick(GOLD, Math.max(0.05, 0.28 - 0.18 * u), x, y, 0.5));
          }
        }
      }
    }, CB);

    // 黄鉄鉱の太陽円盤本体（放射状結晶シルエット）
    part(() => {
      for (let y = cy - ry - 4; y <= cy + ry + 4; y++) {
        for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
          const dx = x - cx, dy = (y - cy) * (rx / ry);
          const dist = Math.hypot(dx, dy);
          let ang = Math.atan2(dy, dx);
          if (ang < 0) ang += Math.PI * 2;
          const idxF = (ang / (Math.PI * 2)) * RAYS;
          const i0 = Math.floor(idxF) % RAYS;
          const frac = idxF - Math.floor(idxF);
          // 細長い針状のギザギザ外周
          const spike = 1 - Math.abs(frac - 0.5) * 2;
          const maxR = rx * (0.86 + 0.15 * rayLens[i0] * (0.45 + 0.55 * spike));
          if (dist > maxR) continue;

          // 放射状の結晶筋パターン
          const rib = Math.cos(ang * RAYS * 0.5);
          const sharp = Math.pow(Math.max(0, rib), 2);
          const ridge = Math.sin(ang * RAYS);

          // 左上基本光 + 回転する鋭い金属光沢スイープ
          let da = ang - sweep;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          const beam1 = Math.pow(Math.max(0, Math.cos(da)), 12);
          const beam2 = Math.pow(Math.max(0, Math.cos(da - Math.PI)), 16) * 0.85;
          const sweepHit = Math.max(beam1, beam2) * (0.35 + 0.65 * sharp);

          // 中心の膨らみと段差
          const rn = dist / rx;
          const dome = Math.max(0, 1 - rn * rn);
          const nx = dx / rx, ny = dy / rx;
          const baseLight = 0.34 - 0.25 * nx - 0.28 * ny + 0.18 * Math.sqrt(dome);
          const facet = (rib * 0.18 + ridge * 0.06) * (rn > 0.14 ? 1 : 0.3);
          const rimDark = rn > 0.86 ? -0.18 : 0;

          let l = baseLight + facet + rimDark + sweepHit * 0.72;
          // 中心核リング
          if (rn < 0.24 && rn > 0.17) l -= 0.16;
          if (rn < 0.16) l = 0.55 - 0.25 * nx - 0.25 * ny + Math.sin(sweep * 2) * 0.06;

          const col = l > 0.96 ? CW : pick(GOLD, Math.max(0, Math.min(1, l)), x, y, 0.42);
          px(x, y, col);
        }
      }
      // 針状結晶のハイライト筋を数本強調
      for (let i = 0; i < RAYS; i += 2) {
        const ang = ((i + 0.5) / RAYS) * Math.PI * 2;
        let da = ang - sweep;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const hit = Math.max(Math.pow(Math.max(0, Math.cos(da)), 14), Math.pow(Math.max(0, Math.cos(da - Math.PI)), 18));
        if (hit > 0.45) {
          const rMax = rx * (0.86 + 0.13 * rayLens[i]);
          const r0 = 5 + (1 - hit) * 4;
          const x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0 * (ry / rx);
          const x1 = cx + Math.cos(ang) * rMax, y1 = cy + Math.sin(ang) * rMax * (ry / rx);
          line(x0, y0, x1, y1, hit > 0.78 ? CW : GOLD[6]);
        }
      }
      // 中心の結晶核のドットハイライト
      rect(cx - 2, cy - 2, 2, 1, GOLD[6]);
      px(cx - 2, cy - 1, CW);
    }, CK);

    // 回転光に連動して順に鋭くきらめく結晶先端
    const glints = [
      [0, cx + 19, cy - 2],
      [6, cx + 12, cy + 14],
      [12, cx - 2, cy + 18],
      [18, cx - 18, cy + 10],
      [24, cx - 21, cy - 3],
      [30, cx - 12, cy - 16],
      [36, cx + 3, cy - 18],
      [42, cx + 17, cy - 12]
    ];
    for (const [at, gx, gy] of glints) twinkle(f, at, gx, gy, 3);
    twinkle(f, 16, cx - 2, cy - 1, 2);
    twinkle(f, 40, cx + 2, cy + 1, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_sun_mineral_disc_16bit;
},
function(){
const electric_desk_mug_warmer_16bit = (() => {
  // 飲み物を保つ卓上カップ保温器　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const mist = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const WOOD = ["#3d1f12", "#5e321d", "#854b2c", "#ab683e", "#cf8c59", "#e6b07c"].map(rgb);
  const PLATE = ["#1b1a24", "#2b2a38", "#3e3d4f", "#545269"].map(rgb);
  const HEAT = ["#63141c", "#991d22", "#d43326", "#f25f2e", "#ff9b42", "#ffdf85"].map(rgb);
  const MUG = ["#172d57", "#234a85", "#3570b8", "#579cde", "#8ec4f5", "#c9e7ff", "#ffffff"].map(rgb);
  const MUG_WARM = ["#3c2647", "#5c3452", "#874353"].map(rgb);
  const COFFEE = ["#2b1510", "#452319", "#693726", "#8c5138", "#ba7e59"].map(rgb);
  const CORD = ["#1f1d29", "#373547", "#545269"].map(rgb);
  const MIST_C = rgb("#f2f7ff");
  const MIST_E = rgb("#8fa1c2");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cycle = ((k - Math.floor(f / 2) + seed * 4) % 12 + 12) % 12;
      if (cycle >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 1.9) * 1.9);
      const sy = Math.round(y - k);
      mist.push([sx, sy]);
      if (k < h - 3) mist.push([sx + 1, sy]);
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(t);
    const heat2 = 0.5 + 0.5 * Math.sin(t * 2 + 0.6);
    const glow = Math.min(1, heat * 0.72 + heat2 * 0.28);

    // 電源コード（右後ろから緩やかにカーブ）
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = 51 + u * 11;
        const y = 50 + Math.sin(u * Math.PI * 0.9) * 3.5;
        oval(x, y, 1.3, 1.3, (px0, py0) => py0 < y ? CORD[2] : CORD[0]);
      }
    }, CK);

    // 木目調の丸型ヒーターコースター
    part(() => {
      const cx = 33, cy = 48, rx = 25, ry = 10;
      // 側面の厚み
      for (let dy = 6; dy >= 0; dy--) {
        oval(cx, cy + dy, rx, ry, (x, y) => {
          const u = (x - cx) / rx;
          const grain = Math.sin(x * 0.35 + dy * 0.6) * 0.08;
          const l = 0.38 - 0.24 * u - dy * 0.045 + grain;
          return pick(WOOD, Math.max(0.05, Math.min(0.85, l)), x, y, 0.55);
        });
      }
      // 天板の木目
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const grain = Math.sin(y * 1.1 + Math.sin(x * 0.22) * 1.8) * 0.12;
        const l = 0.62 - 0.22 * u - 0.26 * v + grain;
        return pick(WOOD, Math.max(0.15, Math.min(0.95, l)), x, y, 0.5);
      });
      // 手前中央の小さな電源ランプ
      const ledCol = glow > 0.55 ? HEAT[5] : glow > 0.25 ? HEAT[4] : HEAT[3];
      oval(33, 59, 1.5, 1.1, ledCol);
      px(32, 58, CW);

      // 中央の黒いヒーター盤と鮮やかに光る赤い加熱リング
      oval(cx, cy - 0.5, 21.0, 7.9, (x, y) => {
        const u = (x - cx) / 21.0, v = (y - cy) / 7.9;
        const r = Math.hypot(u, v);
        // 縁の赤い加熱リング（じんわり発光）
        if (r > 0.67 && r < 0.96) {
          const pulse = glow * 0.48 + 0.45 + Math.sin(t + Math.atan2(v, u) * 2) * 0.08;
          return pick(HEAT, Math.max(0.28, Math.min(0.99, pulse)), x, y, 0.3);
        }
        // 内側の微かな赤い反射熱
        const inner = 0.22 + (1 - r) * 0.18 + glow * (r > 0.55 ? 0.28 : 0.06);
        if (r > 0.56) return pick(HEAT, Math.max(0.08, glow * 0.42 - (0.67 - r) * 2.2), x, y, 0.45);
        return pick(PLATE, Math.min(0.88, inner), x, y, 0.45);
      });
    }, CK);

    // マグの持ち手（右側）
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const a = -Math.PI * 0.48 + (i / 40) * Math.PI * 0.96;
        const hx = 43 + Math.cos(a) * 8.2;
        const hy = 35 + Math.sin(a) * 8.0;
        oval(hx, hy, 2.3, 2.1, (x, y) => {
          const l = 0.58 - (y - hy) * 0.16 - (x - hx) * 0.08;
          return pick(MUG, Math.max(0.1, Math.min(0.95, l)), x, y, 0.45);
        });
      }
      // 持ち手の上部ハイライト
      for (let i = 4; i <= 14; i++) {
        const a = -Math.PI * 0.45 + (i / 40) * Math.PI * 0.96;
        px(43 + Math.cos(a) * 8.6, 34 + Math.sin(a) * 7.8, MUG[5]);
      }
    }, CK);

    // 青いマグ本体
    part(() => {
      const cx = 33, yTop = 25, yBot = 46, rx = 12.8;
      for (let y = yBot; y >= yTop; y--) {
        const hRatio = (y - yTop) / (yBot - yTop);
        const w = rx * (1 - Math.pow(hRatio, 4) * 0.07);
        const ry = 4.6 + hRatio * 0.6;
        oval(cx, y, w, ry, (x, y0) => {
          const u = (x - cx) / w;
          // 左上の光沢バーと滑らかな丸み
          const spec = Math.exp(-Math.pow((u + 0.46) * 4.5, 2)) * 0.42;
          const l = 0.42 - 0.34 * u + spec - hRatio * 0.12;
          // マグ底面付近には加熱リングからのほのかな暖色照り返し
          if (hRatio > 0.78 && glow > 0.35 && u > -0.6 && u < 0.7) {
            const warm = (hRatio - 0.78) * 3.5 * glow;
            if (warm > bayer(x, y0) * 0.85) {
              return pick(MUG_WARM, Math.max(0.1, Math.min(0.95, 0.55 - 0.3 * u)), x, y0, 0.4);
            }
          }
          return pick(MUG, Math.max(0.05, Math.min(0.92, l)), x, y0, 0.5);
        });
      }
      // 白いハイライトの縦帯
      for (let y = 29; y <= 43; y++) {
        px(25, y, y < 38 ? CW : MUG[5]);
        px(26, y, MUG[5]);
      }
      // 飲み口の厚い縁（クリーム〜明るい水色）
      oval(cx, yTop, rx + 0.4, 5.1, (x, y) => {
        const u = (x - cx) / rx, v = (y - yTop) / 5.1;
        return pick(MUG, 0.72 - 0.18 * u - 0.15 * v, x, y, 0.35);
      });
      // 内壁の奥影
      oval(cx, yTop + 0.2, rx - 2.1, 3.6, (x, y) => {
        const v = (y - yTop) / 3.6;
        return pick(MUG, Math.max(0.08, 0.22 + v * 0.25), x, y, 0.4);
      });
      // 温かいコーヒー液面
      oval(cx, yTop + 1.1, rx - 2.5, 2.9, (x, y) => {
        const u = (x - cx) / (rx - 2.5), v = (y - (yTop + 1.1)) / 2.9;
        const r = Math.hypot(u, v);
        const ripple = Math.sin(r * 7 - t * 2) * 0.08;
        const l = 0.44 - 0.22 * u - 0.22 * v + ripple;
        return pick(COFFEE, Math.max(0.05, Math.min(0.95, l)), x, y, 0.45);
      });
      // 液面のツヤハイライト
      line(26, 26, 30, 25, COFFEE[4]);
      px(25, 26, CW);
      // 飲み口手前のハイライト
      line(25, 29, 36, 30, MUG[5]);
      // さりげない飾りリングライン
      for (let x = 23; x <= 43; x++) {
        const u = (x - cx) / rx;
        const yy = Math.round(32 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
        px(x, yy, u < 0 ? MUG[5] : MUG[2]);
      }
    }, CK);

    // 穏やかに昇る湯気
    steam(28, 22, 11, f, 0);
    steam(33, 21, 13, f, 1);
    steam(39, 22, 11, f, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    mist.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    // 湯気を薄青縁＋白芯で不透明合成
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4 && !main[y * N + x]) main[y * N + x] = MIST_E;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 3 && my >= 3 && mx <= N - 4 && my <= N - 4) main[my * N + mx] = MIST_C;
    }
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_desk_mug_warmer_16bit;
},
function(){
const drag_reorder_cards_ui_16bit = (() => {
  // カード順序を入れ替える二段札UI　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const SHADOW = rgb("#42506b");
  const BLUE = {
    body: ["#245ba8", "#3578cf", "#4f96eb", "#76b8f7"],
    lip: "#183e78",
    grip: "#b8dcff",
    icon: "#ffe05c",
    iconD: "#d49b1e",
    bar1: "#eef6ff",
    bar2: "#a8d2ff",
    dot: "#6ef5b8"
  };
  const WHITE = {
    body: ["#c2cfe3", "#dce6f5", "#edf3fc", "#ffffff"],
    lip: "#8597b5",
    grip: "#7c8ead",
    icon: "#ff728a",
    iconD: "#c93c58",
    bar1: "#4d5e7d",
    bar2: "#99a9c4",
    dot: "#579cde"
  };
  for (const card of [BLUE, WHITE]) {
    card.body = card.body.map(rgb);
    for (const k of ["lip", "grip", "icon", "iconD", "bar1", "bar2", "dot"]) card[k] = rgb(card[k]);
  }
  const ARR = rgb("#5e95e6");
  const ARR_W = rgb("#c9e5ff");
  const SPK = rgb("#ffe66d");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function easeInOut(u) {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }
  function drawCard(x, y, style, lift) {
    const w = 40, h = 18, r = 4;
    if (lift > 0.15) {
      // 浮き上がり時の影札
      const sy = y + Math.round(3 + lift * 2);
      const sx = x + Math.round(1 + lift * 1);
      roundRect(sx, sy, w, h, r, SHADOW);
    }
    part(() => {
      // 立体感のある下端ベベル
      roundRect(x, y + 2, w, h, r, style.lip);
      // カード本体
      roundRect(x, y, w, h - 1, r, (i, j) => {
        if (j === 0) return style.body[3];
        if (j >= h - 3) return style.body[0];
        if (j < 4) return style.body[2];
        return style.body[1];
      });
      // 左上光沢エッジ
      rect(x + 4, y + 1, w - 10, 1, CW);
      // ドラッグ用の6点グリップ
      for (let gy = 0; gy < 3; gy++) {
        rect(x + 4, y + 4 + gy * 4, 2, 2, style.grip);
        rect(x + 7, y + 4 + gy * 4, 2, 2, style.grip);
      }
      // 小さな色アイコン四角
      roundRect(x + 12, y + 4, 8, 8, 2, (i, j) => j < 5 ? style.icon : style.iconD);
      rect(x + 13, y + 5, 3, 2, CW);
      // 文字なしの見出しバー2本
      roundRect(x + 23, y + 5, 11, 3, 1, style.bar1);
      roundRect(x + 23, y + 10, 8, 2, 1, style.bar2);
      // 右端のステータスドット
      rect(x + 36, y + 7, 2, 3, style.dot);
      px(x + 36, y + 7, CW);
    }, CK);
  }
  function guideArrow(x, y, dir) {
    // 小さな矢印ガイド（上下入れ替え方向を示す）
    part(() => {
      for (let k = -2; k <= 2; k++) {
        px(x + k, y + dir * Math.abs(k), ARR);
        px(x + k, y + dir * (Math.abs(k) - 1), ARR_W);
      }
      for (let j = 1; j <= 5; j++) px(x, y - dir * j, ARR);
    }, CK);
  }
  function twinkle(f, at, x, y) {
    const t = (f - at + 48) % 48;
    if (t < 6) {
      const r = [0, 1, 2, 2, 1, 0][t];
      if (!r) return;
      part(() => {
        px(x, y, CW);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? SPK : CW;
          px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
        }
      }, CK);
    }
  }

  function scene(f) {
    // 背後を繋ぐ薄いスロットガイド軌道
    const topY = 13, botY = 36, baseX = 14;
    for (let y = 19; y <= 49; y += 4) {
      px(9, y, ARR_W); px(10, y, ARR);
      px(57, y, ARR); px(58, y, ARR_W);
    }

    // 入れ替え位相: 0-5停止, 5-21入替1(青が左弧で下へ/白が右弧で上へ), 21-29停止, 29-45入替2(青が右弧で上へ/白が左弧で下へ), 45-48停止
    let p = 0, arcDir = 1, liftB = 0, liftW = 0;
    if (f < 5) {
      p = 0;
    } else if (f < 21) {
      const u = easeInOut((f - 5) / 16);
      p = u; arcDir = 1;
      liftB = Math.sin(u * Math.PI);
    } else if (f < 29) {
      p = 1;
    } else if (f < 45) {
      const u = easeInOut((f - 29) / 16);
      p = 1 - u; arcDir = -1;
      liftB = Math.sin(u * Math.PI);
    } else {
      p = 0;
    }

    const sArc = Math.sin(p * Math.PI);
    // わずかな着地弾み
    const settle1 = f >= 21 && f < 25 ? [0, -1, 1, 0][f - 21] : 0;
    const settle2 = f >= 45 && f < 48 ? [0, -1, 0][f - 45] : 0;
    const bounce = settle1 + settle2;

    const bx = baseX - Math.round(arcDir * sArc * 6);
    const by = topY + Math.round((botY - topY) * p) - Math.round(liftB * 2) + (p > 0.5 ? bounce : -bounce);
    const wx = baseX + Math.round(arcDir * sArc * 6);
    const wy = botY - Math.round((botY - topY) * p) + (p > 0.5 ? -bounce : bounce);

    // スワップ中だけ方向矢印ガイドを点灯
    if (liftB > 0.25) {
      guideArrow(7, 34, arcDir > 0 ? 1 : -1);
      guideArrow(60, 34, arcDir > 0 ? -1 : 1);
    }

    // 動いている青いカードを常に手前に重ねて視認性を明確にする
    if (liftB > 0.05) {
      drawCard(wx, wy, WHITE, liftW);
      drawCard(bx, by, BLUE, liftB);
    } else if (p < 0.5) {
      drawCard(wx, wy, WHITE, 0);
      drawCard(bx, by, BLUE, 0);
    } else {
      drawCard(bx, by, BLUE, 0);
      drawCard(wx, wy, WHITE, 0);
    }

    // 入れ替え完了の小さなきらめき
    twinkle(f, 21, 56, 12);
    twinkle(f, 45, 11, 12);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drag_reorder_cards_ui_16bit;
},
function(){
const cast_iron_garden_bench_16bit = (() => {
  // 蔦模様の白い鉄製ガーデンベンチ　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const IRON = ["#6b778f", "#8f9db5", "#b5c2d6", "#d8e2f0", "#f0f5fc", "#ffffff"].map(rgb);
  const SUN_IRON = ["#ffe08a", "#fff0b3", "#fffce8"].map(rgb);
  const LEAF_C = ["#3d6e4c", "#5ea168", "#8cd184", "#c5f2a2"].map(rgb);
  const SHAD = rgb("#566678");
  const GRASS = ["#3c694a", "#5c9965", "#8fd182"].map(rgb);
  const MOTE = rgb("#fff4b3");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function ironCol(x, y, baseIdx, sunX) {
    // 左上から右下へ緩やかに移動する陽だまりの帯
    const d = Math.abs((x + (y - 16) * 0.45) - sunX);
    if (d < 5.5 && y >= 13 && y <= 46) return SUN_IRON[2];
    if (d < 10.5 && y >= 13 && y <= 46) return baseIdx >= 3 ? SUN_IRON[1] : SUN_IRON[0];
    return IRON[Math.max(0, Math.min(IRON.length - 1, baseIdx))];
  }
  function leafShape(cx, cy, ang, sz, col) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = -sz; j <= sz; j++) {
      for (let i = -sz; i <= sz; i++) {
        const u = (i * ca + j * sa) / sz;
        const v = (-i * sa + j * ca) / (sz * 0.58);
        if (u * u + v * v <= 1 && Math.abs(u) < 0.96) {
          px(cx + i, cy + j, col);
        }
      }
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const sunX = 16 + (f / 48) * 52;

    // 地面の薄い影と小さな草の芽
    oval(34, 57, 24, 3, SHAD);
    line(11, 56, 10, 53, GRASS[1]); line(13, 57, 14, 53, GRASS[2]);
    line(56, 56, 57, 53, GRASS[1]); line(58, 57, 59, 54, GRASS[0]);

    // 後ろ側の脚（奥行き表現）
    part(() => {
      line(15, 42, 13, 55, IRON[1], 2);
      line(53, 42, 55, 55, IRON[1], 2);
      line(13, 55, 16, 56, IRON[0], 2);
      line(52, 55, 55, 56, IRON[0], 2);
    }, CK);

    // 優雅な蔦と葉模様の白い鋳鉄背もたれ
    part(() => {
      // アーチ状の外枠
      const topPts = [];
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 23;
        const yy = 19 - (1 - u * u) * 7.5;
        topPts.push([x, yy]);
        px(x, yy - 1, ironCol(x, yy, 4, sunX));
        px(x, yy, ironCol(x, yy, 3, sunX));
        px(x, yy + 1, ironCol(x, yy, 1, sunX));
      }
      // 枠の縦柱
      for (let y = 19; y <= 38; y++) {
        rect(11, y, 2, 1, ironCol(11, y, 3, sunX));
        rect(55, y, 2, 1, ironCol(55, y, 2, sunX));
      }
      // 下枠レール
      for (let x = 11; x <= 57; x++) {
        px(x, 36, ironCol(x, 36, 4, sunX));
        px(x, 37, ironCol(x, 37, 2, sunX));
      }
      // 内側を彩る優雅な白い蔦スクロール（左右対称）
      for (const sgn of [-1, 1]) {
        const cx = 34;
        // 大きなS字の主蔓
        for (let k = 0; k <= 32; k++) {
          const u = k / 32;
          const x = cx + sgn * (4 + u * 17.5);
          const y = 34 - Math.sin(u * Math.PI * 1.15) * 14 + u * 3;
          px(x, y, ironCol(x, y, 4, sunX));
          px(x, y + 1, ironCol(x, y, 2, sunX));
        }
        // 渦巻きカール
        arc(cx + sgn * 16, 26, 4.5, 4.2, sgn > 0 ? 0.5 : 1.0, sgn > 0 ? 5.2 : 5.7, ironCol(cx + sgn * 16, 26, 3, sunX), 1);
        arc(cx + sgn * 9, 30, 3.8, 3.4, 0, Math.PI * 1.65, ironCol(cx + sgn * 9, 30, 3, sunX), 1);
        // 背もたれを飾る白い鋳鉄の葉モチーフ
        leafShape(cx + sgn * 7.5, 22.5, sgn * -0.55, 3, ironCol(cx + sgn * 7.5, 22.5, 5, sunX));
        leafShape(cx + sgn * 13.5, 20.5, sgn * 0.4, 3, ironCol(cx + sgn * 13.5, 20.5, 4, sunX));
        leafShape(cx + sgn * 18.5, 31, sgn * -0.4, 3, ironCol(cx + sgn * 18.5, 31, 4, sunX));
        // 上部の小さな葉アクセント（淡い若草色が差し込む）
        leafShape(cx + sgn * 12, 16, sgn * -0.7, 2, LEAF_C[1]);
        px(cx + sgn * 12, 15, LEAF_C[3]);
      }
      // 中央メダリオン（菱葉の紋章）
      oval(34, 24, 4.2, 5.2, ironCol(34, 24, 4, sunX));
      oval(34, 24, 2.2, 3.2, ironCol(34, 24, 1, sunX));
      oval(34, 24, 1.3, 2.0, ironCol(34, 24, 5, sunX));
      leafShape(34, 15.5, -Math.PI / 2, 3, ironCol(34, 15.5, 5, sunX));
      leafShape(34, 32, Math.PI / 2, 2, ironCol(34, 32, 4, sunX));
    }, rgb("#47536b"));

    // 座面のスラット（手前に少し傾斜して立体感を出す）
    part(() => {
      for (let row = 0; row < 4; row++) {
        const y = 38 + row * 2.1;
        const inset = (3 - row) * 1.4;
        const x0 = Math.round(9 + inset), x1 = Math.round(59 - inset);
        for (let x = x0; x <= x1; x++) {
          px(x, y, ironCol(x, y, 5 - (row === 3 ? 1 : 0), sunX));
          px(x, y + 1, ironCol(x, y + 1, row === 3 ? 1 : 2, sunX));
        }
      }
      // 座面前縁のカーブモール
      for (let x = 9; x <= 59; x++) {
        px(x, 46, ironCol(x, 46, 0, sunX));
      }
    }, CK);

    // 前脚と優雅なアームレストのカーブ
    part(() => {
      for (const sgn of [-1, 1]) {
        const topX = 34 + sgn * 23;
        const botX = 34 + sgn * 24;
        // 湾曲アームレスト
        const armX0 = 34 + sgn * 22.5, armX1 = 34 + sgn * 25.5;
        line(armX0, 31, armX1, 35, IRON[4], 2);
        line(armX1, 35, armX1, 44, IRON[3], 2);
        // 曲線前脚（カブリオール脚風）
        line(armX1, 44, botX, 50, IRON[3], 2);
        line(botX, 50, botX + sgn * 1, 56, IRON[2], 2);
        // 脚先の丸いフットキャップ
        oval(botX + sgn * 1, 56, 2.1, 1.4, IRON[1]);
        px(botX, 55, IRON[4]);
        // 肘掛け下の渦巻き支柱
        arc(topX + sgn * 0.5, 42, 2.8, 3.2, 0.2, Math.PI * 1.4, IRON[3], 1);
      }
      // 脚を繋ぐ横貫（下部の強度バー）
      line(14, 51, 54, 51, IRON[2], 1);
      line(14, 50, 54, 50, IRON[4], 1);
      // 右端にちょこんと絡まる生きた蔦の小さな葉
      leafShape(57, 34, 0.35, 2, LEAF_C[1]);
      px(57, 33, LEAF_C[3]);
      leafShape(58, 38, -0.5, 2, LEAF_C[0]);
      px(58, 37, LEAF_C[2]);
    }, CK);

    // 陽だまりの中を漂う小さな金の光の粒
    const mx1 = Math.round(sunX - 2 + Math.sin(t) * 2);
    const my1 = Math.round(18 + Math.cos(t * 2) * 3);
    if (mx1 >= 12 && mx1 <= 56) {
      px(mx1, my1, MOTE);
      if (f % 16 < 10) { px(mx1 + 1, my1, IRON[5]); px(mx1, my1 - 1, IRON[5]); }
    }
    const mx2 = Math.round(sunX + 3 + Math.cos(t) * 2);
    const my2 = Math.round(32 + Math.sin(t * 2) * 3);
    if (mx2 >= 12 && mx2 <= 56 && (f % 24 < 16)) px(mx2, my2, MOTE);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_garden_bench_16bit;
},
function(){
const magnetic_field_filings_16bit = (() => {
  // 鉄粉が描く棒磁石の磁力線　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const BOARD = ["#97a6bd", "#b7c4d9", "#d6e0f0", "#ecf2fa", "#ffffff"].map(rgb);
  const RED = ["#7a1826", "#ad2636", "#d9414a", "#fa7570"].map(rgb);
  const BLUE = ["#193269", "#2852a3", "#4079d9", "#78aff5"].map(rgb);
  const IRON = ["#251728", "#35374a", "#50546b", "#788099"].map(rgb);
  const SEP = ["#8f9db5", "#ccd6e6", "#f2f6fc"].map(rgb);
  const GLINT = rgb("#9ce8ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function roundRect(x, y, w, h, r, fn) {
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const pulse = Math.sin(t) * 1.1;

    // 観察板の下から覗く棒磁石の土台（奥行き感）
    part(() => {
      // 白い観察板（角丸・厚みベベル付き）
      roundRect(6, 13, 56, 46, 5, (i, j, w, h) => j < 38 ? BOARD[0] : BOARD[0]);
      roundRect(6, 10, 56, 46, 5, (i, j) => {
        if (j === 0) return CW;
        if (j >= 43) return BOARD[1];
        if (j < 6) return BOARD[4];
        if (i < 3) return BOARD[4];
        if (i > 52) return BOARD[2];
        return BOARD[3];
      });
      // 内側のわずかな凹み枠
      for (let x = 11; x <= 56; x++) { px(x, 14, BOARD[1]); px(x, 51, BOARD[4]); }
      for (let y = 14; y <= 51; y++) { px(11, y, BOARD[1]); px(56, y, BOARD[4]); }
    }, CK);

    // 板の下に透けて見える赤青棒磁石（文字なし）
    part(() => {
      const mx = 16, my = 28, mw = 36, mh = 11;
      // 左半分の赤（N極側・色のみ）
      rect(mx, my, 17, mh, RED[1]);
      rect(mx, my, 17, 3, RED[2]);
      rect(mx + 1, my + 1, 15, 1, RED[3]);
      rect(mx, my + mh - 2, 17, 2, RED[0]);
      // 右半分の青（S極側・色のみ）
      rect(mx + 19, my, 17, mh, BLUE[1]);
      rect(mx + 19, my, 17, 3, BLUE[2]);
      rect(mx + 20, my + 1, 15, 1, BLUE[3]);
      rect(mx + 19, my + mh - 2, 17, 2, BLUE[0]);
      // 中央の銀の境界帯
      rect(mx + 17, my, 2, mh, SEP[1]);
      rect(mx + 17, my, 2, 3, SEP[2]);
      rect(mx + 17, my + mh - 2, 2, 2, SEP[0]);
      // 文字なし：極の色分け（赤・青）と銀の境界帯、小さな丸い極留めドットで表現
      px(mx + 4, my + 5, RED[3]);
      px(mx + 31, my + 5, BLUE[3]);
      rect(mx + 2, my + 2, 13, 1, CW);
      rect(mx + 21, my + 2, 13, 1, BLUE[3]);
    }, CK);

    // 観察板の上の磁力線（砂鉄の弧が観察板内に綺麗に収まって波打つ）
    const pL = 17, pR = 50, cy = 33.5;
    // 上下3重の美しい双極子ループ
    const loops = [
      { rH: 7.5, n: 26, off: 0 },
      { rH: 12.2, n: 36, off: 0.25 },
      { rH: 16.5, n: 44, off: 0.5 }
    ];
    for (const sgn of [-1, 1]) {
      for (let li = 0; li < loops.length; li++) {
        const lp = loops[li];
        const amp = lp.rH + sgn * 0.4 + Math.sin(t + li * 0.9) * 1.1;
        for (let k = 0; k <= lp.n; k++) {
          const u = k / lp.n;
          const x = pL + (pR - pL) * u + Math.sin(u * Math.PI) * 0;
          const bulge = Math.sin(u * Math.PI);
          const wave = Math.sin(u * Math.PI * 3 - t * 2 + li) * 0.55;
          const spread = (li + 1) * 1.5;
          const xx = x + (u - 0.5) * 2 * spread * bulge * 0.22;
          const yy = cy + sgn * (4.5 + amp * Math.pow(bulge, 0.72) + wave);
          // 磁力線に沿う砂鉄の粒の脈動・流れ
          const flow = ((u * 8 - f / 6 + li * 0.4) % 1 + 1) % 1;
          if (flow > 0.72) continue;
          const col = flow < 0.14 ? IRON[3] : flow < 0.34 ? IRON[2] : (k % 2 === 0 ? IRON[0] : IRON[1]);
          px(xx, yy, col);
          if (li > 0 && k % 3 === 0) px(xx, yy + sgn, IRON[2]);
          // わずかな粒の散らばり
          if (k % 4 === 1 && yy > 14 && yy < 51) px(xx, yy - sgn, IRON[3]);
        }
      }
    }

    // 両極から外へ広がる扇状の砂鉄ひげ
    for (const [px0, dir] of [[pL - 1, -1], [pR + 1, 1]]) {
      for (const angDeg of [-48, -22, 0, 22, 48]) {
        const ang = (angDeg * Math.PI) / 180;
        const len = angDeg === 0 ? 7.5 : 8.5;
        for (let d = 1; d <= len; d++) {
          const flow = ((d / 3.2 - f / 12) % 1 + 1) % 1;
          if (flow > 0.74) continue;
          const wave = Math.sin(d * 0.8 - t * 2) * 0.35;
          const xx = px0 + dir * d * Math.cos(ang);
          const yy = cy + d * Math.sin(ang) + wave;
          if (xx >= 9 && xx <= 58 && yy >= 14 && yy <= 51) {
            px(xx, yy, flow < 0.2 ? IRON[2] : IRON[0]);
          }
        }
      }
      // 極の縁に密に集まる砂鉄の房
      for (let j = -5; j <= 5; j++) {
        const ex = px0 + dir * (1 + Math.round((Math.sin(j * 2.1 + f * 0.25) + 1) * 0.6));
        px(ex, cy + j, IRON[0]);
        if (Math.abs(j) <= 3) px(ex + dir, cy + j, IRON[1]);
      }
    }

    // 磁力が強まる瞬間の小さなきらめき
    if (pulse > 0.3) {
      px(33, 18, GLINT); px(34, 18, CW);
      px(33, 49, GLINT); px(34, 49, CW);
    }
    if (pulse < -0.3) {
      px(14, 33, GLINT); px(53, 33, GLINT);
    }
    // アクリル板の斜めのツヤ筋
    for (let k = 0; k < 6; k++) {
      px(14 + k, 19 - k, CW);
      px(48 + k, 49 - k, BOARD[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_field_filings_16bit;
},
function(){
const wooden_darning_mushroom_16bit = (() => {
  // 靴下の穴を繕うキノコ型の木具　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const CAP = ["#704728", "#9c683d", "#c48d5a", "#e3b481", "#f5d6a6", "#fcead0", "#fff7eb"].map(rgb);
  const STEM = ["#5c3720", "#825232", "#ad7449", "#d19b6b", "#ebbf8f"].map(rgb);
  const UNDER = ["#4d2e1b", "#6e4429", "#94603d"].map(rgb);
  const STEEL = ["#465066", "#707e99", "#a3b3cc", "#d6e2f2", "#ffffff"].map(rgb);
  const THREAD = ["#731426", "#b0203a", "#e33952", "#ff7585"].map(rgb);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 斜め軸に沿った滑らかなキノコ型木具の描画
  const ca = Math.cos(-0.46), sa = Math.sin(-0.46);
  const cx0 = 33, cy0 = 30;
  function toLocal(x, y) {
    const dx = x - cx0, dy = y - cy0;
    return [dx * ca - dy * sa, dx * sa + dy * ca];
  }
  function toWorld(u, v) {
    return [cx0 + u * ca + v * sa, cy0 - u * sa + v * ca];
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const stitch = (f / 48);

    // 持ち手（ろくろ挽きの可愛い丸軸）
    part(() => {
      for (let v = 6; v <= 28; v += 0.5) {
        const u = (v - 6) / 22;
        // くびれ→膨らみ→丸い柄尻
        let r = 4.6 + Math.sin(u * Math.PI * 0.92) * 3.1;
        if (v < 9) r = 5.2 - (v - 6) * 0.25;
        if (v > 24.5) r *= Math.sqrt(Math.max(0, 1 - Math.pow((v - 24.5) / 4.2, 2)));
        const [wx, wy] = toWorld(0, v);
        oval(wx, wy, r, r * 0.85, (x, y) => {
          const [lu, lv] = toLocal(x, y);
          const grain = Math.sin(lu * 1.1 + Math.sin(lv * 0.28) * 1.2) * 0.08;
          const groove = (Math.abs(lv - 10) < 0.8 || Math.abs(lv - 23.5) < 0.8) ? -0.22 : 0;
          const l = 0.56 - (lu / (r + 1)) * 0.36 + grain + groove;
          return pick(STEM, Math.max(0.05, Math.min(0.95, l)), x, y, 0.5);
        });
      }
      // 持ち手のツヤ線
      for (let v = 12; v <= 23; v++) {
        const [wx, wy] = toWorld(-2.2, v);
        px(wx, wy, STEM[4]);
      }
    }, CK);

    // 傘の裏側（影の楕円皿）
    part(() => {
      for (let y = 10; y <= 57; y++) {
        for (let x = 8; x <= 57; x++) {
          const [u, v] = toLocal(x, y);
          const e = (u * u) / (22.5 * 22.5) + ((v - 4) * (v - 4)) / (9.5 * 9.5);
          if (e <= 1) {
            const l = 0.44 - u * 0.02 + Math.sin(u * 0.45) * 0.1;
            px(x, y, pick(UNDER, Math.max(0.08, Math.min(0.9, l)), x, y, 0.5));
          }
        }
      }
    }, CK);

    // 丸く滑らかな白木の傘ドーム
    part(() => {
      for (let y = 4; y <= 48; y++) {
        for (let x = 4; x <= 60; x++) {
          const [u, v] = toLocal(x, y);
          // 上半分は大きな丸ドーム、下縁は穏やかなカーブ
          const rx = 24.0;
          const inDome = v <= 4.0 && (u * u) / (rx * rx) + ((v - 4.0) * (v - 4.0)) / (23.0 * 23.0) <= 1;
          const inRim = v > 4.0 && (u * u) / (rx * rx) + ((v - 4.0) * (v - 4.0)) / (6.0 * 6.0) <= 1;
          if (!inDome && !inRim) continue;
          const nx = u / rx, ny = (v + 3.5) / 23;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny * 0.55)));
          const ring = Math.sin(Math.hypot(u * 0.85, (v + 4.5) * 1.15) * 0.72) * 0.12;
          const spec = Math.exp(-((nx + 0.36) * (nx + 0.36) * 8 + (ny + 0.25) * (ny + 0.25) * 8)) * 0.35;
          const l = 0.24 + 0.58 * Math.max(0, -0.48 * nx - 0.55 * ny + 0.68 * z) + ring + spec;
          px(x, y, pick(CAP, Math.max(0.05, Math.min(0.99, l)), x, y, 0.48));
        }
      }
      // 傘左上の白木光沢ドット帯
      for (let k = 0; k < 7; k++) {
        const [wx, wy] = toWorld(-11 + k * 1.5, -8 + Math.abs(k - 3) * 0.8);
        px(wx, wy, k === 2 || k === 3 ? CW : CAP[5]);
        px(wx, wy + 1, CAP[5]);
      }
      // 傘の上のかがり縫いの小さな赤い下縫いステッチ
      const sewn = [[-8, -4], [-5, -6], [-2, -7], [1, -6.5]];
      for (let i = 0; i < sewn.length; i++) {
        const [u, v] = sewn[i];
        const [wx, wy] = toWorld(u, v);
        line(wx - 1, wy + 1, wx + 2, wy - 1, THREAD[2]);
        px(wx, wy - 1, THREAD[3]);
      }
      // クロス縫い跡（可愛いダーニング感）
      for (const [u, v] of [[-6.5, -2.5], [-3.5, -3.5], [-0.5, -4]]) {
        const [wx, wy] = toWorld(u, v);
        line(wx - 1, wy - 1, wx + 1, wy + 1, THREAD[1]);
      }
    }, CK);

    // 傘の上をすっと一針通る銀の針と揺れる赤い刺繍糸
    const slide = Math.sin(t) * 6.5;
    const dip = Math.sin(t * 2) * 1.2;
    const [tipX, tipY] = toWorld(2 + slide, -9 + dip);
    const [eyeX, eyeY] = toWorld(18 + slide, -15 + dip * 0.5);

    // 赤い刺繍糸（後ろにふわりとS字カーブを描いてたなびく）
    part(() => {
      let qx = eyeX, qy = eyeY;
      for (let k = 1; k <= 22; k++) {
        const u = k / 22;
        const nx = eyeX + u * (14 - slide * 0.5) + Math.sin(u * 4.5 - t * 2) * 2.4;
        const ny = eyeY + u * 22 + Math.cos(u * 3.5 - t) * 2.2;
        if (nx > 62) continue;
        line(qx, qy, nx, ny, u < 0.25 ? THREAD[3] : u < 0.7 ? THREAD[2] : THREAD[1]);
        qx = nx; qy = ny;
      }
      // 傘表面と針を結ぶ引き糸
      const [ancX, ancY] = toWorld(0, -6.5);
      if (stitch < 0.75) {
        const midX = (ancX + eyeX) / 2 - 2;
        const midY = (ancY + eyeY) / 2 + 3 + Math.sin(t) * 1.5;
        line(ancX, ancY, midX, midY, THREAD[2]);
        line(midX, midY, eyeX, eyeY, THREAD[3]);
      }
    }, CK);

    // 銀の縫い針
    part(() => {
      line(tipX, tipY, eyeX, eyeY, STEEL[1], 2);
      line(tipX, tipY, eyeX - 1, eyeY, STEEL[3], 1);
      // 針先の鋭い光
      const glintU = ((f % 24) / 24);
      const gx = tipX + (eyeX - tipX) * glintU;
      const gy = tipY + (eyeY - tipY) * glintU;
      px(gx, gy, CW); px(gx + 1, gy, CW);
      // 針穴
      px(eyeX - 1, eyeY, CK);
      px(tipX, tipY, CW);
    }, CK);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_darning_mushroom_16bit;
},
function(){
const laser_distance_measure_16bit = (() => {
  // 赤い点を照射するレーザー距離計　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const YEL = ["#7d520c", "#b87f14", "#e6ab22", "#ffd245", "#ffea8a"].map(rgb);
  const RUB = ["#22232f", "#343747", "#4c5166", "#6a718a"].map(rgb);
  const LCD = ["#142e30", "#1e4a47", "#327a6f", "#5ec4a7", "#a8f2d4"].map(rgb);
  const BTN = ["#7d1822", "#bd2834", "#f04c54", "#ff8e8f"].map(rgb);
  const LAS = ["#8a101d", "#d92230", "#ff5259", "#ffada8", "#ffffff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 右上方向へ向かう小型ボディ座標変換（傾き 約-28度）
  const ang = -0.48, ca = Math.cos(ang), sa = Math.sin(ang);
  const ox = 25, oy = 42;
  function lw(u, v) { return [ox + u * ca - v * sa, oy + u * sa + v * ca]; }

  function scene(f) {
    // レーザーの位相: 0-9準備, 10-16照射伸び, 17-34点滅計測完了, 35-47収束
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

    // ストラップひも（左下端）
    part(() => {
      const [sx, sy] = lw(-19, 1);
      line(sx, sy, sx - 3, sy + 5, RUB[1], 1);
      line(sx - 3, sy + 5, sx - 1, sy + 9, RUB[0], 1);
    }, CK);

    // 頑丈な黄色と黒の測距機器本体
    part(() => {
      for (let v = -11; v <= 12; v += 0.5) {
        for (let u = -18; u <= 18; u += 0.5) {
          // わずかに角を落とした耐衝撃ボディ
          const corner = Math.max(0, Math.abs(u) - 14.5) + Math.max(0, Math.abs(v) - 7.5);
          if (corner > 3.6) continue;
          const [wx, wy] = lw(u, v);
          // 下側エッジ（厚み影）
          if (v > 9.0) {
            px(wx, wy, Math.abs(u) > 9 ? RUB[0] : YEL[0]);
            continue;
          }
          // 黒い耐衝撃ラバーガード（上下左右のグリップ帯）
          const isGuard = (Math.abs(u) > 13.5 && Math.abs(v) > 2.5) || Math.abs(v) > 7.8 || u < -15.5 || (u > 14 && v < 4);
          if (isGuard) {
            const rib = (Math.round(u * 0.8) % 2 === 0 && Math.abs(v) > 8) ? -1 : 0;
            const lv = v < -6 ? 2 : v > 5 ? 0 : 1;
            px(wx, wy, RUB[Math.max(0, Math.min(3, lv + rib))]);
            continue;
          }
          // 黄色ボディの立体グラデーション
          let yl = 2;
          if (v < -5) yl = 4;
          else if (v < -1) yl = 3;
          else if (v > 5) yl = 1;
          // 液晶とボタンの凹み枠
          if (u >= -11 && u <= 4 && v >= -6.5 && v <= 2.5) yl = 0;
          px(wx, wy, YEL[yl]);
        }
      }

      // 液晶窓（文字なし：バーグラフと距離ラインのみ表示）
      for (let v = -5.5; v <= 1.5; v += 0.5) {
        for (let u = -9.5; u <= 2.5; u += 0.5) {
          const [wx, wy] = lw(u, v);
          const bg = v < -3.5 ? LCD[0] : LCD[1];
          px(wx, wy, bg);
        }
      }
      // 液晶内のグラフィカル距離バー＆計測アイコン
      const barFill = doneGlow ? 10 : Math.max(1, Math.round(beamLen * 9));
      for (let k = 0; k < barFill; k++) {
        const [bx, by] = lw(-8 + k, -2.5);
        px(bx, by, doneGlow ? LCD[4] : LCD[3]);
        const [bx2, by2] = lw(-8 + k, -1.5);
        px(bx2, by2, LCD[2]);
      }
      // 完了時の点滅インジケータ四角
      const [ix, iy] = lw(-7.5, 0);
      px(ix, iy, doneGlow ? CW : LCD[3]);
      px(ix + 1, iy, doneGlow ? LCD[4] : LCD[2]);
      // 画面左上のツヤ筋
      const [hx0, hy0] = lw(-8.5, -4.5);
      const [hx1, hy1] = lw(-3, -4.5);
      line(hx0, hy0, hx1, hy1, LCD[3]);

      // 赤い測定ボタン（押下反応）
      const [rx, ry] = lw(8.5, pressed ? -1.5 : -2.5);
      oval(rx, ry, 2.7, 2.7, BTN[0]);
      oval(rx, ry - 0.3, 2.2, 2.1, pressed ? BTN[1] : BTN[2]);
      px(rx - 1, ry - 1, pressed ? BTN[2] : BTN[3]);
      // 小さな黒の補助キー4個
      for (const [bu, bv] of [[6.5, 3.5], [10.5, 3.5], [-6, 5.2], [-1, 5.2]]) {
        const [kx, ky] = lw(bu, bv);
        oval(kx, ky, 1.3, 1.2, RUB[2]);
        px(kx, ky, RUB[3]);
      }
      // 先端の赤いレーザー射出レンズ
      const [lx, ly] = lw(17.5, -2.5);
      oval(lx, ly, 2.1, 2.1, f >= 8 && f < 38 ? LAS[2] : LAS[0]);
      if (f >= 8 && f < 38) px(lx, ly, CW);
    }, CK);

    // 真っ直ぐ右上へ伸びるレーザー光線と赤い着弾点
    if (beamLen > 0.02) {
      const [s0x, s0y] = lw(19.5, -2.5);
      const tx = 61, ty = 12;
      const ex = s0x + (tx - s0x) * beamLen;
      const ey = s0y + (ty - s0y) * beamLen;
      // 外側グロウ縁
      line(s0x, s0y, ex, ey, beamBright > 0.7 ? LAS[2] : LAS[1], 3);
      // 明るい芯線
      line(s0x, s0y, ex, ey, beamBright > 0.7 ? CW : LAS[3], 1);
      // 光点バースト（目標面へ着弾）
      if (beamLen > 0.85) {
        const rDot = beamBright > 0.7 ? 2.4 : 1.5;
        part(() => {
          oval(tx, ty, rDot, rDot, LAS[2]);
          px(tx, ty, CW);
          if (beamBright > 0.7) {
            px(tx - 3, ty, LAS[3]); px(tx + 3, ty, LAS[3]);
            px(tx, ty - 3, LAS[3]); px(tx, ty + 3, LAS[3]);
          }
        }, LAS[0]);
      }
    }
    // 計測完了時の目標側の小さな確認リング
    if (f >= 24 && f < 32) {
      const rad = 2 + (f - 24) * 0.6;
      const tx = 61, ty = 12;
      for (let a = 0; a < 8; a++) {
        const th = (a / 8) * Math.PI * 2;
        px(tx + Math.cos(th) * rad, ty + Math.sin(th) * rad, LAS[3]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    // frame 0 で赤いレーザー線がぴっと伸びた印象的な瞬間が見えるよう位相調整
    scene(((Math.floor(frame) + 18) % 48 + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laser_distance_measure_16bit;
},
function(){
const dragonfly_compound_eye_16bit = (() => {
  // 六角網目が輝く複眼　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const EMG = ["#0a3026", "#115440", "#1b7d5c", "#2db078", "#58d99a", "#9cf5bf", "#dcffe6"].map(rgb);
  const SOCKET = ["#1f2e30", "#314a47", "#4d7066", "#789e8c"].map(rgb);
  const RAINBOW = ["#ff6ba6", "#ffad52", "#fff066", "#7af59b", "#59e0ff", "#a482ff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = CW) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      px(x, y, CW);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? col : CW;
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
    }, CK);
  }

  // 六角格子距離（各画素が属するハニカムセルの中心と境界近さを返す）
  function hexCell(u, v) {
    const s = 4.6;
    const h = s * 0.866;
    const row = Math.round(v / h);
    let bestD = 99, secondD = 99, bestX = 0, bestY = 0;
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

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const cx = 35, cy = 33, rx = 24, ry = 23;
    // 複眼の表面をぐるりと巡る七色の光点座標
    const orbX = cx + Math.cos(t) * 14;
    const orbY = cy + Math.sin(t) * 12;
    const rainIdx = Math.floor((f / 48) * RAINBOW.length * 2) % RAINBOW.length;
    const rainCol = RAINBOW[rainIdx];
    const rainNext = RAINBOW[(rainIdx + 1) % RAINBOW.length];

    // 虫の眼窩を思わせる外側の濃いキチン質の縁受け（左下〜下）
    part(() => {
      for (let y = 12; y <= 61; y++) {
        for (let x = 7; x <= 59; x++) {
          const u = (x - 32) / 23.5, v = (y - 36) / 23.0;
          if (u * u + v * v <= 1 && (u < 0.25 || v > -0.1)) {
            const l = 0.42 - 0.28 * u - 0.22 * v;
            px(x, y, SOCKET[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
          }
        }
      }
      // 小さな角ばった額飾りプレート（トンボらしい質感）
      for (let y = 47; y <= 58; y++) {
        for (let x = 14; x <= 32; x++) {
          if ((x - 22) * (x - 22) / 95 + (y - 53) * (y - 53) / 34 <= 1) {
            px(x, y, y < 52 ? SOCKET[2] : SOCKET[0]);
          }
        }
      }
    }, CK);

    // 宝石のように大きなエメラルド色の複眼本体＋六角格子
    part(() => {
      for (let y = cy - ry; y <= cy + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          // わずかに勾玉・アーモンド寄りの有機的な複眼輪郭
          const squash = nx + ny * 0.14;
          const r2 = squash * squash + ny * ny;
          if (r2 > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - r2));
          // 球面に沿って遠近圧縮した六角網目座標
          const warp = 1 + (1 - z) * 0.42;
          const hu = (x - cx) * warp;
          const hv = (y - cy) * warp;
          const hc = hexCell(hu, hv);
          const isSeam = hc.edge < 0.78;

          // 基本球面ライティング
          const diff = Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z);
          const rim = r2 > 0.72 ? (r2 - 0.72) * 0.55 : 0;
          let lv = 0.14 + diff * 0.72 + rim;
          if (isSeam) lv -= 0.36;
          else if (hc.dist < 1.15 && diff > 0.42) lv += 0.2;

          // 左上の大きな宝石ツヤ帯
          const spec = Math.hypot((nx + 0.38) * 1.1, (ny + 0.36) * 0.9);
          if (spec < 0.24 && !isSeam) {
            px(x, y, spec < 0.12 ? CW : EMG[6]);
            continue;
          }

          // 七色の光点が巡るセルを格子を保ったまま滑らかに虹色きらめき
          const dOrb = Math.hypot(x - orbX, y - orbY);
          const dCell = Math.hypot(cx + hc.cx / warp - orbX, cy + hc.cy / warp - orbY);
          if (!isSeam && dCell < 10.5) {
            if (dOrb < 2.2) { px(x, y, CW); continue; }
            if (dCell < 5.0 && hc.dist < 1.7) { px(x, y, rainCol); continue; }
            if (dCell < 8.5 && hc.dist < 1.4) { px(x, y, rainNext); continue; }
            if (dCell < 10.5) lv += 0.22;
          }

          // 右下の逆光ツヤ点
          if (nx > 0.42 && ny > 0.30 && r2 > 0.60 && r2 < 0.86 && !isSeam) {
            px(x, y, EMG[4]);
            continue;
          }

          const idx = Math.max(0, Math.min(EMG.length - 1, Math.floor(lv * EMG.length)));
          px(x, y, EMG[idx]);
        }
      }
    }, CK);

    // 巡る虹色の光点に合わせた鋭い星型ハイライト
    if (f % 16 < 8) {
      const sz = [1, 2, 3, 3, 2, 1, 0, 0][f % 16];
      if (sz > 0) star(orbX, orbY, sz, rainCol);
    }
    const t2 = (f + 24) % 48;
    if (t2 % 16 < 7) {
      star(24, 21, [1, 2, 2, 2, 1, 1, 0][t2 % 16], EMG[6]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonfly_compound_eye_16bit;
},
function(){
const hot_spiced_hibiscus_mug_16bit = (() => {
  // 八角が香る温かいハイビスカス茶　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const mist = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const MUG = ["#828fa8", "#a8b6cf", "#ced9eb", "#edf2fa", "#ffffff"].map(rgb);
  const TEA = ["#47091e", "#781131", "#b51e45", "#e63c5e", "#ff7589", "#ffb8c4"].map(rgb);
  const ANISE = ["#361910", "#5e2d1b", "#8f4828", "#bf6f3a", "#e6a365"].map(rgb);
  const SEED = ["#29120a", "#783a1a", "#c98544"].map(rgb);
  const PETAL = ["#a8163a", "#e03657", "#ff8298"].map(rgb);
  const MIST_C = rgb("#ffecf0");
  const MIST_E = rgb("#cf8c9e");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const cycle = ((k - Math.floor(f / 2) + seed * 4) % 12 + 12) % 12;
      if (cycle >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.7) * 2.0);
      const sy = Math.round(y - k);
      mist.push([sx, sy]);
      if (k < h - 3) mist.push([sx + 1, sy]);
    }
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 0.9;
    const rot = Math.sin(t * 2) * 0.08;

    // ぽってり可愛い白いマグの持ち手（右）
    part(() => {
      for (let i = 0; i <= 36; i++) {
        const a = -Math.PI * 0.48 + (i / 36) * Math.PI * 0.96;
        const hx = 47 + Math.cos(a) * 9.5;
        const hy = 41 + Math.sin(a) * 9.0;
        oval(hx, hy, 2.7, 2.5, (x, y) => {
          const l = 0.62 - (y - hy) * 0.16 - (x - hx) * 0.08;
          return pick(MUG, Math.max(0.08, Math.min(0.98, l)), x, y, 0.4);
        });
      }
      for (let i = 4; i <= 14; i++) {
        const a = -Math.PI * 0.45 + (i / 36) * Math.PI * 0.96;
        px(47 + Math.cos(a) * 9.8, 39.5 + Math.sin(a) * 8.6, CW);
      }
    }, CK);

    // 白い丸マグ本体（少し上から覗くアングル）
    part(() => {
      const cx = 31, yTop = 30, yBot = 54;
      for (let y = yBot; y >= yTop; y--) {
        const hRatio = (y - yTop) / (yBot - yTop);
        // ぽってり丸い膨らみ
        const bulge = 1 + Math.sin(hRatio * Math.PI * 0.92) * 0.14 - Math.pow(hRatio, 4) * 0.18;
        const rx = 18.2 * bulge;
        const ry = 8.4 - hRatio * 1.4;
        oval(cx, y, rx, ry, (x, y0) => {
          const u = (x - cx) / rx;
          const spec = Math.exp(-Math.pow((u + 0.46) * 4.2, 2)) * 0.35;
          const l = 0.52 - 0.32 * u + spec - hRatio * 0.18;
          return pick(MUG, Math.max(0.05, Math.min(0.98, l)), x, y0, 0.5);
        });
      }
      // マグ胴の可愛い小さなハイビスカス花模様
      const fx = 31, fy = 48;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        oval(fx + Math.cos(a) * 2.2, fy + Math.sin(a) * 1.7, 1.3, 1.1, i < 2 ? PETAL[2] : PETAL[1]);
      }
      px(fx, fy, rgb("#ffe066"));

      // 左側の大きな磁器ツヤ帯
      for (let y = 39; y <= 51; y++) {
        px(16 + (y > 46 ? 1 : 0), y, CW);
        px(17 + (y > 46 ? 1 : 0), y, MUG[3]);
      }

      // 飲み口の厚いリム
      oval(cx, yTop, 18.8, 9.2, (x, y) => {
        const u = (x - cx) / 18.8, v = (y - yTop) / 9.2;
        return pick(MUG, 0.72 - 0.18 * u - 0.14 * v, x, y, 0.35);
      });
      // マグ内側の上壁
      oval(cx, yTop + 0.4, 16.0, 7.6, (x, y) => {
        const v = (y - yTop) / 7.6;
        return pick(MUG, Math.max(0.15, 0.35 + v * 0.32), x, y, 0.4);
      });

      // 鮮やかな紅色のハイビスカスティー液面
      const ly = yTop + 2.0;
      oval(cx, ly, 15.6, 6.9, (x, y) => {
        const u = (x - cx) / 15.6, v = (y - ly) / 6.9;
        const r = Math.hypot(u, v);
        // 八角のまわりから静かに広がるさざ波
        const rip = Math.sin(r * 11 - t * 2) * 0.12;
        const glow = Math.max(0, 1 - r * 0.9) * 0.3;
        const l = 0.45 - 0.18 * u - 0.2 * v + glow + rip;
        return pick(TEA, Math.max(0.05, Math.min(0.96, l)), x, y, 0.45);
      });

      // 液面のツヤ弧
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.85 + (i / 14) * Math.PI * 0.52;
        const hx = cx + Math.cos(a) * 12.2;
        const hy = ly + Math.sin(a) * 5.0;
        px(hx, hy, i > 4 && i < 10 ? CW : TEA[5]);
      }

      // 浮かぶ小さな花びらの欠片2つ
      oval(21, ly + 1.5 + Math.sin(t + 1) * 0.5, 1.8, 1.1, PETAL[2]);
      oval(41, ly - 1.4 - Math.sin(t) * 0.5, 1.6, 1.0, PETAL[1]);

      // 液面中央に浮かぶ星形の八角（スターアニス）
      const ax = cx + 0.5, ay = ly + 0.2 + bob;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + rot;
        const ex = ax + Math.cos(a) * 7.6;
        const ey = ay + Math.sin(a) * 4.2;
        line(ax, ay, ex, ey, ANISE[0], 2);
        line(ax, ay, ax + Math.cos(a) * 6.4, ay + Math.sin(a) * 3.5, Math.sin(a) < 0 ? ANISE[3] : ANISE[2], 1);
        // 中の小さな丸い種子
        const mx = ax + Math.cos(a) * 3.8;
        const my = ay + Math.sin(a) * 2.1;
        oval(mx, my, 1.1, 0.7, SEED[1]);
        px(mx, my, ANISE[4]);
        px(ex, ey, ANISE[0]);
      }
      oval(ax, ay, 1.8, 1.2, ANISE[0]);
      px(ax, ay, ANISE[4]);

      // 液面の宝石きらめき
      const spPhase = f % 24;
      if (spPhase < 6) {
        const sx = 24, sy = ly - 2;
        px(sx, sy, CW);
        if (spPhase >= 2 && spPhase <= 3) {
          px(sx - 1, sy, TEA[5]); px(sx + 1, sy, TEA[5]); px(sx, sy - 1, TEA[5]); px(sx, sy + 1, TEA[5]);
        }
      }
      if ((f + 12) % 24 < 6) px(38, ly + 3, CW);
    }, CK);

    // 赤みを帯びた温かな湯気
    steam(23, 21, 11, f, 0);
    steam(31, 20, 13, f, 1);
    steam(39, 21, 11, f, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    mist.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    for (const [mx, my] of mist) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + ax, y = my + ay;
        if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4 && !main[y * N + x]) main[y * N + x] = MIST_E;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 3 && my >= 3 && mx <= N - 4 && my <= N - 4) main[my * N + mx] = MIST_C;
    }
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spiced_hibiscus_mug_16bit;
},
function(){
const canal_lock_wheel_gate_16bit = (() => {
  // 運河の水門を開ける手動輪っか柱　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const STONE = ["#3f4759", "#5c6780", "#7d8aa6", "#a3b0c9", "#c9d4e8"].map(rgb);
  const MOSS = ["#2c5942", "#47855c", "#74b876"].map(rgb);
  const BLUE = ["#142c52", "#204b85", "#3270b8", "#589ce3", "#9ccbf7"].map(rgb);
  const RED = ["#59111c", "#911d2c", "#cc313f", "#f05f5d", "#ffa39b"].map(rgb);
  const BRASS = ["#593e12", "#8f671e", "#c99a32", "#f0c954", "#fff09c"].map(rgb);
  const STEEL = ["#41495c", "#68748f", "#99a8c4", "#d1dcf0"].map(rgb);
  const WOOD = ["#4a2716", "#784124", "#ad6338", "#d9925c"].map(rgb);
  const WATER = ["#1f5299", "#377fd1", "#6ebbf7", "#c4ecff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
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
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const raw = (f / 48) * Math.PI * 2;
    // ぎしぎしとした噛み合い感のある脈動回転（1回転で滑らかループ）
    const theta = raw + 0.08 * Math.sin(raw * 6);
    const gearAng = -theta * 2;
    const rackShift = Math.sin(raw * 6) * 0.6;
    const chug = Math.sin(raw * 6) > 0.78 ? 1 : 0;

    // 運河の水際と石堤土台
    part(() => {
      // 小さな運河の水帯（右端下部に添えて運河らしさを出す）
      rect(42, 54, 19, 7, WATER[0]);
      rect(42, 54, 19, 2, WATER[1]);
      for (let x = 44; x <= 59; x += 4) {
        const sx = x + ((Math.floor(f / 4) + x) % 3) - 1;
        px(sx, 55, WATER[3]); px(sx + 1, 55, WATER[2]);
        px(sx - 1, 58, WATER[2]);
      }
      // 石堤の切り石ブロック
      rect(8, 49, 44, 12, STONE[1]);
      rect(8, 49, 44, 3, STONE[3]);
      rect(8, 49, 44, 1, STONE[4]);
      rect(8, 59, 44, 2, STONE[0]);
      // 目地
      line(8, 54, 51, 54, STONE[0]);
      for (const mx of [20, 34, 46]) line(mx, 49, mx, 54, STONE[0]);
      for (const mx of [14, 27, 41]) line(mx, 54, mx, 60, STONE[0]);
      // ハイライトと苔の添え
      px(10, 51, STONE[4]); px(22, 51, STONE[4]); px(36, 51, STONE[4]);
      oval(12, 59, 2.5, 1.5, MOSS[1]); px(11, 58, MOSS[2]);
      oval(49, 51, 2.1, 1.2, MOSS[1]); px(48, 50, MOSS[2]);
      oval(49, 58, 2.4, 1.6, MOSS[0]); px(50, 57, MOSS[1]);
    }, CK);

    // 青い鋳鉄の歯車支柱
    part(() => {
      // 基礎フランジとボルト
      rect(18, 45, 22, 4, BLUE[1]);
      rect(18, 45, 22, 1, BLUE[3]);
      px(20, 46, STEEL[3]); px(37, 46, STEEL[3]);
      // 支柱本体（リブ入り円柱風）
      for (let y = 16; y <= 45; y++) {
        const w = y < 22 ? 12 : y > 40 ? 15 : 13;
        const x0 = 29 - Math.floor(w / 2);
        for (let x = x0; x < x0 + w; x++) {
          const u = (x - 29) / (w / 2);
          const col = u < -0.5 ? BLUE[3] : u < -0.1 ? BLUE[2] : u < 0.45 ? BLUE[1] : BLUE[0];
          px(x, y, col);
        }
      }
      // 縦の光沢帯
      line(25, 19, 25, 43, BLUE[4]);
      // 支柱の装飾帯リング
      rect(21, 35, 16, 2, BLUE[0]);
      rect(21, 34, 16, 1, BLUE[3]);
      // 上部ギアハウジング（丸頭）
      oval(29, 15, 7.2, 4.5, BLUE[2]);
      oval(29, 14, 5.2, 2.8, BLUE[3]);
      rect(25, 13, 3, 1, BLUE[4]);
      // 中央の縦ラック歯付きシャフト（上下に少し噛み合って軋む）
      const ry = Math.round(rackShift);
      rect(27, 8 + ry, 4, 9, STEEL[1]);
      line(27, 8 + ry, 27, 16 + ry, STEEL[3]);
      for (let k = 0; k < 4; k++) {
        rect(30, 9 + k * 2 + ry, 2, 1, STEEL[0]);
      }
      oval(29, 8 + ry, 2.6, 1.4, STEEL[2]);
      px(28, 7 + ry, CW);
    }, CK);

    // 支柱の窓から見えて噛み合う真鍮の歯車
    const gx = 32, gy = 25 + chug;
    part(() => {
      const teeth = 8;
      for (let i = 0; i < teeth; i++) {
        const a = gearAng + (i / teeth) * Math.PI * 2;
        const tx = gx + Math.cos(a) * 6.8;
        const ty = gy + Math.sin(a) * 6.8;
        oval(tx, ty, 1.6, 1.6, Math.sin(a) < 0 ? BRASS[3] : BRASS[1]);
      }
      oval(gx, gy, 5.5, 5.5, BRASS[2]);
      oval(gx - 0.8, gy - 0.8, 3.6, 3.6, BRASS[3]);
      oval(gx, gy, 2.1, 2.1, BRASS[0]);
      px(gx, gy, STEEL[2]);
      px(gx - 2, gy - 2, BRASS[4]);
    }, CK);

    // 大きな赤い鉄製ハンドル車輪（ぎしぎし回転）
    const wx = 43, wy = 29, wr = 14.0;
    part(() => {
      // 6本スポーク
      for (let i = 0; i < 6; i++) {
        const a = theta + (i / 6) * Math.PI * 2;
        const ex = wx + Math.cos(a) * (wr - 1.5);
        const ey = wy + Math.sin(a) * (wr - 1.5);
        line(wx, wy, ex, ey, Math.sin(a) < 0 ? RED[3] : RED[1], 2);
      }
      // 外側リム（赤鉄の立体リング）
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const rx = wx + Math.cos(a) * wr;
        const ry = wy + Math.sin(a) * wr;
        const light = -0.4 * Math.cos(a) - 0.65 * Math.sin(a);
        const col = light > 0.45 ? RED[4] : light > 0.1 ? RED[3] : light > -0.3 ? RED[2] : RED[1];
        oval(rx, ry, 2.1, 2.1, col);
      }
      // 左上リムの光沢弧
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.95 + (i / 10) * Math.PI * 0.5;
        px(wx + Math.cos(a) * (wr + 0.6), wy + Math.sin(a) * (wr + 0.6), CW);
      }
      // 中央ハブと真鍮ナット
      oval(wx, wy, 4.2, 4.2, RED[1]);
      oval(wx - 0.6, wy - 0.6, 2.8, 2.8, RED[3]);
      oval(wx, wy, 1.8, 1.8, BRASS[2]);
      px(wx - 0.5, wy - 0.5, BRASS[4]);
      // 回すための木製クランクハンドル（1本のスポークに装着）
      const ka = theta;
      const kx = wx + Math.cos(ka) * (wr + 0.5);
      const ky = wy + Math.sin(ka) * (wr + 0.5);
      oval(kx, ky, 2.6, 2.6, WOOD[1]);
      oval(kx - 0.6, ky - 0.6, 1.6, 1.6, WOOD[3]);
      px(kx - 1, ky - 1, CW);
    }, CK);

    // 噛み合いの小さな鉄きらめき（歯車クリック瞬間）
    if (chug) {
      px(gx - 6, gy - 3, CW);
      px(gx - 7, gy - 2, BRASS[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canal_lock_wheel_gate_16bit;
}
]);
