window.pixelBatch("7161-hi",[
function(){
const brass_soprano_sax_hi = (() => {
  // 真っ直ぐ伸びる金のソプラノサックス 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#694015");
  const OUT_D = rgb("#26140c");
  const BRASS = R("#48240a", "#66370f", "#874d15", "#ab681c", "#cc8824", "#e6ab34", "#f7ca4e", "#ffe276", "#fff2a8", "#fffbdd");
  const BORE = R("#160a0c", "#2a120e", "#441e12", "#622d18", "#83421f");
  const EBON = R("#14121f", "#242136", "#393554", "#544f76", "#78729e");
  const CORK = R("#5e3618", "#7d4a22", "#9e6331", "#bd7c44", "#d9985c");
  const PEARL = R("#8e9eb8", "#b4c3d8", "#d6e2f0", "#eef4fc", "#ffffff");
  const NOTE = R("#a66e0c", "#d89c18", "#f7c92c", "#ffe666", "#fff8b8");
  const W = rgb("#fffef6");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      if (r <= 0.6) px(cx, cy, typeof fn === "function" ? fn(cx, cy, 0, 0, t) : fn);
      else {
        const rr = Math.ceil(r);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) px(cx + dx, cy + dy, typeof fn === "function" ? fn(cx + dx, cy + dy, dx / r, dy / r, t) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function drawNote(x, y, kind, sz) {
    part(() => {
      if (kind === 0) {
        oval(x, y, sz, sz, (qx, qy, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.25 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z);
          if (Math.hypot(u + 0.3, v + 0.3) < 0.3) return W;
          return NOTE[clamp(Math.floor(l * NOTE.length), 0, NOTE.length - 1)];
        });
      } else {
        oval(x - 2.5, y + 4.5, 5.2, 3.8, (qx, qy, u, v) => NOTE[clamp(Math.floor((0.68 - 0.35 * v - 0.2 * u) * NOTE.length), 0, NOTE.length - 1)]);
        seg(x + 2.2, y + 4.0, x + 2.2, y - 9.5, 1.3, NOTE[3]);
        seg(x + 2.2, y - 9.5, x + 9.2, y - 4.8, 1.5, NOTE[4]);
        seg(x + 2.2, y - 6.8, x + 8.5, y - 2.2, 1.0, NOTE[2]);
      }
    }, OUT_L, OUT_D);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    px(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const c = k >= rr - 1 ? NOTE[3] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a * 2) * 2.5;
    // 左下のマウスピース -> 右上の大きなフレアベル
    const x0 = 24, y0 = 138 + bob;
    const x1 = 107, y1 = 55 + bob;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;
    const sheenT = (f % 24) / 24;

    // 1. 裏側のキーガード・親指フック・連動長ロッド
    part(() => {
      const hx = x0 + ux * 71 - nx * 11;
      const hy = y0 + uy * 71 - ny * 11;
      seg(x0 + ux * 66 - nx * 5, y0 + uy * 66 - ny * 5, hx, hy, 1.8, BRASS[3]);
      seg(hx, hy, hx + ux * 8 - nx * 2.5, hy + uy * 8 - ny * 2.5, 2.0, BRASS[5]);
      // 下側ロング連動ロッド
      seg(x0 + ux * 33 - nx * 9.5, y0 + uy * 33 - ny * 9.5, x0 + ux * 102 - nx * 13.0, y0 + uy * 102 - ny * 13.0, 1.5, (qx, qy, ix, iy) => BRASS[iy < 0 ? 6 : 2]);
      for (const s of [38, 56, 73, 91]) {
        seg(x0 + ux * s - nx * 4, y0 + uy * s - ny * 4, x0 + ux * s - nx * 11.2, y0 + uy * s - ny * 11.2, 1.4, BRASS[3]);
        oval(x0 + ux * s - nx * 11.5, y0 + uy * s - ny * 11.5, 2.0, 2.0, BRASS[6]);
      }
    }, OUT_L, OUT_D);

    // 2. 直管ボディ・コルクネック・エボナイトマウスピース・朝顔フレアベル
    part(() => {
      for (let t = 0; t <= L; t += 0.6) {
        const u = t / L;
        const cx = x0 + ux * t, cy = y0 + uy * t;
        let hw = 4.8 + u * 5.2;
        if (u > 0.72) {
          const b = (u - 0.72) / 0.28;
          hw += b * b * 16.5;
        }
        const isMouth = u < 0.14;
        const isLig = u >= 0.105 && u < 0.142;
        const isCork = u >= 0.142 && u < 0.205;
        const sheen = Math.exp(-Math.pow((u - sheenT) * 5.0, 2)) * 0.38;
        const isRing = Math.abs(u - 0.208) < 0.01 || Math.abs(u - 0.72) < 0.008;

        for (let w = -hw; w <= hw; w += 0.65) {
          const wn = w / (hw || 1);
          const qx = cx + nx * w, qy = cy + ny * w;
          if (isCork) {
            const spk = (hash2(Math.round(qx), Math.round(qy)) - 0.5) * 0.28;
            const v = 0.52 - wn * 0.34 + spk;
            px(qx, qy, CORK[clamp(Math.floor(v * CORK.length), 0, CORK.length - 1)]);
          } else if (isMouth) {
            const spec = Math.exp(-Math.pow((wn + 0.42) * 3.0, 2)) * 0.42;
            const v = 0.38 - wn * 0.32 + spec;
            px(qx, qy, EBON[clamp(Math.floor(v * EBON.length), 0, EBON.length - 1)]);
          } else {
            const spec1 = Math.exp(-Math.pow((wn + 0.44) * 2.8, 2)) * 0.52;
            const spec2 = Math.exp(-Math.pow((wn - 0.52) * 3.8, 2)) * 0.16; // 反対側反射光
            let val = 0.32 - wn * 0.30 + spec1 + spec2 + sheen + (isRing ? 0.16 : 0);
            // ベル外側の花模様彫刻の微細な陰影
            if (u > 0.79 && u < 0.94 && Math.abs(wn) < 0.65) {
              const engr = Math.sin(u * 95 + wn * 8) * Math.cos(wn * 10 - u * 40);
              if (engr > 0.72) val -= 0.18;
            }
            const idx = clamp(Math.floor(val * BRASS.length + bayer(Math.round(qx), Math.round(qy)) * 0.35), 0, BRASS.length - 1);
            px(qx, qy, BRASS[idx]);
          }
        }
        // リガチャー帯
        if (isLig) {
          for (let w = -hw - 1; w <= hw + 1; w += 0.65) {
            const wn = w / (hw + 1);
            const v = 0.58 - wn * 0.32;
            px(cx + nx * w, cy + ny * w, BRASS[clamp(Math.floor(v * BRASS.length), 0, BRASS.length - 1)]);
          }
        }
      }

      // ベル開口楕円（丸い厚肉リップ＋暗い奥の内腔）
      const bx = x1 + ux * 1.2, by = y1 + uy * 1.2;
      for (let ly = -30; ly <= 30; ly++) {
        for (let lx = -30; lx <= 30; lx++) {
          const along = (lx * ux + ly * uy) / 10.5;
          const across = (lx * nx + ly * ny) / 24.0;
          const d = along * along + across * across;
          if (d <= 1.0) {
            if (d > 0.72) {
              const rim = 0.64 - across * 0.32 + (d > 0.88 ? 0.15 : -0.05);
              px(bx + lx, by + ly, BRASS[clamp(Math.floor(rim * BRASS.length), 0, BRASS.length - 1)]);
            } else {
              const dep = 0.25 + d * 0.45 + across * 0.25;
              px(bx + lx, by + ly, BORE[clamp(Math.floor(dep * BORE.length), 0, BORE.length - 1)]);
            }
          }
        }
      }
      // リガチャーの双ネジ
      for (const s of [13.5, 16.5]) {
        const lx = x0 + ux * s + nx * 6.5;
        const ly = y0 + uy * s + ny * 6.5;
        oval(lx, ly, 2.2, 2.0, (qx, qy, u, v) => BRASS[v < 0 ? 8 : 3]);
      }
    }, OUT_L, OUT_D);

    // 3. 真珠母キーボタン・カップ・連動トーンホール機構
    part(() => {
      // メイン上側トラックロッド
      seg(x0 + ux * 36 + nx * 9.0, y0 + uy * 36 + ny * 9.0, x0 + ux * 91 + nx * 11.2, y0 + uy * 91 + ny * 11.2, 1.5, (qx, qy, ix, iy) => BRASS[iy < 0 ? 7 : 3]);

      const keys = [0.27, 0.35, 0.43, 0.52, 0.60, 0.68];
      keys.forEach((u, i) => {
        const press = ((Math.floor(f / 6) + i) % 6 === 0) ? 1 : 0;
        const kx = x0 + ux * (L * u) + nx * (0.8 - press * 1.9);
        const ky = y0 + uy * (L * u) + ny * (0.8 - press * 1.9);
        // キーカップ（側面金属厚み＋縁リング）
        oval(kx + nx * -1.4, ky + ny * -1.4, 4.9, 4.9, BRASS[2]);
        oval(kx, ky, 4.8, 4.8, (qx, qy, uu, vv) => {
          const l = 0.55 - 0.35 * uu - 0.45 * vv;
          return BRASS[clamp(Math.floor(l * BRASS.length), 0, BRASS.length - 1)];
        });
        // 白く光る真珠母インレイ
        oval(kx, ky, 2.6, 2.6, (qx, qy, uu, vv) => {
          if (press) return W;
          const l = 0.65 - 0.3 * uu - 0.35 * vv;
          return PEARL[clamp(Math.floor(l * PEARL.length), 0, PEARL.length - 1)];
        });
        // 横のトーンホール小カップ
        const tx = kx + nx * 7.6, ty = ky + ny * 7.6;
        oval(tx, ty, 2.4, 2.2, (qx, qy, uu, vv) => BRASS[vv < 0 ? 7 : 2]);
        seg(kx + nx * 4.2, ky + ny * 4.2, tx, ty, 0.9, BRASS[5]);
      });
    }, OUT_L, OUT_D);

    // 4. ベル開口部から軽やかに飛び出す明るい黄色の音粒と八分音符
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % P;
      if (t >= 34) continue;
      const p = t / 34;
      const ex = 118 + p * 29 + Math.sin(p * Math.PI * 2 + i) * 3.4;
      const ey = 51 - p * 31 + Math.cos(p * Math.PI * 2 + i) * 3.8;
      if (ex >= 12 && ex <= N - 13 && ey >= 12 && ey <= N - 13) {
        if (i % 2 === 0) drawNote(ex, ey, 0, p < 0.25 ? 3.5 : (p < 0.7 ? 5.2 : 3.2));
        else drawNote(ex, ey, 1, 5);
      }
    }

    // 5. 黄金のきらめき星
    const tw = (f - 10 + P) % P;
    if (tw < 8) star(93, 52 + bob, [1, 3, 5, 7, 5, 3, 1, 0][tw]);
    const tw2 = (f - 32 + P) % P;
    if (tw2 < 8) star(60, 95 + bob, [1, 3, 5, 6, 4, 2, 1, 0][tw2]);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_soprano_sax_hi;
},
function(){
const bushbaby_galago_leap_hi = (() => {
  // まんまる瞳のショウガラゴ 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#4c4960");
  const OUT_D = rgb("#211b2c");
  const FUR = R("#3d3b4e", "#525066", "#696680", "#827e99", "#9b98b2", "#b5b2c9", "#cfcce0", "#e6e4f2");
  const CREAM = R("#948d98", "#b2abb4", "#cfc9ce", "#e7e2e4", "#f6f2f0", "#fffdf9");
  const EAR_IN = R("#8e5866", "#b57684", "#d698a6", "#edb8c2", "#fad6dc");
  const AMBER = R("#451b06", "#73310a", "#a34e10", "#d4761a", "#f2a22a", "#ffc84a", "#ffe680");
  const NOSE = R("#5e2c36", "#8c4654", "#bd6876", "#e4929e", "#f7bcc4");
  const PAW = R("#4f3840", "#73545e", "#997480", "#bd98a4", "#d9bcc4");
  const DUST = R("#b8b3c8", "#dad6e6", "#f2eff8");
  const SHD = rgb("#7e829e");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.max(rx, ry) + 2;
    for (let y = Math.ceil(cy - rr); y <= cy + rr; y++) {
      for (let x = Math.ceil(cx - rr); x <= cx + rr; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const rr = Math.max(r0, r1) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - rr); y <= Math.ceil(Math.max(y0, y1) + rr); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - rr); x <= Math.ceil(Math.max(x0, x1) + rr); x++) {
        const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
        const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const z = Math.sqrt(Math.max(0, 1 - (ex * ex + ey * ey) / (r * r || 1)));
        const tuft = (hash2(x, y >> 1) - 0.5) * 0.14;
        const l = 0.28 + 0.58 * clamp((-0.45 * ex / (r || 1) - 0.55 * ey / (r || 1) + 0.65 * z), 0, 1) + tuft;
        px(x, y, ramp[clamp(Math.floor(l * ramp.length + bayer(x, y) * 0.35), 0, ramp.length - 1)]);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function furShade(x, y, u, v, ramp, bias = 0.52) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const strand = (hash2((x + y) >> 1, y) - 0.5) * 0.16;
    const l = bias - 0.25 * u - 0.32 * v + 0.35 * z + strand;
    return ramp[clamp(Math.floor(l * ramp.length + bayer(x, y) * 0.35), 0, ramp.length - 1)];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    let jump = 0, sq = 0;
    if (f < 8) {
      const t = f / 8;
      sq = Math.sin(t * Math.PI) * 0.14;
      jump = -sq * 18;
    } else if (f < 32) {
      const t = (f - 8) / 24;
      jump = Math.sin(t * Math.PI) * 26;
      sq = Math.sin(t * Math.PI) * -0.09;
    } else if (f < 40) {
      const t = (f - 32) / 8;
      sq = Math.sin(t * Math.PI) * 0.12;
      jump = -sq * 14;
    }
    const cx = 75;
    const cy = 99 - jump;
    const earSwL = Math.sin(a * 2 + 0.3) * 0.26;
    const earSwR = Math.sin(a * 2 + 1.8) * 0.26;
    const tailWag = Math.sin(a * 2 - 0.6) * 10.5;

    // 1. 地面の影と着地時のふわっ砂煙
    const shW = Math.max(12, 31 - jump * 0.48);
    oval(cx + 2, 143, shW, 5.2, (x, y, u, v) => (Math.hypot(u, v) < 0.85 || ((x + y) & 1)) ? SHD : 0);
    if (f >= 31 && f < 40) {
      const dt = (f - 31) / 9;
      for (const s of [-1, 1]) {
        const dx = cx + s * (28 + dt * 16);
        const dy = 138 - Math.sin(dt * Math.PI) * 6;
        part(() => {
          oval(dx, dy, 3.8 * (1 - dt * 0.4), 2.8 * (1 - dt * 0.4), DUST[2]);
        }, DUST[0], DUST[0]);
      }
    }

    // 2. ふわふわ長いS字の尻尾
    part(() => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const tx = cx + 19 + Math.sin(t * 2.2) * 44 + (t > 0.65 ? -(t - 0.65) * 24 : 0);
        const ty = cy + 14 - Math.pow(t, 0.85) * 56 + Math.sin(t * 3.8 + a) * (2.8 + t * 5.2) + tailWag * t * 0.7;
        pts.push([tx, ty, 6.8 + Math.sin(t * Math.PI) * 4.8]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], FUR);
      }
      // 尻尾の先のふさふさ房
      const [ex, ey] = pts[24];
      oval(ex, ey, 7.6, 7.6, (x, y, u, v) => {
        if (v < -0.25 && u < 0.2) return CREAM[2];
        return furShade(x, y, u, v, FUR, 0.36);
      });
    }, OUT_L, OUT_D);

    // 3. 奥の後脚
    const stretch = Math.max(0, jump) * 0.45;
    part(() => {
      oval(cx + 19 + stretch * 0.4, cy + 21 + stretch * 0.5, 11, 15, (x, y, u, v) => furShade(x, y, u, v, FUR, 0.42), -0.4);
      cap(cx + 17, cy + 29, cx + 24 + stretch * 0.5, cy + 41 + stretch * 0.4, 6.0, 4.4, FUR);
      oval(cx + 14 + stretch * 0.3, cy + 41 + stretch * 0.4, 9.2, 4.4, (x, y, u, v) => furShade(x, y, u, v, PAW, 0.5));
    }, OUT_L, OUT_D);

    // 4. ふわふわ胴体と柔らかいクリーム色のお腹
    part(() => {
      oval(cx + 5, cy + 12, 25.5 + sq * 28, 25.5 - sq * 22, (x, y, u, v) => furShade(x, y, u, v, FUR, 0.50));
      oval(cx - 6, cy + 15.5, 13.5 + sq * 14, 17.5 - sq * 14, (x, y, u, v) => furShade(x, y, u, v, CREAM, 0.62));
      // 胸元のふわふわ毛房ハイライト
      for (const fy of [cy + 8, cy + 16]) {
        px(cx - 10, fy, CREAM[5]); px(cx - 9, fy + 1, CREAM[4]);
      }
    }, OUT_L, OUT_D);

    // 5. 手前の後脚と胸元の小さな前足
    part(() => {
      oval(cx - 9, cy + 22, 12.6, 14.0, (x, y, u, v) => furShade(x, y, u, v, FUR, 0.56), 0.25);
      oval(cx - 19, cy + 36 + stretch * 0.2, 9.2, 4.8, (x, y, u, v) => furShade(x, y, u, v, PAW, 0.58));
      // 可愛らしい指先の肉球節
      for (const fx of [-24, -20, -16]) oval(cx + fx, cy + 37 + stretch * 0.2, 1.9, 1.6, PAW[4]);
      // 前足（胸の前にぎゅっと添える）
      cap(cx - 12, cy + 5, cx - 24, cy + 14 - jump * 0.15, 6.8, 5.2, FUR);
      oval(cx - 26, cy + 16 - jump * 0.15, 5.6, 4.8, (x, y, u, v) => furShade(x, y, u, v, PAW, 0.60));
    }, OUT_L, OUT_D);

    // 6. 大きなくるり耳（奥の耳＋手前の耳：薄い膜とピンクの内側血管スジ）
    const hx = cx - 9, hy = cy - 19;
    function drawEar(ex, ey, ea, flip) {
      part(() => {
        oval(ex, ey, 12.0, 18.0, (x, y, u, v) => furShade(x, y, u, v, FUR, 0.54), ea);
        oval(ex + flip * 1.2, ey + 1.2, 7.2, 12.4, (x, y, u, v) => {
          const rib = Math.abs(Math.sin(v * 9.0)) < 0.16 && Math.abs(u) < 0.72;
          const l = 0.60 - 0.30 * v + (rib ? -0.22 : 0) - Math.abs(u) * 0.18;
          return EAR_IN[clamp(Math.floor(l * EAR_IN.length + bayer(x, y) * 0.3), 0, EAR_IN.length - 1)];
        }, ea);
      }, OUT_L, OUT_D);
    }
    drawEar(hx + 17 + Math.sin(0.42 + earSwR) * 6, hy - 26 + Math.cos(0.42 + earSwR) * 3, 0.42 + earSwR, -1);
    drawEar(hx - 19 + Math.sin(-0.45 + earSwL) * 5, hy - 26 + Math.abs(Math.sin(-0.45 + earSwL)) * 3, -0.45 + earSwL, 1);

    // 7. 大きな丸い頭＋額クリーム筋＋巨大な琥珀色の瞳＋ヒゲ＋鼻口
    part(() => {
      oval(hx, hy, 29.5 + sq * 18, 25.8 - sq * 16, (x, y, u, v) => {
        // 額から鼻先へ抜ける明るいクリーム模様
        if (Math.abs(u + 0.18) < 0.21 && v > -0.58 && v < 0.38) {
          return furShade(x, y, u, v, CREAM, 0.68);
        }
        // ふっくら頬クリーム毛
        if (v > 0.18 && Math.abs(u + 0.25) < 0.66) {
          return furShade(x, y, u, v, CREAM, 0.56);
        }
        // 目の周囲の柔らかいアイリング影
        if (Math.hypot(u + 0.48, v) < 0.38 || Math.hypot(u - 0.18, v) < 0.38) {
          return furShade(x, y, u, v, FUR, 0.28);
        }
        return furShade(x, y, u, v, FUR, 0.54);
      });

      // まんまる巨大な琥珀色の瞳（放射状の虹彩模様＋大キャッチライト）
      for (const ex0 of [hx - 13.5, hx + 5.5]) {
        oval(ex0, hy + 1.2, 9.9, 9.9, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d < 0.48) return OUT_D;
          if (d > 0.88) return AMBER[0];
          const irisStr = Math.sin(Math.atan2(v, u) * 14) * 0.11;
          const glow = 0.56 + 0.28 * v - 0.18 * u - (d - 0.5) * 0.35 + irisStr;
          return AMBER[clamp(Math.floor(glow * AMBER.length), 0, AMBER.length - 1)];
        });
        // 主キャッチライト＆下部反射粒
        oval(ex0 - 3.2, hy - 2.6, 2.8, 2.6, W);
        oval(ex0 + 3.0, hy + 4.4, 1.4, 1.2, W);
        px(ex0 - 4.8, hy + 1.2, CREAM[4]);
      }

      // ぷっくりピンクの鼻＋微笑み口
      oval(hx - 4.8, hy + 10.5, 4.4, 3.0, (x, y, u, v) => furShade(x, y, u, v, NOSE, 0.62));
      oval(hx - 6.0, hy + 9.5, 1.4, 0.8, W);
      rect(Math.round(hx - 5.2), Math.round(hy + 13.2), 2, 2, OUT_D);
      px(hx - 8.2, hy + 14.8, OUT_D); px(hx - 6.8, hy + 14.5, OUT_D);
      px(hx - 2.8, hy + 14.5, OUT_D); px(hx - 1.4, hy + 14.8, OUT_D);
      // 極細の白いおヒゲ
      for (const s of [-1, 1]) {
        const bx = hx - 4.8 + s * 6;
        px(bx + s * 2, hy + 11, CREAM[4]); px(bx + s * 5, hy + 11, CREAM[3]);
        px(bx + s * 2, hy + 13, CREAM[4]); px(bx + s * 6, hy + 14, CREAM[2]);
      }
    }, OUT_L, OUT_D);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bushbaby_galago_leap_hi;
},
function(){
const wooden_stamp_carousel_hi = (() => {
  // 回転する木製ハンコ立てツリー 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#5e361c");
  const OUT_D = rgb("#24130e");
  const WOOD = R("#331b0e", "#4a2915", "#64381e", "#804b28", "#9d6134", "#ba7a44", "#d49658", "#eab474", "#f8cf98");
  const BRASS = R("#5c360c", "#855214", "#b0741e", "#d69a2c", "#f2c248", "#ffe27c", "#fff7c2");
  const RUB = R("#6e292e", "#943b40", "#b85256", "#d87072", "#ee9292", "#fab4b2");
  const CAPS = [
    R("#5c101c", "#8a1c2b", "#ba2c3a", "#e44550", "#ff7c80", "#ffb8ba"),
    R("#103e4d", "#185d70", "#22829a", "#32a9c4", "#66d2e6", "#b2f0fa"),
    R("#5e3c09", "#8c5c12", "#bd821c", "#e4aa2e", "#ffd25c", "#fff0a8"),
    R("#192352", "#26377a", "#3850ab", "#4e6dd6", "#7e9cf2", "#bdd0ff"),
    R("#153d22", "#215e34", "#30854a", "#44b062", "#72db8a", "#b4f8c0"),
    R("#5c1b30", "#8c2b4a", "#ba4266", "#e05e86", "#f892ae", "#ffc8d6"),
    R("#341b52", "#4f2c78", "#6d42a3", "#8e5ec9", "#b88be8", "#debeff"),
    R("#64280c", "#943f14", "#c45a20", "#e67b34", "#ffa85c", "#ffd6a8")
  ];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      if (r <= 0.6) px(cx, cy, typeof fn === "function" ? fn(cx, cy, 0, 0, t) : fn);
      else {
        const rr = Math.ceil(r);
        for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) px(cx + dx, cy + dy, typeof fn === "function" ? fn(cx + dx, cy + dy, dx / r, dy / r, t) : fn);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildBase() {
    main.fill(0);
    const cx = 82;
    part(() => {
      // 台座の厚み（ろくろ挽き面取り付き円柱側壁）
      for (let dy = 13; dy >= 0; dy--) {
        const rimStep = dy > 9 ? 47 : (dy > 5 ? 45.5 : 46.5);
        oval(cx, 128 + dy, rimStep, 15.0, (x, y, u, v) => {
          const grain = Math.sin(x * 0.45 + dy * 0.1) * 0.10;
          const l = 0.44 - 0.34 * u + (dy < 3 ? 0.10 : (dy > 10 ? -0.14 : 0)) + grain;
          return WOOD[clamp(Math.floor(l * WOOD.length + bayer(x, y) * 0.35), 0, WOOD.length - 1)];
        });
      }
      // 台座上面（年輪の艶と外周面取り）
      oval(cx, 126, 46.5, 14.5, (x, y, u, v) => {
        const ring = Math.sin(Math.hypot(u, v) * 26) * 0.08 + (hash2(x >> 2, y) - 0.5) * 0.06;
        const rim = Math.hypot(u, v) > 0.90 ? 0.12 : 0;
        const l = 0.62 - 0.25 * u - 0.32 * v + ring + rim;
        return WOOD[clamp(Math.floor(l * WOOD.length + bayer(x, y) * 0.35), 0, WOOD.length - 1)];
      });
      // 中央の真鍮ベースリング座
      oval(cx, 123, 16.5, 5.8, (x, y, u, v) => {
        const l = 0.56 - 0.35 * u - 0.28 * v;
        return BRASS[clamp(Math.floor(l * BRASS.length), 0, BRASS.length - 1)];
      });
    }, OUT_L, OUT_D);
    baseLayer.set(main);
  }

  function drawStamp(x, y, z, ramp, hx, hy) {
    const w = Math.max(4.8, 6.8 + (z + 1) * 2.2);
    const iw = Math.round(w * 2);
    const sy = Math.round(y + 7);
    const sx = Math.round(x - iw / 2);

    // 真鍮のフック棒
    part(() => {
      seg(hx, hy, x, sy - 2, 0.9, BRASS[z > 0 ? 5 : 2]);
      oval(x, sy - 2, 1.5, 1.5, BRASS[6]);
    }, OUT_L, OUT_D);

    // 小さな四角木製スタンプ（色付きエナメルつまみ＋木台＋焼き印溝＋ピンクゴム印面）
    part(() => {
      // 色付きの丸ツマミ持ち手
      oval(x, sy + 2.6, iw * 0.38, 4.2, (qx, qy, u, v) => {
        const l = 0.58 - 0.3 * u - 0.42 * v;
        return ramp[clamp(Math.floor(l * ramp.length + bayer(qx, qy) * 0.3), 0, ramp.length - 1)];
      });
      // 首元の細いくびれ
      rect(Math.round(x - iw * 0.24), sy + 6, Math.max(3, Math.round(iw * 0.48)), 2, (qx, qy) => ramp[qx < x ? 2 : 0]);
      // 木製の四角ブロック本体（光左・影右）
      rect(sx, sy + 8, iw, 14, (qx, qy) => {
        const u = (qx - sx) / (iw || 1);
        const grain = (hash2(qx >> 1, qy) - 0.5) * 0.08;
        const rim = qy === sy + 8 ? 0.14 : (qy === sy + 11 ? -0.22 : (qy === sy + 21 ? -0.14 : 0));
        const l = 0.72 - u * 0.48 + rim + grain;
        return WOOD[clamp(Math.floor(l * WOOD.length + bayer(qx, qy) * 0.3), 0, WOOD.length - 1)];
      });
      // 底のピンク・ラバー印面パッド
      rect(sx, sy + 22, iw, 4, (qx, qy) => {
        const u = (qx - sx) / (iw || 1);
        const l = 0.66 - u * 0.42 - (qy - (sy + 22)) * 0.1;
        return RUB[clamp(Math.floor(l * RUB.length), 0, RUB.length - 1)];
      });
    }, OUT_L, OUT_D);
  }

  buildBase();

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 82;
    const rx = 51, ry = 13.5, wy = 58;
    main.set(baseLayer);

    // 8個のスタンプ座標を計算
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const ang = a + i * Math.PI / 4;
      const hx = cx + Math.cos(ang) * rx;
      const hy = wy + Math.sin(ang) * ry;
      const z = Math.sin(ang);
      const sway = Math.sin(a * 2 + i * 0.9) * 1.7;
      stamps.push({ hx, hy, x: hx + sway, y: hy + 2.5, z, ramp: CAPS[i] });
    }

    // 奥側スタンプ
    const back = stamps.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawStamp(s.x, s.y, s.z, s.ramp, s.hx, s.hy);

    // 奥側スポークと輪の後ろ半分
    part(() => {
      for (const s of back) seg(cx, wy, s.hx, s.hy, 1.8, (qx, qy, ix, iy) => WOOD[iy < 0 ? 4 : 2]);
      for (let i = 0; i <= 72; i++) {
        const ang = Math.PI + i * Math.PI / 72;
        const x = cx + Math.cos(ang) * rx;
        const y = wy + Math.sin(ang) * ry;
        seg(x, y, x, y, 2.8, (qx, qy, ix, iy) => {
          const l = 0.44 - Math.cos(ang) * 0.16 - iy * 0.30;
          return WOOD[clamp(Math.floor(l * WOOD.length), 0, WOOD.length - 1)];
        });
      }
    }, OUT_L, OUT_D);

    // 中央のろくろ挽き木製支柱＋真鍮装飾リング＋どんぐりフィニアル
    part(() => {
      for (let y = 34; y <= 122; y++) {
        // ろくろ挽きの優雅な膨らみプロファイル
        const bulge = Math.exp(-Math.pow((y - 90) / 14, 2)) * 3.2 + Math.exp(-Math.pow((y - 45) / 6, 2)) * 1.8;
        const hw = Math.round(5.8 + bulge);
        for (let dx = -hw; dx <= hw; dx++) {
          const u = dx / hw;
          const grain = Math.sin(y * 0.25 + dx * 0.6) * 0.08;
          const l = 0.60 - u * 0.44 + Math.exp(-Math.pow((u + 0.38) * 3.0, 2)) * 0.20 + grain;
          px(cx + dx, y, WOOD[clamp(Math.floor(l * WOOD.length + bayer(cx + dx, y) * 0.35), 0, WOOD.length - 1)]);
        }
      }
      // 支柱の真鍮装飾カラー3本
      for (const ry0 of [44, 66, 108]) {
        rect(cx - 8, ry0, 17, 5, (qx, qy) => {
          const u = (qx - cx) / 8;
          const rim = qy === ry0 ? 0.22 : (qy === ry0 + 4 ? -0.22 : 0);
          return BRASS[clamp(Math.floor((0.56 - u * 0.38 + rim) * BRASS.length), 0, BRASS.length - 1)];
        });
      }
      // 頂点のどんぐり型真鍮ノブ
      oval(cx, 26, 9.2, 9.2, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const spec = Math.pow(Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z), 6) * 0.38;
        const l = 0.22 + 0.64 * Math.max(0, -0.42 * u - 0.52 * v + 0.72 * z) + spec;
        return BRASS[clamp(Math.floor(l * BRASS.length), 0, BRASS.length - 1)];
      });
      rect(cx - 2, 15, 5, 4, (x, y) => BRASS[x < cx ? 5 : 2]);
    }, OUT_L, OUT_D);

    // 手前側スポークと輪の前半分（回転するツヤ光沢）
    const front = stamps.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    part(() => {
      for (const s of front) seg(cx, wy, s.hx, s.hy, 1.9, (qx, qy, ix, iy) => WOOD[iy < 0 ? 6 : 3]);
      for (let i = 0; i <= 76; i++) {
        const ang = i * Math.PI / 76;
        const x = cx + Math.cos(ang) * rx;
        const y = wy + Math.sin(ang) * ry;
        const glint = Math.abs(Math.sin(ang - a * 2)) < 0.13;
        seg(x, y, x, y, 3.0, (qx, qy, ix, iy) => {
          if (glint && iy < 0.3) return BRASS[clamp(5 - Math.floor(iy * 2), 3, 6)];
          const l = 0.58 - Math.cos(ang) * 0.18 - iy * 0.36;
          return WOOD[clamp(Math.floor(l * WOOD.length), 0, WOOD.length - 1)];
        });
      }
      // 中央真鍮ハブキャップ
      oval(cx, wy, 13.5, 5.4, (x, y, u, v) => {
        const l = 0.60 - 0.36 * u - 0.28 * v;
        return BRASS[clamp(Math.floor(l * BRASS.length), 0, BRASS.length - 1)];
      });
    }, OUT_L, OUT_D);

    // 手前側スタンプ
    for (const s of front) drawStamp(s.x, s.y, s.z, s.ramp, s.hx, s.hy);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stamp_carousel_hi;
},
function(){
const frost_heave_soil_step_hi = (() => {
  // 霜柱が土を持ち上げる冬の小段 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#4c4c68");
  const OUT_D = rgb("#1f1928");
  const SOIL = R("#1a1312", "#261c1a", "#352723", "#47352d", "#5b4438", "#705545", "#866855");
  const PEB = R("#464552", "#626070", "#828092", "#a2a0b2", "#c4c2d4");
  const ICE = R("#467cb0", "#659fd1", "#88c0eb", "#aad8f8", "#c9ebff", "#e2f5ff", "#f3fbff", "#ffffff");
  const DAWN = R("#f2ca98", "#ffe4b8", "#fff5dc", "#ffffff");
  const MOSS = R("#38321e", "#52492b", "#706338", "#8f7f4a", "#b09d60");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function soilTex(x, y, bias) {
    const clod = (sNoise(x * 0.22, y * 0.22) - 0.5) * 0.34;
    const grit = (hash2(x, y) - 0.5) * 0.24;
    const v = clamp(bias + clod + grit + bayer(x, y) * 0.14, 0, 0.999);
    return SOIL[Math.floor(v * SOIL.length)];
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    px(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const c = k >= rr - 1 ? DAWN[0] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function buildBase() {
    main.fill(0);
    // 下層の濃い黒土ブロック（3/4 断面立体）
    part(() => {
      poly([[19, 104], [82, 118], [145, 99], [145, 121], [82, 142], [19, 123]], (x, y) => {
        const isRight = x > 82;
        const t = (y - 104) / 38;
        return soilTex(x, y, (isRight ? 0.36 : 0.62) - t * 0.26);
      });
      // 上面縁の濡れた黒土影
      poly([[19, 104], [82, 118], [145, 99], [82, 89]], (x, y) => soilTex(x, y, 0.20));
      // 埋まっている小石と細い枯れ根
      for (const [px0, py0, pw, ph] of [[34, 116, 7, 5], [62, 126, 5, 4], [108, 118, 8, 5], [126, 110, 6, 4]]) {
        rect(px0, py0, pw, ph, (x, y) => {
          const edge = (x === px0 || y === py0) ? 0.3 : (x === px0 + pw - 1 || y === py0 + ph - 1 ? -0.25 : 0);
          return PEB[clamp(Math.floor((0.52 + edge) * PEB.length), 0, PEB.length - 1)];
        });
      }
      // 枯れた細根
      for (let k = 0; k < 7; k++) { px(48 + k * 0.7, 113 + k, MOSS[k < 3 ? 2 : 0]); px(95 + k * 0.6, 122 + k, MOSS[k < 3 ? 2 : 0]); }
    }, OUT_D, OUT_D);
    baseLayer.set(main);
  }

  buildBase();

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const heave = Math.round((0.5 - 0.5 * Math.cos(a)) * 7.5);
    const sweep = 14 + (f % 32) * 4.6;
    main.set(baseLayer);

    // 1. ぎっしり押し上げる真っ白な氷の針束（霜柱！）
    part(() => {
      for (let x = 24; x <= 139; x++) {
        const edgeY = x <= 82 ? (104 + (x - 19) * 14 / 63) : (118 - (x - 82) * 19 / 63);
        const hBase = 41 + ((x * 7) % 9) + (x > 48 && x < 116 ? 5 : 0) + heave;
        const yBot = Math.round(edgeY) + 2;
        const yTop = Math.round(edgeY - hBase);
        const isRight = x > 82;
        // 繊細な氷の繊維縦縞
        const fiber = Math.sin(x * 1.45) * 0.5 + ((x * 13) % 7 === 0 ? -0.9 : 0.25);
        for (let y = yTop; y <= yBot; y++) {
          const v = (yBot - y) / (hBase || 1);
          const sh = Math.exp(-Math.pow((x - sweep - (y - yTop) * 0.22) * 0.09, 2));
          let idx = (isRight ? 3.2 : 4.8) + fiber + (v > 0.72 ? 1.5 : (v < 0.16 ? -1.8 : 0));
          // 針束の細かな横割れ質感
          if ((y * 3 + x * 5) % 41 === 0) idx -= 1.6;
          if (sh > 0.52) {
            px(x, y, DAWN[sh > 0.80 ? 3 : (sh > 0.65 ? 2 : 1)]);
            continue;
          }
          px(x, y, ICE[clamp(Math.round(idx), 0, ICE.length - 1)]);
        }
      }
      // 束を分ける深い青暗裂け目
      for (const gx of [38, 55, 72, 82, 99, 118]) {
        const edgeY = gx <= 82 ? (104 + (gx - 19) * 14 / 63) : (118 - (gx - 82) * 19 / 63);
        for (let y = Math.round(edgeY - 30 - heave); y <= Math.round(edgeY - 2); y++) {
          if (y % 4 !== 0) px(gx, y, ICE[0]);
          px(gx + 1, y, ICE[7]);
        }
      }
    }, OUT_L, OUT_D);

    // 2. 押し上げられた黒土の塊（左塊＋段差の右塊）
    const dy = -heave;
    part(() => {
      poly([[17, 56 + dy], [56, 43 + dy], [85, 53 + dy], [80, 72 + dy], [46, 77 + dy], [19, 68 + dy]], (x, y) => {
        if (y < 56 + dy + (x - 36) * 0.08) return ((x + y) % 11 === 0) ? ICE[7] : soilTex(x, y, 0.74);
        return soilTex(x, y, 0.44);
      });
      // 上面にうっすら乗った朝霜・新雪
      poly([[22, 53 + dy], [53, 41 + dy], [80, 51 + dy], [63, 58 + dy], [36, 58 + dy]], (x, y) => {
        const sp = hash2(x, y) > 0.76 ? 7 : 5;
        return ICE[sp + ((x + y) & 1 ? 0 : 1 > 0 ? 1 : 0) > 7 ? 7 : sp];
      });
      // 枯れ苔と草芽
      for (const [mx, my] of [[34, 46 + dy], [37, 44 + dy], [58, 41 + dy], [61, 39 + dy]]) {
        rect(mx, my, 3, 2, MOSS[3]); px(mx + 1, my - 1, MOSS[4]);
      }
    }, OUT_L, OUT_D);

    part(() => {
      poly([[80, 48 + dy - 2], [114, 31 + dy - 2], [145, 46 + dy - 2], [143, 60 + dy - 2], [111, 70 + dy - 2], [82, 65 + dy - 2]], (x, y) =>
        soilTex(x, y, x > 116 ? 0.36 : 0.66));
      poly([[87, 46 + dy - 2], [114, 31 + dy - 2], [138, 44 + dy - 2], [118, 53 + dy - 2], [97, 51 + dy - 2]], (x, y) =>
        ((x * 3 + y) % 9 === 0) ? DAWN[2] : ICE[hash2(x, y) > 0.55 ? 6 : 5]);
      // 小石
      rect(126, 53 + dy - 2, 7, 5, (x, y) => PEB[y === 53 + dy - 2 ? 4 : (x < 129 ? 2 : 1)]);
      for (const [mx, my] of [[99, 34 + dy - 2], [102, 32 + dy - 2]]) {
        rect(mx, my, 3, 2, MOSS[3]); px(mx + 1, my - 1, MOSS[4]);
      }
    }, OUT_L, OUT_D);

    // 割れ目の下にぶら下がる小さな黒土粒
    part(() => {
      rect(79, 75 + dy, 3, 3, SOIL[2]);
      rect(82, 78 + dy, 2, 2, SOIL[3]);
      rect(48, 80 + dy, 2, 2, SOIL[1]);
    }, OUT_D, OUT_D);

    // 3. 朝日を受けてきらきら白く輝く星きらめき
    const s1 = (f - 2 + P) % P;
    if (s1 < 10) star(44, 87 - heave * 0.5, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][s1]);
    const s2 = (f - 18 + P) % P;
    if (s2 < 10) star(77, 92 - heave * 0.5, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][s2]);
    const s3 = (f - 34 + P) % P;
    if (s3 < 10) star(116, 82 - heave * 0.5, [1, 3, 5, 7, 5, 3, 1, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_heave_soil_step_hi;
},
function(){
const frost_icicle_ring_fx_hi = (() => {
  // 地面から突き立つ氷牙の輪陣 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#2b66ad");
  const OUT_D = rgb("#171c40");
  const ICE = R("#143f7c", "#205ca0", "#307dc7", "#4ea2e4", "#72c4f6", "#9adcfb", "#c6eeff", "#e8faff", "#ffffff");
  const RUNE = R("#1f599e", "#3686cb", "#64c2f4", "#a8e6ff", "#e2f9ff");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawSpike(bx, by, h, w, lean, glint) {
    if (h < 8) return;
    const tx = bx + lean;
    const ty = by - h;
    const mx = bx + lean * 0.24;
    part(() => {
      // 左面の明るいファセット（結晶の内部筋と光沢帯）
      poly([[tx, ty], [bx - w, by], [mx, by + 5]], (x, y) => {
        const v = (by - y) / h;
        const facet = Math.sin((x - bx) * 0.65 - v * 4.5) * 0.08;
        const g = glint && Math.abs(v - 0.56) < 0.14 ? 0.26 : 0;
        const val = 0.48 + v * 0.36 + facet + g + bayer(x, y) * 0.08;
        return ICE[clamp(Math.floor(val * ICE.length), 0, ICE.length - 1)];
      });
      // 右面の深いコバルトファセット
      poly([[tx, ty], [mx, by + 5], [bx + w, by]], (x, y) => {
        const v = (by - y) / h;
        const facet = Math.cos((x - bx) * 0.55 + v * 4.0) * 0.08;
        const val = 0.08 + v * 0.32 + facet + bayer(x, y) * 0.07;
        return ICE[clamp(Math.floor(val * ICE.length), 0, ICE.length - 1)];
      });
      // 中央稜線の鋭いピュアホワイト結晶ライン
      const n = Math.max(4, Math.ceil(h));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const rx = tx + (mx - tx) * t;
        const ry = ty + (by + 4 - ty) * t;
        px(rx, ry, t < 0.68 ? ICE[8] : ICE[7]);
        if (t < 0.45) px(rx - 1, ry, ICE[7]);
      }
      // 根元の小さな副氷片と結晶クラック
      if (h > 32) {
        poly([[bx - w - 2, by - 15], [bx - w - 8, by + 3], [bx - w + 2, by + 3]], (x, y) => ICE[y < by - 6 ? 6 : 4]);
        poly([[bx + w + 2, by - 13], [bx + w - 2, by + 3], [bx + w + 8, by + 3]], (x, y) => ICE[y < by - 6 ? 3 : 1]);
      }
    }, OUT_L, OUT_D);
  }

  function shard(cx, cy, r) {
    if (r < 1.2) return;
    part(() => {
      const rr = Math.round(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= rr) px(cx + dx, cy + dy, dy < 0 ? W : (dx > 0 ? ICE[4] : ICE[6]));
        }
      }
    }, OUT_L, OUT_D);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 82, cy = 108;

    // 1. 地面の冷気ルーン輪陣（多重楕円・回転する霜星紋様）
    part(() => {
      for (let i = 0; i < 120; i++) {
        const ang = i * Math.PI * 2 / 120;
        const x = cx + Math.cos(ang) * 46;
        const y = cy + Math.sin(ang) * 17.5;
        const pulse = Math.sin(ang * 4 - a * 2) > 0.25;
        px(x, y, pulse ? RUNE[4] : RUNE[2]);
        px(x, y + 1, pulse ? RUNE[3] : RUNE[1]);
        px(x, y + 2, RUNE[0]);
        if (i % 15 === 0) {
          px(cx + Math.cos(ang) * 32, cy + Math.sin(ang) * 12, RUNE[4]);
          px(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 7.5, RUNE[3]);
        }
      }
      // 内側リング
      for (let i = 0; i < 72; i++) {
        const ang = i * Math.PI * 2 / 72;
        if (i % 3 === 0) continue;
        px(cx + Math.cos(ang) * 31, cy + Math.sin(ang) * 11.8, RUNE[2]);
      }
      // 中央の回転霜星
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4 + a * 0.5;
        for (let r = 4; r <= 16; r += 2) {
          px(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.36, r < 10 ? RUNE[4] : RUNE[2]);
        }
      }
    }, RUNE[0], RUNE[0]);

    // 2. 8本の鋭い氷柱（順に下からシュッと突き上がる！）
    const spikes = [];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const sx = cx + Math.cos(ang) * 40;
      const sy = cy + Math.sin(ang) * 16.5;
      const z = Math.sin(ang);
      const phase = ((f + (7 - i) * 6) % P) / P;
      let growth = 0;
      if (phase < 0.14) {
        const t = phase / 0.14;
        growth = 1 - Math.pow(1 - t, 3);
      } else if (phase < 0.62) {
        growth = 1.0 - (phase - 0.14) * 0.08;
      } else if (phase < 0.86) {
        const t = (phase - 0.62) / 0.24;
        growth = 0.96 * (1 - t * t);
      } else {
        growth = 0.22;
      }
      const maxH = z > 0 ? 63 : 56;
      const h = Math.max(12, Math.round(maxH * growth));
      const w = Math.max(6.2, (z > 0 ? 10.6 : 9.4) * (0.65 + 0.35 * growth));
      const lean = Math.cos(ang) * 7.2;
      const burst = phase >= 0.04 && phase < 0.30;
      const burstT = burst ? (phase - 0.04) / 0.26 : -1;
      spikes.push({ sx, sy, z, h, w, lean, glint: phase >= 0.14 && phase < 0.36, burst, burstT, ang });
    }

    const back = spikes.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);
    const front = spikes.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    for (const s of front) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);

    // 3. 弾け散る冷気の白い粒＆ダイヤ氷片
    for (const s of spikes) {
      if (!s.burst) continue;
      const t = s.burstT;
      for (const k of [-1, 1]) {
        const px0 = s.sx + Math.cos(s.ang) * (t * 14) + k * (4.5 + t * 9.0);
        const py0 = s.sy - 20 - t * 28 + t * t * 24;
        if (px0 >= 14 && px0 <= N - 15 && py0 >= 14 && py0 <= N - 15) {
          shard(px0, py0, t < 0.5 ? 3.5 : 2.3);
        }
      }
      const ty = s.sy - s.h - 4 - t * 9;
      if (ty >= 14) px(s.sx + s.lean * 1.1, ty, W);
    }

    // 4. 外周に舞う冷気ミスト粒
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      const rx0 = 50 + Math.sin(a * 2 + i) * 4.5;
      const x = cx + Math.cos(ang) * rx0;
      const y = cy - 26 + Math.sin(ang) * 12 - (i % 2) * 10;
      if (x >= 14 && x <= N - 15 && y >= 14 && y <= N - 15) {
        part(() => {
          px(x, y, i % 2 ? W : ICE[6]);
          px(x + 1, y, ICE[5]);
        }, RUNE[0], RUNE[0]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_icicle_ring_fx_hi;
},
function(){
const scarlet_chanterelle_duo_hi = (() => {
  // ひだ模様が美しいアンズタケ 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#6b3112");
  const OUT_D = rgb("#2b1414");
  const OUT_G = rgb("#1f3a1b");
  const CAP = R("#6b2209", "#8c310d", "#ae4412", "#cd5b15", "#e7761a", "#f89522", "#ffb432", "#ffcf50", "#ffe67e", "#fff5b8");
  const STEM = R("#62240c", "#843612", "#a84c18", "#ca661e", "#e5842a", "#f6a53a", "#ffc658", "#ffe086", "#fff2ba");
  const GILL = R("#5e1d0a", "#7f2c0f");
  const MOSS = R("#1a3818", "#2a5422", "#3e732c", "#569438", "#74b646", "#98d45b", "#c0eb7e");
  const DEW = R("#1f64a8", "#358cd6", "#64c2f5", "#a6e6ff", "#dff8ff", "#ffffff");
  const SPORE = R("#f0ba30", "#ffe87c");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    px(x, y, W);
    for (let k = 1; k <= rr; k++) {
      const c = k >= rr - 1 ? DEW[2] : W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawMushroom(cx, baseY, h, capW, lean, sway, phase) {
    // 1. 漏斗状に美しく広がる柄＋二叉に分岐する垂生ひだ！
    part(() => {
      for (let y = baseY; y >= baseY - h; y--) {
        const t = (baseY - y) / h;
        const curveX = cx + lean * t * t + sway * t * t;
        const hw = 10.2 - Math.sin(t * 1.45) * 1.5 + Math.pow(Math.max(0, t - 0.34) / 0.66, 2.0) * (capW - 8.6);
        const ihw = Math.ceil(hw);
        for (let dx = -ihw; dx <= ihw; dx++) {
          const u = dx / (hw || 1);
          // 傘の縁から柄へと美しく流れ込む二叉の垂生ひだ
          const gillFreq = t > 0.35 ? (t > 0.72 ? 5.6 : 3.4) : 1.5;
          const gill = t > 0.24 ? Math.sin(u * Math.PI * gillFreq * 1.55 + phase) : 0;
          let val = 0.56 - u * 0.34 - (t < 0.20 ? 0.16 : 0) - (t > 0.82 ? 0.10 : 0);
          if (t > 0.32) {
            if (gill < -0.60) {
              px(curveX + dx, y, GILL[u > 0.2 ? 0 : 1]);
              continue;
            }
            if (gill > 0.48) val += 0.22;
            else if (gill < -0.25) val -= 0.14;
          }
          val += (hash2(Math.round(curveX + dx) >> 1, y) - 0.5) * 0.06;
          const idx = clamp(Math.floor(val * STEM.length + bayer(Math.round(curveX + dx), y) * 0.32), 0, STEM.length - 1);
          px(curveX + dx, y, STEM[idx]);
        }
      }
    }, OUT_L, OUT_D);

    // 2. 波打つスカラップ縁の鮮やかな山吹色漏斗傘
    const topX = cx + lean + sway;
    const topY = baseY - h;
    const rx = capW + 5.5;
    const ry = Math.max(11.0, capW * 0.39);
    part(() => {
      for (let ly = -Math.ceil(ry) - 7; ly <= Math.ceil(ry) + 7; ly++) {
        for (let lx = -Math.ceil(rx) - 7; lx <= Math.ceil(rx) + 7; lx++) {
          const ang = Math.atan2(ly / ry, lx / rx);
          const wave = 1.0 + 0.14 * Math.sin(ang * 5 + phase) + 0.08 * Math.cos(ang * 3 - phase);
          const d = Math.hypot(lx / (rx * wave), ly / (ry * wave));
          if (d > 1.0) continue;

          let val;
          if (d > 0.74) {
            // 日差しを受けて明るく光る巻き縁リップ
            val = ly > 0 ? 0.78 : (lx < 0 ? 0.90 : 0.62);
          } else if (d < 0.48) {
            // 漏斗中央の深い窪み陰影
            val = (d < 0.22 ? 0.10 : 0.26) + (lx < 0 ? 0.14 : -0.04) - (ly < 0 ? 0.04 : -0.08);
          } else {
            val = 0.50 - lx / rx * 0.20 - ly / ry * 0.12 + (d - 0.48) * 0.48;
          }
          // 放射状スジ質感
          if (d > 0.32 && Math.abs(Math.sin(ang * 10 + phase)) > 0.86) val -= 0.14;
          const idx = clamp(Math.floor(val * CAP.length + bayer(Math.round(topX + lx), Math.round(topY + ly)) * 0.35), 0, CAP.length - 1);
          px(topX + lx, topY + ly, CAP[idx]);
        }
      }
      // 前面波打ちリップの光ハイライト筋
      for (let lx = -Math.floor(capW * 0.88); lx <= Math.floor(capW * 0.88); lx++) {
        const u = lx / capW;
        if (Math.abs(u) < 0.92 && Math.sin(lx * 0.24 + phase) > 0.15) {
          const ly = Math.round(Math.sqrt(1 - u * u) * ry * 0.95);
          px(topX + lx, topY + ly, CAP[9]);
          px(topX + lx, topY + ly - 1, CAP[8]);
        }
      }
    }, OUT_L, OUT_D);
    return [topX, topY, rx, ry];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swBig = Math.sin(a) * 3.4;
    const swSmall = Math.sin(a + 1.2) * 2.8;

    // 1. 森の苔と松葉のベッド
    part(() => {
      oval(82, 139, 52, 12.2, (x, y, u, v) => {
        if (v > 0.52) return MOSS[Math.abs(u) > 0.65 ? 0 : 1];
        const clump = (hash2(x >> 1, y >> 1) - 0.5) * 0.28;
        const l = 0.52 - 0.28 * u - 0.50 * v + clump;
        return MOSS[clamp(Math.floor(l * MOSS.length + bayer(x, y) * 0.35), 0, MOSS.length - 1)];
      });
      // 草の芽と松葉
      for (const gx of [40, 54, 112, 126]) {
        const dir = gx < 82 ? -1 : 1;
        px(gx, 132, MOSS[4]); px(gx + dir, 129, MOSS[5]);
        px(gx + dir * 2, 127, MOSS[6]); px(gx - dir, 133, MOSS[3]);
      }
    }, OUT_G, OUT_D);

    // 2. 小さな相棒アンズタケ（右・傾く）
    drawMushroom(102, 134, 48, 24.5, 10.5, swSmall, 1.4);

    // 3. 主役の大きなアンズタケ（左中央）
    const [bx, by, brx, bry] = drawMushroom(68, 137, 81, 36.5, -5.0, swBig, 0.2);

    // 4. 傘の波打つ縁に輝く一粒の朝露（透明感・屈折ハイライト！）
    const dewX = Math.round(bx - 27);
    const dewY = Math.round(by + bry * 0.72 + Math.sin(a * 2) * 1.1);
    part(() => {
      oval(dewX, dewY + 2.5, 5.8, 6.8, (x, y, u, v) => {
        if (Math.hypot(u + 0.25, v + 0.28) < 0.34) return W;
        if (v > 0.38) return DEW[4]; // 下部透過コースティクス光
        const l = 0.55 - 0.25 * u - 0.35 * v;
        return DEW[clamp(Math.floor(l * DEW.length), 0, DEW.length - 1)];
      });
      // 縁につかまる上端しずくネック
      oval(dewX, dewY - 4.2, 2.2, 2.4, DEW[4]);
      px(dewX - 2, dewY, W);
      px(dewX + 2, dewY + 5, DEW[5]);
    }, DEW[0], OUT_D);

    // 5. 朝露と傘縁の上のきらめき星
    const t1 = (f - 6 + P) % P;
    if (t1 < 12) star(dewX - 2, dewY - 3, [1, 3, 5, 7, 9, 7, 5, 3, 1, 0, 0, 0][t1]);
    const t2 = (f - 30 + P) % P;
    if (t2 < 10) star(bx + 22, by - 5, [1, 3, 5, 6, 4, 2, 1, 0, 0, 0][t2]);

    // 6. そよ風に漂う黄金色の胞子粒
    for (let i = 0; i < 3; i++) {
      const st = (f + i * 16) % P;
      const sx = 28 + i * 48 + Math.sin(a * 2 + i) * 7.5;
      const sy = 108 - (st / P) * 68;
      if (sy >= 28 && sy <= 122) {
        part(() => {
          px(sx, sy, SPORE[1]);
          px(sx + 1, sy, SPORE[0]);
        }, OUT_L, OUT_D);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scarlet_chanterelle_duo_hi;
},
function(){
const plush_penguin_egg_zip_hi = (() => {
  // 卵から顔出すペンギンぬいぐるみ 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#525475");
  const OUT_D = rgb("#21162c");
  const EGG = R("#8e96b0", "#abb3c9", "#c8cedf", "#e0e5f0", "#f0f3f9", "#f8faff", "#ffffff");
  const EGG_IN = R("#68708a", "#858da8", "#a2aac2");
  const ZIP = R("#6b440e", "#9a6818", "#cc9224", "#f0be3c", "#ffe070", "#fff4b8");
  const PENG = R("#143462", "#1e4e8a", "#2b6ab3", "#4089d4", "#64aaec", "#92caf8", "#c2e4ff");
  const BELLY = R("#a6b0c4", "#c6cede", "#e2e6f0", "#f3f5fa", "#ffffff");
  const BEAK = R("#8f430c", "#be6214", "#e88822", "#ffb43e", "#ffdb78");
  const CHEEK = R("#f0829e", "#ffa2ba");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
  }
  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rr = Math.max(rx, ry) + 2;
    for (let y = Math.ceil(cy - rr); y <= cy + rr; y++) {
      for (let x = Math.ceil(cx - rr); x <= cx + rr; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function plush(x, y, u, v, ramp, bias = 0.56) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    // 起毛ぬいぐるみの優しい粒状質感
    const nap = (hash2(x, y) - 0.5) * 0.14;
    const l = bias - 0.25 * u - 0.35 * v + 0.32 * z + nap;
    return ramp[clamp(Math.floor(l * ramp.length + bayer(x, y) * 0.30), 0, ramp.length - 1)];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const popRaw = 0.5 - 0.5 * Math.cos(a);
    const pop = Math.round((Math.pow(popRaw, 0.72) * 19) - 4);
    const flap = Math.sin(a * 4) * 0.52;
    const nod = Math.round(Math.sin(a) * 2.5);
    const blink = f >= 20 && f <= 23;
    const cx = 82;

    // 1. パカッと開いた白い卵殻の上フタ
    part(() => {
      oval(cx, 54 + nod, 42, 26, (x, y, u, v) => {
        if (v > 0.22) return EGG_IN[Math.abs(u) > 0.65 ? 0 : (Math.abs(u) > 0.35 ? 1 : 2)];
        return plush(x, y, u, v, EGG, 0.64);
      });
      // 上フタの縦ステッチ縫い線
      for (let y = 30 + nod; y < 52 + nod; y += 5) {
        px(cx, y, EGG[1]); px(cx, y + 1, EGG[0]);
      }
      // 縁に沿う控えめな金ファスナー歯
      for (let i = -36; i <= 36; i += 2) {
        const u = i / 40;
        const y = 61 + nod + Math.round((1 - u * u) * -2.8);
        if (Math.abs(i) > 24) {
          rect(cx + i, y, 2, 2, (i & 2) ? ZIP[4] : ZIP[2]);
        }
      }
    }, OUT_L, OUT_D);

    // 2. 卵の内腔の暗い裏布
    oval(cx, 91, 41, 16, (x, y, u, v) => EGG_IN[Math.hypot(u, v) < 0.6 ? 0 : 1]);

    // 3. ぱたぱた振る小さな青い翼
    const py = 78 - pop;
    part(() => {
      for (const s of [-1, 1]) {
        const ang = s * (0.45 + flap);
        const wx = cx + s * 35.5;
        const wy = py + 5 + Math.abs(flap) * 3.5;
        oval(wx, wy, 12.6, 7.2, (x, y, u, v) => plush(x, y, u, v, PENG, 0.48), ang);
      }
    }, OUT_L, OUT_D);

    // 4. ひょっこり覗く青い子ペンギンぬいぐるみ本体
    part(() => {
      // ぽてっとした頭と肩
      oval(cx, py + 2.5, 29.8, 27.4, (x, y, u, v) => plush(x, y, u, v, PENG, 0.50));
      // てっぺんのちょび毛 2房
      oval(cx - 5, py - 24, 4.4, 6.2, (x, y, u, v) => plush(x, y, u, v, PENG, 0.64), -0.4);
      oval(cx + 5, py - 24, 4.2, 5.4, (x, y, u, v) => plush(x, y, u, v, PENG, 0.52), 0.4);

      // ハート型の白い顔マスク＆ぽてっとしたお腹
      oval(cx - 10.2, py + 3.8, 11.6, 13.0, (x, y, u, v) => plush(x, y, u, v, BELLY, 0.68));
      oval(cx + 10.2, py + 3.8, 11.6, 13.0, (x, y, u, v) => plush(x, y, u, v, BELLY, 0.64));
      oval(cx, py + 16.5, 19.8, 15.0, (x, y, u, v) => plush(x, y, u, v, BELLY, 0.66));

      // 刺繍で留めたツヤツヤの丸い瞳（まばたき付き）
      for (const s of [-1, 1]) {
        const ex = cx + s * 11.0, ey = py + 1.2;
        if (blink) {
          rect(ex - 5, ey + 2, 10, 2, OUT_D);
          px(ex - 6, ey + 1, OUT_D); px(ex + 5, ey + 1, OUT_D);
        } else {
          oval(ex, ey, 5.4, 6.0, (x, y, u, v) => {
            if (Math.hypot(u + 0.30, v + 0.30) < 0.32) return W;
            if (v > 0.38 && Math.abs(u) < 0.5) return PENG[5];
            return OUT_D;
          });
        }
      }
      // ふんわりピンクのチーク
      oval(cx - 18.2, py + 9.2, 5.0, 2.8, (x, y, u, v) => CHEEK[Math.hypot(u, v) < 0.6 ? 0 : 1]);
      oval(cx + 18.2, py + 9.2, 5.0, 2.8, (x, y, u, v) => CHEEK[Math.hypot(u, v) < 0.6 ? 0 : 1]);
      // ぷっくりオレンジのぬいぐるみくちばし
      oval(cx, py + 8.8, 7.2, 4.8, (x, y, u, v) => plush(x, y, u, v, BEAK, 0.62));
      oval(cx - 2.0, py + 7.2, 2.0, 1.0, BEAK[4]);
    }, OUT_L, OUT_D);

    // 5. 手前の白い卵殻ポーチ（下半分＋ステッチ縫い目＋黄金の噛み歯ファスナー）
    part(() => {
      for (let y = 90; y <= 145; y++) {
        const v = (y - 98) / 48;
        const hw = Math.sqrt(Math.max(0, 1 - v * v * 0.96)) * 45.8;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rimY = 95 + Math.round((1 - u * u) * 6.0);
          if (y < rimY) continue;
          let c = plush(x, y, u, v - 0.12, EGG, 0.62);
          // センター縦ステッチ線
          if (y >= 112 && y <= 139 && Math.abs(u) < 0.035 && (y % 5 < 3)) c = EGG[0];
          // 底の丸み陰影
          if (v > 0.80) c = EGG[1];
          px(x, y, c);
        }
      }
      // 黄金のファスナー噛み歯トラック（交互噛み合わせ）
      for (let x = cx - 44; x <= cx + 44; x++) {
        const u = (x - cx) / 44;
        const zy = 95 + Math.round((1 - u * u) * 6.0);
        const tooth = (Math.floor(x / 3) & 1) === 0;
        px(x, zy, tooth ? ZIP[4] : ZIP[2]);
        px(x, zy + 1, tooth ? ZIP[5] : ZIP[1]);
        px(x, zy + 2, tooth ? ZIP[2] : ZIP[4]);
        px(x, zy + 3, tooth ? ZIP[1] : ZIP[3]);
        px(x, zy + 4, ZIP[0]);
      }
    }, OUT_L, OUT_D);

    // 6. 右側でちりんちりんと揺れるファスナー引き手タグ
    const tabSw = Math.round(Math.sin(a * 2 + 0.5) * 3.4);
    part(() => {
      const tx = cx + 34, ty = 97;
      rect(tx - 3, ty, 7, 7, (x, y) => ZIP[y < ty + 2 ? 4 : (x < tx ? 3 : 1)]);
      oval(tx + tabSw, ty + 14, 4.2, 8.2, (x, y, u, v) => {
        if (Math.hypot(u, v - 0.12) < 0.35) return OUT_D; // 引き手の小穴
        const l = 0.62 - 0.32 * u - 0.35 * v;
        return ZIP[clamp(Math.floor(l * ZIP.length), 0, ZIP.length - 1)];
      });
      px(tx + tabSw - 2, ty + 9, W);
    }, OUT_L, OUT_D);

    // 元気なポップ瞬間のキラキラ星
    const tw = (f - 18 + P) % P;
    if (tw < 8) {
      const r = [1, 3, 5, 5, 3, 1, 0, 0][tw];
      const sx = 39, sy = 45 - pop * 0.4;
      part(() => {
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, ZIP[4]); px(sx + k, sy, ZIP[4]);
          px(sx, sy - k, ZIP[4]); px(sx, sy + k, ZIP[4]);
        }
      }, ZIP[1], OUT_D);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_penguin_egg_zip_hi;
},
function(){
const heel_cushion_pad_hi = (() => {
  // かかとを保護する青いジェルパッド 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#205c9e");
  const OUT_D = rgb("#132442");
  const GEL = R("#0e3e7a", "#1457a1", "#1d73c4", "#2d92e0", "#49b2f0", "#72cef8", "#a4e6ff", "#cef4ff", "#ebfbff", "#ffffff");
  const CUP = R("#14498a", "#1f68b2", "#2d89d6", "#4aaee8", "#7bd2f8", "#b8ecff");
  const SHD = rgb("#8ea5c8");
  const W = rgb("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function insidePad(u, v) {
    if (v >= 0.05) {
      const d1 = u / 0.94, d2 = (v - 0.1) / 0.88;
      return d1 * d1 + d2 * d2 <= 1.0;
    }
    const tipY = -0.78 + Math.max(0, 0.32 - u * u) * 0.65;
    if (v < tipY) return false;
    const hw = 0.94 - Math.pow(Math.max(0, -v) / 0.82, 1.8) * 0.12;
    return Math.abs(u) <= hw;
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    let press = 0;
    if (f < 16) {
      press = Math.sin((f / 16) * Math.PI * 0.5);
    } else if (f < 30) {
      press = Math.cos(((f - 16) / 14) * Math.PI * 0.5);
    } else if (f < 40) {
      press = -Math.sin(((f - 30) / 10) * Math.PI) * 0.25;
    }
    const sqX = 1.0 + press * 0.06;
    const sqY = 1.0 - press * 0.06;
    const thick = Math.max(14, Math.round(28 - press * 10));
    const cx = 82;
    const baseCy = 100;
    const rx = 59.0 * sqX;
    const ry = 42.0 * sqY;
    const topCy = baseCy - thick;
    const sheenShift = Math.sin(a) * 0.26;

    // 1. 地面の薄い水色透過影
    const shY0 = Math.floor(baseCy + 5);
    const shY1 = Math.ceil(baseCy + 48);
    const invSRx = 1 / (rx + 3.5);
    const invSRy = 1 / (ry + 1.5);
    for (let y = shY0; y <= shY1; y++) {
      const v = (y - (baseCy + 9)) * invSRy;
      if (v <= 0) continue;
      for (let x = 18; x <= 146; x++) {
        if (insidePad((x - cx) * invSRx, v) && ((x + y) & 1 || v < 0.72)) {
          main[y * N + x] = SHD;
        }
      }
    }

    // 2. ジェルパッド本体（上面＋かかと衝撃吸収カップ＋ハニカム透明側壁）
    part(() => {
      const xMin = Math.floor(cx - rx - 3);
      const xMax = Math.ceil(cx + rx + 3);
      const yMinTop = Math.floor(topCy - ry - 3);
      const yMaxTop = Math.ceil(topCy + ry + 3);
      const invTopRx = 1 / (rx * 0.94);
      const invTopRy = 1 / (ry * 0.94);

      // 上面
      for (let y = yMinTop; y <= yMaxTop; y++) {
        const v = (y - topCy) * invTopRy;
        const cv = (v - 0.14) / 0.54;
        const cv2 = cv * cv;
        for (let x = xMin; x <= xMax; x++) {
          const u = (x - cx) * invTopRx;
          if (!insidePad(u, v)) continue;
          const cu = u / 0.56;
          const cupD = Math.sqrt(cu * cu + cv2);

          if (cupD < 1.0) {
            // 中央かかとクッション井戸（同心円リップル＋微細ハニカム凹凸！）
            const ripple = Math.sin(cupD * Math.PI * 3.0 - press * 1.4);
            const hex = (Math.abs(((x - cx) % 9 + 9) % 9 - 4) + Math.abs(((y - topCy) % 9 + 9) % 9 - 4)) < 3;
            let val = 0.44 - cv * 0.22 + (ripple > 0.3 ? 0.18 : -0.10) - press * 0.12 * (1 - cupD);
            if (cupD < 0.65 && hex) val -= 0.14;
            if (cupD < 0.28 && u < 0 && v < 0.22) val += 0.22;
            const ci = clamp(Math.floor(val * CUP.length + bayer(x, y) * 0.35), 0, CUP.length - 1);
            px(x, y, CUP[ci]);
          } else {
            // 外側馬蹄形ジェルリム（艶やかな屈折スイープ光！）
            const spec = Math.exp(-Math.pow((u * 0.65 + v * 0.75 + 0.55 - sheenShift) * 2.5, 2));
            const rimHi = (v < -0.58 || (u < -0.68 && v < 0.4)) ? 0.16 : 0;
            const bevelRing = (cupD < 1.24 && Math.abs(Math.sin(Math.atan2(cv, cu) * 8)) > 0.88) ? -0.16 : 0;
            const val = 0.46 - v * 0.14 - u * 0.10 + rimHi + spec * 0.36 + bevelRing;
            const gi = clamp(Math.floor(val * GEL.length + bayer(x, y) * 0.30), 1, GEL.length - 1);
            px(x, y, GEL[gi]);
          }
        }
      }

      // 側壁：各列xごとに上面最下端を見つけて直接縦に1回だけ描く（超高速！）
      const gLen = GEL.length;
      const yMinSide = Math.max(6, Math.floor(baseCy - ry * 0.15));
      const yMaxSide = Math.min(N - 7, Math.ceil(baseCy + ry + 3));
      const invRx = 1 / rx;
      const invRy = 1 / ry;
      for (let x = Math.max(6, xMin); x <= Math.min(N - 7, xMax); x++) {
        const u = (x - cx) * invRx;
        if (Math.abs(u) > 0.98) continue;
        // 下端のvを解析的に算出
        const dBase = 1 - (u / 0.94) * (u / 0.94);
        if (dBase < 0) continue;
        const yBot = Math.min(yMaxSide, Math.ceil(baseCy + (0.1 + 0.88 * Math.sqrt(dBase)) * ry));
        // 上面の最下端を探索
        let yTopEdge = yMinSide;
        for (let y = yBot; y >= yMinSide; y--) {
          if (temp[y * N + x]) { yTopEdge = y + 1; break; }
        }
        const span = Math.max(1, yBot - yTopEdge);
        const rib = (Math.abs((x - cx) % 12) <= 1) ? 0.055 : 0;
        for (let y = yTopEdge; y <= yBot; y++) {
          const rowOff = y * N;
          if (temp[rowOff + x]) continue;
          const ht = 1 - (y - yTopEdge) / span;
          const caustic = ht < 0.28 && u < 0.28 ? 0.22 : 0;
          const lip = ht > 0.84 ? 0.14 : (ht > 0.62 && ht < 0.69 ? -0.07 : 0);
          const val = 0.36 - u * 0.26 + lip + rib + caustic - (ht < 0.12 ? 0.12 : 0);
          const b = (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5;
          const idx = clamp(Math.floor(val * gLen + b * 0.25), 0, gLen - 2);
          temp[rowOff + x] = GEL[idx];
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }

      // シリコーンらしいくっきり白いツヤ反射アーク
      for (let i = -18; i <= 10; i++) {
        const ang = Math.PI * 0.82 + i * 0.036 + sheenShift * 0.28;
        const ax = cx + Math.cos(ang) * rx * 0.76;
        const ay = topCy + Math.sin(ang) * ry * 0.76;
        px(ax, ay, W);
        px(ax + 1, ay, W);
        if (Math.abs(i + 4) < 10) {
          px(cx + Math.cos(ang) * rx * 0.70, topCy + Math.sin(ang) * ry * 0.70, GEL[8]);
        }
      }
      // 右肩の柔らかな二次ツヤ粒
      for (let k = 0; k < 5; k++) {
        px(cx + 28 + k, topCy - 18 + k * 0.7, k < 3 ? GEL[9] : GEL[7]);
        px(cx + 28 + k, topCy - 17 + k * 0.7, GEL[7]);
      }
      // 左上エッジの鮮烈ハイライト
      px(cx - 32, topCy - 21, W); px(cx - 31, topCy - 22, W); px(cx - 30, topCy - 22, GEL[9]);
    }, OUT_L, OUT_D);

    // 3. 押し込み時の弾力ぷにっライン / 反発戻り瞬間のきらめき
    if (press > 0.25) {
      const py = baseCy - thick - 26;
      part(() => {
        px(cx - 17, py, GEL[7]); px(cx - 19, py - 2, W);
        px(cx, py - 4, W); px(cx, py - 2, GEL[6]);
        px(cx + 17, py, GEL[7]); px(cx + 19, py - 2, W);
      }, GEL[4], GEL[4]);
    } else if (press < -0.08) {
      const sx = cx - 29, sy = baseCy - thick - 21;
      part(() => {
        px(sx, sy, W);
        for (let k = 1; k <= 3; k++) {
          px(sx - k, sy, GEL[7]); px(sx + k, sy, GEL[7]);
          px(sx, sy - k, GEL[7]); px(sx, sy + k, GEL[7]);
        }
      }, GEL[4], GEL[4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heel_cushion_pad_hi;
},
function(){
const track_hurdle_relay_cone_hi = (() => {
  // 俊敏さを鍛えるミニハードル 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#6b2814");
  const OUT_D = rgb("#241526");
  const OUT_B = rgb("#123978");
  const ORG = R("#7a1f08", "#a82d0a", "#d64212", "#f55c18", "#ff7824", "#ff9b42", "#ffc06a", "#ffe09a");
  const STRIPE = R("#9ca8c0", "#bec8dc", "#dbe3f0", "#eef3fa", "#ffffff");
  const FOOT = R("#171622", "#282638", "#3d3b52", "#565370", "#737092");
  const SPD = R("#124296", "#1d66c4", "#2e92ef", "#5cc2ff", "#9ee6ff", "#dcFAFF", "#ffffff");
  const SHD = rgb("#949eb8");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    const step = Math.max(1.2, r * 0.42);
    const n = Math.max(1, Math.ceil(dist / step));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.35;
    const isFn = typeof fn === "function";
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ix = Math.round(x0 + (x1 - x0) * t), iy = Math.round(y0 + (y1 - y0) * t);
      for (let dy = -rr; dy <= rr; dy++) {
        const wy = iy + dy;
        if (wy < 6 || wy > N - 7) continue;
        const row = wy * N;
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r2) {
            const wx = ix + dx;
            if (wx < 6 || wx > N - 7) continue;
            cur[row + wx] = isFn ? fn(wx, wy, dx / (r || 1), dy / (r || 1), t) : fn;
            if (wx < bx0) bx0 = wx;
            if (wx > bx1) bx1 = wx;
            if (wy < by0) by0 = wy;
            if (wy > by1) by1 = wy;
          }
        }
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawHurdle(xL, yL, xR, yR, h, wobble) {
    // 地面の薄い接地影
    seg(xL - 7, yL + 2.5, xL + 10, yL - 2.5, 2.8, SHD);
    seg(xR - 7, yR + 2.5, xR + 10, yR - 2.5, 2.8, SHD);

    const txL = xL + wobble * 0.5, tyL = yL - h;
    const txR = xR + wobble * 0.5, tyR = yR - h;
    part(() => {
      // 斜め安定底脚＋黒ゴムエンドキャップ（リブ入り！）
      seg(xL - 5, yL + 5, xL + 12, yL - 5, 3.8, (qx, qy, u, v, t) => {
        if (t < 0.22 || t > 0.78) {
          const rib = ((Math.round(t * 26) & 1) === 0) ? -0.10 : 0.08;
          return FOOT[clamp(Math.floor((0.46 - 0.35 * v + rib) * FOOT.length), 0, FOOT.length - 1)];
        }
        return ORG[clamp(Math.floor((0.45 - 0.35 * v - 0.25 * u) * ORG.length), 0, ORG.length - 1)];
      });
      seg(xR - 5, yR + 5, xR + 12, yR - 5, 3.8, (qx, qy, u, v, t) => {
        if (t < 0.22 || t > 0.78) {
          const rib = ((Math.round(t * 26) & 1) === 0) ? -0.10 : 0.08;
          return FOOT[clamp(Math.floor((0.46 - 0.35 * v + rib) * FOOT.length), 0, FOOT.length - 1)];
        }
        return ORG[clamp(Math.floor((0.45 - 0.35 * v - 0.25 * u) * ORG.length), 0, ORG.length - 1)];
      });

      const pipe = (qx, qy, u, v) => {
        const spec = Math.exp(-Math.pow((u * 0.45 + v * 0.65 + 0.52) * 2.5, 2)) * 0.30;
        const l = 0.46 - 0.28 * u - 0.38 * v + spec;
        return ORG[clamp(Math.floor(l * ORG.length + bayer(Math.round(qx), Math.round(qy)) * 0.30), 0, ORG.length - 1)];
      };
      // 左右支柱
      seg(xL + 2.5, yL, txL + 2.5, tyL + 5, 4.9, pipe);
      seg(xR + 2.5, yR, txR + 2.5, tyR + 5, 4.9, pipe);
      // 曲げコーナー丸み
      seg(txL + 2.5, tyL + 5, txL + 7.2, tyL, 4.9, pipe);
      seg(txR + 2.5, tyR + 5, txR - 2.2, tyR, 4.9, pipe);
      // 上の横バー（白い高視認反射テープ2本付き！）
      seg(txL + 7.2, tyL, txR - 2.2, tyR, 5.1, (qx, qy, u, v, t) => {
        if ((t > 0.26 && t < 0.42) || (t > 0.58 && t < 0.74)) {
          const l = 0.60 - 0.42 * v - 0.16 * u;
          return STRIPE[clamp(Math.floor(l * STRIPE.length), 0, STRIPE.length - 1)];
        }
        return pipe(qx, qy, u, v);
      });
    }, OUT_L, OUT_D);
  }

  function speedPoint(u) {
    const x = 23 + u * 118;
    let y;
    if (u < 0.48) {
      const k = u / 0.48;
      y = 117 - Math.sin(k * Math.PI) * 63;
    } else {
      const k = (u - 0.48) / 0.52;
      y = 117 - Math.sin(k * Math.PI) * 71 - k * 12;
    }
    return [x, y];
  }

  function scene(f) {
    const tHead = ((f / P) + 0.28) % 1;
    const wobBack = Math.abs(tHead - 0.74) < 0.08 ? Math.sin(f * 2.5) * 2.7 : 0;
    const wobFront = Math.abs(tHead - 0.25) < 0.08 ? Math.sin(f * 2.5) * 2.7 : 0;

    // 1. 奥側のミニハードル（右上）
    drawHurdle(78, 111, 132, 97, 39, wobBack);

    // 2. 手前側のミニハードル（左下）
    drawHurdle(28, 133, 85, 116, 42, wobFront);

    // 3. 鮮烈ブルーのスピードライン軌跡（端点分割なし！）
    part(() => {
      const tailLen = 0.34;
      const steps = 38;
      const tStart = Math.max(0, tHead - tailLen);
      const span = tHead - tStart;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const tp = tStart + s * span;
        if (tp < 0 || tp > 1) continue;
        const [x, y] = speedPoint(tp);
        const r = 1.1 + s * 4.4;
        seg(x, y, x, y, r, (qx, qy, u, v) => {
          const core = s > 0.80 ? 0.94 : (0.28 + s * 0.62 - Math.abs(v) * 0.28);
          return SPD[clamp(Math.floor(core * SPD.length), 0, SPD.length - 1)];
        });
      }
      // 先端のシャープな光矢コア
      const [hx, hy] = speedPoint(tHead);
      seg(hx - 2, hy, hx + 3, hy, 4.0, SPD[6]);
      px(hx + 5, hy, SPD[4]);
    }, OUT_B, OUT_B);

    // 4. 風切りアクセントライン
    part(() => {
      for (let i = 0; i < 2; i++) {
        const tp = tHead - 0.08 - i * 0.07;
        if (tp < 0.02 || tp > 0.96) continue;
        const [sx, sy] = speedPoint(tp);
        if (sy < 108) {
          const yy = sy - 10 + i * 17;
          seg(sx - 6, yy, sx + 1, yy, 0.9, SPD[5]);
        }
      }
      // 跳躍頂点のきらっ☆スター
      if (Math.abs(tHead - 0.24) < 0.08 || Math.abs(tHead - 0.74) < 0.08) {
        const [sx, sy] = speedPoint(tHead);
        const yy = sy - 12;
        px(sx, yy, SPD[6]);
        for (let k = 1; k <= 3; k++) {
          px(sx - k, yy, k < 3 ? SPD[6] : SPD[4]); px(sx + k, yy, k < 3 ? SPD[6] : SPD[4]);
          px(sx, yy - k, k < 3 ? SPD[6] : SPD[4]); px(sx, yy + k, k < 3 ? SPD[6] : SPD[4]);
        }
      }
    }, OUT_B, OUT_B);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return track_hurdle_relay_cone_hi;
},
function(){
const wooden_coracle_boat_hi = (() => {
  // 丸いお椀型の伝統的な革張り小舟 12fps・48コマ
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_L = rgb("#5e361c");
  const OUT_D = rgb("#211414");
  const HIDE = R("#22110b", "#341b11", "#482618", "#5f3320", "#764229", "#8e5234", "#a86642");
  const IN_HULL = R("#170d0a", "#26150f", "#3a2117", "#523020", "#6c422c");
  const RIM = R("#502e12", "#74451c", "#985f28", "#ba7a36", "#d8974a", "#ecb466", "#f8cf86");
  const WOOD = R("#3e220f", "#5e3618", "#7f4d24", "#a16632", "#c28242", "#dda05a", "#f0be7a");
  const ROPE = R("#9a7948", "#c9a366", "#ebd096");
  const WATER = R("#14498a", "#1f6eb8", "#389ce2", "#72cdf6", "#b8ecff", "#e8fbff", "#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  function seg(x0, y0, x1, y1, r, fn) {
    const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    const step = Math.max(1.2, r * 0.42);
    const n = Math.max(1, Math.ceil(dist / step));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.35;
    const isFn = typeof fn === "function";
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const ix = Math.round(x0 + (x1 - x0) * t), iy = Math.round(y0 + (y1 - y0) * t);
      for (let dy = -rr; dy <= rr; dy++) {
        const wy = iy + dy;
        if (wy < 6 || wy > N - 7) continue;
        const row = wy * N;
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r2) {
            const wx = ix + dx;
            if (wx < 6 || wx > N - 7) continue;
            cur[row + wx] = isFn ? fn(wx, wy, dx / (r || 1), dy / (r || 1), t) : fn;
            if (wx < bx0) bx0 = wx;
            if (wx > bx1) bx1 = wx;
            if (wy < by0) by0 = wy;
            if (wy > by1) by1 = wy;
          }
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= cy + ry + 0.5; y++) {
      for (let x = Math.ceil(cx - rx - 0.5); x <= cx + rx + 0.5; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function part(fn, edgeL = OUT_L, edgeD = OUT_D) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(3, bx0 - 1), xhi = Math.min(N - 4, bx1 + 1);
    const ylo = Math.max(3, by0 - 1), yhi = Math.min(N - 4, by1 + 1);
    for (let y = ylo; y <= yhi; y++) {
      const row = y * N;
      for (let x = xlo; x <= xhi; x++) {
        const i = row + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        const nL = temp[i - 1], nR = temp[i + 1], nU = temp[i - N], nD = temp[i + N];
        if (nL || nR || nU || nD) main[i] = (nL || nU) ? edgeD : edgeL;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a) * 3.8;
    const rock = Math.sin(a - 0.4) * 2.8;
    const cx = 79;
    const cy = 67 + bob;

    // 1. 舟底を囲む青い波紋リング＆吃水線フォーム
    part(() => {
      const r1 = 49 + ((f % 24) / 24) * 11;
      const r2 = 49 + (((f + 12) % 24) / 24) * 11;
      for (const [rad, bright] of [[r2, 0], [r1, 1]]) {
        for (let i = 0; i < 120; i++) {
          const ang = i * Math.PI * 2 / 120;
          if (Math.sin(ang) < -0.22) continue;
          if (i % 13 === 0) continue;
          const wx = cx + 4 + Math.cos(ang) * rad;
          const wy = 106 + Math.sin(ang) * (rad * 0.34);
          const c = bright ? (i % 3 === 0 ? WATER[4] : WATER[2]) : WATER[1];
          px(wx, wy, c);
          if (bright) px(wx, wy + 1, WATER[1]);
          if (bright && Math.sin(ang) > 0.48 && (i % 7 < 3)) px(wx, wy - 1, WATER[5]);
        }
      }
      // 舟の吃水線に沿った白いさざ波
      for (let x = 29; x <= 127; x++) {
        const u = (x - cx) / 48;
        if (Math.abs(u) <= 1) {
          const wy = 107 + Math.sqrt(1 - u * u) * 13.0 + Math.sin(x * 0.16 + a * 2) * 1.4;
          px(x, wy, Math.abs(Math.sin(x * 0.22 + a)) > 0.35 ? WATER[5] : WATER[3]);
          px(x, wy + 1, WATER[2]);
        }
      }
    }, WATER[0], WATER[0]);

    // 2. お椀型の深い茶色革張り船体（縫い合わせリブ＆革ひもステッチ＆艶）
    part(() => {
      const yStart = Math.round(cy);
      const yEnd = Math.round(cy + 49);
      for (let y = yStart; y <= yEnd; y++) {
        const v = (y - cy) / 49;
        const hw = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.08))) * 50.0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const seamPhase = Math.sin(u * Math.PI * 3.0);
          const rib = Math.abs(seamPhase) > 0.93;
          const stitch = (y % 6 < 2) && Math.abs(seamPhase) > 0.85 && Math.abs(seamPhase) < 0.95;
          const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.12;
          if (stitch) { px(x, y, ROPE[u < 0.2 ? 2 : 1]); continue; }
          let val = 0.56 - u * 0.36 - (v > 0.72 ? 0.22 : 0) - (rib ? 0.20 : 0) + grain;
          // 左上の油引き革ハイライト
          const spec = Math.exp(-Math.pow((u + 0.45) * 2.8, 2) - Math.pow((v - 0.38) * 3.0, 2)) * 0.24;
          val += spec;
          px(x, y, HIDE[clamp(Math.floor(val * HIDE.length + bayer(x, y) * 0.30), 0, HIDE.length - 1)]);
        }
      }
    }, OUT_L, OUT_D);

    // 3. お椀の内腔（割竹・柳の格子骨組み＋横に渡した木の腰掛け板＋麻ロープ留め）
    part(() => {
      oval(cx, cy + rock * 0.2, 46.0, 26.0, (x, y, u, v) => {
        const l1 = Math.abs(((u * 5.0) % 1 + 1) % 1 - 0.5) < 0.08;
        const l2 = Math.abs(((v * 3.5) % 1 + 1) % 1 - 0.5) < 0.09;
        if (l1 || l2) return IN_HULL[v > 0 ? 4 : 3];
        const depth = clamp(0.45 + v * 0.25 - Math.hypot(u, v) * 0.18, 0.05, 0.65);
        return IN_HULL[clamp(Math.floor(depth * IN_HULL.length), 0, 2)];
      });
      // 横に渡された木の腰掛けベンチ
      const by0 = Math.round(cy - 2 + rock * 0.3);
      for (let x = cx - 42; x <= cx + 42; x++) {
        for (let dy = -5; dy <= 5; dy++) {
          const grain = Math.sin(x * 0.14 + dy * 1.4) * 0.08 + (hash2(x >> 2, dy) - 0.5) * 0.06;
          const v = dy === -5 ? 0.88 : (dy === 5 ? 0.16 : 0.56 - dy * 0.06 + grain);
          px(x, by0 + dy, WOOD[clamp(Math.floor(v * WOOD.length), 0, WOOD.length - 1)]);
        }
      }
      // ベンチ両端の麻ロープ縛り
      for (const sx of [cx - 38, cx + 34]) {
        for (let k = 0; k < 4; k += 2) {
          seg(sx + k, by0 - 5, sx + k, by0 + 5, 0.8, (qx, qy, ux, uy, t) => ROPE[t < 0.4 ? 2 : 1]);
        }
      }
    }, OUT_L, OUT_D);

    // 4. 編んだ柳の丸い縁（ガンネルリム：立体的な螺旋編み模様！）
    part(() => {
      for (let i = 0; i < 96; i++) {
        const ang = i * Math.PI * 2 / 96;
        const x = cx + Math.cos(ang) * 48.0;
        const y = cy + Math.sin(ang) * 27.2 + rock * 0.2;
        const twist = Math.sin(i * 1.5) * 0.25;
        const baseL = (Math.sin(ang) < 0 ? 0.58 : 0.44) + twist;
        seg(x, y, x, y, 3.6, (qx, qy, ux, uy) => {
          const l = baseL - 0.32 * uy - 0.18 * ux;
          return RIM[clamp(Math.floor(l * RIM.length + bayer(qx, qy) * 0.28), 0, RIM.length - 1)];
        });
      }
    }, OUT_L, OUT_D);

    // 5. 手漕ぎの木製オール（水をかいて引き、持ち上げて戻す）
    const st = f / P;
    const inWater = st < 0.56;
    const oarSweep = inWater ? (st / 0.56) * 2 - 1 : 1 - ((st - 0.56) / 0.44) * 2;
    const lift = inWater ? 0 : Math.sin(((st - 0.56) / 0.44) * Math.PI) * 13.5;
    const pivotX = cx + 25, pivotY = cy + 15 + rock * 0.3;
    const tipX = cx + 53 - oarSweep * 17;
    const tipY = 117 - lift;
    const handleX = pivotX - (tipX - pivotX) * 0.45;
    const handleY = pivotY - (tipY - pivotY) * 0.45;

    part(() => {
      // シャフト（木目＋丸み陰影）
      seg(handleX, handleY, tipX, tipY, 3.6, (qx, qy, u, v) => {
        const l = 0.56 - 0.34 * u - 0.26 * v;
        return WOOD[clamp(Math.floor(l * WOOD.length), 0, WOOD.length - 1)];
      });
      // 革巻きグリップ
      seg(handleX, handleY, handleX + 7, handleY + 5, 4.1, (qx, qy, u, v) => HIDE[clamp(Math.floor((0.55 - 0.3 * v) * HIDE.length), 0, HIDE.length - 1)]);
      // 幅広のしゃもじ型木製ブレード
      const bx = pivotX + (tipX - pivotX) * 0.78;
      const by = pivotY + (tipY - pivotY) * 0.78;
      oval(bx, by, 8.8, 12.8, (qx, qy, u, v) => {
        const spine = Math.abs(u) < 0.16 ? 0.14 : 0;
        const l = 0.58 - 0.34 * u - 0.16 * v + spine;
        return WOOD[clamp(Math.floor(l * WOOD.length + bayer(qx, qy) * 0.28), 0, WOOD.length - 1)];
      });
    }, OUT_L, OUT_D);

    // 6. 水をかく瞬間の青い波紋＆白しぶき粒
    if (inWater) {
      const p = st / 0.56;
      const rad = 7 + p * 17;
      for (let i = 0; i < 42; i++) {
        const ang = i * Math.PI * 2 / 42;
        if (i % 4 === 0) continue;
        const wx = tipX + Math.cos(ang) * rad;
        const wy = 120 + Math.sin(ang) * (rad * 0.38);
        if (wx >= 8 && wx <= N - 9 && wy >= 8 && wy <= N - 9) {
          px(wx, wy, p < 0.4 ? WATER[5] : WATER[3]);
          px(wx, wy + 1, WATER[1]);
        }
      }
      if (p > 0.1 && p < 0.85) {
        part(() => {
          oval(tipX + 9, 113 - Math.sin(p * Math.PI) * 12, 2.0, 2.4, WATER[6]);
          oval(tipX - 7, 110 - Math.sin(p * Math.PI) * 10, 1.8, 2.0, WATER[4]);
          oval(tipX + 2, 108 - Math.sin(p * Math.PI) * 15, 2.2, 2.2, WATER[6]);
        }, WATER[0], WATER[0]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_coracle_boat_hi;
}
]);
