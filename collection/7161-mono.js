window.pixelBatch("7161-mono",[
function(){
const brass_soprano_sax_mono = (() => {
  // 真っ直ぐ伸びる金のソプラノサックス　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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

  function seg(x0, y0, x1, y1, c, r = 0.6) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (r <= 0.4) px(x, y, c);
      else for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) px(x + dx, y + dy, c);
      }
    }
  }

  function drawNote(x, y, kind, size) {
    part(() => {
      if (kind === 0) {
        oval(x, y, size, size, (px0, py0, u, v) =>
          (u < -0.1 && v < -0.1) ? W : (bayer(Math.round(px0), Math.round(py0)) < 0.28 ? K : W));
      } else {
        oval(x - 2, y + 4, 4.8, 3.6, (px0, py0, u, v) => (u < -0.25 && v < -0.2) ? W : K);
        seg(x + 2, y + 4, x + 2, y - 9, K, 1.0);
        seg(x + 2, y - 9, x + 9, y - 4, K, 1.2);
        seg(x + 3, y - 6, x + 8, y - 2, W, 0.5);
      }
    }, K, 1.6);
  }

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        plotMain(cx + i, cy + d, K);
        plotMain(cx + d, cy + i, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a * 2) * 2.5;
    const x0 = 23, y0 = 131 + bob;
    const x1 = 101, y1 = 53 + bob;
    const dx = x1 - x0, dy = y1 - y0;
    const L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;
    const sheenT = (f % 24) / 24;

    // 1. 裏側の連結ロッドと親指フック
    part(() => {
      const hx = x0 + ux * 66 - nx * 10.5;
      const hy = y0 + uy * 66 - ny * 10.5;
      seg(x0 + ux * 62 - nx * 4, y0 + uy * 62 - ny * 4, hx, hy, W, 1.2);
      seg(hx, hy, hx + ux * 7 - nx * 2.2, hy + uy * 7 - ny * 2.2, K, 1.5);
      seg(x0 + ux * 32 - nx * 9.5, y0 + uy * 32 - ny * 9.5, x0 + ux * 96 - nx * 12, y0 + uy * 96 - ny * 12, W, 1.3);
      for (const s of [37, 53, 69, 85]) {
        seg(x0 + ux * s - nx * 4, y0 + uy * s - ny * 4, x0 + ux * s - nx * 10.6, y0 + uy * s - ny * 10.6, W, 1.0);
      }
    }, K, 1.6);

    // 2. 直管ボディ＋マウスピース＋コルク＋フレアベル（木版調の金属円筒陰影）
    part(() => {
      for (let t = 0; t <= L; t += 0.65) {
        const u = t / L;
        const cx = x0 + ux * t, cy = y0 + uy * t;
        let hw = 4.6 + u * 4.8;
        if (u > 0.72) {
          const b = (u - 0.72) / 0.28;
          hw += b * b * 15.6;
        }
        const isMouth = u < 0.14;
        const isCork = u >= 0.14 && u < 0.20;
        const isLig = u >= 0.11 && u < 0.14;
        const sheen = Math.exp(-Math.pow((u - sheenT) * 5.2, 2));

        for (let w = -hw; w <= hw; w += 0.65) {
          const wn = w / (hw || 1);
          const sx = Math.round(cx + nx * w), sy = Math.round(cy + ny * w);
          if (isCork) {
            // コルクの粒々点描
            px(sx, sy, (wn > 0.35 || bayer(sx, sy) < 0.42) ? K : W);
          } else if (isLig) {
            // 真鍮リガチャーバンド
            px(sx, sy, (wn > 0.3 || wn < -0.65) ? K : W);
          } else if (isMouth) {
            // 黒エボナイトマウスピース＋鋭い白ツヤ線
            px(sx, sy, (wn > -0.62 && wn < -0.25) ? W : K);
          } else {
            // 金属光沢：明るい白帯＋中間Bayer／斜線＋濃い黒ベタ影芯＋下部白反射リム
            if (sheen > 0.62) {
              px(sx, sy, W);
            } else if (wn < -0.18 && wn > -0.78) {
              px(sx, sy, W);
            } else if (wn >= 0.2 && wn < 0.76) {
              px(sx, sy, K);
            } else if (wn >= 0.76) {
              px(sx, sy, W); // 縁の反射ハイライト
            } else {
              px(sx, sy, bayer(sx, sy) < (0.35 + wn * 0.45) ? K : W);
            }
          }
        }
      }

      // フレアベル開口部の暗い内腔＋白い縁リング
      const bx = x1 + ux * 1.1, by = y1 + uy * 1.1;
      for (let ly = -28; ly <= 28; ly++) {
        for (let lx = -28; lx <= 28; lx++) {
          const along = (lx * ux + ly * uy) / 9.6;
          const across = (lx * nx + ly * ny) / 22.5;
          const d = along * along + across * across;
          if (d <= 1.0) {
            const sx = Math.round(bx + lx), sy = Math.round(by + ly);
            if (d > 0.72) px(sx, sy, W);
            else if (d > 0.48 && across < 0) px(sx, sy, bayer(sx, sy) < 0.55 ? K : W);
            else px(sx, sy, K);
          }
        }
      }
      // リガチャーのネジ
      const lx = x0 + ux * 15 + nx * 6.0;
      const ly = y0 + uy * 15 + ny * 6.0;
      oval(lx, ly, 2.2, 2.2, W);
    }, K, 2.8);

    // 3. 管上のキーボタンと連動バー
    part(() => {
      const keys = [0.28, 0.36, 0.44, 0.53, 0.61, 0.69];
      keys.forEach((u, i) => {
        const press = ((Math.floor(f / 6) + i) % 6 === 0) ? 1 : 0;
        const kx = x0 + ux * (L * u) + nx * (0.8 - press * 1.8);
        const ky = y0 + uy * (L * u) + ny * (0.8 - press * 1.8);
        oval(kx, ky, 4.6, 4.6, (px0, py0, uu, vv) => (uu + vv > 0.45) ? K : W);
        oval(kx, ky, 2.3, 2.3, press ? W : (bayer(Math.round(kx), Math.round(ky)) < 0.3 ? K : W));
        const tx = kx + nx * 7.2, ty = ky + ny * 7.2;
        oval(tx, ty, 1.8, 1.8, W);
      });
      seg(x0 + ux * 35 + nx * 8.2, y0 + uy * 35 + ny * 8.2, x0 + ux * 85 + nx * 10.4, y0 + uy * 85 + ny * 10.4, W, 1.2);
    }, K, 1.6);

    // 4. ベルから飛び出す明るい音粒たち
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % P;
      if (t >= 34) continue;
      const p = t / 34;
      const ex = 112 + p * 27 + Math.sin(p * Math.PI * 2 + i) * 3.2;
      const ey = 48 - p * 27 + Math.cos(p * Math.PI * 2 + i) * 3.6;
      if (ex >= 12 && ex <= N - 14 && ey >= 12 && ey <= N - 14) {
        if ((i & 1) === 0) drawNote(ex, ey, 0, p < 0.25 ? 3.5 : (p < 0.7 ? 5.2 : 3.2));
        else drawNote(ex, ey, 1, 4.5);
      }
    }

    // 5. 金属光沢のきらめき星
    const tw = (f - 10 + P) % P;
    if (tw < 8) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0][tw];
      if (r >= 2) sparkle(87, 50 + bob, r);
    }
    const tw2 = (f - 32 + P) % P;
    if (tw2 < 8) {
      const r = [0, 2, 4, 5, 4, 2, 1, 0][tw2];
      if (r >= 2) sparkle(57, 90 + bob, r);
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
return brass_soprano_sax_mono;
},
function(){
const bushbaby_galago_leap_mono = (() => {
  // まんまる瞳のショウガラゴ　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const l = (-0.5 * ex - 0.65 * ey) / (r || 1);
        px(x, y, fn(x, y, l, t));
      }
    }
  }

  function furShade(x, y, density) {
    const xi = Math.round(x), yi = Math.round(y);
    // 毛並み風の細かな縦寄りの点描
    if (density <= 0.08) return W;
    if (density >= 0.88) return K;
    const stroke = ((xi * 3 + yi) % 7 === 0) ? 0.14 : 0;
    return bayer(xi, yi) < (density + stroke) ? K : W;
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
      jump = Math.sin(t * Math.PI) * 25;
      sq = Math.sin(t * Math.PI) * -0.09;
    } else if (f < 40) {
      const t = (f - 32) / 8;
      sq = Math.sin(t * Math.PI) * 0.12;
      jump = -sq * 14;
    }
    const cx = 71;
    const cy = 92 - jump;
    const earSwL = Math.sin(a * 2 + 0.3) * 0.28;
    const earSwR = Math.sin(a * 2 + 1.8) * 0.28;
    const tailWag = Math.sin(a * 2 - 0.6) * 10;

    // 1. 地面の影と着地のほこり
    const shW = Math.max(12, 30 - jump * 1.0);
    part(() => {
      oval(cx + 2, 134, shW, 5.2, (x, y, u, v) => bayer(Math.round(x), Math.round(y)) < (0.6 - Math.hypot(u, v) * 0.4) ? K : W);
    }, null);
    if (f >= 31 && f < 40) {
      const dt = (f - 31) / 9;
      for (const s of [-1, 1]) {
        const dx = cx + s * (28 + dt * 16);
        const dy = 128 - Math.sin(dt * Math.PI) * 6;
        part(() => { oval(dx, dy, 3.8, 2.8, W); }, K, 1.4);
      }
    }

    // 2. 長くふわふわした曲がる尻尾
    part(() => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const tx = cx + 18 + Math.sin(t * 2.2) * 41 + (t > 0.65 ? -(t - 0.65) * 23 : 0);
        const ty = cy + 14 - Math.pow(t, 0.85) * 53 + Math.sin(t * 3.8 + a) * (2.8 + t * 5) + tailWag * t * 0.7;
        pts.push([tx, ty, 6.4 + Math.sin(t * Math.PI) * 4.4]);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], (x, y, l, t) =>
          furShade(x, y, 0.42 - l * 0.42 + (t > 0.75 ? 0.35 : 0)));
      }
      // 尻尾の先のふわりとしたまとまり（先細り気味で柔らかく）
      const tip = pts[pts.length - 1];
      oval(tip[0], tip[1], 5.6, 5.8, (x, y, u, v) => furShade(x, y, 0.52 + v * 0.35 + u * 0.22));
    }, K, 2.8);

    // 3. 奥の後ろ足
    const stretch = Math.max(0, jump) * 0.45;
    part(() => {
      oval(cx + 18 + stretch * 0.4, cy + 21 + stretch * 0.5, 10.2, 14.0, (x, y, u, v) => furShade(x, y, 0.32 + v * 0.38 + u * 0.25), -0.4);
      cap(cx + 16, cy + 28, cx + 23 + stretch * 0.5, cy + 39 + stretch * 0.4, 5.6, 4.1, (x, y, l) => furShade(x, y, 0.4 - l * 0.35));
      oval(cx + 14 + stretch * 0.3, cy + 39 + stretch * 0.4, 8.6, 4.2, (x, y, u, v) => v > 0.25 ? K : W);
    }, K, 2.6);

    // 4. ふわふわ胴体とクリーム色のお腹
    part(() => {
      oval(cx + 5, cy + 12, 24.0 + sq * 27, 24.0 - sq * 23, (x, y, u, v) => {
        if (u < -0.22 && v < -0.22) return W;
        return furShade(x, y, 0.22 + v * 0.35 + u * 0.32);
      });
      oval(cx - 5.5, cy + 15, 12.6 + sq * 14, 16.5 - sq * 14, (x, y, u, v) =>
        v > 0.55 ? (bayer(Math.round(x), Math.round(y)) < 0.3 ? K : W) : W);
    }, K, 2.8);

    // 5. 手前の後足と可愛い前足
    part(() => {
      oval(cx - 9, cy + 21, 11.8, 13.2, (x, y, u, v) => furShade(x, y, 0.16 + v * 0.32 + u * 0.22), 0.25);
      oval(cx - 18, cy + 35 + stretch * 0.2, 8.8, 4.6, (x, y, u, v) => v > 0.3 ? K : W);
      cap(cx - 11, cy + 4, cx - 23, cy + 14 - jump * 0.15, 6.4, 5.0, (x, y, l) => furShade(x, y, 0.22 - l * 0.3));
      oval(cx - 25, cy + 16 - jump * 0.15, 5.2, 4.6, W);
    }, K, 2.6);

    // 6. 大きな両耳（くるりと動く）
    const hx = cx - 9, hy = cy - 18;
    part(() => {
      const ea = 0.42 + earSwR;
      const ex = hx + 16 + Math.sin(ea) * 5.8;
      const ey = hy - 25 + Math.cos(ea) * 2.8;
      oval(ex, ey, 11.0, 16.5, (x, y, u, v) => furShade(x, y, 0.25 + v * 0.32 + u * 0.2), ea);
      oval(ex - 1, ey + 1, 6.4, 11.0, (x, y, u, v) => {
        if (Math.abs(v) < 0.65 && Math.abs(Math.sin(v * 5.5)) > 0.85) return K;
        return bayer(Math.round(x), Math.round(y)) < (0.14 + (u + 1) * 0.14) ? K : W;
      }, ea);
    }, K, 2.6);

    part(() => {
      const ea = -0.45 + earSwL;
      const ex = hx - 18 + Math.sin(ea) * 4.6;
      const ey = hy - 25 + Math.abs(Math.sin(ea)) * 2.8;
      oval(ex, ey, 11.5, 17.5, (x, y, u, v) => furShade(x, y, 0.18 + v * 0.3 - u * 0.1), ea);
      oval(ex + 1, ey + 1, 6.8, 11.8, (x, y, u, v) => {
        if (Math.abs(v) < 0.65 && Math.abs(Math.sin(v * 5.5)) > 0.85) return K;
        return bayer(Math.round(x), Math.round(y)) < (0.12 + (1 - u) * 0.14) ? K : W;
      }, ea);
    }, K, 2.6);

    // 7. 丸くて大きな頭・額の白筋・まんまる琥珀瞳
    part(() => {
      oval(hx, hy, 28.0 + sq * 18, 24.4 - sq * 16, (x, y, u, v) => {
        // 額〜鼻先の白筋
        if (Math.abs(u + 0.18) < 0.18 && v > -0.58 && v < 0.38) return W;
        // 頬のふわふわ白毛
        if (v > 0.2 && Math.abs(u + 0.25) < 0.65) return W;
        // 目の周りの濃い毛リング
        if (Math.hypot(u + 0.48, v) < 0.4 || Math.hypot(u - 0.18, v) < 0.4) return K;
        return furShade(x, y, 0.14 + Math.max(0, u + 0.2) * 0.38 + Math.max(0, v + 0.2) * 0.25);
      });

      // まんまる瞳（黒い外輪・放射虹彩・大きな黒瞳孔・白キャッチライト）
      for (const ex0 of [hx - 12.6, hx + 5.0]) {
        oval(ex0, hy + 1, 9.4, 9.4, (x, y, u, v) => {
          const d = Math.hypot(u, v);
          if (d > 0.88 || d < 0.52) return K;
          const ang = Math.atan2(v, u);
          return (Math.abs(Math.sin(ang * 7)) > 0.72 || v < -0.35) ? K : W;
        });
        oval(ex0 - 2.9, hy - 2.3, 2.9, 2.9, W);
        oval(ex0 + 2.9, hy + 4.1, 1.4, 1.4, W);
      }

      // 小さな鼻と微笑む口元
      oval(hx - 4.6, hy + 9.8, 4.1, 2.8, (x, y, u, v) => v < -0.25 ? W : K);
      px(hx - 4.6, hy + 13.0, K);
      px(hx - 5.6, hy + 13.0, K);
      px(hx - 7.8, hy + 14.0, K);
      px(hx - 1.4, hy + 14.0, K);
      px(hx - 8.6, hy + 13.4, K);
      px(hx - 0.6, hy + 13.4, K);
    }, K, 2.8);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bushbaby_galago_leap_mono;
},
function(){
const wooden_stamp_carousel_mono = (() => {
  // 回転する木製ハンコ立てツリー　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function setPx(x, y, c) {
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function rect(x, y, w, h, fn) {
    const ix = Math.round(x), iy = Math.round(y), iw = Math.round(w), ih = Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = 0; j < ih; j++) {
      const yy = iy + j;
      for (let i = 0; i < iw; i++) {
        const xx = ix + i;
        setPx(xx, yy, isFn ? fn(xx, yy) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    const icx = Math.round(cx), icy = Math.round(cy);
    const y0 = Math.ceil(cy - ry - 0.5), y1 = Math.floor(cy + ry + 0.5);
    const isFn = typeof fn === "function";
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) * invRy;
      const s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      const x0 = Math.ceil(cx - s), x1 = Math.floor(cx + s);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) * invRx;
        setPx(x, y, isFn ? fn(x, y, u, v) : fn);
      }
    }
    void icx; void icy;
  }

  function segLine(x0, y0, x1, y1, c, r = 0.8) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const n = Math.max(1, Math.ceil(len / Math.max(0.8, r * 0.7)));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = Math.round(x0 + dx * t), cy = Math.round(y0 + dy * t);
      for (let oy = -rr; oy <= rr; oy++) {
        for (let ox = -rr; ox <= rr; ox++) {
          if (ox * ox + oy * oy <= r2) setPx(cx + ox, cy + oy, c);
        }
      }
    }
  }

  function capPattern(kind, x, y) {
    if (kind === 0) return K;
    if (kind === 1) return W;
    if (kind === 2) return ((x + y) % 3 === 0) ? K : W;
    if (kind === 3) return ((y & 1) === 0) ? K : W;
    if (kind === 4) return BAYER[((y & 3) << 2) + (x & 3)] < 8 ? K : W;
    if (kind === 5) return ((x & 1) === (y & 1)) ? K : W;
    if (kind === 6) return (x % 3 === 0) ? K : W;
    return (((x + y) % 4 === 0) || ((x - y) % 4 === 0)) ? K : W;
  }

  function drawStamp(x, y, z, kind, hx, hy) {
    const w = Math.max(4.6, 6.4 + (z + 1) * 2.1);
    const sy = Math.round(y + 7);
    part(() => { segLine(hx, hy, x, sy - 2, W, 1.0); }, K, 1.4);
    part(() => {
      const iw = Math.round(w * 2);
      const sx = Math.round(x - iw / 2);
      rect(sx + 2, sy, Math.max(4, iw - 4), 7, (px0, py0) => capPattern(kind, px0, py0));
      rect(sx, sy + 7, iw, 14, (px0, py0) => {
        const u = (px0 - sx) / Math.max(1, iw - 1);
        if (py0 === sy + 9) return W;
        if (u > 0.72) return K;
        return BAYER[((py0 & 3) << 2) + (px0 & 3)] < Math.round((0.08 + u * 0.35 + ((px0 % 5 === 0) ? 0.14 : 0)) * 16) ? K : W;
      });
      rect(sx, sy + 21, iw, 5, (px0, py0) => (py0 === sy + 25 || ((px0 + py0) & 1) === 0) ? K : W);
    }, K, 2.2);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 78;
    const rx = 48, ry = 12.6, wy = 55;
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const ang = a + i * Math.PI / 4;
      const hx = cx + Math.cos(ang) * rx;
      const hy = wy + Math.sin(ang) * ry;
      const z = Math.sin(ang);
      const sway = Math.sin(a * 2 + i * 0.9) * 1.6;
      stamps.push({ hx, hy, x: hx + sway, y: hy + 2, z, kind: i });
    }

    // 1. 円形の木製ペデスタル台座（高速側面＋年輪上面）
    part(() => {
      oval(cx, 132, 43.5, 14.2, K);
      for (let y = 120; y <= 132; y++) {
        const bRow = (y & 3) << 2;
        for (let x = cx - 43; x <= cx + 43; x++) {
          const u = (x - cx) / 43.5;
          const s = Math.sqrt(Math.max(0, 1 - u * u)) * 14.2;
          if (y > 120 && y <= 132 + s) {
            const grain = ((x + Math.round((132 - y) * 0.35)) % 8 === 0) ? 5 : 0;
            const d = Math.round((0.25 + (u + 0.3) * 0.42) * 16) + grain;
            setPx(x, y, BAYER[bRow + (x & 3)] < d ? K : W);
          }
        }
      }
      oval(cx, 119, 43.5, 13.8, (x, y, u, v) => {
        if (Math.abs(Math.sin(Math.hypot(u, v) * 13)) > 0.88) return K;
        return BAYER[((y & 3) << 2) + (x & 3)] < Math.round((0.04 + Math.max(0, u + v) * 0.22) * 16) ? K : W;
      });
      oval(cx, 117, 15, 5.2, (x, y, u) => (u > 0.35 ? K : (u < -0.25 ? W : (BAYER[((y & 3) << 2) + (x & 3)] < 6 ? K : W))));
    }, K, 2.8);

    // 2. 奥側のスタンプ
    const back = stamps.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawStamp(s.x, s.y, s.z, s.kind, s.hx, s.hy);

    // 3. 奥側スポークと輪の後ろ半分
    part(() => {
      for (let i = 0; i <= 38; i++) {
        const ang = Math.PI + i * Math.PI / 38;
        const x = Math.round(cx + Math.cos(ang) * rx);
        const y = Math.round(wy + Math.sin(ang) * ry);
        rect(x - 2, y - 3, 5, 6, (px0, py0) => py0 < y - 1 ? W : (BAYER[((py0 & 3) << 2) + (px0 & 3)] < 8 ? K : W));
      }
      for (const s of back) segLine(cx, wy, s.hx, s.hy, W, 1.5);
    }, K, 2.0);

    // 4. ろくろ挽きの中央支柱＋真鍮カラー＋どんぐりノブ
    part(() => {
      for (let y = 32; y <= 118; y++) {
        const hw = (y >= 78 && y <= 92) ? 8 : 5;
        const bRow = (y & 3) << 2;
        for (let dx = -hw; dx <= hw; dx++) {
          const u = dx / hw;
          setPx(cx + dx, y, (u < -0.2) ? W : (u > 0.52 ? K : (BAYER[bRow + ((cx + dx) & 3)] < Math.round((0.28 + u * 0.55) * 16) ? K : W)));
        }
      }
      for (const ry0 of [43, 62, 103]) {
        rect(cx - 8, ry0, 17, 5, (x, y) => (y === ry0 + 1 && x < cx + 2) ? W : K);
      }
      oval(cx, 25, 8.8, 8.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.58 * v + 0.68 * z;
        if (l > 0.66) return W;
        if (l < 0.14) return K;
        return BAYER[((y & 3) << 2) + (x & 3)] < Math.round((1 - l) * 16) ? K : W;
      });
      rect(cx - 1, 14, 3, 4, K);
    }, K, 2.8);

    // 5. 手前側スポークと輪の前半分
    const front = stamps.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    part(() => {
      for (const s of front) segLine(cx, wy, s.hx, s.hy, W, 1.7);
      for (let i = 0; i <= 40; i++) {
        const ang = i * Math.PI / 40;
        const x = Math.round(cx + Math.cos(ang) * rx);
        const y = Math.round(wy + Math.sin(ang) * ry);
        const glint = Math.abs(Math.sin(ang - a * 2)) < 0.16;
        const baseTh = Math.cos(ang) < 0 ? 4 : 9;
        rect(x - 2, y - 3, 5, 7, (px0, py0) => {
          if (glint || py0 < y - 1) return W;
          if (py0 > y + 2) return K;
          return BAYER[((py0 & 3) << 2) + (px0 & 3)] < baseTh ? K : W;
        });
      }
      oval(cx, wy, 12.6, 5.2, (x, y, u) => (u > 0.35 ? K : (u < -0.25 ? W : (BAYER[((y & 3) << 2) + (x & 3)] < 5 ? K : W))));
    }, K, 2.2);

    // 6. 手前側スタンプ
    for (const s of front) drawStamp(s.x, s.y, s.z, s.kind, s.hx, s.hy);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % P) + P) % P);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_stamp_carousel_mono;
},
function(){
const frost_heave_soil_step_mono = (() => {
  // 霜柱が土を持ち上げる冬の小段　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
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

  function soilTex(x, y, dark) {
    const xi = Math.round(x), yi = Math.round(y);
    const h = (xi * 73 + yi * 131 + ((xi ^ yi) * 19)) & 15;
    if (h === 1 || h === 9) return W; // 土の砂粒ハイライト
    const cross = ((xi + yi) % 3 === 0) || (dark > 0.72 && ((xi - yi) % 3 === 0));
    if (dark > 0.78) return (cross || bayer(xi, yi) < 0.78) ? K : W;
    return (bayer(xi, yi) < dark || (dark > 0.52 && ((xi + yi) % 4 === 0))) ? K : W;
  }

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      plotMain(cx + i, cy, K);
      plotMain(cx, cy + i, K);
    }
    for (let j = -ir; j <= ir; j++) {
      for (let i = -ir; i <= ir; i++) {
        if (Math.abs(i) + Math.abs(j) <= 3) plotMain(cx + i, cy + j, K);
      }
    }
    for (let i = -ir + 1; i <= ir - 1; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
    plotMain(cx, cy, W);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const heave = Math.round((0.5 - 0.5 * Math.cos(a)) * 7.0);
    const sweep = 14 + (f % 32) * 4.4;

    // 1. 下層の濃い黒土ブロック（3/4断面）
    part(() => {
      poly([[18, 99], [78, 112], [138, 94], [138, 115], [78, 135], [18, 117]], (x, y) => {
        const isRight = x > 78;
        const t = (y - 99) / 36;
        return soilTex(x, y, (isRight ? 0.82 : 0.64) + t * 0.16);
      });
      // 上面縁の濃い影帯
      poly([[18, 99], [78, 112], [138, 94], [78, 85]], K);
      // 断面に見える小石と細い枯れ根
      rect(32, 110, 7, 5, (x, y) => (y === 110 || x === 32) ? W : K);
      rect(59, 119, 5, 4, W);
      rect(103, 112, 7, 5, (x, y) => (y === 112) ? W : K);
      rect(46, 108, 2, 7, W);
      rect(89, 117, 2, 6, W);
    }, K, 3.0);

    // 2. ぎっしり並ぶ真っ白な氷の針束（霜柱！）
    part(() => {
      for (let x = 23; x <= 131; x++) {
        const edgeY = x <= 78 ? (99 + (x - 18) * 13 / 60) : (112 - (x - 78) * 18 / 60);
        const hBase = 39 + ((x * 7) % 9) + (x > 46 && x < 110 ? 5 : 0) + heave;
        const yBot = Math.round(edgeY) + 2;
        const yTop = Math.round(edgeY - hBase);
        const isRight = x > 78;
        const rib = (x % 5 === 0) || (x % 11 === 0);
        const deepGap = (x === 37 || x === 53 || x === 69 || x === 78 || x === 94 || x === 112);

        for (let y = yTop; y <= yBot; y++) {
          const v = (yBot - y) / (hBase || 1);
          const sh = Math.abs(x - sweep - (y - yTop) * 0.28) < 5.5;
          if (sh) { px(x, y, W); continue; }
          if (deepGap && v < 0.85 && (y % 2 === 0)) { px(x, y, K); continue; }
          if (rib && v > 0.1 && v < 0.9 && ((y + x) % 3 !== 0)) { px(x, y, K); continue; }
          if (v < 0.14) { px(x, y, bayer(x, y) < 0.55 ? K : W); continue; }
          if (isRight && bayer(x, y) < 0.22) { px(x, y, K); continue; }
          // 横の微小割れ筋
          if ((y * 3 + x * 5) % 41 === 0) { px(x, y, K); continue; }
          px(x, y, W);
        }
      }
    }, K, 2.6);

    // 3. 押し上げられて割れた上の黒土塊（左塊）
    const dy = -heave;
    part(() => {
      poly([[16, 53 + dy], [53, 41 + dy], [80, 50 + dy], [76, 69 + dy], [44, 73 + dy], [18, 64 + dy]], (x, y) => {
        return soilTex(x, y, 0.72 + (y - 45) / 80);
      });
      // 上面に積もった白い朝霜
      poly([[21, 50 + dy], [50, 39 + dy], [76, 48 + dy], [60, 55 + dy], [34, 55 + dy]], (x, y) => {
        return bayer(x, y) < 0.08 ? K : W;
      });
      // 小さな枯れ草芽
      rect(32, 41 + dy, 3, 5, K);
      rect(35, 38 + dy, 2, 6, K);
      rect(56, 36 + dy, 2, 5, K);
      rect(58, 39 + dy, 2, 4, K);
    }, K, 2.8);

    // 4. 右塊
    part(() => {
      poly([[76, 46 + dy - 2], [108, 30 + dy - 2], [138, 44 + dy - 2], [135, 57 + dy - 2], [105, 67 + dy - 2], [78, 62 + dy - 2]], (x, y) => {
        return soilTex(x, y, x > 110 ? 0.84 : 0.68);
      });
      // 白い朝霜
      poly([[82, 44 + dy - 2], [108, 30 + dy - 2], [131, 41 + dy - 2], [112, 50 + dy - 2], [92, 48 + dy - 2]], (x, y) => {
        return bayer(x, y) < 0.08 ? K : W;
      });
      rect(119, 50 + dy - 2, 7, 5, (x, y) => y === 50 + dy - 2 ? W : K);
      rect(94, 31 + dy - 2, 2, 5, K);
      rect(96, 29 + dy - 2, 2, 5, K);
    }, K, 2.8);

    // 割れ目から落ちた小さな土粒
    part(() => { rect(75, 72 + dy, 4, 4, K); rect(46, 76 + dy, 3, 3, K); }, K, 1.0);

    // 5. 朝日にきらめく霜柱の星きらめき
    const s1 = (f - 2 + P) % P;
    if (s1 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][s1];
      if (r >= 2) sparkle(41, 82 - heave * 0.5, r);
    }
    const s2 = (f - 18 + P) % P;
    if (s2 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][s2];
      if (r >= 2) sparkle(73, 87 - heave * 0.5, r);
    }
    const s3 = (f - 34 + P) % P;
    if (s3 < 10) {
      const r = [0, 3, 5, 7, 5, 3, 1, 0, 0, 0][s3];
      if (r >= 2) sparkle(110, 78 - heave * 0.5, r);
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
return frost_heave_soil_step_mono;
},
function(){
const frost_icicle_ring_fx_mono = (() => {
  // 地面から突き立つ氷牙の輪陣　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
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

  function drawSpike(bx, by, h, w, lean, glint) {
    if (h < 8) return;
    const tx = bx + lean;
    const ty = by - h;
    const mx = bx + lean * 0.25;
    part(() => {
      // 左面の明るい結晶ファセット（清潔な白＋わずかな屈折点描）
      poly([[tx, ty], [bx - w, by], [mx, by + 4]], (x, y) => {
        const v = (by - y) / h;
        if (glint && Math.abs(v - 0.55) < 0.16) return W;
        if (v < 0.22 && bayer(x, y) < 0.28) return K;
        return W;
      });
      // 右面の濃い結晶ファセット（力強い黒ベタ＋鋭い白反射斜線）
      poly([[tx, ty], [mx, by + 4], [bx + w, by]], (x, y) => {
        const v = (by - y) / h;
        if (Math.abs((y - ty) - (x - mx) * 1.6 - 10) < 1.6 && v > 0.3) return W;
        if (v > 0.72 && bayer(x, y) < 0.55) return W;
        return K;
      });
      // 中央稜線の鋭い白ハイライト線
      const n = Math.max(4, Math.ceil(h));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const rx = Math.round(tx + (mx - tx) * t);
        const ry = Math.round(ty + (by + 2 - ty) * t);
        px(rx, ry, W);
        if (t < 0.65) px(rx - 1, ry, W);
      }
      // 根元の小さな副氷片
      if (h > 32) {
        poly([[bx - w - 2, by - 14], [bx - w - 7, by + 2], [bx - w + 2, by + 2]], W);
        poly([[bx + w + 2, by - 12], [bx + w - 2, by + 2], [bx + w + 7, by + 2]], (x, y) => (x < bx + w + 2 ? W : K));
      }
    }, K, 2.6);
  }

  function shard(cx, cy, r) {
    if (r < 1.2) return;
    part(() => {
      const rr = Math.round(r);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= rr) px(cx + dx, cy + dy, dy > 0 && dx > 0 ? K : W);
        }
      }
    }, K, 1.4);
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const cx = 78, cy = 101;

    // 1. 地面の冷気ルーン輪陣
    part(() => {
      for (let i = 0; i < 88; i++) {
        const ang = i * Math.PI * 2 / 88;
        const x = cx + Math.cos(ang) * 44;
        const y = cy + Math.sin(ang) * 16.5;
        const hi = Math.sin(ang * 4 - a * 2) > 0.1;
        px(x, y, hi ? W : K);
        px(x, y + 1, K);
        px(x, y + 2, hi ? W : K);
        if (i % 11 === 0) {
          px(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 11, W);
          px(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 6.8, K);
        }
      }
      // 中央の霜星
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4 + a * 0.5;
        for (let r = 4; r <= 14; r += 2) {
          px(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.36, r < 9 ? W : K);
        }
      }
    }, K, 1.2);

    // 2. 円形に並ぶ8本の氷牙スパイク（順にシュッと突き上がる）
    const spikes = [];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 4;
      const sx = cx + Math.cos(ang) * 38;
      const sy = cy + Math.sin(ang) * 15.5;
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
      const maxH = z > 0 ? 58 : 50;
      const h = Math.max(12, Math.round(maxH * growth));
      const w = Math.max(6.0, (z > 0 ? 10.0 : 8.8) * (0.65 + 0.35 * growth));
      const lean = Math.cos(ang) * 6.5;
      const burst = phase >= 0.04 && phase < 0.30;
      const burstT = burst ? (phase - 0.04) / 0.26 : -1;
      spikes.push({ sx, sy, z, h, w, lean, glint: phase >= 0.14 && phase < 0.36, burst, burstT, ang });
    }

    const back = spikes.filter(s => s.z < 0).sort((u, v) => u.z - v.z);
    for (const s of back) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);

    const front = spikes.filter(s => s.z >= 0).sort((u, v) => u.z - v.z);
    for (const s of front) drawSpike(s.sx, s.sy, s.h, s.w, s.lean, s.glint);

    // 3. 弾け散る冷気の白い粒・氷片
    for (const s of spikes) {
      if (!s.burst) continue;
      const t = s.burstT;
      for (let k = -1; k <= 1; k += 2) {
        const px0 = s.sx + Math.cos(s.ang) * (t * 13) + k * (4.2 + t * 8);
        const py0 = s.sy - 18 - t * 25 + t * t * 23;
        if (px0 >= 16 && px0 <= N - 17 && py0 >= 16 && py0 <= N - 17) shard(px0, py0, t < 0.5 ? 3.5 : 2.3);
      }
      const ty = s.sy - s.h - 5 - t * 8;
      if (ty >= 16) shard(s.sx + s.lean * 1.1, ty, 1.8);
    }

    // 4. 外周を舞う冷気の細粒
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      const rx0 = 46 + Math.sin(a * 2 + i) * 4.5;
      const x = cx + Math.cos(ang) * rx0;
      const y = cy - 25 + Math.sin(ang) * 11 - (i & 1) * 9;
      if (x >= 16 && x <= N - 17 && y >= 16 && y <= N - 17) shard(x, y, (i & 1) ? 2.2 : 1.6);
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
return frost_icicle_ring_fx_mono;
},
function(){
const scarlet_chanterelle_duo_mono = (() => {
  // ひだ模様が美しいアンズタケ　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        plotMain(cx + i, cy + d, K);
        plotMain(cx + d, cy + i, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
  }

  function drawMushroom(cx, baseY, h, capW, lean, sway, phase) {
    // 1. 漏斗形へと滑らかに広がる太い柄＋二叉の垂生ひだ模様
    part(() => {
      for (let y = baseY; y >= baseY - h; y--) {
        const t = (baseY - y) / h;
        const curveX = cx + lean * t * t + sway * t * t;
        const hw = 9.6 - Math.sin(t * 1.4) * 1.4 + Math.pow(Math.max(0, t - 0.35) / 0.65, 2.0) * (capW - 8.2);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / (hw || 1);
          const sx = Math.round(curveX + dx);
          // 縁から柄へ流れ込む木版風のひだ溝
          const gillFreq = t > 0.32 ? (t > 0.72 ? 3.2 : 2.1) : 1.0;
          const gill = t > 0.24 ? Math.sin(u * Math.PI * gillFreq * 1.6 + phase) : 0;
          let isBlack;
          if (t > 0.32 && gill < -0.58) {
            isBlack = true;
          } else if (u > 0.56) {
            isBlack = bayer(sx, y) < (0.55 + (u - 0.56) * 0.8);
          } else if (t < 0.16) {
            isBlack = bayer(sx, y) < (0.35 - t * 1.6);
          } else if (t > 0.8) {
            isBlack = bayer(sx, y) < (0.28 + (u + 1) * 0.14);
          } else {
            isBlack = bayer(sx, y) < Math.max(0, 0.04 + (u + 0.2) * 0.24);
          }
          px(sx, y, isBlack ? K : W);
        }
      }
    }, K, 2.8);

    // 2. 波打つ縁の山吹色漏斗傘（凹んだ中央を陰影で深く彫り込む）
    const topX = cx + lean + sway;
    const topY = baseY - h;
    const rx = capW + 5.0;
    const ry = Math.max(10.5, capW * 0.38);
    part(() => {
      for (let ly = -Math.ceil(ry) - 6; ly <= Math.ceil(ry) + 6; ly++) {
        for (let lx = -Math.ceil(rx) - 6; lx <= Math.ceil(rx) + 6; lx++) {
          const ang = Math.atan2(ly / ry, lx / rx);
          const wave = 1.0 + 0.14 * Math.sin(ang * 5 + phase) + 0.08 * Math.cos(ang * 3 - phase);
          const d = Math.hypot(lx / (rx * wave), ly / (ry * wave));
          if (d > 1.0) continue;
          const sx = Math.round(topX + lx), sy = Math.round(topY + ly);

          // 凹んだ中央は濃い黒・クロスハッチ、波打つ外縁は輝く純白
          let isBlack;
          if (d > 0.72) {
            isBlack = lx > rx * 0.5 && bayer(sx, sy) < 0.25;
          } else if (d < 0.45) {
            isBlack = d < 0.22 ? true : (bayer(sx, sy) < (0.82 - d * 0.55) || ((sx + sy) % 3 === 0));
          } else {
            const ray = Math.abs(Math.sin(ang * 9 + phase)) > 0.88;
            isBlack = ray || bayer(sx, sy) < (0.14 + (0.72 - d) * 0.9 + (lx > 0 ? 0.1 : 0));
          }
          px(sx, sy, isBlack ? K : W);
        }
      }
    }, K, 2.8);
    return [topX, topY, rx, ry];
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const swBig = Math.sin(a) * 3.2;
    const swSmall = Math.sin(a + 1.2) * 2.8;

    // 1. 地面の森の苔ベッド
    part(() => {
      oval(78, 131, 48, 11.2, (x, y, u, v) => {
        if (v > 0.45) return K;
        return bayer(Math.round(x), Math.round(y)) < (0.12 + (v + 0.6) * 0.4 + Math.max(0, u) * 0.25) ? K : W;
      });
      // 松葉・草芽
      for (const gx of [39, 53, 106, 118]) {
        px(gx, 123, K); px(gx + (gx < 78 ? -2 : 2), 121, K); px(gx, 124, W);
      }
    }, K, 2.8);

    // 2. 小さな相棒キノコ（右）
    drawMushroom(96, 127, 44, 23.0, 9.2, swSmall, 1.4);

    // 3. 主役の大きなアンズタケ（左中央）
    const [bx, by, , bry] = drawMushroom(64, 129, 76, 34.0, -4.5, swBig, 0.2);

    // 4. 大きな傘縁に輝く一粒の朝露
    const dewX = Math.round(bx - 25);
    const dewY = Math.round(by + bry * 0.72 + Math.sin(a * 2) * 0.9);
    part(() => {
      oval(dewX, dewY + 2, 5.4, 6.4, (x, y, u, v) => {
        if (u < -0.1 && v < -0.1) return W;
        if (v > 0.35) return bayer(Math.round(x), Math.round(y)) < 0.3 ? K : W;
        return u > 0.42 ? K : W;
      });
      px(dewX, dewY - 5, K);
      px(dewX - 2, dewY, W);
    }, K, 1.8);

    // 朝露のきらめき
    const t1 = (f - 6 + P) % P;
    if (t1 < 12) {
      const r = [0, 3, 5, 7, 9, 7, 5, 3, 1, 0, 0, 0][t1];
      if (r >= 2) sparkle(dewX - 2, dewY - 2, r);
    }
    const t2 = (f - 30 + P) % P;
    if (t2 < 10) {
      const r = [0, 2, 4, 5, 4, 2, 1, 0, 0, 0][t2];
      if (r >= 2) sparkle(bx + 21, by - 4, r);
    }

    // 5. 漂う小さな胞子粒2つ
    for (let i = 0; i < 2; i++) {
      const st = (f + i * 24) % P;
      const sx = 27 + i * 92 + Math.sin(a * 2 + i) * 7;
      const sy = 101 - (st / P) * 64;
      if (sy >= 26 && sy <= 115) part(() => oval(sx, sy, 2.2, 2.2, W), K, 1.2);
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
return scarlet_chanterelle_duo_mono;
},
function(){
const plush_penguin_egg_zip_mono = (() => {
  // 卵から顔出すペンギンぬいぐるみ　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
    }
  }

  function oval(cx, cy, rx, ry, fn, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.ceil(cy - R); y <= cy + R; y++) {
      for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function sparkle(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    for (let i = -ir - 1; i <= ir + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        plotMain(cx + i, cy + d, K);
        plotMain(cx + d, cy + i, K);
      }
    }
    for (let i = -ir; i <= ir; i++) {
      plotMain(cx + i, cy, W);
      plotMain(cx, cy + i, W);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const popRaw = 0.5 - 0.5 * Math.cos(a);
    const pop = Math.round((Math.pow(popRaw, 0.72) * 18) - 4.5);
    const flap = Math.sin(a * 4) * 0.55;
    const nod = Math.round(Math.sin(a) * 2.5);
    const blink = f >= 20 && f <= 23;
    const cx = 78;

    // 1. 後ろに開いた白い卵殻の上フタ
    part(() => {
      oval(cx, 53 + nod, 39, 24.5, (x, y, u, v) => {
        if (v > 0.22) {
          // 殻内側は斜線ハッチングで奥行き表現
          return (((x + y) % 3 === 0) || bayer(Math.round(x), Math.round(y)) < 0.48) ? K : W;
        }
        const dark = Math.max(0, u * 0.28 + v * 0.35);
        return bayer(Math.round(x), Math.round(y)) < dark ? K : W;
      });
      // 上フタのファスナー歯縁
      for (let i = -32; i <= 32; i++) {
        const u = i / 36;
        const y = 60 + nod + Math.round((1 - u * u) * -2.8);
        if (Math.abs(i) > 22) px(cx + i, y, ((i >> 1) & 1) ? K : W);
      }
      // ふわふわ卵の縫い目
      for (let y = 30 + nod; y < 46 + nod; y += 5) rect(cx - 1, y, 2, 2, K);
    }, K, 2.8);

    // 2. 卵の内腔影
    part(() => {
      oval(cx, 85, 39, 15, (x, y) => (((x - y) % 3 === 0) || bayer(Math.round(x), Math.round(y)) < 0.55) ? K : W);
    }, null);

    // 3. ぱたぱた振る小さな青い翼（黒インク基調＋白い縁光沢）
    const py = 74 - pop;
    part(() => {
      for (const s of [-1, 1]) {
        const ang = s * (0.45 + flap);
        const wx = cx + s * 33;
        const wy = py + 4 + Math.abs(flap) * 3.5;
        oval(wx, wy, 12.0, 6.8, (x, y, u, v) => {
          if (v < -0.45 && u > -0.6 && u < 0.6) return W;
          return (bayer(Math.round(x), Math.round(y)) < 0.85 || v > 0.2) ? K : W;
        }, ang);
      }
    }, K, 2.6);

    // 4. 子ペンギンぬいぐるみ本体
    part(() => {
      // ぽてっとした頭と肩（黒ペンギン×光沢ハイライト）
      oval(cx, py + 2, 28.0, 25.8, (x, y, u, v) => {
        if (v < -0.52 && u < 0.2 && u > -0.65 && Math.hypot(u, v) > 0.65) return W;
        if (u < -0.35 && v < -0.3) return bayer(Math.round(x), Math.round(y)) < 0.55 ? K : W;
        return K;
      });
      // てっぺんのちょび毛2本
      oval(cx - 5, py - 23, 4.2, 5.8, K, -0.4);
      oval(cx + 5, py - 23, 4.2, 5.0, K, 0.4);

      // 白いハート型の顔マスクとお腹
      oval(cx - 9.6, py + 3.5, 11.0, 12.4, (x, y, u, v) => v > 0.65 ? (bayer(Math.round(x), Math.round(y)) < 0.25 ? K : W) : W);
      oval(cx + 9.6, py + 3.5, 11.0, 12.4, (x, y, u, v) => v > 0.65 ? (bayer(Math.round(x), Math.round(y)) < 0.25 ? K : W) : W);
      oval(cx, py + 15.5, 18.8, 14.2, (x, y, u, v) => v > 0.55 ? (bayer(Math.round(x), Math.round(y)) < 0.22 ? K : W) : W);

      // まんまる瞳（まばたき対応）
      for (const s of [-1, 1]) {
        const ex = cx + s * 10.4, ey = py + 1.2;
        if (blink) {
          rect(ex - 4, ey + 2, 9, 3, K);
        } else {
          oval(ex, ey, 5.6, 6.4, K);
          oval(ex - 1.8, ey - 2.1, 2.1, 2.1, W);
          px(ex + 1, ey + 2, W);
          px(ex + 2, ey + 2, W);
        }
      }
      // ぽっぺの斜線チーク
      for (const s of [-1, 1]) {
        const chx = cx + s * 17.2, chy = py + 8.8;
        oval(chx, chy, 4.6, 2.8, (x, y) => ((Math.round(x) + Math.round(y)) % 3 === 0) ? K : W);
      }
      // 丸くて可愛いくちばし
      oval(cx, py + 8.2, 6.8, 4.6, (x, y, u, v) => (v < -0.25 || bayer(Math.round(x), Math.round(y)) < 0.35) ? (v < -0.25 ? W : K) : W);
      rect(cx - 5, py + 8, 10, 1, K);
    }, K, 2.8);

    // 5. 手前の白い卵殻ポーチ（下半分＋黒白交互ファスナー帯）
    part(() => {
      for (let y = 85; y <= 137; y++) {
        const v = (y - 92) / 46;
        const hw = Math.sqrt(Math.max(0, 1 - v * v * 0.96)) * 43.2;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rimY = 90 + Math.round((1 - u * u) * 5.8);
          if (y < rimY) continue;
          let isBlack;
          // ふわふわ縦ステッチ
          if (y >= 106 && y <= 131 && Math.abs(u) < 0.03 && (y % 5 < 3)) isBlack = true;
          else if (v > 0.78) isBlack = bayer(x, y) < 0.55;
          else isBlack = bayer(x, y) < Math.max(0, (u + 0.1) * 0.32 + (v - 0.1) * 0.25);
          px(x, y, isBlack ? K : W);
        }
      }
      // 縁に沿うファスナー噛み歯トラック
      for (let x = cx - 41; x <= cx + 41; x++) {
        const u = (x - cx) / 41;
        const zy = 90 + Math.round((1 - u * u) * 5.8);
        const tooth = (Math.floor(x / 3) & 1) === 0;
        px(x, zy, tooth ? W : K);
        px(x, zy + 1, tooth ? W : K);
        px(x, zy + 2, tooth ? K : W);
        px(x, zy + 3, tooth ? K : W);
        px(x, zy + 4, K);
        px(x, zy + 5, K);
      }
    }, K, 2.8);

    // 6. 右側で揺れるファスナー引き手タグ
    const tabSw = Math.round(Math.sin(a * 2 + 0.5) * 3.2);
    part(() => {
      const tx = cx + 32;
      const ty = 92;
      rect(tx - 3, ty, 7, 7, (x, y) => y < ty + 3 ? W : K);
      rect(tx + tabSw, ty + 7, 7, 13, (x, y) => (x === tx + tabSw + 1 && y < ty + 15) ? W : (bayer(x, y) < 0.35 ? K : W));
      rect(tx + tabSw + 2, ty + 11, 3, 4, K); // 引き手の小穴
    }, K, 2.2);

    // 元気なポップ瞬間のキラキラ
    const tw = (f - 18 + P) % P;
    if (tw < 8) {
      const r = [0, 3, 5, 6, 4, 2, 1, 0][tw];
      if (r >= 2) sparkle(36, 44 - pop * 0.4, r);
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
return plush_penguin_egg_zip_mono;
},
function(){
const heel_cushion_pad_mono = (() => {
  // かかとを保護する青いジェルパッド　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function setPx(x, y, c) {
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  function insidePad(u, v) {
    if (v >= 0.05) {
      const uu = u / 0.94;
      const vv = (v - 0.1) / 0.88;
      return uu * uu + vv * vv <= 1.0;
    }
    const tipY = -0.78 + (u * u < 0.32 ? (0.32 - u * u) * 0.65 : 0);
    if (v < tipY) return false;
    const hw = 0.94 - Math.pow((-v) / 0.82, 1.8) * 0.12;
    return u <= hw && u >= -hw;
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    let press = 0;
    if (f < 16) press = Math.sin((f / 16) * Math.PI * 0.5);
    else if (f < 30) press = Math.cos(((f - 16) / 14) * Math.PI * 0.5);
    else if (f < 40) press = -Math.sin(((f - 30) / 10) * Math.PI) * 0.25;

    const sqX = 1.0 + press * 0.06;
    const sqY = 1.0 - press * 0.06;
    const thick = Math.max(14, Math.round(28 - press * 9.5));
    const cx = 78;
    const baseCy = 94;
    const rx = 56 * sqX;
    const ry = 40 * sqY;
    const topCy = baseCy - thick;
    const sheenShift = Math.sin(a) * 0.28;

    // 1. 地面の薄い点描影
    part(() => {
      const y0 = baseCy + 5, y1 = Math.min(N - 7, baseCy + 46);
      const invRx = 1 / (rx + 3.5), invRy = 1 / (ry + 1.2);
      for (let y = y0; y <= y1; y++) {
        const v = (y - (baseCy + 9)) * invRy;
        if (v <= 0) continue;
        const bRow = (y & 3) << 2;
        for (let x = 18; x <= 138; x++) {
          if (insidePad((x - cx) * invRx, v) && BAYER[bRow + (x & 3)] < 5) setPx(x, y, K);
        }
      }
    }, null);

    // 2. ジェルパッド本体（1パス側壁＋上面ツヤ＋凹み衝撃吸収カップ）
    part(() => {
      const xMin = Math.max(6, Math.floor(cx - rx - 4));
      const xMax = Math.min(N - 7, Math.ceil(cx + rx + 4));
      const yMinTop = Math.max(6, Math.floor(topCy - ry - 2));
      const yMaxBot = Math.min(N - 7, Math.ceil(baseCy + ry + 2));
      const invTopRx = 1 / (rx * 0.96);
      const invTopRy = 1 / (ry * 0.96);
      const invWallRx = 1 / rx;
      const invWallRy = 1 / ry;
      const botY = new Int16Array(N);

      // 上面
      for (let y = yMinTop; y <= yMaxBot; y++) {
        const v = (y - topCy) * invTopRy;
        const cv = (v - 0.14) / 0.54;
        const cv2 = cv * cv;
        const bRow = (y & 3) << 2;
        for (let x = xMin; x <= xMax; x++) {
          const u = (x - cx) * invTopRx;
          if (!insidePad(u, v)) continue;
          if (y > botY[x]) botY[x] = y;
          const cu = u / 0.56;
          const cupD2 = cu * cu + cv2;

          if (cupD2 < 1.0) {
            const cupD = Math.sqrt(cupD2);
            const ripple = press * 0.12 * Math.sin(cupD * 10);
            const ring = Math.abs(Math.sin(cupD * Math.PI * 3.0 + ripple)) < 0.22;
            const dimple = cupD < 0.62 && (Math.abs((x - cx) % 9) <= 2) && (Math.abs((y - topCy) % 9) <= 2);
            if (ring || dimple) setPx(x, y, K);
            else if (cupD < 0.25 && u < 0 && v < 0.2) setPx(x, y, W);
            else {
              const th = Math.round((0.18 + cv * 0.22 + press * 0.22 * (1 - cupD)) * 16);
              setPx(x, y, BAYER[bRow + (x & 3)] < th ? K : W);
            }
          } else {
            const st = (u * 0.65 + v * 0.75 + 0.55 - sheenShift) * 2.5;
            const spec = st > -0.78 && st < 0.78 ? Math.exp(-st * st) : 0;
            const ray = cupD2 < 1.54 && Math.abs(Math.sin(Math.atan2(cv, cu) * 8)) > 0.9;
            if (ray) setPx(x, y, K);
            else if (spec > 0.52 || v < -0.58 || (u < -0.68 && v < 0.4)) setPx(x, y, W);
            else {
              const th = Math.round(Math.max(0, 0.08 + v * 0.24 + u * 0.18 - spec * 0.45) * 16);
              setPx(x, y, BAYER[bRow + (x & 3)] < th ? K : W);
            }
          }
        }
      }

      // 高速1パス側壁（上面下端のシルエットから縦に厚みを落とす）
      for (let x = xMin; x <= xMax; x++) {
        const startY = botY[x];
        if (!startY) continue;
        const u = (x - cx) * invWallRx;
        const endY = Math.min(yMaxBot, startY + thick);
        const colBase = 0.28 + (u + 0.3) * 0.42;
        const isHoneyV = ((x + 3) % 11) === 0;
        for (let y = startY + 1; y <= endY; y++) {
          const dy = y - startY;
          const ht = 1 - dy / thick;
          const dark = colBase + (1 - ht) * 0.28;
          const isHoneyH = ((y - baseCy + 80) % 9) === 0;
          if ((isHoneyV || isHoneyH) && ht > 0.15 && ht < 0.92 && dark < 0.85) setPx(x, y, W);
          else if (dark > 0.82) setPx(x, y, K);
          else setPx(x, y, BAYER[((y & 3) << 2) + (x & 3)] < Math.round(dark * 16) ? K : W);
        }
      }

      // 左上・右縁のくっきり白いツヤ反射アーク
      for (let i = -18; i <= 9; i++) {
        const ang = Math.PI * 0.82 + i * 0.036 + sheenShift * 0.3;
        const sx = Math.round(cx + Math.cos(ang) * rx * 0.76);
        const sy = Math.round(topCy + Math.sin(ang) * ry * 0.76);
        setPx(sx, sy, W);
        setPx(sx, sy - 1, W);
      }
      // 下リム分離ライン
      for (let i = -16; i <= 16; i++) {
        const ang = Math.PI * 0.5 + i * 0.038;
        const sx = Math.round(cx + Math.cos(ang) * rx * 0.94);
        const sy = Math.round(topCy + Math.sin(ang) * ry * 0.94);
        if (insidePad((sx - cx) * invWallRx, (sy - topCy) * invWallRy)) setPx(sx, sy, K);
      }
    }, K, 2.8);

    // 3. 押し込み・反発瞬間の弾力アクセント線
    if (press > 0.25) {
      const py = baseCy - thick - 26;
      for (const sx of [cx - 16, cx, cx + 16]) {
        const dy = sx === cx ? -4 : 0;
        plotMain(sx, py + dy, K);
        plotMain(sx, py + dy - 1, K);
        plotMain(sx, py + dy - 2, K);
        plotMain(sx - 1, py + dy - 4, W);
        plotMain(sx + 1, py + dy - 4, W);
        plotMain(sx, py + dy - 5, K);
      }
    } else if (press < -0.08) {
      const sx = cx - 28, sy = baseCy - thick - 22;
      for (let i = -5; i <= 5; i++) {
        plotMain(sx + i, sy, K);
        plotMain(sx, sy + i, K);
      }
      for (let i = -3; i <= 3; i++) {
        plotMain(sx + i, sy, W);
        plotMain(sx, sy + i, W);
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
return heel_cushion_pad_mono;
},
function(){
const track_hurdle_relay_cone_mono = (() => {
  // 俊敏さを鍛えるミニハードル　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function setPx(x, y, c) {
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function plotMain(x, y, c) {
    x |= 0; y |= 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    main[y * N + x] = c;
  }

  function part(fn, edgeCol = K, thick = 2.6) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
      }
    }
  }

  // 高速カプセル線分描画（各画素1回のみ距離判定）
  function capsule(x0, y0, x1, y1, r, fn) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const pad = Math.ceil(r) + 1;
    const xmin = Math.max(6, Math.floor(Math.min(x0, x1) - pad));
    const xmax = Math.min(N - 7, Math.ceil(Math.max(x0, x1) + pad));
    const ymin = Math.max(6, Math.floor(Math.min(y0, y1) - pad));
    const ymax = Math.min(N - 7, Math.ceil(Math.max(y0, y1) + pad));
    const r2 = r * r + 0.25;
    const invR = 1 / (r || 1);
    const isFn = typeof fn === "function";
    for (let y = ymin; y <= ymax; y++) {
      for (let x = xmin; x <= xmax; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len2;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const ex = x - (x0 + dx * t);
        const ey = y - (y0 + dy * t);
        if (ex * ex + ey * ey <= r2) {
          setPx(x, y, isFn ? fn(x, y, ex * invR, ey * invR, t) : fn);
        }
      }
    }
  }

  function pipeShade(px0, py0, u, v) {
    const l = -0.45 * u - 0.65 * v;
    if (l > 0.28) return W;
    if (l < -0.35) return K;
    return BAYER[((py0 & 3) << 2) + (px0 & 3)] < Math.round((0.42 - l * 0.65) * 16) ? K : W;
  }

  function drawHurdle(xL, yL, xR, yR, h, wobble) {
    part(() => {
      capsule(xL - 7, yL + 2, xL + 9, yL - 2, 2.5, (x, y) => BAYER[((y & 3) << 2) + (x & 3)] < 6 ? K : W);
      capsule(xR - 7, yR + 2, xR + 9, yR - 2, 2.5, (x, y) => BAYER[((y & 3) << 2) + (x & 3)] < 6 ? K : W);
    }, null);

    const txL = xL + wobble * 0.5, tyL = yL - h;
    const txR = xR + wobble * 0.5, tyR = yR - h;
    part(() => {
      capsule(xL - 5, yL + 5, xL + 11, yL - 5, 3.6, (px0, py0, u, v, t) =>
        (t < 0.22 || t > 0.78) ? K : pipeShade(px0, py0, u, v));
      capsule(xR - 5, yR + 5, xR + 11, yR - 5, 3.6, (px0, py0, u, v, t) =>
        (t < 0.22 || t > 0.78) ? K : pipeShade(px0, py0, u, v));
      capsule(xL + 2, yL, txL + 2, tyL + 5, 4.6, pipeShade);
      capsule(xR + 2, yR, txR + 2, tyR + 5, 4.6, pipeShade);
      capsule(txL + 2, tyL + 5, txL + 7, tyL, 4.6, pipeShade);
      capsule(txR + 2, tyR + 5, txR - 2, tyR, 4.6, pipeShade);
      capsule(txL + 7, tyL, txR - 2, tyR, 4.8, (px0, py0, u, v, t) => {
        if ((t > 0.25 && t < 0.42) || (t > 0.58 && t < 0.75)) {
          return v > 0.55 ? K : W;
        }
        return pipeShade(px0, py0, u, v);
      });
    }, K, 2.8);
  }

  function speedPoint(u) {
    const x = 23 + u * 110;
    let y;
    if (u < 0.48) {
      const k = u / 0.48;
      y = 95 - Math.sin(k * Math.PI) * 56;
    } else {
      const k = (u - 0.48) / 0.52;
      y = 92 - Math.sin(k * Math.PI) * 60 - k * 10;
    }
    return [x, y];
  }

  function scene(f) {
    const tHead = ((f / P) + 0.28) % 1;
    const wobBack = Math.abs(tHead - 0.74) < 0.08 ? Math.sin(f * 2.5) * 2.4 : 0;
    const wobFront = Math.abs(tHead - 0.25) < 0.08 ? Math.sin(f * 2.5) * 2.4 : 0;

    drawHurdle(73, 108, 124, 94, 37, wobBack);
    drawHurdle(27, 128, 80, 112, 39, wobFront);

    // 飛び越えるスピードライン（黒縁×鮮烈な白アーク＋尾のシャープな消滅）
    part(() => {
      const tailLen = 0.28;
      const segs = 16;
      const tStart = Math.max(0, tHead - tailLen);
      const span = tHead - tStart;
      let prev = speedPoint(tStart);
      for (let i = 1; i <= segs; i++) {
        const s = i / segs;
        const cur = speedPoint(tStart + s * span);
        const r = 1.0 + s * 3.8;
        capsule(prev[0], prev[1], cur[0], cur[1], r, (px0, py0, u, v) => {
          if (s < 0.3 && BAYER[((py0 & 3) << 2) + (px0 & 3)] < Math.round((0.55 - s) * 16)) return K;
          return v > 0.55 ? K : W;
        });
        prev = cur;
      }
      // 矢印風のシャープな先端
      const [hx, hy] = speedPoint(tHead);
      const [px0, py0] = speedPoint(Math.max(0, tHead - 0.04));
      const ang = Math.atan2(hy - py0, hx - px0);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      capsule(hx + ca * 4, hy + sa * 4, hx - ca * 4 - sa * 6, hy - sa * 4 + ca * 6, 1.5, W);
      capsule(hx + ca * 4, hy + sa * 4, hx - ca * 4 + sa * 6, hy - sa * 4 - ca * 6, 1.5, W);
    }, K, 2.0);

    // 風切りダッシュ線
    for (let i = 0; i < 2; i++) {
      const tp = tHead - 0.09 - i * 0.07;
      if (tp < 0.02 || tp > 0.96) continue;
      const [sx, sy] = speedPoint(tp);
      part(() => {
        capsule(sx - 7, sy - 10 + i * 18, sx + 1, sy - 10 + i * 18, 0.9, W);
      }, K, 1.0);
    }

    // 跳躍頂点のきらめき星
    if (Math.abs(tHead - 0.24) < 0.08 || Math.abs(tHead - 0.74) < 0.08) {
      const [sx, sy] = speedPoint(tHead);
      const ix = Math.round(sx), iy = Math.round(sy - 13);
      for (let i = -6; i <= 6; i++) {
        plotMain(ix + i, iy, K);
        plotMain(ix, iy + i, K);
      }
      for (let i = -4; i <= 4; i++) {
        plotMain(ix + i, iy, W);
        plotMain(ix, iy + i, W);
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
return track_hurdle_relay_cone_mono;
},
function(){
const wooden_coracle_boat_mono = (() => {
  // 丸いお椀型の伝統的な革張り小舟　12fps・48コマ
  const N = 156;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const edgeBuf = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) + (x & 3)] + 0.5) / 16; }

  const disks = {};
  function getDisk(r) {
    const key = Math.round(r * 4);
    if (disks[key]) return disks[key];
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    const arr = [];
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= r2) arr.push(dx, dy);
      }
    }
    return (disks[key] = arr);
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    temp[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edgeCol = K, thick = 2.8) {
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    if (bx1 < bx0) return;
    const disk = edgeCol ? getDisk(thick) : null;
    if (disk) {
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!temp[i]) continue;
          if (!temp[i - 1] || !temp[i + 1] || !temp[i - N] || !temp[i + N]) edgeBuf[i] = 1;
        }
      }
      for (let y = by0; y <= by1; y++) {
        const ro = y * N;
        for (let x = bx0; x <= bx1; x++) {
          const i = ro + x;
          if (!edgeBuf[i]) continue;
          edgeBuf[i] = 0;
          for (let k = 0; k < disk.length; k += 2) {
            const ox = x + disk[k], oy = y + disk[k + 1];
            if (ox >= 4 && oy >= 4 && ox <= N - 5 && oy <= N - 5) main[oy * N + ox] = edgeCol;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const ro = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = ro + x;
        if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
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

  function seg(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
    const rr = Math.ceil(r);
    const r2 = r * r + 0.25;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= r2) {
            px(cx + dx, cy + dy, typeof fn === "function" ? fn(cx + dx, cy + dy, dx / (r || 1), dy / (r || 1), t) : fn);
          }
        }
      }
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / P;
    const bob = Math.sin(a) * 3.6;
    const rock = Math.sin(a - 0.4) * 2.8;
    const cx = 75;
    const cy = 65 + bob;

    // 1. 舟を囲む青い波紋リング（背景なし・白と黒の繊細な水紋線）
    part(() => {
      const r1 = 46 + ((f % 24) / 24) * 10;
      const r2 = 46 + (((f + 12) % 24) / 24) * 10;
      for (const [rad, hi] of [[r2, 0], [r1, 1]]) {
        for (let i = 0; i < 88; i++) {
          const ang = i * Math.PI * 2 / 88;
          if (Math.sin(ang) < -0.22) continue;
          if (i % 9 === 0) continue;
          const wx = cx + 4 + Math.cos(ang) * rad;
          const wy = 99 + Math.sin(ang) * (rad * 0.34);
          px(wx, wy, hi ? W : K);
          px(wx, wy + 1, K);
        }
      }
      // 吃水線に沿った白いさざ波フォーム
      for (let x = 29; x <= 118; x++) {
        const u = (x - cx) / 44;
        if (Math.abs(u) <= 1) {
          const wy = 101 + Math.sqrt(1 - u * u) * 12 + Math.sin(x * 0.18 + a * 2) * 1.4;
          px(x, wy, W);
          px(x, wy + 1, W);
        }
      }
    }, K, 1.0);

    // 2. お椀型の革張り船体（濃い黒ハッチ＋縫い目ロープステッチ）
    part(() => {
      for (let y = Math.round(cy); y <= Math.round(cy + 46); y++) {
        const v = (y - cy) / 46;
        const hw = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1))) * 47.0;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rib = Math.abs(Math.sin(u * Math.PI * 3.0)) > 0.92;
          const stitch = (y % 6 < 2) && Math.abs(Math.sin(u * Math.PI * 3.0)) > 0.85;
          if (stitch) { px(x, y, W); continue; }
          if (rib) { px(x, y, K); continue; }
          // 左上側の丸み光沢ハイライト
          if (u < -0.25 && v > 0.25 && v < 0.72) {
            const cross = ((x + y) % 4 === 0) || bayer(x, y) < 0.38;
            px(x, y, cross ? K : W);
          } else {
            const shade = 0.62 + u * 0.26 + v * 0.25;
            px(x, y, (bayer(x, y) < shade || ((x - y) % 3 === 0)) ? K : W);
          }
        }
      }
      // 船体の強い白ハイライト弧
      for (let k = 0; k < 16; k++) {
        const hx = Math.round(cx - 32 + k * 1.1);
        const hy = Math.round(cy + 18 + k * 1.15);
        px(hx, hy, W); px(hx + 1, hy, W);
      }
    }, K, 2.8);

    // 3. お椀の内腔（柳の骨組み格子と暗い底＋木の腰掛け板）
    part(() => {
      oval(cx, cy + rock * 0.2, 43.0, 24.4, (x, y, u, v) => {
        const lattice = (Math.abs(((u * 5) % 1 + 1) % 1 - 0.5) < 0.08 || Math.abs(((v * 3.5) % 1 + 1) % 1 - 0.09) < 0.09);
        if (lattice) return W;
        return (v < -0.1 || bayer(Math.round(x), Math.round(y)) < 0.78) ? K : W;
      });
      // 横に渡された木の腰掛け板（ベンチ）
      const by0 = Math.round(cy - 2 + rock * 0.3);
      for (let x = cx - 39; x <= cx + 39; x++) {
        for (let dy = -5; dy <= 5; dy++) {
          if (dy <= -3) px(x, by0 + dy, W);
          else if (dy >= 4) px(x, by0 + dy, K);
          else px(x, by0 + dy, (dy === 0 && (x % 15 < 8)) ? K : (bayer(x, by0 + dy) < 0.22 ? K : W));
        }
      }
      // ベンチ端のロープ留め
      for (const sx of [cx - 35, cx + 32]) {
        oval(sx, by0 - 5, 2.4, 2.0, W);
        oval(sx, by0 + 5, 2.4, 2.0, W);
      }
    }, K, 2.6);

    // 4. 編んだ柳の丸い縁（ガンネルリム）
    part(() => {
      for (let i = 0; i < 110; i++) {
        const ang = i * Math.PI * 2 / 110;
        const x = cx + Math.cos(ang) * 45.0;
        const y = cy + Math.sin(ang) * 25.8 + rock * 0.2;
        const twist = ((i >> 1) & 1) === 0;
        seg(x, y, x, y, 3.4, (px0, py0, u, v) => {
          if (v > 0.48) return K;
          return twist ? W : (bayer(Math.round(px0), Math.round(py0)) < 0.5 ? K : W);
        });
      }
    }, K, 2.4);

    // 5. 手漕ぎの木製オール
    const st = f / P;
    const inWater = st < 0.56;
    const oarSweep = inWater ? (st / 0.56) * 2 - 1 : 1 - ((st - 0.56) / 0.44) * 2;
    const lift = inWater ? 0 : Math.sin(((st - 0.56) / 0.44) * Math.PI) * 12.6;
    const pivotX = cx + 23, pivotY = cy + 14 + rock * 0.3;
    const tipX = cx + 52 - oarSweep * 15;
    const tipY = 109 - lift;
    const handleX = pivotX - (tipX - pivotX) * 0.42;
    const handleY = pivotY - (tipY - pivotY) * 0.42;

    part(() => {
      seg(handleX, handleY, tipX, tipY, 2.6, (px0, py0, u, v) =>
        u < -0.2 ? W : (v > 0.3 ? K : (bayer(Math.round(px0), Math.round(py0)) < 0.28 ? K : W)));
      seg(handleX, handleY, handleX + 6, handleY + 3.5, 3.2, K);
      const bx = pivotX + (tipX - pivotX) * 0.78;
      const by = pivotY + (tipY - pivotY) * 0.78;
      oval(bx, by, 7.2, 10.6, (px0, py0, u, v) => {
        if (u < -0.25) return W;
        if (u > 0.46 || (Math.abs(Math.round(v * 5) % 2) === 0 && u > 0.14)) return K;
        return bayer(Math.round(px0), Math.round(py0)) < 0.22 ? K : W;
      });
    }, K, 2.5);

    // 6. 水をかく波紋リングとしぶき
    if (inWater) {
      const p = st / 0.56;
      const rad = 7 + p * 16;
      part(() => {
        for (let i = 0; i < 36; i++) {
          const ang = i * Math.PI * 2 / 36;
          if (i % 4 === 0) continue;
          const wx = tipX + Math.cos(ang) * rad;
          const wy = 112 + Math.sin(ang) * (rad * 0.38);
          px(wx, wy, W); px(wx, wy + 1, K);
        }
        if (p > 0.1 && p < 0.85) {
          oval(tipX + 9, 106 - Math.sin(p * Math.PI) * 11, 2.5, 2.5, W);
          oval(tipX - 7, 104 - Math.sin(p * Math.PI) * 9, 2.0, 2.0, W);
          oval(tipX + 2, 101 - Math.sin(p * Math.PI) * 13, 2.5, 2.5, W);
        }
      }, K, 1.0);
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
return wooden_coracle_boat_mono;
}
]);
