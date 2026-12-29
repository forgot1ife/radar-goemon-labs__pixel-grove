window.pixelBatch("7181-iso",[
function(){
const crystal_ice_cave_glow_iso = (() => {
  // 青い氷が透き通る氷河洞窟内　12fps・48コマ（真の2:1アイソメトリック立体ジオラマ）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#141830"), CW = hx("#ffffff"), GLOW_C = hx("#e6faff");
  const ICE = [
    "#0f1c47", "#183070", "#224a9c", "#326ec9",
    "#4d96e8", "#75bcf5", "#a3dcff", "#d4f2ff", "#f2fcff"
  ].map(hx);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(l, x, y, d = 0.48) {
    const i = Math.floor(l * ICE.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ICE[i < 0 ? 0 : i >= ICE.length ? ICE.length - 1 : i];
  }

  // 氷の塊からアーチ状の洞窟トンネルをくり抜いた真の3Dジオラマ
  // x: 左右幅(-20..20), y: 奥行き(-19..19, +y側が開口), z: 高さ(0..34)
  const OX = 40, OY = 56;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function star(sx, sy, r) {
    if (r < 1) return;
    put(sx, sy, CW);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? ICE[6] : CW;
      put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
    }
  }

  function inIceBlock(x, y, z) {
    // 外側は角を落とした少し丸みのある氷塊ブロック
    if (z < 0 || z > 35 || Math.abs(x) > 19.5 || Math.abs(y) > 18.5) return false;
    // 上部のアーチ状の山なみシルエット
    const topMax = 34.5 - Math.pow(x / 19.5, 2) * 8.5 - Math.pow((y - 2) / 21, 2) * 3.5;
    if (z > topMax) return false;
    // 4隅を斜めにカットした結晶面取り
    if (Math.abs(x) + Math.abs(y) > 33.5) return false;

    // くり抜かれたアーチ洞窟トンネル（手前 y=+18.5 から奥 y=-12 へ貫く！）
    const floorZ = 3.8;
    if (z > floorZ && y > -12.5) {
      // 奥へ向かうほど滑らかに狭まるトンネル断面
      const depth = (18.5 - y) / 31.0; // 0:手前口, 1:最奥
      const archRx = 13.6 - depth * 4.4;
      const archH = 22.8 - depth * 7.2;
      const dz = z - floorZ;
      if (dz <= 7.5 && Math.abs(x) <= archRx) return false;
      const u = x / archRx;
      const v = (dz - 7.5) / (archH - 7.5);
      if (dz > 7.5 && u * u + v * v <= 1.0) return false;
    }
    return true;
  }

  // 氷塊ジオラマのレイマーチ交差情報を初期化時に事前計算して超高速化
  const staticCol = new Uint32Array(LEN);
  const staticLin = new Uint32Array(LEN);
  const staticDep = new Float32Array(LEN);
  const staticOid = new Int16Array(LEN);
  const animFloor = []; // [idx, ref, fd, hy0, bayerOff]
  const animWall = [];  // [idx, depth, rib, fBase, bayerOff]
  const animGlow = [];  // [idx, dBase]
  {
    for (let py = 8; py < S - 6; py++) {
      const sy = py + 0.5 - OY;
      for (let px = 6; px < S - 6; px++) {
        const sx = px + 0.5 - OX;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let t0 = 0, t1 = 35;
        if (-19.5 - ox > t0) t0 = -19.5 - ox;
        if (19.5 - ox < t1) t1 = 19.5 - ox;
        if (-18.5 - oy > t0) t0 = -18.5 - oy;
        if (18.5 - oy < t1) t1 = 18.5 - oy;
        if (t1 < t0) continue;
        let hitS = -1e9;
        const steps = 26, dt = (t1 - t0) / steps;
        for (let k = steps; k >= 0; k--) {
          const s = t0 + k * dt;
          if (inIceBlock(ox + s, oy + s, s)) { hitS = s; break; }
        }
        if (hitS < -1e8) continue;
        let lo = hitS, hi = Math.min(t1, hitS + dt);
        for (let it = 0; it < 3; it++) {
          const mid = (lo + hi) * 0.5;
          if (inIceBlock(ox + mid, oy + mid, mid)) lo = mid; else hi = mid;
        }
        const hx0 = ox + lo, hy0 = oy + lo, hz0 = lo;
        const onTop = !inIceBlock(hx0, hy0, hz0 + 0.8) && hz0 > 20;
        const onOuterRight = hx0 > 18.6;
        const onOuterLeft = hy0 > 17.6;
        const onOuterCut = Math.abs(hx0) + Math.abs(hy0) > 32.4;
        const onFloor = hz0 >= 3.2 && hz0 <= 4.4 && hy0 > -13 && Math.abs(hx0) < 14.5;
        const onBackGlow = hy0 <= -11.0 && hy0 >= -13.6 && hz0 > 3.8 && hz0 < 21.5 && Math.abs(hx0) < 10.5;
        const idx = py * S + px;
        const bayerOff = ((BAYER[(py & 3) * 4 + (px & 3)] + 0.5) / 16 - 0.5);
        staticLin[idx] = ICE[0];
        staticDep[idx] = ox + oy + 3 * lo;
        if (onBackGlow) {
          const d = Math.hypot(hx0 / 9.2, (hz0 - 11.5) / 8.5);
          animGlow.push([idx, 0.90 + (1 - Math.min(1, d)) * 0.16]);
          staticCol[idx] = CW; staticOid[idx] = 3;
        } else if (onFloor) {
          const ref = Math.exp(-Math.pow(hx0 / (4.5 + (hy0 + 12) * 0.25), 2));
          const fd = (hy0 + 12) / 31;
          animFloor.push([idx, ref, fd, hy0 * 0.8, bayerOff * 0.42]);
          staticCol[idx] = ICE[3]; staticOid[idx] = 2;
        } else if (onOuterRight) {
          const fac = Math.sin(hy0 * 0.42 + hz0 * 0.2) * 0.09;
          const strata = Math.sin(hz0 * 0.55) * 0.06;
          staticCol[idx] = pick(Math.max(0.04, Math.min(0.45, 0.18 + fac + strata + (hz0 / 35) * 0.16)), px, py, 0.5);
          staticOid[idx] = 5;
        } else if (onOuterLeft || onOuterCut) {
          const rimDist = Math.abs(Math.hypot(hx0 / 13.6, (hz0 - 11.5) / 14.5) - 1);
          const l = 0.42 + (hz0 / 35) * 0.16 + (rimDist < 0.14 ? 0.16 : 0) + Math.sin(hx0 * 0.4 + hz0 * 0.3) * 0.06;
          staticCol[idx] = pick(Math.max(0.08, Math.min(0.85, l)), px, py, 0.45);
          staticOid[idx] = 6;
        } else if (onTop) {
          const ridge = 1 - Math.abs(hx0) / 19.5;
          const l = 0.56 + ridge * 0.24 - (hy0 + 18) * 0.005 + Math.sin(hx0 * 0.35 - hy0 * 0.32) * 0.09;
          staticCol[idx] = pick(Math.max(0.32, Math.min(0.96, l)), px, py, 0.45);
          staticOid[idx] = 4;
        } else {
          const depth = Math.max(0, Math.min(1, (18.5 - hy0) / 31.0));
          const rib = Math.sin(hy0 * 1.45) * 0.09 + Math.sin(hz0 * 0.5) * 0.05;
          animWall.push([idx, depth, rib, bayerOff * 0.48]);
          staticCol[idx] = ICE[2]; staticOid[idx] = 1;
        }
      }
    }
  }

  function render(f) {
    col.set(staticCol); lin.set(staticLin); dep.set(staticDep); oid.set(staticOid); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const t2 = t * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    for (let i = 0; i < animGlow.length; i++) {
      const g = animGlow[i], l = g[1] + pulse * 0.08;
      col[g[0]] = l > 0.95 ? CW : l > 0.85 ? GLOW_C : ICE[7];
    }
    for (let i = 0; i < animFloor.length; i++) {
      const fl = animFloor[i];
      const l = Math.max(0.05, Math.min(0.99, 0.28 + fl[1] * (0.58 + pulse * 0.14) - fl[2] * 0.22 + Math.sin(fl[3] - t2) * 0.08));
      const ci = Math.floor(l * ICE.length + fl[4]);
      col[fl[0]] = ICE[ci < 0 ? 0 : ci >= ICE.length ? ICE.length - 1 : ci];
    }
    for (let i = 0; i < animWall.length; i++) {
      const w = animWall[i];
      const l = Math.max(0.04, Math.min(0.97, 0.14 + w[1] * (0.68 + pulse * 0.16) + w[2] + Math.sin(w[1] * 7 - t2) * 0.1));
      const ci = Math.floor(l * ICE.length + w[3]);
      col[w[0]] = ICE[ci < 0 ? 0 : ci >= ICE.length ? ICE.length - 1 : ci];
    }

    // 立体境界の濃い線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && Math.abs(oid[j] - oid[i]) >= 1 && dep[j] > dep[i] + 1.5) {
            if (oid[i] === 4 && oid[j] === 5) cc = ICE[1];
            else if (oid[i] === 1 && oid[j] === 6) cc = ICE[0];
          }
        }
        buf[i] = cc;
      }
    }
    // 1pxの濃い外周アウトライン
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 洞窟の入口天井から垂れ下がる透明なつらら
    for (const [ix, iy, izTop, len] of [[-7, 17, 23, 6], [-2, 17, 25, 8], [3, 17, 24, 6], [8, 17, 21, 5]]) {
      for (let k = 0; k < len; k++) {
        const [sx, sy] = scr(ix, iy, izTop - k);
        put(sx, sy, k === len - 1 ? CW : ICE[7]);
        if (k < len * 0.5) put(sx + 1, sy, ICE[3]);
      }
    }
    // 手前左右に立つ結晶氷塊（立体的なジオラマフレーム）
    for (const [cx, cy, h, r] of [[-11, 14, 9, 2], [-8, 11, 6, 1], [10, 14, 8, 2], [7, 10, 6, 1]]) {
      for (let k = 0; k < h; k++) {
        const w = Math.max(0, Math.round((1 - k / h) * r));
        const [sx, sy] = scr(cx, cy, 4.5 + k);
        for (let dx = -w; dx <= w; dx++) {
          put(sx + dx, sy, dx < 0 ? ICE[6] : dx === 0 ? CW : ICE[3]);
        }
      }
    }
    // 奥から斜めに差す淡い光の筋と漂う光の粒
    const rayOff = Math.sin(t) * 1.6;
    for (let k = 0; k < 12; k++) {
      const u = k / 12;
      const [rx, ry] = scr(-2 + rayOff + u * 6, -9 + u * 22, 13 - u * 8);
      if (k % 2 === 0 && col[ry * S + rx]) put(rx, ry, u < 0.5 ? CW : ICE[7]);
    }
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 16) % N) / N;
      const [mx, my] = scr(Math.sin(ph * Math.PI * 2 + i * 2) * 5, 4, 7 + ph * 14);
      put(mx, my, ph > 0.75 ? ICE[6] : CW);
    }

    // 氷壁を順番に照らす結晶きらめき
    for (const [at, x, y, z, mr] of [
      [2, -10, 12, 17, 2], [12, 9, 10, 18, 2], [22, -2, 6, 22, 2],
      [32, -9, 2, 10, 2], [40, 8, 0, 12, 2]
    ]) {
      const tt = (f - at + N) % N;
      if (tt < 8) {
        const [gx, gy] = scr(x, y, z);
        star(gx, gy, [0, 1, mr, mr, 2, 1, 0, 0][tt]);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return crystal_ice_cave_glow_iso;
},
function(){
const giant_bubble_hoop_play_iso = (() => {
  // 大輪で作る巨大シャボン玉遊び　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), B_OUT = hx("#3a2b6e"), CW = hx("#ffffff");
  const WAND = ["#163366", "#2354a3", "#3a81d9", "#6fb8f5", "#b8e3ff"].map(hx);
  const CORE = ["#b8e0fa", "#d4edfc", "#ebf8ff", "#f7fcff"].map(hx);
  const RB = ["#52e0eb", "#6df2b0", "#ffe861", "#ff87ab", "#b27cf5"].map(hx);

  const OX = 40, OY = 44;
  const LX = -0.35, LY = 0.5, LZ = 0.79;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function plot(x, y, z, id, c, linC, r = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = sx0 + dx, py = sy0 + dy;
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }

  function addBubble(id, cx, cy, cz, rx, ry, rz, t, phase, isMain) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rad = Math.max(rx, ry, rz) * 1.45 + 2;
    const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(S - 4, Math.ceil(bx + rad));
    const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(S - 4, Math.ceil(by + rad));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
        const x = (ox - cx) * ex, y = (oy - cy) * ey, z = -cz * ez;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = ox + oy + 3 * s;
        const i = py * S + px;
        if (dv <= dep[i]) continue;
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const ux = nx / nl, uy = ny / nl, uz = nz / nl;
        // 視線(1,1,1)/sqrt3 との正面度合（0:フチ, 1:中心）
        const facing = Math.max(0, (ux + uy + uz) / 1.732);
        const rim = 1 - facing;
        let cc;
        if (rim > (isMain ? 0.34 : 0.32)) {
          const ang = Math.atan2(uz, ux - uy);
          const flow = (((ang + t + phase + rim * 2.2) / (Math.PI * 2) * 2) % 1 + 1) % 1;
          cc = RB[Math.floor(flow * RB.length) % RB.length];
        } else if (isMain) {
          const band = Math.sin((ux - uy) * 2.6 + uz * 2.2 - t * 2);
          if (band > 0.68) {
            const ri = Math.floor((((ux - uz) * 0.7 + t / (Math.PI * 2)) % 1 + 1) % 1 * RB.length);
            cc = RB[ri];
          } else {
            cc = rim > 0.2 ? CORE[1] : rim > 0.09 ? CORE[2] : CORE[3];
          }
        } else {
          cc = CORE[2];
        }
        // 左上の大きな窓反射ツヤ弧
        if (isMain) {
          const spec = Math.hypot(ux + 0.1, uy - 0.38, uz - 0.9);
          if (spec < 0.22) cc = CW;
          else if (ux < -0.15 && uz > 0.4 && Math.abs(rim - 0.28) < 0.08) cc = CW;
          else if (ux > 0.45 && uz < -0.25 && Math.abs(rim - 0.28) < 0.06) cc = CW;
        } else if (ux < 0.05 && uz > 0.45 && uy > 0.2) {
          cc = CW;
        }
        dep[i] = dv; col[i] = cc; lin[i] = B_OUT; oid[i] = id;
      }
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const wobX = Math.sin(t * 2) * 1.4;
    const wobZ = Math.cos(t * 2) * 1.2;
    const floatZ = Math.sin(t) * 1.6;

    // 1. 巨大シャボン玉（右奥〜上方へぷかぷか膨らむ虹色シャボン球）
    const bx = 7.4 + Math.cos(t) * 0.6;
    const by = -6.0;
    const bz = 10.4 + floatZ;
    addBubble(1, bx, by, bz, 14.4 + wobX * 0.8, 14.2 - wobX * 0.35, 13.8 + wobZ * 0.8, t, 0, true);

    // 輪っか棒の奥に繋がるシャボン膜の首筋
    for (let k = 0; k <= 7; k++) {
      const u = k / 7;
      addBubble(2, -9.2 + (bx + 9.2) * u * 0.65, 7.2 + (by - 7.2) * u * 0.65, -2 + (bz + 2) * u * 0.65, 5.2 + u * 4.0, 4.8 + u * 3.5, 5.2 + u * 3.6, t, 0.5, false);
    }

    // 2. 青い大きな輪っか棒（左手前の立体ハンドル＋見やすい3D傾斜リングフープ）
    const hx0 = -9.4, hy0 = 7.2, hz0 = -2.0;
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const gx = -18.5 + u * 7.2;
      const gy = 12.2 - u * 3.4;
      const gz = -15.5 + u * 8.6;
      const rib = (i === 4 || i === 8 || i === 12);
      plot(gx, gy, gz, 3, rib ? WAND[0] : (u > 0.3 ? WAND[2] : WAND[1]), OUT, 2);
      plot(gx - 0.5, gy + 0.3, gz + 0.8, 3, WAND[4], OUT, 0);
    }
    const hr = 8.4;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      // 開いた円形フープが美しく見えるよう斜め面へ投影
      const px = hx0 + Math.cos(a) * 5.8;
      const py = hy0 - Math.cos(a) * 1.8;
      const pz = hz0 + Math.sin(a) * hr;
      const c = Math.sin(a) > 0.4 ? WAND[4] : Math.cos(a) < -0.2 ? WAND[3] : Math.cos(a) > 0.4 ? WAND[1] : WAND[2];
      plot(px, py, pz, 4, c, OUT, 2);
      if (Math.sin(a) > 0.3 && Math.cos(a) < 0.2) plot(px - 0.5, py + 0.4, pz + 0.7, 4, CW, OUT, 0);
    }

    // 3. ぷかぷか浮く小さなシャボン玉2個
    addBubble(5, -14.5, 4.5, 14.5 + Math.sin(t + 1.2) * 1.8, 4.0, 4.0, 4.0, t, 1.1, false);
    addBubble(6, 15.0, 6.5, -9.5 + Math.cos(t + 0.5) * 1.6, 3.4, 3.4, 3.4, -t, 2.5, false);

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && !(oid[i] <= 2 && oid[j] <= 2) && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 外周アウトライン（シャボン玉は薄紫紺・輪っか棒は濃紺黒）
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        let edge = 0;
        for (const j of [i - 1, i + 1, i - S, i + S]) {
          if (col[j]) {
            if (oid[j] === 3 || oid[j] === 4) { edge = OUT; break; }
            edge = B_OUT;
          }
        }
        if (edge) buf[i] = edge;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return giant_bubble_hoop_play_iso;
},
function(){
const wooden_lint_comb_sweater_iso = (() => {
  // 毛玉を梳かす小さな木製ニットくし　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff");
  const KNIT = ["#223d59", "#31587d", "#4778a6", "#6da0cc", "#9cc7eb"].map(hx);
  const WOOD = ["#472515", "#6e3c20", "#9c5b33", "#c9824d", "#e8b07a"].map(hx);
  const BRASS = ["#573d12", "#8c651c", "#c7972e", "#ebd059", "#fff5a8"].map(hx);
  const LINT = ["#ccd6e6", "#ebf1fa", "#ffffff"].map(hx);

  const OX = 40, OY = 54;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function plot(x, y, z, id, c, linC, r = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = sx0 + dx, py = sy0 + dy;
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }

  function addBox(id, cx, cy, cz, hxL, hyL, hzL, rad, shadeFn, lineC) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rx = hxL + hyL + 3, ry = (hxL + hyL) * 0.5 + hzL + 3;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, nx = 0, ny = 0, nz = 0;
        const bds = [
          [1, 0, 0, cx + hxL], [-1, 0, 0, -(cx - hxL)],
          [0, 1, 0, cy + hyL], [0, -1, 0, -(cy - hyL)],
          [0, 0, 1, cz + hzL], [0, 0, -1, -(cz - hzL)]
        ];
        let ok = true;
        for (let k = 0; k < 6; k++) {
          const p = bds[k], den = p[0] + p[1] + p[2], num = p[3] - (p[0] * ox + p[1] * oy);
          if (den > 0) { const v = num / den; if (v < hi) { hi = v; nx = p[0]; ny = p[1]; nz = p[2]; } }
          else { const v = num / den; if (v > lo) lo = v; }
          if (hi < lo) { ok = false; break; }
        }
        if (!ok) continue;
        const lx = ox + hi - cx, ly = oy + hi - cy, lz = hi - cz;
        if (rad > 0) {
          const ex = Math.max(0, Math.abs(lx) - (hxL - rad));
          const ey = Math.max(0, Math.abs(ly) - (hyL - rad));
          if (ex * ex + ey * ey > rad * rad) continue;
        }
        const i = py * S + px, dv = ox + oy + 3 * hi;
        if (dv <= dep[i]) continue;
        dep[i] = dv; col[i] = shadeFn(lx, ly, lz, nx, ny, nz); lin[i] = lineC; oid[i] = id;
      }
    }
  }

  function addPuff(x, y, z, r, id) {
    plot(x, y, z, id, LINT[1], OUT, Math.max(1, Math.round(r)));
    plot(x - 0.5, y + 0.3, z + 0.6, id, CW, OUT, Math.max(0, Math.round(r * 0.4)));
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const sweep = Math.sin(t) * 5.0;
    const lift = Math.abs(Math.sin(t)) * 1.1;
    const shineU = (f % 24) / 24;

    // 1. 下に敷かれたふんわり編み目の青いニットセーター布片（厚みのある角丸スラブ）
    addBox(1, 0, 0, 4.0, 18.8, 15.2, 4.0, 3.4, (lx, ly, lz, nx, ny, nz) => {
      const rib = (Math.floor((lx + 30) * 0.55) % 2 === 0) ? 1 : 0;
      const vPat = Math.floor(lx + ly) % 3 === 0 ? 1 : (Math.floor(lx - ly + 60) % 3 === 0 ? -1 : 0);
      if (nz > 0.5) {
        const idx = 3 + (rib ? 0 : -1) + (vPat > 0 ? 1 : vPat < 0 ? -1 : 0);
        return KNIT[Math.max(0, Math.min(4, idx))];
      }
      if (ny > 0.5) {
        const idx = 2 + (rib ? 0 : -1) + (lz < -2.2 ? -1 : 0);
        return KNIT[Math.max(0, Math.min(4, idx))];
      }
      return KNIT[rib ? 1 : 0];
    }, KNIT[0]);

    // ニットの上に残っている小さな白い毛玉
    addPuff(-13.5, 6.5, 8.8, 1.4, 2);
    addPuff(14.0, 7.5, 8.8, 1.2, 3);

    // 2. 先端のスリムな真鍮メッシュ刃ヘッド（ニット上を左右に滑る）
    const cx = sweep, cy = 0.5, cz = 8.4 + lift;
    addBox(4, cx, cy, cz + 3.2, 14.5, 2.0, 3.1, 1.0, (lx, ly, lz, nx, ny, nz) => {
      const u = (lx + 14.5) / 29.0;
      const shine = Math.abs(u - shineU) < 0.12;
      const mesh = (Math.floor(lx + lz + 40) % 2 === 0);
      if (shine && Math.abs(lz) < 2.4) return BRASS[4];
      if (nz > 0.5) return BRASS[4];
      if (ny > 0.5) return lz < -1.7 ? (mesh ? BRASS[2] : BRASS[0]) : (mesh ? BRASS[3] : BRASS[1]);
      return BRASS[0];
    }, BRASS[0]);
    // 下端の細かな真鍮くし歯
    for (let tx = -12.8; tx <= 12.8; tx += 2.1) {
      plot(cx + tx, cy + 1.0, cz + 0.1, 4, (Math.round(tx) % 4 === 0) ? BRASS[3] : BRASS[1], BRASS[0], 0);
    }

    // 3. 丸みのある可愛いくびれ木柄（真鍮ヘッドの上にぴったり密着接続！）
    addBox(5, cx, cy, cz + 11.4, 13.0, 2.4, 6.2, 1.2, (lx, ly, lz, nx, ny, nz) => {
      const u = (lz + 6.2) / 12.4;
      // 吊り紐用の丸穴（右上肩）
      if (Math.hypot(lx - 7.4, lz - 1.6) < 1.6 && ny > 0.5) return KNIT[0];
      // 金属リベット2つ（下部接合部）
      if (ny > 0.5 && lz < -3.2 && (Math.abs(lx + 5.6) < 1.2 || Math.abs(lx - 5.6) < 1.2)) {
        return Math.abs(lx + 6.0) < 0.5 || Math.abs(lx - 5.2) < 0.5 ? BRASS[4] : BRASS[2];
      }
      const grain = Math.sin(lz * 0.9 + Math.sin(lx * 0.25) * 1.2) * 0.1;
      if (nz > 0.5) return WOOD[4];
      if (ny > 0.5) {
        const l = 0.25 + u * 0.65 - (lx / 19) * 0.12 + grain;
        return WOOD[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      }
      return WOOD[u > 0.5 ? 1 : 0];
    }, WOOD[0]);

    // 4. くしに撫でられてぽろっと浮き上がる白い毛玉3つ
    for (const [ph, x0, y0, dir] of [[0, -6, 4.5, -1], [16, 1, 5.2, 1], [32, 8, 4.0, 1]]) {
      const u = ((f + ph) % N) / N;
      if (u < 0.65) {
        const p = u / 0.65;
        const lx = x0 + dir * p * 8.5 + Math.sin(p * Math.PI * 2) * 1.0;
        const lz = 9.0 + Math.sin(p * Math.PI) * 9.5 + p * 2.5;
        addPuff(lx, y0, lz, p > 0.8 ? 1 : 1.7 - p * 0.35, 6);
      }
    }

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // さらりとした撫で風ライン
    if (Math.abs(Math.cos(t)) > 0.45) {
      const dir = Math.cos(t) > 0 ? -1 : 1;
      const [wx, wy] = scr(cx + dir * 18.0, cy + 2, cz + 2.5);
      put(wx, wy, CW); put(wx + dir, wy, LINT[0]);
      put(wx + dir * 2, wy + 2, CW);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return wooden_lint_comb_sweater_iso;
},
function(){
const stained_glass_owl_kin_iso = (() => {
  // 色ガラスの羽を持つフクロウ精　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#19223b"), CW = hx("#ffffff");
  const LEAD = ["#1d3359", "#2a4e85", "#4073b8", "#6da4e8"].map(hx);
  const RUBY = ["#8f1833", "#cf2947", "#f2556b", "#ffa1ab"].map(hx);
  const GOLD = ["#ad670e", "#e6a01e", "#ffd245", "#fff29e"].map(hx);
  const AQUA = ["#156385", "#2499bf", "#4fd1ed", "#b8f4ff"].map(hx);
  const EYE = ["#6e3b08", "#c27d10", "#f7cb2d", "#fff69e"].map(hx);
  const MOTE = [GOLD[3], AQUA[3]];

  const OX = 40, OY = 47;
  const LX = -0.32, LY = 0.5, LZ = 0.8;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function plot(x, y, z, id, c, linC, r = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = sx0 + dx, py = sy0 + dy;
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }

  function addEll(id, cx, cy, cz, rx, ry, rz, shadeFn, lineC) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rad = Math.max(rx, ry, rz) * 1.45 + 2;
    const xa = Math.max(3, Math.floor(bx - rad)), xb = Math.min(S - 4, Math.ceil(bx + rad));
    const ya = Math.max(3, Math.floor(by - rad)), yb = Math.min(S - 4, Math.ceil(by + rad));
    for (let py = ya; py <= yb; py++) {
      for (let px = xa; px <= xb; px++) {
        const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
        const x = (ox - cx) * ex, y = (oy - cy) * ey, z = -cz * ez;
        const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = ox + oy + 3 * s;
        const i = py * S + px;
        if (dv <= dep[i]) continue;
        const lx = ox + s - cx, ly = oy + s - cy, lz = s - cz;
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez;
        const nl = Math.hypot(nx, ny, nz) || 1;
        dep[i] = dv; col[i] = shadeFn(lx, ly, lz, nx / nl, ny / nl, nz / nl); lin[i] = lineC; oid[i] = id;
      }
    }
  }

  function addFeather(id, ox0, oy0, oz0, dx, dy, dz, len, wid, ramp, shim) {
    const l = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / l, fy = dy / l, fz = dz / l;
    const steps = Math.ceil(len * 2.2);
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const r = Math.max(0.7, wid * Math.sin(Math.pow(u, 0.72) * Math.PI));
      const x = ox0 + fx * len * u, y = oy0 + fy * len * u, z = oz0 + fz * len * u;
      const lv = (shim ? 0.28 : 0) + 0.58 - u * 0.28;
      const c = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lv * ramp.length)))];
      plot(x, y, z, id, c, LEAD[1], Math.round(r));
      if (u > 0.22 && u < 0.36) plot(x - 0.5, y + 0.4, z + 0.7, id, CW, LEAD[1], 0);
    }
  }

  function render(f) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const bob = Math.sin(t) * 1.4;
    const flap = Math.sin(t - 0.7) * 2.2;
    const blink = (f >= 12 && f <= 16) || (f >= 38 && f <= 41);
    const sb = (f / N) * 6;

    // 1. 尾羽（後ろ下方に扇状に広がる色ガラスの羽根）
    addFeather(1, -5, -12, -8 + bob, -0.35, -0.6, -0.7, 11.5, 2.5, AQUA, Math.abs(0 - sb % 3) < 0.7);
    addFeather(2, 0, -13, -8 + bob, 0, -0.6, -0.8, 12.6, 2.8, RUBY, Math.abs(1 - sb % 3) < 0.7);
    addFeather(3, 5, -12, -8 + bob, 0.35, -0.6, -0.7, 11.5, 2.5, GOLD, Math.abs(2 - sb % 3) < 0.7);

    // 2. 小さな金の足爪
    for (const sx0 of [-6.5, 6.5]) {
      addEll(4 + (sx0 > 0 ? 1 : 0), sx0, 7.6, -12.6 + bob, 2.9, 3.4, 2.4, (lx, ly, lz, nx, ny, nz) => nz > 0.4 ? GOLD[3] : GOLD[1], OUT);
    }

    // 3. 左右のステンドガラス翼（青い鉛線で区切られた羽根扇がふわりと羽ばたく）
    for (const sgn of [-1, 1]) {
      const idB = sgn < 0 ? 10 : 15;
      const wx = sgn * 13.8, wy = 0.0, wz = 5.2 + bob;
      addFeather(idB, wx, wy, wz + 2.4, sgn * 0.95, 0.05, 0.25 + flap * 0.08, 14.2, 3.3, AQUA, Math.abs(1 - sb % 3) < 0.65);
      addFeather(idB + 1, wx, wy, wz - 0.6, sgn * 0.98, 0.08, -0.15 + flap * 0.06, 13.6, 3.1, GOLD, Math.abs(2 - sb % 3) < 0.65);
      addFeather(idB + 2, wx, wy, wz - 3.4, sgn * 0.85, 0.1, -0.55 + flap * 0.04, 12.2, 2.8, RUBY, Math.abs(0 - sb % 3) < 0.65);
      addEll(idB + 3, wx, wy + 1.1, wz, 4.5, 4.0, 5.7, (lx, ly, lz, nx, ny, nz) => (sgn < 0 ? RUBY : AQUA)[nz > 0.4 ? 3 : ny > 0.4 ? 2 : 1], LEAD[1]);
    }

    // 4. 丸い魔導フクロウの胴体（青い鉛線で区切った赤・黄・水色のモザイク腹羽！）
    addEll(20, 0, 0, 4.2 + bob, 15.6, 14.2, 17.4, (lx, ly, lz, nx, ny, nz) => {
      if (lz > 5.0 && ny > 0.05) {
        if (Math.abs(lz - 12.2 + Math.abs(lx) * 0.25) < 1.3) return GOLD[2];
        return AQUA[nz > 0.5 ? 2 : 1];
      }
      const row = Math.floor((lz + 21) / 6.0);
      const off = (row & 1) ? 3.2 : 0;
      const colIdx = Math.floor((lx + off + 24) / 6.4);
      const seamZ = Math.abs(((lz + 21) % 6.0) - 3.0) > 2.5;
      const seamX = Math.abs(((lx + off + 24) % 6.4) - 3.2) > 2.7;
      if (seamZ || seamX) return LEAD[1];
      const pal = [GOLD, RUBY, AQUA][Math.abs(row * 2 + colIdx) % 3];
      const shim = Math.abs(((row + colIdx) % 4) - sb % 4) < 0.65;
      const dot = nx * LX + ny * LY + nz * LZ;
      const lv = (shim ? 0.3 : 0) + 0.48 + dot * 0.48;
      return pal[Math.max(0, Math.min(3, Math.floor(lv * 4)))];
    }, OUT);

    // 5. ピンと立つステンド三角の耳羽
    for (const sgn of [-1, 1]) {
      const ex = sgn * 10.2;
      addFeather(24 + (sgn > 0 ? 1 : 0), ex, 1.8, 16.0 + bob, sgn * 0.35, 0.1, 0.92, 9.8, 2.9, sgn < 0 ? GOLD : AQUA, false);
    }

    // 6. 大きな金色の瞳（ぱちくり瞬き！）
    for (const sgn of [-1, 1]) {
      const ex = sgn * 6.2, ey = 11.0, ez = 12.6 + bob;
      addEll(30 + (sgn > 0 ? 1 : 0), ex, ey, ez, 5.0, 3.4, 5.0, (lx, ly, lz, nx, ny, nz) => {
        if (blink) {
          if (Math.abs(lz + Math.abs(lx) * 0.25) < 0.8) return LEAD[0];
          return AQUA[2];
        }
        const d = Math.hypot(lx - sgn * 0.4, lz - 0.1);
        if (Math.hypot(lx + 1.5, lz - 1.7) < 1.3) return CW;
        if (d < 2.2) return OUT;
        return EYE[nz > 0.35 ? 3 : ny > 0.4 ? 2 : 1];
      }, LEAD[1]);
    }

    // 7. 黄金のひし形クチバシ
    addEll(34, 0, 13.6, 8.6 + bob, 2.9, 3.3, 3.1, (lx, ly, lz, nx, ny, nz) => lz > 0.5 ? GOLD[3] : lx < 0 ? GOLD[2] : GOLD[1], LEAD[0]);

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 周囲を舞う小さな魔導の光粒
    const [m1x, m1y] = scr(-20 + Math.cos(t) * 2.5, 4, 20 + Math.sin(t * 2) * 3.0);
    put(m1x, m1y, MOTE[0]);
    if (f % 16 < 9) { put(m1x - 1, m1y, CW); put(m1x + 1, m1y, CW); }
    const [m2x, m2y] = scr(20 + Math.sin(t) * 2.5, -2, 18 + Math.cos(t * 2) * 3.0);
    put(m2x, m2y, MOTE[1]);
    if ((f + 8) % 16 < 9) { put(m2x, m2y - 1, CW); put(m2x, m2y + 1, CW); }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return stained_glass_owl_kin_iso;
},
function(){
const wooden_nut_boat_candle_iso = (() => {
  // くるみ殻に灯る小さな浮き蝋燭　12fps・48コマ（真の2:1アイソメトリック立体）
  const S = 80, N = 48, LEN = S * S;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const OUT = hx("#251728"), CW = hx("#ffffff"), F_OUT = hx("#9e2014"), WICK = hx("#2e1812");
  const WATER = ["#173975", "#2459ad", "#3882d6", "#6bb3f5", "#b0deff", "#e6f6ff"].map(hx);
  const SHELL = ["#331a0f", "#572e19", "#824726", "#b06839", "#d6935e"].map(hx);
  const WAX = ["#aeb9cf", "#d6dfed", "#eef3fc", "#ffffff"].map(hx);
  const WARM = ["#ffd678", "#fff0b8"].map(hx);
  const FLAME = ["#cc3512", "#f26e18", "#ffb329", "#ffed70", "#ffffff"].map(hx);

  const OX = 40, OY = 52;
  const LX = -0.32, LY = 0.45, LZ = 0.84;
  function scr(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c; }
  function plot(x, y, z, id, c, linC, r = 0) {
    const [sx0, sy0] = scr(x, y, z);
    const dv = x + y + z;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (r > 0 && dx * dx + dy * dy > r * r + 0.5) continue;
        const px = Math.round(sx0 + dx), py = Math.round(sy0 + dy);
        if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) continue;
        const i = py * S + px;
        if (dv >= dep[i]) { dep[i] = dv; col[i] = c; lin[i] = linC; oid[i] = id; }
      }
    }
  }

  // 水盤の静的幾何情報を初期化時に事前計算して高速化
  const wr = 23.0, wr2 = wr * wr, zW0 = -3.8, zW1 = 0.0;
  const waterPx = [];
  const baseWaterDep = new Float32Array(LEN);
  const baseWaterCol = new Uint32Array(LEN);
  const baseWaterLin = new Uint32Array(LEN);
  const baseWaterOid = new Int16Array(LEN);
  baseWaterDep.fill(-1e9);
  for (let py = 36; py < 70; py++) {
    const sy = py + 0.5 - OY;
    for (let px = 6; px < 74; px++) {
      const sx = px + 0.5 - OX;
      const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
      const B = ox + oy, C = ox * ox + oy * oy - wr2;
      const D = B * B - 2 * C;
      if (D < 0) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
      const lo = sa > zW0 ? sa : zW0;
      let s, top = false;
      if (sb >= zW1) { if (zW1 < lo) continue; s = zW1; top = true; }
      else { if (sb < lo) continue; s = sb; }
      const hx0 = ox + s, hy0 = oy + s;
      const idx = py * S + px;
      baseWaterDep[idx] = ox + oy + 3 * s;
      baseWaterLin[idx] = WATER[0];
      baseWaterOid[idx] = 1;
      if (top) {
        const r = Math.hypot(hx0, hy0) / wr;
        const glow = Math.exp(-Math.pow((hx0 - 1) / 8, 2) - Math.pow((hy0 - 10) / 7, 2));
        const baseC = WATER[Math.max(0, Math.min(3, Math.floor((0.55 - r * 0.35 - (hx0 - hy0) * 0.008) * 4.2)))];
        baseWaterCol[idx] = baseC;
        if (r > 0.46 && r < 0.94 || glow > 0.42) {
          waterPx.push([idx, r * 13, r > 0.8 ? 4 : 5, r > 0.52 ? 1 : 0, glow > 0.42 ? 1 : 0, (px + py) & 255, baseC]);
        }
      } else {
        baseWaterCol[idx] = WATER[hx0 < hy0 ? 1 : 0];
      }
    }
  }

  function render(f) {
    col.set(baseWaterCol); lin.set(baseWaterLin); dep.set(baseWaterDep); oid.set(baseWaterOid); buf.fill(0);
    const t = (f / N) * Math.PI * 2;
    const t2 = t * 2, fh = f >> 1;
    const bob = Math.sin(t) * 1.1;
    const tilt = Math.sin(t - 0.5) * 0.08;
    const CT = Math.cos(tilt), ST = Math.sin(tilt);

    // 1. 青い丸型の水紋（事前計算した水面画素のみ更新）
    for (let i = 0; i < waterPx.length; i++) {
      const p = waterPx[i];
      const ring = Math.sin(p[1] - t2);
      if (ring > 0.72 && p[3]) col[p[0]] = WATER[p[2]];
      else if (ring > 0.44) col[p[0]] = WATER[3];
      else if (p[4] && ((p[5] + fh) % 3 !== 0)) col[p[0]] = WARM[0];
    }

    // 2. くるみ殻舟（x:長さ15.5, y:幅10.5, 深さ7.2・しわリブと反り上がった舟首/舟尾）
    function bt(lx, ly, lz) {
      return [lx * CT - lz * ST, ly, lx * ST + lz * CT + 5.2 + bob];
    }
    const bx0 = 15.5, by0 = 10.5, bz0 = 7.2;
    const invBx2 = 1 / (bx0 * bx0), invBy2 = 1 / (by0 * by0), invBz2 = 1 / (bz0 * bz0);
    const invWx2 = 1 / ((bx0 - 1.8) * (bx0 - 1.8)), invWy2 = 1 / ((by0 - 1.6) * (by0 - 1.6));
    const bzBase = 5.2 + bob;
    for (let py = 34; py < 60; py++) {
      const sy = py + 0.5 - OY;
      for (let px = 17; px < 63; px++) {
        const sx = px + 0.5 - OX;
        const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
        let hit = null;
        for (let k = 10; k >= 0; k--) {
          const s = -1 + k * 1.4;
          const wx = ox + s, wy = oy + s, wz = s - bzBase;
          const lx = wx * CT + wz * ST;
          const lz = -wx * ST + wz * CT;
          const u = Math.abs(lx) / bx0;
          if (u > 1) continue;
          const lift = u * u * 2.6;
          if (lz > 1.8 + lift || lz < -5.2) continue;
          const dz = lz - 1.8;
          if (lx * lx * invBx2 + wy * wy * invBy2 + dz * dz * invBz2 <= 1.0) {
            hit = [s, lx, wy, lz, lift];
            break;
          }
        }
        if (!hit) continue;
        const [s, lx, ly, lz, lift] = hit;
        const i = py * S + px, dv = ox + oy + 3 * s;
        if (dv <= dep[i]) continue;
        const isWax = (lz > 1.3 + lift * 0.45 && (lx * lx * invWx2 + ly * ly * invWy2 <= 1.0));
        if (isWax) {
          const dc = Math.hypot(lx / 6.0, ly / 4.2);
          if (dc < 1.0) col[i] = dc < 0.52 ? WARM[1] : WARM[0];
          else col[i] = WAX[Math.max(0, Math.min(3, Math.floor((0.72 - (lx - ly) * 0.015) * 4)))];
          lin[i] = WAX[0]; oid[i] = 3;
        } else {
          const ridge = Math.sin(lx * 0.65 + Math.sin(ly * 0.45) * 1.4) * 0.18;
          const l = 0.52 + (ly - lx) * 0.018 + (lz / 10) * 0.32 + ridge + (lz > 0.8 + lift ? 0.16 : 0);
          col[i] = SHELL[Math.max(0, Math.min(4, Math.floor(l * 5)))];
          lin[i] = SHELL[0]; oid[i] = 2;
        }
        dep[i] = dv;
      }
    }

    // 3. 小さな蝋の柱（芯台・溶け落ちたしずく・黒い芯）
    const pBase = bt(0, 0, 2.0);
    for (let z = 0; z <= 7.8; z += 0.7) {
      const [wx, wy, wz] = bt(0, 0, 2.0 + z);
      const isTop = z > 6.6;
      plot(wx, wy, wz, 4, isTop ? WARM[1] : WAX[2], WAX[0], 3);
      plot(wx - 1.0, wy + 1.0, wz, 4, isTop ? WARM[1] : CW, WAX[0], 1);
    }
    const [dx, dy, dz] = bt(-1.8, 3.0, 5.2);
    plot(dx, dy, dz, 4, CW, WAX[0], 1);
    plot(dx, dy, dz - 1.6, 4, CW, WAX[0], 0);
    const [wkx, wky, wkz] = bt(0, 0, 10.6);
    for (let k = 0; k < 4; k++) plot(wkx, wky, wkz + k * 0.8, 5, WICK, OUT, 0);

    // 4. 小さな橙色の揺らめく炎
    const sway = Math.sin(t * 2 + 0.4) * 1.4;
    const fH = 12.5 + Math.sin(t * 3) * 1.6 + Math.cos(t * 5) * 0.6;
    const [fx0, fy0, fz0] = bt(0, 0, 13.0);
    for (let j = 0; j <= fH; j += 0.7) {
      const u = j / fH;
      const w = 3.8 * Math.sin(Math.pow(u, 0.58) * Math.PI);
      const fx = fx0 + sway * Math.pow(u, 1.5);
      const fz = fz0 + j;
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        const d = Math.abs(i) / (w || 1);
        let c;
        if (u < 0.42 && d < 0.45) c = FLAME[4];
        else if (u < 0.62 && d < 0.68) c = FLAME[3];
        else if (u < 0.8 && d < 0.82) c = FLAME[2];
        else c = u > 0.86 ? FLAME[0] : FLAME[1];
        plot(fx + i * 0.7, fy0 - i * 0.7, fz, 6, c, F_OUT, 0);
      }
    }

    // 立体境界の区切り線
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let cc = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { cc = lin[j]; break; }
        }
        buf[i] = cc;
      }
    }
    // 外周アウトライン（炎だけ赤暗縁、その他は濃紫黒）
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        let edge = 0;
        for (const j of [i - 1, i + 1, i - S, i + S]) {
          if (col[j]) {
            if (oid[j] === 6) edge = F_OUT;
            else { edge = OUT; break; }
          }
        }
        if (edge) buf[i] = edge;
      }
    }
    // 水際しぶきときらめき点
    for (const [sx, sy] of [scr(-15, 0, 1.0), scr(15, 0, 1.0)]) put(Math.round(sx), Math.round(sy), WATER[5]);
    const [g1x, g1y] = scr(-12 + Math.sin(t) * 2.5, 11, 0.2);
    put(Math.round(g1x), Math.round(g1y), CW); put(Math.round(g1x) + 1, Math.round(g1y), WATER[4]);
    const [g2x, g2y] = scr(12 - Math.cos(t) * 2, 10, 0.2);
    put(Math.round(g2x), Math.round(g2y), CW);

    // 炎の先に浮かぶ小さな火の粉
    if (f % 16 < 10) {
      const [ex, ey] = scr(fx0 + sway + Math.sin(f * 0.6) * 1.4, fy0, fz0 + fH + 2.5 + (f % 16) * 0.4);
      put(Math.round(ex), Math.round(ey), f % 16 < 5 ? FLAME[3] : FLAME[2]);
    }
    const p1 = (f % 24) / 24;
    if (p1 < 0.7) {
      const [ex, ey] = scr(fx0 - 8 - Math.sin(t) * 1.5, fy0, fz0 + 4 + p1 * 7);
      put(Math.round(ex), Math.round(ey), p1 < 0.35 ? FLAME[3] : FLAME[2]);
    }
    const p2 = ((f + 12) % 24) / 24;
    if (p2 < 0.7) {
      const [ex, ey] = scr(fx0 + 8 + Math.cos(t) * 1.5, fy0, fz0 + 3 + p2 * 7);
      put(Math.round(ex), Math.round(ey), p2 < 0.35 ? FLAME[3] : CW);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return wooden_nut_boat_candle_iso;
},
function(){
const perforated_ticket_roll_iso = (() => {
  // ミシン目入りのロール回数券　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 18, 52], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffaf0")), GOLD = pack(rgb("#ffe866"));

  const redM = ramp("#d92e3c", 0.54);
  const redSoft = ramp("#f05a58", 0.45);
  const creamM = ramp("#ebd6b7", 0.36);
  const creamDk = ramp("#c9ab89", 0.42);
  const coreM = ramp("#7d472e", 0.58);
  const holeM = flat("#331a18");
  const stampM = ramp("#f5a642", 0.32);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 水平(y軸またはx軸)向きの円柱
  function cylY(cx, cz, y0, y1, r, mat, pat) {
    add({ k: 1, q: [cx, cz, y0, y1, r], c: [cx, (y0 + y1) / 2, cz], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
  }
  // 薄い券の曲面ストリップ（1枚の厚みのある箱要素を並べて滑らかな波打ちを表現）
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function setRot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
            p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
            p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      // y軸に沿った横向き円柱
      const q = p.q, ux = ox - q[0], uz = oz - q[1], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[2] - oy) / dy, yb = (q[3] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const wx = ux + s * dx, wz = uz + s * dz, l = Math.hypot(wx, wz) || 1;
        hnx = wx / l; hny = 0; hnz = wz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;
    const flap1 = Math.sin(ph) * 1.1;
    const flap2 = Math.sin(ph - 0.85) * 2.5;

    // 1. 回数券ロール本体（y軸に横たわり、手前左円面に渦巻き紙層と茶色い芯穴を見せる）
    const rcX = -9, rcZ = 10 + bob, ry0 = -10, ry1 = 10, rr = 11.8;
    strong = true;
    cylY(rcX, rcZ, ry0, ry1, rr, redM, (lx, ly, lz) => {
      if (ly > ry1 - 0.35) {
        // 側面断面：中心の暗い穴、茶色いボール紙の芯、クリームの紙巻き渦
        const d = Math.hypot(lx - rcX, lz - rcZ);
        if (d < 3.4) return holeM;
        if (d < 5.0) return coreM;
        const ring = Math.floor(d * 1.15);
        if (d > rr - 1.5) return redM;
        if (ring % 2 === 0) return creamM;
        return creamDk;
      }
      // ロール外周：赤い印刷帯とクリームのミシン目・縁飾り
      const ang = Math.atan2(lz - rcZ, lx - rcX);
      const perf = Math.abs(Math.sin(ang * 3)) < 0.08;
      if (Math.abs(ly) > 7.8) return redM;
      if (Math.abs(ly) > 6.4) return creamM;
      if (perf && (Math.floor((ly + 10) * 1.3) % 2 === 0)) return creamM;
      const diag = ((lx + ly * 0.25 + 40) % 7) < 1.1;
      if (diag && Math.abs(ly) < 4.5) return redSoft;
      return redM;
    });

    // 2. ロール下部から右手前(+x)へ伸びる連なり回数券2枚（ミシン目で区切れ、先端がぴらぴら揺れる）
    const stripY = 1.5;
    const stripW = 8.4;
    const segs = 14;
    const startX = -4, lenTot = 30;
    const segLen = lenTot / segs;
    gid = ++nid;
    for (let i = 0; i < segs; i++) {
      const s0 = i * segLen, s1 = (i + 1) * segLen;
      const sm = (s0 + s1) * 0.5;
      const u = sm / lenTot;
      const isSecond = sm >= 15.0;
      const zCurve = isSecond
        ? -1.2 + flap1 * 0.55 + Math.sin((sm - 15.0) / 15.0 * Math.PI * 0.85) * flap2
        : -0.4 - Math.sin(u * Math.PI) * 0.8 + flap1 * (sm / 15.0) * 0.55;
      const slope = isSecond ? 0.04 * flap2 : -0.04;
      setRot(Rz(0), [startX + sm, stripY, zCurve + bob + slope]);
      box(startX + sm, stripY, zCurve + bob, segLen * 0.62, stripW, 0.9, creamM, (lx, ly, lz) => {
        const sx = lx - startX;
        const ay = Math.abs(ly - stripY);
        // ミシン目くびれ（中央付近と先端中央）
        if (Math.abs(sx - 15.0) < 1.15 && (ay > stripW - 2.3 || (Math.floor((ly + 10) * 1.1) % 2 === 0 && ay < stripW - 1.2))) return null;
        if (sx > lenTot - 1.2 && ay < 2.1) return null;
        // 外縁の赤い印刷枠と内側の装飾枠
        if (ay > stripW - 1.8) return redM;
        if (sx < 1.6 || sx > lenTot - 1.8) return redM;
        if (Math.abs(sx - 15.0) < 2.0 && Math.abs(sx - 15.0) >= 0.85) return redM;
        // 各券面中央のダイヤ印（文字なし）
        const cx = isSecond ? 22.5 : 7.5;
        const d = Math.abs(sx - cx) / 3.4 + ay / 3.0;
        if (d < 0.72) return stampM;
        if (d < 1.05) return redSoft;
        if (Math.abs(ay - (stripW - 3.1)) < 0.65 && sx > 3 && sx < lenTot - 3 && Math.abs(sx - 15) > 2.4) return redSoft;
        return creamM;
      });
    }
    curM = null; curT = null; gid = 0;

    // 3. ミシン目＆ロール上部で光る金のきらめき
    const sp1 = scr(startX + 15.0, stripY - 0.5, 2.5 + flap1 * 0.5 + bob);
    const sp2 = scr(startX + 15.0, stripY + 7.2, 0.2 + flap1 * 0.5 + bob);
    const sp3 = scr(rcX + 3, ry0 + 3, rcZ + rr + 1.2);
    const s1 = [0, 1, 2, 3, 2, 1, 0][(t % 24) < 7 ? (t % 24) : 0];
    const s2 = [0, 1, 2, 2, 1, 0][((t + 10) % 24) < 6 ? ((t + 10) % 24) : 0];
    const s3 = [0, 1, 2, 3, 2, 1, 0][((t + 26) % 48) < 7 ? ((t + 26) % 48) : 0];
    if (s1) sparks.push([sp1[0], sp1[1], s1, GOLD]);
    if (s2) sparks.push([sp2[0], sp2[1], s2, GOLD]);
    if (s3) sparks.push([sp3[0], sp3[1], s3, WHITE]);

    const LX = -0.3, LY = 0.55, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const [sx, sy, r, c] = q;
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, Math.abs(k) === r ? c : WHITE);
        put(sx, sy + k, Math.abs(k) === r ? c : WHITE);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return perforated_ticket_roll_iso;
},
function(){
const fair_isle_wool_socks_iso = (() => {
  // 雪結晶柄の厚手ウール靴下　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 42, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [40, 18, 52], L = [255, 248, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728")), GOLD = pack(rgb("#ffd866")), WHITE = pack(rgb("#fffaf0"));

  const redM = ramp("#d92b3a", 0.52);
  const woolW = ramp("#f5efe2", 0.34);
  const navyM = ramp("#284375", 0.55);
  const skyM = ramp("#6d97c4", 0.4);
  const insideM = flat("#301622");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function setRot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
            p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
            p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r, w, zf, mat, pat) {
    add({ k: 3, q: [cx, cy, z0, z1, r, 0, w, zf], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > yaVal(za) ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = ri, Bi = ux * dx + uy * dy, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function yaVal(v) { return v; }

  // 編み込みのフェアアイル雪結晶パターン
  function fairIsle(lx, ly, lz, cx, cy) {
    const ang = Math.atan2(ly - cy, lx - cx);
    const u = ((ang / (Math.PI * 2)) * 10 + 20) % 1;
    const du = Math.abs(u - 0.5);
    // 縦リブ編みの赤履き口
    if (lz >= 18.0) return (Math.floor(u * 2) === 0 && lz < 24.5) ? redM : redM;
    // 紺＋白の菱形ライン
    if (lz >= 15.2) return (du < 0.25) ? woolW : navyM;
    if (lz >= 13.0) return (Math.floor((u * 2 + lz * 0.4)) % 2 === 0) ? woolW : redM;
    // メイン雪結晶帯（紺地に白の星結晶）
    if (lz >= 2.5) {
      const zv = (lz - 7.8) / 4.2;
      const eu = (u - 0.5) * 2.1;
      const m1 = Math.abs(eu) < 0.16 && Math.abs(zv) < 0.92;
      const m2 = Math.abs(zv) < 0.16 && Math.abs(eu) < 0.92;
      const m3 = Math.abs(Math.abs(eu) - Math.abs(zv)) < 0.18 && Math.abs(eu) < 0.65;
      if (m1 || m2 || m3) return woolW;
      if (Math.abs(eu) + Math.abs(zv) > 1.25) return skyM;
      return navyM;
    }
    // 足首下の赤い波模様と白点
    if (lz >= -1.0) return (du < 0.22 && Math.abs(lz - 0.7) < 1.0) ? woolW : redM;
    return redM;
  }

  function drawSock(ox, oy, oz, tilt, scale, groupId) {
    gid = groupId;
    setRot(Ry(tilt), [ox, oy, oz]);
    // 履き口（中空のリブ付き赤い円筒）
    tube(ox, oy, oz + 18, oz + 25, 8.8 * scale, 2.2, oz + 18.8, redM, (lx, ly, lz, inner) => {
      if (inner) return insideM;
      const ang = Math.atan2(ly - oy, lx - ox);
      if (lz > oz + 24.4) return woolW;
      return (Math.floor((ang + 4) * 5.2) % 2 === 0) ? redM : ramp("#b81e2c", 0.55);
    });
    // すね筒（フェアアイル雪結晶柄）
    cyl(ox, oy, oz - 2, oz + 18.5, 8.6 * scale, 8.8 * scale, navyM, (lx, ly, lz) => fairIsle(lx, ly, lz - oz, ox, oy));
    // 丸いかかとキャップ
    ell(ox - 2.2, oy, oz - 5.2, 8.4 * scale, 8.3 * scale, 7.6 * scale, redM, (lx, ly, lz) => {
      if (lz > oz - 1.2) return woolW;
      return redM;
    });
    // 甲〜つま先の筒（右手前 +x 方向へふっくら伸ばす）
    for (let k = 0; k < 4; k++) {
      const fx = ox + (k + 1) * 4.4 * scale;
      const fz = oz - 6.8 - k * 0.4;
      const r = (7.9 - k * 0.35) * scale;
      const mat = k === 3 ? redM : (k % 2 === 0 ? navyM : woolW);
      ell(fx, oy, fz, 5.4 * scale, r, r * 0.88, mat, (lx, ly, lz) => {
        if (k === 3) return redM;
        const stripe = Math.floor((lx - ox) * 0.45);
        if (stripe % 3 === 0) return redM;
        if (stripe % 3 === 1) return woolW;
        return navyM;
      });
    }
    curM = null; curT = null; gid = 0;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const bL = Math.sin(ph) * 2.1;
    const bR = Math.sin(ph + 0.9) * 2.1;
    const rL = Math.sin(ph) * 0.09;
    const rR = Math.sin(ph + 0.9) * -0.09;

    // 左奥の靴下と右手前の靴下を対に配置（余白を確保してocc ~83%へ）
    drawSock(-8, -7, -2 + bL, rL, 0.80, 1);
    drawSock(1, 7, -4 + bR, rR, 0.83, 2);

    // ぽかぽか温かい小さなきらめき
    const p1 = scr(-11, -8, 24 + bL);
    const p2 = scr(11, 10, 22 + bR);
    const s1 = [0, 1, 2, 1, 0][(t % 24) < 5 ? (t % 24) : 0];
    const s2 = [0, 1, 2, 1, 0][((t + 12) % 24) < 5 ? ((t + 12) % 24) : 0];
    if (s1) sparks.push([p1[0], p1[1], s1, GOLD]);
    if (s2) sparks.push([p2[0], p2[1], s2, WHITE]);

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, Math.abs(k) === r ? c : WHITE);
        put(sx, sy + k, Math.abs(k) === r ? c : WHITE);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fair_isle_wool_socks_iso;
},
function(){
const alchemist_bandolier_kit_iso = (() => {
  // 三色小瓶が並ぶ革の斜め掛け帯　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 44;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [38, 16, 48], L = [255, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const leatherM = ramp("#6b3c22", 0.56);
  const strapEdge = ramp("#4a2614", 0.58);
  const brassM = ramp("#e6b84c", 0.46);
  const corkM = ramp("#b8824e", 0.45);
  const glassM = ramp("#c7e4f5", 0.34);
  const glassHi = ramp("#eef8ff", 0.16);
  const potRed = ramp("#e03846", 0.45);
  const potBlue = ramp("#2c8be6", 0.45);
  const potGreen = ramp("#30bd58", 0.45);
  const redTop = ramp("#ff8c94", 0.25);
  const blueTop = ramp("#88d4ff", 0.25);
  const greenTop = ramp("#8af29b", 0.25);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function setRot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
            p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
            p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;

    // 斜め掛け革ベルト本体（左下→右上へ大胆な3D傾斜、occ ~84%）
    const beltM = mul(Rz(-0.26), Ry(-0.46));
    setRot(beltM, [0, 0, bob]);
    gid = 1;
    box(0, 0, -2 + bob, 23.0, 4.4, 2.1, leatherM, (lx, ly, lz) => {
      if (Math.abs(ly) > 3.5 && Math.floor(lx * 0.7 + 20) % 2 === 0) return strapEdge;
      return leatherM;
    });
    // 左下の真鍮バックル
    gid = 2;
    box(-18.5, 0, -1.9 + bob, 3.0, 5.5, 2.7, brassM, (lx, ly, lz) => {
      if (Math.abs(lx + 18.5) < 1.2 && Math.abs(ly) < 2.8 && lz > -0.2 + bob) return leatherM;
      return brassM;
    });
    // バックルの留めピン
    box(-18.5, 0, 1.0 + bob, 2.2, 0.7, 0.7, brassM);
    // 右上の真鍮リベット
    cyl(19.2, 0, 0.2 + bob, 1.4 + bob, 1.5, 1.3, brassM);
    // 革のエンド丸み
    ell(23.0, 0, -2 + bob, 2.6, 4.3, 2.0, leatherM);
    ell(-23.0, 0, -2 + bob, 2.6, 4.1, 2.0, leatherM);

    // 3本の小瓶（赤・青・緑）が革のホルダー輪に収まって直立し、液面がこぽこぽ揺れる
    const vials = [
      { bx: -9.8, bz: 1.5, liq: potRed, top: redTop, phase: 0.0, level: 0.4, h: 11.4 },
      { bx: 0.6, bz: 2.0, liq: potBlue, top: blueTop, phase: 2.1, level: 0.9, h: 12.8 },
      { bx: 11.0, bz: 2.4, liq: potGreen, top: greenTop, phase: 4.2, level: 1.2, h: 11.8 }
    ];
    vials.forEach((v, idx) => {
      const baseZ = v.bz + bob;
      const tilt = Math.sin(ph * 2 + v.phase) * 0.28;
      gid = 10 + idx;
      // 革ホルダー留め輪
      cyl(v.bx, 0, baseZ - 1.5, baseZ + 2.2, 6.2, 6.2, strapEdge);
      // ガラス球ボトル（中の液体＋揺れる液面＋ガラスの反射ハイライト）
      ell(v.bx, 0, baseZ + 5.6, 5.8, 5.8, 6.0, glassM, (lx, ly, lz) => {
        const surf = baseZ + 5.8 + v.level + (lx - v.bx) * tilt + Math.sin(ph * 3 + v.phase) * 0.5;
        if (lz < surf) {
          if (lz > surf - 1.15) return v.top;
          return v.liq;
        }
        // ガラス左上手前の艶ハイライト
        if (lx < v.bx - 2.2 && ly > 1.8 && lz > baseZ + 4.5 && lz < baseZ + 9.0) return glassHi;
        return glassM;
      });
      // ガラス首と口縁リング
      cyl(v.bx, 0, baseZ + 10.6, baseZ + v.h + 1.8, 2.3, 2.5, glassM);
      cyl(v.bx, 0, baseZ + v.h + 1.4, baseZ + v.h + 2.8, 3.3, 3.3, glassHi);
      // コルク栓
      cyl(v.bx, 0, baseZ + v.h + 2.5, baseZ + v.h + 5.2, 2.2, 2.6, corkM);

      // 小瓶上のきらめき
      const sp = scr(v.bx - 2, 4.5, baseZ + 8.5);
      if ((t + idx * 16) % 48 < 6) sparks.push([sp[0], sp[1], [0, 1, 2, 2, 1, 0][(t + idx * 16) % 48], WHITE]);
    });

    curM = null; curT = null; gid = 0;

    const LX = -0.34, LY = 0.54, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, c);
        put(sx, sy + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return alchemist_bandolier_kit_iso;
},
function(){
const ear_wax_curette_light_iso = (() => {
  // 先端が光る診察用耳かきライト　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.44) {
    const b = rgb(h), D = [44, 56, 80], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728"));
  const bodyM = ramp("#f0f5fa", 0.34);
  const tealM = ramp("#33b8b8", 0.46);
  const steelM = ramp("#9db0c4", 0.48);
  const tipM = ramp("#d9f4ff", 0.25);
  const ledWarm = flat("#fff4b0");
  const rayCol = pack(rgb("#f5a623")), rayHi = pack(rgb("#ffe866")), rayHalo = pack(rgb("#8c4f1a"));

  let prims = [], rays = [], curM = null, curT = null, nid = 0, gid = 0;
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cylX(x0, x1, cy, cz, r0, r1, mat, pat) {
    add({ k: 1, q: [x0, x1, cy, cz, r0, (r1 - r0) / (x1 - x0)], c: [(x0 + x1) / 2, cy, cz], r: Math.hypot(Math.max(r0, r1), (x1 - x0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      // x軸に沿った円すい台
      const q = p.q, uy = oy - q[2], uz = oz - q[3], kk = q[5], w0 = q[4] + kk * (ox - q[0]);
      const A = dy * dy + dz * dz - kk * kk * dx * dx, B = uy * dy + uz * dz - kk * dx * w0, C = uy * uy + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (q[0] - ox) / dx, xb = (q[1] - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const y = uy + s * dy, z = uz + s * dz, r = q[4] + kk * (ox + s * dx - q[0]);
        const l = Math.hypot(kk * r, y, z) || 1;
        hnx = -kk * r / l; hny = y / l; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }

  function render(t) {
    prims = []; rays = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 2:1アイソメ空間で左下→右上へ傾く清潔な耳かきライト
    const M = mul(Rz(-0.2), Ry(-0.68));
    curM = M;
    curT = [0, 0, bob];

    // 後ろ端キャップ（丸み）
    gid = 1;
    ell(-22.5, 0, 0, 4.2, 4.6, 4.6, tealM);
    // 握りやすい白い持ち手＋ティール色のグリップ帯＋電源ボタン
    cylX(-22.5, 4.5, 0, 0, 4.6, 4.2, bodyM, (lx, ly, lz) => {
      if (lx > -12 && lx < -3) return tealM;
      if (lx > -20 && lx < -17.5) return steelM;
      return bodyM;
    });
    // 上面スイッチボタン
    gid = 2;
    ell(-7.5, 0.2, 4.2, 2.8, 1.8, 1.3, bodyM);
    // 金属リングカラー
    gid = 3;
    cylX(4.5, 8.2, 0, 0, 4.2, 3.1, steelM);
    // 透明細軸の先端首
    gid = 4;
    cylX(8.2, 19.0, 0, 0, 2.5, 1.9, tipM, (lx) => {
      if (lx > 13.5 && pulse > 0.25) return ledWarm;
      return tipM;
    });
    // スプーン型透明耳鏡の先端（LED発光コアを内包）
    gid = 5;
    ell(21.8, 0, 0.7, 4.6, 2.8, 1.8, tipM, (lx, ly, lz) => {
      if (lz > 0.5 && Math.abs(lx - 21.8) < 3.0) return ledWarm;
      return tipM;
    });
    // 先端から灯る温かい放射光線
    const tipSc = scr(22.4, 0, 1.0);
    const numRays = 8;
    const lenBase = 7.2 + pulse * 4.5;
    for (let i = 0; i < numRays; i++) {
      const a = (i / numRays) * Math.PI * 2 + ph * 0.25;
      const r0 = 5.4, r1 = lenBase + (i % 2 ? -1.8 : 1.0);
      rays.push([tipSc[0] + Math.cos(a) * r0, tipSc[1] + Math.sin(a) * r0,
                 tipSc[0] + Math.cos(a) * r1, tipSc[1] + Math.sin(a) * r1, i % 2 ? rayCol : rayHi]);
    }
    curM = null; curT = null; gid = 0;

    const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M2 = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M2) { nx = M2[0] * hnx + M2[1] * hny + M2[2] * hnz; ny = M2[3] * hnx + M2[4] * hny + M2[5] * hnz; nz = M2[6] * hnx + M2[7] * hny + M2[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.2) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // 放射光が背景に溶けないよう1pxの温かいアンバー芯でくっきり灯す
    for (const [x0, y0, x1, y1, c] of rays) {
      line(x0, y0 + 1, x1, y1 + 1, rayHalo);
      line(x0, y0, x1, y1, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ear_wax_curette_light_iso;
},
function(){
const marimba_yarn_mallets_iso = (() => {
  // 毛糸巻き頭の二本マリンバばち　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [40, 18, 52], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = pack(rgb("#251728")), GOLD = pack(rgb("#ffe866")), WHITE = pack(rgb("#ffffff"));
  const rattanM = ramp("#c98a4a", 0.5);
  const gripM = ramp("#7a4a24", 0.55);
  const blueM = ramp("#2c84e0", 0.5);
  const blueHi = ramp("#6ec2ff", 0.35);
  const redM = ramp("#e03c4e", 0.5);
  const redHi = ramp("#ff8f99", 0.35);

  let prims = [], sparks = [], arcs = [], nid = 0, gid = 0;

  // 任意の2点a->bを結ぶ3D丸棒（マリンバばちの藤柄）
  function addRod(a, b, r, mat, pat) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const L = Math.hypot(ux, uy, uz) || 1;
    prims.push({
      k: 4, a, b, u: [ux / L, uy / L, uz / L], L, r0: r,
      bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      r: L / 2 + r, id: gid || ++nid, mat, pat
    });
  }
  function addEll(c, e, mat, pat) {
    prims.push({ k: 2, c, e, bc: c, r: Math.max(e[0], e[1], e[2]), id: gid || ++nid, mat, pat });
  }
  function scr(p) { return [Math.round(OX + p[0] - p[1]), Math.round(OY + (p[0] + p[1]) * 0.5 - p[2])]; }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const dx = 1, dy = 1, dz = 1;
    if (p.k === 4) {
      // 3D有限円柱線分（視線方向 d=(1,1,1)）
      const a = p.a, u = p.u, L = p.L, r = p.r0;
      const wx = X0 - a[0], wy = Y0 - a[1], wz = -a[2];
      const du = u[0] + u[1] + u[2];
      const wu = wx * u[0] + wy * u[1] + wz * u[2];
      const ex = dx - du * u[0], ey = dy - du * u[1], ez = dz - du * u[2];
      const fx = wx - wu * u[0], fy = wy - wu * u[1], fz = wz - wu * u[2];
      const A = ex * ex + ey * ey + ez * ez;
      const B = ex * fx + ey * fy + ez * fz;
      const C = fx * fx + fy * fy + fz * fz - r * r;
      if (A < 1e-9) return false;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const t0 = (-B - sq) / A, t1 = (-B + sq) / A;
      // 最大手前交点 t1 を軸方向射影で検証
      let best = -1e9, nx = 0, ny = 0, nz = 0;
      for (const s of [t1]) {
        const q = wu + s * du;
        if (q >= 0 && q <= L) {
          best = s;
          const px0 = wx + s * dx - q * u[0], py0 = wy + s * dy - q * u[1], pz0 = wz + s * dz - q * u[2];
          const nl = Math.hypot(px0, py0, pz0) || 1;
          nx = px0 / nl; ny = py0 / nl; nz = pz0 / nl;
        }
      }
      if (best < -1e8 && Math.abs(du) > 1e-6) {
        const capT = du > 0 ? (L - wu) / du : -wu / du;
        if (capT >= t0 && capT <= t1) {
          best = capT;
          const sg = du > 0 ? 1 : -1;
          nx = sg * u[0]; ny = sg * u[1]; nz = sg * u[2];
        }
      }
      if (best < -1e8) return false;
      hs = best; hnx = nx; hny = ny; hnz = nz;
      hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
      return true;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
      return true;
    }
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; sparks = []; arcs = []; nid = 0; gid = 0;
    const ph = (t / N) * Math.PI * 2;
    // 交互にトントン軽快に弾む演奏リズム（48コマ全体で滑らかに位相変化）
    const bL = Math.sin(ph * 2) * 3.8 + Math.sin(ph) * 1.4;
    const bR = -Math.sin(ph * 2) * 3.8 + Math.cos(ph) * 1.4;

    // 左マレット（青毛糸玉）：右下から左上へ斜めに交差
    gid = 1;
    const pL0 = [8, -2, -16 + bL * 0.2];
    const pL1 = [-12, 6, 12 + bL];
    addRod(pL0, pL1, 1.95, rattanM, (lx, ly, lz) => (lz < -11 ? gripM : rattanM));
    addEll(pL0, [2.4, 2.4, 2.4], gripM);
    // 青い毛糸巻き玉（斜め交差する糸目模様）
    addEll(pL1, [9.2, 8.8, 8.6], blueM, (lx, ly, lz) => {
      const dx = lx - pL1[0], dy = ly - pL1[1], dz = lz - pL1[2];
      const w1 = Math.sin(dx * 0.9 + dz * 1.1), w2 = Math.sin(dy * 0.9 - dz * 1.1);
      if (w1 > 0.72 || w2 > 0.72) return blueHi;
      return blueM;
    });

    // 右マレット（赤毛糸玉）：左下から右上へ斜めに交差（少し手前をクロス）
    gid = 2;
    const pR0 = [-8, 10, -16 + bR * 0.2];
    const pR1 = [13, -1, 13 + bR];
    addRod(pR0, pR1, 1.95, rattanM, (lx, ly, lz) => (lz < -11 ? gripM : rattanM));
    addEll(pR0, [2.4, 2.4, 2.4], gripM);
    // 赤い毛糸巻き玉（斜め交差する糸目模様）
    addEll(pR1, [9.4, 9.0, 8.8], redM, (lx, ly, lz) => {
      const dx = lx - pR1[0], dy = ly - pR1[1], dz = lz - pR1[2];
      const w1 = Math.sin(dx * 0.85 - dz * 1.05), w2 = Math.sin(dy * 0.95 + dz * 1.05);
      if (w1 > 0.72 || w2 > 0.72) return redHi;
      return redM;
    });

    // 叩く瞬間に弾けるきらめき
    const sL = scr([pL1[0] - 8, pL1[1] + 2, pL1[2] + 3]);
    const sR = scr([pR1[0] + 8, pR1[1] - 2, pR1[2] + 3]);
    if (bL < -2.2) sparks.push([sL[0], sL[1], 3, GOLD]);
    else if (bL < -0.5) sparks.push([sL[0], sL[1], 2, WHITE]);
    if (bR < -2.2) sparks.push([sR[0], sR[1], 3, GOLD]);
    else if (bR < -0.5) sparks.push([sR[0], sR[1], 2, WHITE]);

    const LX = -0.34, LY = 0.56, LZ = 0.75, LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.28 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      for (let k = -r; k <= r; k++) {
        put(sx + k, sy, Math.abs(k) === r ? c : WHITE);
        put(sx, sy + k, Math.abs(k) === r ? c : WHITE);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return marimba_yarn_mallets_iso;
}
]);
