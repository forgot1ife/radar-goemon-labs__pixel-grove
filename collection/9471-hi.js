window.pixelBatch("9471-hi",[
function(){
const equip_knight_armor_silver_hi = (() => {
  // 白銀のプレート鎧 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1c1829");
  const VOID = col("#100d1c");
  const SILV = [
    col("#323d59"), col("#47577a"), col("#63769c"), col("#859bc2"),
    col("#abc0de"), col("#cfdcf0"), col("#e6effa"), col("#ffffff")
  ];
  const BLUE = [col("#14224f"), col("#1c3378"), col("#284ba3"), col("#3a6ad1"), col("#6394f2")];
  const GOLD = [col("#5c3612"), col("#945e1b"), col("#c98c24"), col("#f0ba32"), col("#ffe270"), col("#fff8c7")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.36) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = DIM, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function rivet(x, y) {
    put(x - 1, y, GOLD[2]); put(x, y, GOLD[5]); put(x + 1, y, GOLD[1]);
    put(x, y - 1, GOLD[4]); put(x, y + 1, GOLD[0]);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 82;
    const sheenPos = -20 + ((t % 42) / 42) * 208;

    // Royal blue woven waist tabard gently billowing
    layer(() => {
      for (let y = 94; y <= 143; y++) {
        const p = (y - 94) / 49;
        const sway = Math.sin(p * 3.4 - a * 2) * (p * 4.4);
        const hw = 25.0 + p * 9.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (y > 140 && Math.abs(dx) > 15 && Math.abs(dx) < 22) continue;
          const xx = Math.round(cx + dx + sway);
          const fold = Math.sin(dx * 0.22);
          const weave = (((Math.floor(dx) + y) & 1) === 0 ? 0.04 : -0.04);
          let c = pick(BLUE, 0.50 + fold * 0.28 + weave - (dx > 0 ? 0.1 : 0), xx, y, 0.42);
          // Gold embroidered hem border & center diamond motif
          if (Math.abs(dx) > hw - 3.6 || y >= 137) {
            c = pick(GOLD, 0.62 - (dx / hw) * 0.25, xx, y, 0.32);
          }
          if (y >= 140 && Math.abs(dx) <= hw - 3.6) c = GOLD[0];
          if (Math.abs(dx) <= 3.0 && y > 103 && y < 134) {
            if (Math.abs(dx) + Math.abs(((y - 103) % 10) - 5) <= 3.2) c = GOLD[4];
            else c = GOLD[2];
          }
          put(xx, y, c);
        }
      }
    }, K_OUT, 2);

    // Side articulated hip tassets over tabard
    for (const s of [-1, 1]) {
      layer(() => {
        poly([
          [cx + s * 15, 89], [cx + s * 41, 87],
          [cx + s * 48, 121], [cx + s * 17, 126]
        ], (x, y) => {
          const ly = y - 87;
          if (ly % 11 === 10) return SILV[0];
          if (ly % 11 === 0) return s < 0 ? SILV[6] : SILV[4];
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (sheen < 6.0) return SILV[7];
          const base = (s < 0 ? 0.78 : 0.48) - ly * 0.008;
          if (y > 118) return pick(GOLD, s < 0 ? 0.65 : 0.36, x, y, 0.3);
          return pick(SILV, base, x, y, 0.35);
        });
        for (let k = 0; k < 3; k++) rivet(cx + s * (28 + k * 2), 97 + k * 10);
      }, K_OUT, 2);
    }

    // Polished mirror-silver knight cuirass / chestplate
    layer(() => {
      disc(cx, 32, 21.0, 11.2, VOID);
      poly([
        [cx - 41, 36], [cx + 41, 36],
        [cx + 44, 60], [cx + 29, 94],
        [cx - 29, 94], [cx - 44, 60]
      ], (x, y) => {
        const dx = x - cx;
        const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
        if (sheen < 8.4) return sheen < 3.8 ? SILV[7] : SILV[6];
        const grain = (hash(Math.round(x * 0.4), y) - 0.5) * 0.05;
        const ridge = Math.abs(dx) < 2.5;
        if (ridge) return dx < 0 ? SILV[7] : SILV[2];
        const slope = dx < 0 ? 0.86 + dx * 0.007 : 0.54 - dx * 0.01;
        const curve = 1 - ((y - 56) / 54) ** 2 * 0.32;
        if (y === 82 || y === 89) return SILV[0];
        if (y === 81 && dx < 16) return SILV[6];
        // Gold breastplate V-trim along collar
        if (y > 38 && y < 53 && Math.abs(Math.abs(dx) - (y - 34) * 1.45) < 2.8) {
          return pick(GOLD, dx < 0 ? 0.74 : 0.38, x, y, 0.3);
        }
        return pick(SILV, slope * curve + grain, x, y, 0.35);
      });

      // Royal gold & sapphire cross crest centered on breastplate
      for (let y = 49; y <= 73; y++) {
        put(cx - 2, y, GOLD[4]); put(cx - 1, y, GOLD[5]); put(cx, y, GOLD[3]); put(cx + 1, y, GOLD[1]);
      }
      for (let x = cx - 10; x <= cx + 10; x++) {
        put(x, 56, GOLD[4]); put(x, 57, GOLD[5]); put(x, 58, GOLD[3]); put(x, 59, GOLD[1]);
      }
      disc(cx, 57.5, 3.0, 2.8, (x, y, u, v) => (u < 0 && v < 0 ? BLUE[4] : BLUE[2]));

      // Ornate gilded waist belt & sapphire-inlaid buckle
      for (let y = 89; y <= 98; y++) {
        for (let x = cx - 29; x <= cx + 29; x++) {
          put(x, y, y === 89 ? GOLD[5] : y === 98 ? GOLD[0] : x < cx ? GOLD[3] : GOLD[2]);
        }
      }
      for (let y = 86; y <= 101; y++) {
        for (let x = cx - 10; x <= cx + 10; x++) {
          const inner = Math.abs(x - cx) <= 5 && y >= 91 && y <= 96;
          if (inner) put(x, y, x < cx && y < 93 ? BLUE[4] : BLUE[2]);
          else put(x, y, x < cx ? GOLD[4] : GOLD[2]);
        }
      }
      put(cx - 9, 87, GOLD[5]); put(cx - 8, 87, GOLD[5]);
    }, K_OUT, 2);

    // High flanged silver gorget collar
    layer(() => {
      for (let y = 21; y <= 41; y++) {
        const hw = y < 29 ? 23.0 + (y - 21) * 1.1 : 27.6 - (y - 29) * 0.4;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (y < 32 && Math.abs(dx) < 15.6) continue;
          let c;
          if (y <= 24) c = pick(GOLD, dx < 0 ? 0.78 : 0.40, cx + dx, y, 0.3);
          else if (y === 40) c = SILV[0];
          else c = pick(SILV, 0.74 - (dx / hw) * 0.32, cx + dx, y, 0.34);
          put(cx + dx, y, c);
        }
      }
      for (let x = cx - 10; x <= cx + 2; x++) { put(x, 32, SILV[7]); put(x, 33, SILV[6]); }
      rivet(cx - 19, 34); rivet(cx + 19, 34);
    }, K_OUT, 2);

    // Layered rounded fluted silver pauldrons with upstanding collar flanges
    for (const s of [-1, 1]) {
      const px0 = cx + s * 43;
      layer(() => {
        disc(px0 + s * 2.5, 62, 22.0, 17.5, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (sheen < 7.0) return SILV[7];
          if (v > 0.62) return SILV[0];
          const l = (s < 0 ? 0.80 : 0.56) - u * 0.32 - v * 0.36;
          return pick(SILV, l, x, y, 0.34);
        });
        for (let dx = -17; dx <= 17; dx++) {
          const yy = 72 + Math.round(Math.cos(dx * 0.08) * 3.0);
          put(px0 + s * 2 + dx, yy, dx < 0 ? GOLD[4] : GOLD[2]);
          put(px0 + s * 2 + dx, yy + 1, GOLD[1]);
        }
      }, K_OUT, 2);

      layer(() => {
        disc(px0, 45, 25.0, 21.0, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (sheen < 7.2) return SILV[7];
          const flute = Math.sin(u * 5.2) * 0.06;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = (s < 0 ? 0.28 : 0.14) + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z) + flute;
          return pick(SILV, l, x, y, 0.36);
        });
        disc(px0 - 7, 36, 7.0, 4.2, SILV[7]);
        for (let dx = -19; dx <= 19; dx++) {
          const yy = 55 + Math.round(Math.sqrt(Math.max(0, 380 - dx * dx)) * 0.15);
          put(px0 + dx, yy, dx < 0 ? GOLD[4] : GOLD[2]);
          put(px0 + dx, yy + 1, GOLD[0]);
        }
        rivet(px0 - 10, 50); rivet(px0 + 10, 50);
        // Upstanding neck-guard flange
        for (let y = 24; y <= 39; y++) {
          for (let dx = -3; dx <= 3; dx++) {
            put(px0 - s * 12 + dx, y, y < 27 ? GOLD[4] : (dx < 0 ? SILV[7] : SILV[3]));
          }
        }
      }, K_OUT, 2);
    }

    // Crisp twinkle star on breastplate ridge synced to passing sheen
    if (t >= 16 && t <= 22) {
      const r = t === 19 ? 7 : 4;
      const gx = cx - 9, gy = 51;
      put(gx, gy, SILV[7]);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SILV[5] : SILV[7];
        put(gx + k, gy, c); put(gx - k, gy, c);
        put(gx, gy + k, c); put(gx, gy - k, c);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_knight_armor_silver_hi;
},
function(){
const equip_hooded_cloak_green_hi = (() => {
  // 森のフードマント 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#141c1a");
  const VOID = [col("#09120e"), col("#10211a")];
  const FOREST = [
    col("#11261d"), col("#1a3b2a"), col("#255236"), col("#336e43"),
    col("#478c52"), col("#63ab66"), col("#85c97b"), col("#afe096")
  ];
  const GOLD = [col("#57340f"), col("#8f5c1a"), col("#cc9126"), col("#f5c644"), col("#fff2a6")];
  const STRAP = [col("#422d1a"), col("#694a2b"), col("#946c3e")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.44) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function tweed(x, y) {
    const warp = ((x % 4 === 0) !== (y % 4 === 0)) ? -0.055 : 0.03;
    return warp + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.06;
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 80;

    // Flowing lower forest-green heavy wool cloak rippling in the breeze
    layer(() => {
      for (let y = 63; y <= 143; y++) {
        const p = (y - 63) / 80;
        const wind = Math.sin(p * 3.8 - a * 2) * (p * 10.5) + p * 5.0;
        const hw = 31.0 + p * 27.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          const hemCut = 133 + Math.sin(u * Math.PI * 2.5 - a * 2) * 6.0 + (1 - Math.abs(u)) * 4.5;
          if (y > hemCut) continue;
          const xx = Math.round(cx + dx + wind);
          const wave = Math.sin(u * 8.2 - Math.sin(p * 3.0 - a * 2) * 1.5);
          const lit = 0.54 - u * 0.24 + wave * 0.24 - p * 0.14 + tweed(xx, y);
          let c = pick(FOREST, lit, xx, y, 0.48);
          // Deep shadowed inner opening lining
          if (Math.abs(u) < 0.28 && y > 74) {
            c = Math.abs(u) < 0.16 ? VOID[0] : FOREST[0];
          }
          // Embroidered mossy & gold stitched hem trim
          if (y > hemCut - 5.2 && Math.abs(u) >= 0.26) {
            c = wave > 0 ? FOREST[7] : FOREST[5];
          }
          if (y > hemCut - 2.6 && Math.abs(u) >= 0.24 && (Math.floor(dx + 80) % 5 !== 0)) {
            c = pick(GOLD, 0.58 - u * 0.22, xx, y, 0.3);
          }
          // Lit inner front lapel borders
          if (Math.abs(Math.abs(u) - 0.28) < 0.065 && y > 73 && y <= hemCut - 1) {
            c = u < 0 ? FOREST[7] : FOREST[4];
          }
          put(xx, y, c);
        }
      }
    }, K_OUT, 2);

    // Layered thick shoulder capelet draped over upper torso
    layer(() => {
      for (let y = 53; y <= 92; y++) {
        const p = (y - 53) / 39;
        const sway = Math.sin(p * 2.2 - a * 2) * (p * 3.6);
        const hw = 35.0 + p * 19.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          const hemY = 81 + (1 - u * u) * 8.6 + Math.cos(u * 6.0 - a * 2) * 2.5;
          if (y > hemY) continue;
          const xx = Math.round(cx + dx + sway);
          const fold = Math.sin(u * 6.8 - a * 0.5);
          const lit = 0.66 - u * 0.22 + fold * 0.18 - p * 0.12 + tweed(xx, y);
          let c = pick(FOREST, lit, xx, y, 0.46);
          if (y > hemY - 5.0) c = u < 0.2 ? FOREST[7] : FOREST[5];
          if (y > hemY - 2.5 && (Math.floor(dx + 80) % 6 < 4)) c = pick(GOLD, 0.62 - u * 0.22, xx, y, 0.3);
          put(xx, y, c);
        }
      }
    }, K_OUT, 2);

    // Cozy arched ranger hood with deep emerald-black interior
    layer(() => {
      for (let y = 18; y <= 63; y++) {
        const p = (y - 18) / 45;
        const hx = cx - 10 * (1 - p) + Math.sin(a * 2) * (1 - p) * 2.2;
        const hw = 9.8 + Math.pow(p, 0.72) * 25.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          const xx = Math.round(hx + dx);
          let lit = 0.64 - u * 0.28 - p * 0.15 + tweed(xx, y);
          if (u < -0.52) lit += 0.22;
          put(xx, y, pick(FOREST, lit, xx, y, 0.46));
        }
      }
      // Deep hooded front cowl rim
      disc(cx, 45, 27.6, 23.0, (x, y, u, v) => {
        const lit = 0.66 - u * 0.3 - v * 0.28 + tweed(x, y);
        return pick(FOREST, lit, x, y, 0.45);
      });
      // Stitched mossy highlight trim arching around opening
      for (let ang = Math.PI * 0.72; ang <= Math.PI * 2.28; ang += 0.04) {
        const rx = cx + Math.cos(ang) * 23.4;
        const ry = 46.5 + Math.sin(ang) * 19.2;
        disc(rx, ry, 1.4, 1.4, Math.cos(ang) < 0.2 ? FOREST[7] : FOREST[5]);
      }
      // Deep shadowed hood cavity
      disc(cx, 48.5, 18.2, 16.4, (x, y, u, v) => (v < -0.1 ? VOID[0] : VOID[1]));
      disc(cx, 50.0, 12.6, 10.6, VOID[0]);
    }, K_OUT, 2);

    // Braided brown leather collar cords & embossed golden oak-leaf brooch
    const bx = cx, by = 65;
    layer(() => {
      for (let k = 0; k < 14; k++) {
        const p = k / 13;
        const c = k % 3 === 0 ? STRAP[2] : k % 3 === 1 ? STRAP[1] : STRAP[0];
        disc(bx - 13 + p * 8, by - 3 + p * 3, 1.8, 1.6, c);
        disc(bx + 13 - p * 8, by - 3 + p * 3, 1.8, 1.6, c);
      }
      // Sculpted embossed golden leaf brooch
      for (let dy = -8; dy <= 10; dy++) {
        const p = (dy + 8) / 18;
        const lobe = 1 + Math.sin(p * Math.PI * 4) * 0.14;
        const hw = Math.sin(p * Math.PI) * 10.6 * lobe;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          let c;
          if (Math.abs(dx) < 1.1) c = dy < 2 ? GOLD[4] : GOLD[3];
          else if (Math.abs(Math.abs(dx) - (dy + 6) * 0.6) < 0.9 && (dy % 5 === 0)) c = GOLD[1];
          else if (dx < 0) c = pick(GOLD, 0.78 - (dy + 8) * 0.025, bx + dx, by + dy, 0.28);
          else c = pick(GOLD, 0.36 - (dy + 8) * 0.02, bx + dx, by + dy, 0.28);
          put(bx + dx, by + dy, c);
        }
      }
      // Leaf stem & bright periodic glint
      put(bx, by - 9, GOLD[2]); put(bx, by - 10, GOLD[3]); put(bx + 1, by - 10, GOLD[1]);
      const gl = t % 24;
      if (gl >= 6 && gl <= 11) {
        const r = gl === 8 || gl === 9 ? 4 : 2;
        put(bx - 3, by - 2, GOLD[4]);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? GOLD[3] : GOLD[4];
          put(bx - 3 + k, by - 2, c); put(bx - 3 - k, by - 2, c);
          put(bx - 3, by - 2 + k, c); put(bx - 3, by - 2 - k, c);
        }
      }
    }, K_OUT, 2);

    // Floating forest leaves & golden pollen motes drifting past
    const p1 = t / 48;
    const lx1 = Math.round(28 + p1 * 104 + Math.sin(p1 * Math.PI * 2) * 8);
    const ly1 = Math.round(48 + Math.sin(p1 * Math.PI * 4) * 10 + p1 * 42);
    if (lx1 > 14 && lx1 < DIM - 14 && ly1 > 14 && ly1 < DIM - 14) {
      disc(lx1, ly1, 3.0, 1.8, (x, y, u) => (u < 0 ? FOREST[7] : FOREST[5]));
      put(lx1 + 3, ly1, FOREST[3]);
    }
    const p2 = ((t + 24) % 48) / 48;
    const lx2 = Math.round(130 - p2 * 26);
    const ly2 = Math.round(36 + p2 * 84);
    if (t % 3 !== 0 && lx2 > 14 && lx2 < DIM - 14 && ly2 > 14 && ly2 < DIM - 14) {
      put(lx2, ly2, GOLD[4]); put(lx2 + 1, ly2, GOLD[3]);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_hooded_cloak_green_hi;
},
function(){
const equip_winged_boots_hi = (() => {
  // 羽根の靴 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1f213b");
  const WHITE = [col("#6e7ea3"), col("#8b9cc0"), col("#aab9d6"), col("#cad5eb"), col("#e3eaf7"), col("#f5f8ff"), col("#ffffff")];
  const SKY = [col("#3c70ad"), col("#68a6e3"), col("#b3dcff")];
  const GOLD = [col("#613b12"), col("#a36b1d"), col("#e0a62f"), col("#ffdb66"), col("#fff6c4")];
  const SOLE = [col("#3b2315"), col("#613d25"), col("#8f5f3b"), col("#ba8558")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.38) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }

  function drawWing(ax, ay, flap, scale, bright) {
    layer(() => {
      const feathers = [
        [49, -34, 10.2, 0.0],
        [42, -15, 9.2, 0.24],
        [33, 2, 8.2, 0.44],
        [22, 16, 6.8, 0.64]
      ];
      for (let i = feathers.length - 1; i >= 0; i--) {
        const [dx, dy, r0, lag] = feathers[i];
        const fl = Math.sin(flap - lag) * 18.0 * scale;
        const ex = ax - dx * scale;
        const ey = ay + dy * scale + fl;
        for (let k = 0; k <= 30; k++) {
          const p = k / 30;
          const fx = ax + (ex - ax) * p;
          const fy = ay + (ey - ay) * p - Math.sin(p * Math.PI) * 5.2;
          const rr = r0 * scale * (0.95 - p * 0.48);
          disc(fx, fy, rr, rr * 0.76, (x, y, u, v) => {
            const barb = Math.sin(k * 0.9 + v * 2.5) * 0.06;
            if (v > 0.36) return bright ? SKY[1] : WHITE[0];
            if (v > 0.06) return pick(WHITE, (bright ? 0.62 : 0.38) + barb, x, y, 0.32);
            return bright ? WHITE[6] : WHITE[4];
          });
        }
      }
      // Sculpted gold mount clasp attaching wing to boot ankle
      disc(ax, ay + 2, 6.2 * scale, 6.2 * scale, (x, y, u, v) => pick(GOLD, 0.65 - u * 0.32 - v * 0.36, x, y, 0.3));
      disc(ax - 1.5 * scale, ay + 0.5 * scale, 2.0 * scale, 2.0 * scale, GOLD[4]);
    }, K_OUT, 2);
  }

  function drawBoot(bx, by, scale, dim) {
    const shade = (val) => (dim ? val - 0.22 : val);
    layer(() => {
      // Supple white leather shaft with grain micro-texture
      const h = Math.round(58 * scale);
      for (let y = 0; y <= h; y++) {
        const p = y / h;
        const w0 = -19 * scale - p * 1.2;
        const w1 = 17 * scale - p * 2.8;
        for (let x = Math.floor(w0); x <= Math.ceil(w1); x++) {
          const u = (x - (w0 + w1) * 0.5) / ((w1 - w0) * 0.5);
          const grain = (hash(x + Math.round(bx), y + Math.round(by)) - 0.5) * 0.05;
          let c = pick(WHITE, shade(0.76 - u * 0.42 + grain), bx + x, by + y, 0.4);
          // Front stitched seam & criss-cross brass eyelet lacing
          if (x > 5 * scale && x < 14 * scale && Math.abs((y % Math.round(10 * scale)) - 2 * scale) < 1.2) {
            c = GOLD[2];
          }
          if (Math.abs(x - 5 * scale) < 1.0 && (y % 4 !== 0)) c = WHITE[1];
          put(bx + x, by + y, c);
        }
      }
      // Sculpted rounded toe box extending rightward
      disc(bx + 24 * scale, by + 56 * scale, 29.5 * scale, 17.2 * scale, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = shade(0.24 + 0.78 * Math.max(0, -0.4 * u - 0.55 * v + 0.68 * z));
        return pick(WHITE, lit, x, y, 0.4);
      });
      disc(bx + 18 * scale, by + 48 * scale, 9.5 * scale, 4.2 * scale, dim ? WHITE[5] : WHITE[6]);
      // Rounded heel counter
      disc(bx - 10.5 * scale, by + 59 * scale, 13.0 * scale, 12.0 * scale, (x, y, u, v) => pick(WHITE, shade(0.45 - v * 0.35), x, y, 0.38));

      // Stacked brown leather outsole & beveled heel with gold welt line
      for (let x = Math.round(-23 * scale); x <= Math.round(52 * scale); x++) {
        const heel = x < 0 ? 4.0 * scale : 0;
        const sy = Math.round(by + 65 * scale);
        for (let dy = 0; dy <= Math.round(7.4 * scale + heel); dy++) {
          let c = SOLE[0];
          if (dy <= 1) c = x < 0 ? GOLD[3] : GOLD[2];
          else if (dy <= 3) c = SOLE[3];
          else if (dy <= 5) c = SOLE[1];
          put(bx + x, sy + dy, c);
        }
      }

      // Folded ankle cuff collar with gilded trim braid & buckled strap
      disc(bx, by + 2.5 * scale, 23.5 * scale, 10.5 * scale, (x, y, u, v) => pick(WHITE, shade(0.76 - u * 0.35 - v * 0.25), x, y, 0.38));
      for (let x = Math.round(-22 * scale); x <= Math.round(20 * scale); x++) {
        put(bx + x, Math.round(by + 12 * scale), x < 0 ? GOLD[4] : GOLD[2]);
        put(bx + x, Math.round(by + 13.5 * scale), x < 0 ? GOLD[3] : GOLD[1]);
        put(bx + x, Math.round(by + 15 * scale), GOLD[0]);
      }
      // Mid-calf buckled strap
      for (let x = Math.round(-19 * scale); x <= Math.round(17 * scale); x++) {
        put(bx + x, Math.round(by + 38 * scale), x < 0 ? GOLD[3] : GOLD[1]);
        put(bx + x, Math.round(by + 39.5 * scale), GOLD[0]);
      }
      disc(bx + 2.5 * scale, by + 39 * scale, 4.0 * scale, 3.8 * scale, (x, y, u, v) => (Math.hypot(u, v) < 0.45 ? WHITE[1] : GOLD[4]));
      // Inner top boot cavity
      disc(bx, by - 1.0 * scale, 16.5 * scale, 5.2 * scale, K_OUT);
    }, K_OUT, 2);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 5.2);
    const flap = a * 4;

    // Back boot slightly smaller & tucked upper-left for 3/4 depth
    drawWing(60, 54 + bob, flap + 0.52, 0.72, false);
    drawBoot(70, 31 + bob, 0.80, true);

    // Front hero winged boot
    drawBoot(86, 62 + bob, 0.96, false);
    drawWing(72, 86 + bob, flap, 0.96, true);

    // Airy sky-blue wind speed streaks drifting beneath flying boots
    const w1 = (t % 24) / 24;
    if (w1 < 0.72) {
      const sx = Math.round(68 - w1 * 28);
      for (let i = 0; i < 16; i++) {
        put(sx + i, 138, i < 8 ? SKY[2] : SKY[1]);
        if (i < 10) put(sx + i + 2, 139, SKY[0]);
      }
    }
    const w2 = ((t + 12) % 24) / 24;
    if (w2 < 0.72) {
      const sx = Math.round(112 - w2 * 24);
      for (let i = 0; i < 12; i++) {
        put(sx + i, 133, i < 6 ? SKY[2] : SKY[0]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_winged_boots_hi;
},
function(){
const equip_ruby_amulet_hi = (() => {
  // 紅玉のアミュレット 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#2b101d");
  const GOLD = [
    col("#54290d"), col("#854714"), col("#b86e1c"), col("#e09d26"),
    col("#f7c83e"), col("#ffe680"), col("#fff9cc")
  ];
  const RUBY = [
    col("#3d0514"), col("#630b22"), col("#91122e"), col("#c21d3b"),
    col("#ed344f"), col("#ff697a"), col("#ffa3ad"), col("#fff0f2")
  ];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.34) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const sway = Math.round(Math.sin(a) * 3.2);
    const cx = 82;

    // Articulated curved gold chain links arching overhead
    layer(() => {
      for (const s of [-1, 1]) {
        for (let i = 0; i <= 22; i++) {
          const p = i / 22;
          const x = cx + sway * (1 - p) + s * Math.sin(p * Math.PI) * 39.0;
          const y = 63 - Math.pow(p, 0.92) * 43.0;
          const horiz = (i % 2 === 0);
          disc(x, y, horiz ? 5.2 : 3.4, horiz ? 3.8 : 5.0, (px0, py0, u, v) => {
            const d = Math.hypot(u, v);
            if (horiz && d < 0.35) return K_OUT;
            return pick(GOLD, 0.62 - (u + v) * 0.38 + (horiz ? 0.1 : 0), px0, py0, 0.3);
          });
        }
      }
      // Top ornamental gold clasp
      disc(cx, 20, 6.8, 5.4, (x, y, u, v) => pick(GOLD, 0.68 - v * 0.42 - u * 0.2, x, y, 0.28));
      disc(cx - 1.5, 18.5, 2.2, 1.4, GOLD[6]);
    }, K_OUT, 2);

    // Swinging ornate baroque ruby pendant
    const px0 = cx + sway;
    const py0 = 99;
    layer(() => {
      // Gold bail ring connecting chain to pendant
      disc(px0, py0 - 37, 8.6, 9.2, (x, y, u, v) => pick(GOLD, 0.64 - (u + v) * 0.36, x, y, 0.3));
      disc(px0, py0 - 37, 3.6, 4.0, K_OUT);

      // Decorative baroque side filigree curls & teardrop finial
      for (const s of [-1, 1]) {
        disc(px0 + s * 35.0, py0 - 2, 7.6, 10.0, (x, y, u, v) => pick(GOLD, 0.56 - v * 0.35 - u * s * 0.25, x, y, 0.3));
        disc(px0 + s * 29.5, py0 - 20.5, 6.0, 6.0, (x, y, u, v) => pick(GOLD, 0.72 - u * 0.2 - v * 0.3, x, y, 0.3));
        disc(px0 + s * 29.0, py0 + 19.5, 5.8, 5.8, (x, y, u, v) => pick(GOLD, 0.42 - u * 0.2 - v * 0.3, x, y, 0.3));
      }
      disc(px0, py0 + 40.0, 7.6, 9.4, (x, y, u, v) => pick(GOLD, 0.52 - u * 0.35 - v * 0.25, x, y, 0.3));
      disc(px0, py0 + 38.8, 3.8, 4.8, (x, y, u, v) => (u < 0 && v < 0 ? RUBY[5] : RUBY[3]));

      // Scalloped antique gold oval bezel frame
      disc(px0, py0, 33.4, 36.8, (x, y, u, v) => {
        const ang = Math.atan2(v, u);
        const rim = 0.5 + 0.5 * Math.sin(ang * 12);
        const l = 0.54 - 0.38 * u - 0.46 * v + rim * 0.16;
        return pick(GOLD, l, x, y, 0.32);
      });
      // Recessed dark bezel ring
      disc(px0, py0, 25.8, 29.2, K_OUT);

      // Richly faceted pigeon-blood crimson oval ruby pulsing from within
      disc(px0, py0, 23.2, 26.6, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        // Flat octagonal central table facet
        const inTable = Math.abs(u) < 0.48 && Math.abs(v) < 0.48 && (Math.abs(u) + Math.abs(v)) < 0.78;
        if (inTable) {
          if (pulse > 0.6 && d < 0.34) return RUBY[6];
          if (pulse > 0.3 && u < 0.12 && v < 0.12) return RUBY[5];
          return u + v < -0.1 ? RUBY[4] : RUBY[3];
        }
        // Crisp 8 angled crown/pavilion cut facets
        const sector = Math.floor(((Math.atan2(v, u) + Math.PI) / (Math.PI * 2)) * 8);
        if (sector === 1 || sector === 2) return RUBY[5];
        if (sector === 0 || sector === 3) return pulse > 0.5 ? RUBY[4] : RUBY[3];
        if (sector === 4 || sector === 7) return RUBY[2];
        if (d > 0.80) return RUBY[0];
        return pulse > 0.65 ? RUBY[3] : RUBY[1];
      });

      // Tiny gold mounting prongs clutching ruby corners
      for (const [gx, gy] of [[-17, -19], [17, -19], [-17, 19], [17, 19]]) {
        disc(px0 + gx, py0 + gy, 3.0, 3.0, (x, y, u, v) => (u + v < 0 ? GOLD[6] : GOLD[2]));
      }

      // Crisp specular highlight reflections on table facet & inner ember bounce
      disc(px0 - 9.0, py0 - 11.5, 4.4, 2.8, RUBY[7]);
      disc(px0 - 11.5, py0 - 5.2, 2.2, 2.6, RUBY[6]);
      disc(px0 + 6.5, py0 + 16.5, 4.8, 2.6, pulse > 0.45 ? RUBY[5] : RUBY[4]);
    }, K_OUT, 2);

    // Subtle pulsing sparkles on ruby table & gold bezel
    const s1 = t % 24;
    if (s1 >= 4 && s1 <= 11) {
      const r = (s1 === 7 || s1 === 8) ? 7 : (s1 === 6 || s1 === 9) ? 5 : 3;
      glintStar(px0 - 10, py0 - 12, r, RUBY[7], RUBY[5]);
    }
    const s2 = (t + 14) % 24;
    if (s2 < 6) glintStar(px0 + 27, py0 + 7, s2 < 3 ? 5 : 3, GOLD[6], GOLD[4]);
    const s3 = (t + 20) % 32;
    if (s3 < 5) glintStar(55, 38, 3, GOLD[6], GOLD[4]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_ruby_amulet_hi;
},
function(){
const equip_iron_helmet_horn_hi = (() => {
  // 角付きの兜 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1c1721");
  const VOID = [col("#0d0a12"), col("#1c1524")];
  const STEEL = [
    col("#262e40"), col("#38435c"), col("#4e5d7d"), col("#68799c"),
    col("#8ba0c4"), col("#b4c7e3"), col("#dbe6f5"), col("#f5f8ff")
  ];
  const HORN = [
    col("#5c4636"), col("#7d624a"), col("#a38666"), col("#c9b08e"),
    col("#e6d8ba"), col("#f7f0db"), col("#fffcf2")
  ];
  const GOLD = [col("#573210"), col("#8f591c"), col("#cc9027"), col("#f2bd3a"), col("#ffe88a")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.38) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function drawHorn(side, cx, cy, sheenPos) {
    layer(() => {
      for (let k = 0; k <= 72; k++) {
        const p = k / 72;
        const hx = cx + side * (35 + Math.sin(p * Math.PI * 0.62) * 24 + (p > 0.65 ? -(p - 0.65) * 10 : 0));
        const hy = cy - 8.5 + Math.cos(p * Math.PI) * 11.5 - p * p * 40.0;
        const rr = 12.0 * (1 - p * 0.78) + 1.2;
        disc(hx, hy, rr, rr, (x, y, u, v) => {
          const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
          if (p > 0.45 && sheen < 4.8) return HORN[6];
          // Concentric bone growth ridges near base
          if (p < 0.56 && (k % 10 === 0 || k % 10 === 1) && v > -0.15) return HORN[0];
          const lit = 0.58 - 0.36 * v - 0.25 * (side * u) - (p > 0.85 ? 0.14 : 0);
          return pick(HORN, lit, x, y, 0.38);
        });
      }
      // Riveted brass collar socket joining horn to steel dome
      disc(cx + side * 36.5, cy + 1.2, 9.8, 13.0, (x, y, u, v) => pick(GOLD, 0.62 - u * side * 0.28 - v * 0.32, x, y, 0.3));
      disc(cx + side * 35.5, cy - 3.0, 2.0, 2.0, GOLD[4]);
    }, K_OUT, 2);
  }
  function rivet(x, y) {
    put(x - 1, y, GOLD[2]); put(x, y, GOLD[4]); put(x + 1, y, GOLD[1]);
    put(x, y - 1, GOLD[3]); put(x, y + 1, GOLD[0]);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 2.8);
    const cx = 82;
    const cy = 87 + bob;
    const sheenPos = -18 + ((t % 42) / 42) * 204;

    // Sweeping curved ivory bull horns
    drawHorn(-1, cx, cy, sheenPos);
    drawHorn(1, cx, cy, sheenPos);

    // Dark hollow shadowed interior beneath brow rim
    layer(() => {
      disc(cx, cy + 29, 39.5, 14.8, (x, y, u, v) => (v > 0.1 ? VOID[1] : VOID[0]));
    }, K_OUT, 2);

    // Heavy hammered iron dome helmet bowl
    layer(() => {
      disc(cx, cy + 5, 39.0, 39.0, (x, y, u, v) => {
        if (y > cy + 30) return 0;
        const sheen = Math.abs((x * 0.72 + y * 0.68) - sheenPos);
        if (sheen < 6.8 && sheenPos > 34) return sheen < 3.0 ? STEEL[7] : STEEL[6];
        const hammered = (hash(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.06;

        // Vertical central reinforcing steel ridge band
        if (Math.abs(u) < 0.14) {
          if (Math.abs(u) > 0.11) return STEEL[0];
          return u < 0 ? STEEL[6] : STEEL[3];
        }
        // Horizontal brow reinforcing steel rim
        if (y > cy + 12 && y <= cy + 29) {
          if (y === cy + 12 || y === cy + 13) return STEEL[0];
          if (y === cy + 14 || y === cy + 15) return STEEL[6];
          if (y >= cy + 25) return STEEL[0];
          return pick(STEEL, 0.48 - u * 0.25 + hammered, x, y, 0.35);
        }
        const z = Math.sqrt(Math.max(0.02, 1 - Math.min(0.98, u * u + v * v)));
        const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.52 * v + 0.68 * z) + hammered;
        return pick(STEEL, l, x, y, 0.4);
      });

      // Crisp specular highlight upper-left
      disc(cx - 20.5, cy - 11.0, 7.2, 4.6, (x, y, u, v) => (u * u + v * v < 0.45 ? STEEL[7] : STEEL[6]));
      disc(cx - 15.0, cy - 19.0, 3.2, 2.2, STEEL[7]);

      // Brass/gold riveted brow trim along bottom edge
      for (let dx = -38; dx <= 38; dx++) {
        const arc = Math.round((dx * dx) * 0.0045);
        const by = cy + 21 + arc;
        if (by <= cy + 31) {
          put(cx + dx, by, dx < 4 ? GOLD[4] : GOLD[2]);
          put(cx + dx, by + 1, dx < 4 ? GOLD[3] : GOLD[1]);
          put(cx + dx, by + 2, GOLD[0]);
        }
      }
      // Small brass rivets along brow & vertical crest
      const rivets = [[-29, 21], [-14, 19], [14, 19], [29, 21], [0, -17], [0, 0]];
      for (const [rx, ry] of rivets) rivet(cx + rx, cy + ry);

      // Crown finial boss spike
      disc(cx, cy - 37.5, 7.2, 5.2, (x, y, u) => (u < 0 ? STEEL[6] : STEEL[2]));
      put(cx - 1, cy - 40, STEEL[7]); put(cx, cy - 40, STEEL[7]);
    }, K_OUT, 2);

    // Sturdy vertical steel nasal guard descending from brow
    layer(() => {
      for (let y = cy + 17; y <= cy + 48; y++) {
        const p = (y - (cy + 17)) / 31;
        const hw = 6.2 + p * 2.2;
        for (let dx = -Math.floor(hw); dx <= Math.ceil(hw); dx++) {
          let c;
          if (y < cy + 22) c = dx < 0 ? GOLD[4] : GOLD[2];
          else if (y === cy + 48) c = STEEL[0];
          else c = pick(STEEL, 0.62 - (dx / hw) * 0.36, cx + dx, y, 0.32);
          put(cx + dx, y, c);
        }
      }
      for (let y = cy + 26; y <= cy + 34; y++) { put(cx - 2, y, STEEL[7]); put(cx - 1, y, STEEL[7]); }
    }, K_OUT, 2);

    // Side curved cheek-guard flaps peeking beneath brow
    for (const s of [-1, 1]) {
      layer(() => {
        for (let y = cy + 24; y <= cy + 41; y++) {
          const p = (y - (cy + 24)) / 17;
          const x0 = cx + s * (31 + p * 3.6);
          for (let dx = -5; dx <= 5; dx++) {
            put(x0 + dx, y, pick(STEEL, (s < 0 ? 0.56 : 0.32) - dx * 0.05, x0 + dx, y, 0.32));
          }
        }
      }, K_OUT, 2);
    }

    // Crisp glint on left horn tip synced with sheen
    if (t >= 26 && t <= 31) {
      const gx = 22, gy = 34 + bob;
      put(gx, gy, HORN[6]);
      for (let k = 1; k <= 3; k++) {
        put(gx + k, gy, HORN[5]); put(gx - k, gy, HORN[5]);
        put(gx, gy + k, HORN[5]); put(gx, gy - k, HORN[5]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_iron_helmet_horn_hi;
},
function(){
const equip_ninja_scarf_hi = (() => {
  // 赤い忍びマフラー 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#240c17");
  const VOID = col("#19060e");
  const RED = [
    col("#3d0816"), col("#5e0e21"), col("#85162a"), col("#b02032"),
    col("#d6313d"), col("#f0554f"), col("#ff8578"), col("#ffb5a6")
  ];
  const GOLD = [col("#8f5f19"), col("#cc9528"), col("#f5cc54")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.42) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function weave(x, y) {
    return (((x % 3 === 0) !== (y % 3 === 0)) ? -0.05 : 0.03) + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.06;
  }
  function drawTail(sx, sy, len, w0, w1, ySlope, amp, phase, phaseOff, dim) {
    layer(() => {
      const steps = Math.round(len * 2.2);
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const xx = sx + p * len;
        const wave = Math.sin(p * 6.5 - phase + phaseOff);
        const yy = sy + p * ySlope + wave * (3.0 + p * amp);
        const hw = w0 + (w1 - w0) * p;
        for (let dy = -hw; dy <= hw; dy += 0.45) {
          // Swallowtail V-notch carved out of trailing ribbon end
          if (p > 0.87 && Math.abs(dy) < hw * 0.46 * ((p - 0.87) / 0.13)) continue;
          const v = dy / (hw || 1);
          const slope = Math.cos(p * 6.5 - phase + phaseOff);
          const lit = 0.56 - v * 0.34 + slope * 0.24 - (dim ? 0.16 : 0) + weave(Math.round(xx), Math.round(yy + dy));
          let c = pick(RED, lit, xx, yy + dy, 0.42);
          // Woven dark fold shadow groove near lower edge
          if (Math.abs(v - 0.65) < 0.11 && p < 0.92) c = RED[0];
          // Crisp silk highlight thread near upper edge
          if (Math.abs(v + 0.66) < 0.12 && slope > -0.2 && !dim) c = RED[7];
          // Stitched gold shinobi border dashes along cloth hems
          if (Math.abs(v) > 0.78 && Math.floor(p * 28) % 3 === 0) {
            c = slope > 0.2 ? GOLD[2] : slope > -0.2 ? GOLD[1] : GOLD[0];
          }
          put(xx, yy + dy, c);
        }
      }
    }, K_OUT, 2);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const phase = a * 2;

    // Lower secondary billowing tail whipping right-down
    drawTail(61, 81, 80, 9.6, 5.8, 28, 9.4, phase, 1.35, true);

    // Main hero long crimson scarf tail whipping briskly rightward
    drawTail(61, 68, 84, 13.0, 8.6, 0, 10.6, phase, 0.25, false);

    // Back dark inner collar loop behind neck opening
    layer(() => {
      disc(48, 52, 28.5, 12.2, (x, y, u, v) => pick(RED, v > 0 ? 0.12 : 0.25 + weave(x, y), x, y, 0.4));
      disc(48, 54, 19.6, 6.8, VOID);
    }, K_OUT, 2);

    // Three chunky layered wrapped fabric coils forming neck collar
    const coils = [
      [48, 82, 28.6, 14.0, 0],
      [48, 69, 30.6, 13.0, 1],
      [48, 57, 27.6, 10.8, 2]
    ];
    for (const [cx, cy, rx, ry, k] of coils) {
      layer(() => {
        disc(cx, cy, rx, ry, (x, y, u, v) => {
          if (k === 2 && v < -0.24 && Math.abs(u) < 0.72) return VOID;
          const fold = Math.sin(u * 4.5 + k * 1.4) * 0.12;
          let lit = 0.56 - v * 0.36 - u * 0.16 + fold - (k === 0 ? 0.10 : 0) + weave(x, y);
          if (v < -0.45 && k < 2) lit = 0.12;
          if (k === 0 && v > 0.65 && (Math.abs(Math.floor(x)) % 8 < 3)) return GOLD[1];
          return pick(RED, lit, x, y, 0.44);
        });
        // Crisp diagonal fabric fold seams across middle wrapped coil
        if (k === 1) {
          for (let i = -18; i <= 14; i += 11) {
            for (let j = 0; j < 7; j++) {
              put(cx + i + j * 0.7, cy + 5 - j * 0.8, RED[0]);
              put(cx + i + j * 0.7 + 1, cy + 5 - j * 0.8, RED[1]);
              put(cx + i + j * 0.7 - 1, cy + 4 - j * 0.8, RED[6]);
            }
          }
        }
        // Hollow top neck opening
        if (k === 2) {
          disc(cx, cy - 2.5, 20.6, 6.4, VOID);
        }
      }, K_OUT, 2);
    }

    // Thick gathered cloth knot bursting out the side
    layer(() => {
      disc(69, 71, 11.4, 12.6, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = 0.18 + 0.78 * Math.max(0, -0.42 * u - 0.52 * v + 0.70 * z) + weave(x, y);
        return pick(RED, lit, x, y, 0.4);
      });
      // Gathered fabric crease lines pinching knot center
      for (let i = -4; i <= 4; i++) {
        put(69 + i, 73 - Math.abs(i) * 0.3, RED[0]);
        put(70 + i * 0.7, 68 + i * 0.6, RED[1]);
      }
      disc(65, 65, 3.0, 2.2, RED[7]);
    }, K_OUT, 2);

    // Crisp fast wind-speed streaks whisking past fluttering scarf
    const s1 = (t % 24) / 24;
    if (s1 < 0.68) {
      const sx = Math.round(104 + s1 * 34);
      for (let i = 0; i < 12; i++) {
        put(sx + i, 44, i < 5 ? RED[7] : RED[5]);
      }
    }
    const s2 = ((t + 12) % 24) / 24;
    if (s2 < 0.68) {
      const sx = Math.round(98 + s2 * 36);
      for (let i = 0; i < 10; i++) {
        put(sx + i, 108, i < 4 ? RED[6] : RED[4]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return equip_ninja_scarf_hi;
},
function(){
const tool_elixir_gold_hi = (() => {
  // 黄金の霊薬 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#211a2e");
  const CORK = [col("#4d2a14"), col("#734220"), col("#9e6130"), col("#c98849"), col("#e6ad6a")];
  const GOLD = [
    col("#6e360c"), col("#a35814"), col("#d4831b"), col("#f0ab24"),
    col("#ffd13b"), col("#ffeb85"), col("#ffffed")
  ];
  const GLASS = [col("#354d73"), col("#5678a3"), col("#80a6cc"), col("#b0d0ed"), col("#def0ff"), col("#ffffff")];
  const FEATH = [col("#7587ad"), col("#9eadcc"), col("#c7d3e8"), col("#e8effa"), col("#ffffff")];
  const CORD = [col("#611224"), col("#9e2236"), col("#d6424e"), col("#ff7a82")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.38) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function flaskHalfWidth(y) {
    if (y < 34 || y > 140) return -1;
    if (y <= 44) return 18.0 - (y - 34) * 0.55;
    if (y <= 60) return 12.5;
    if (y <= 111) {
      const p = (y - 60) / 51;
      return 12.5 + Math.sin(p * Math.PI * 0.65) * 25.5;
    }
    const p = (y - 111) / 29;
    return 35.8 * (1 - p * 0.28) * Math.sqrt(Math.max(0.08, 1 - Math.pow(p, 2.2) * 0.92));
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) { put(x, y, c1); return; }
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 82;

    // Decorative fluttering white angel wing feathers flanking flask neck
    for (const s of [-1, 1]) {
      const flutter = Math.sin(a * 2 + (s > 0 ? 0.4 : 0)) * 5.2;
      layer(() => {
        const layers = [
          [41, -17, 7.2],
          [34, -2, 6.4],
          [24, 10, 5.4]
        ];
        for (let i = layers.length - 1; i >= 0; i--) {
          const [dx, dy, r0] = layers[i];
          const ex = cx + s * (14 + dx);
          const ey = 60 + dy + flutter * (0.4 + i * 0.25);
          for (let k = 0; k <= 26; k++) {
            const p = k / 26;
            const fx = cx + s * 14 + (ex - (cx + s * 14)) * p;
            const fy = 62 + (ey - 62) * p;
            const rr = r0 * (1 - p * 0.46);
            disc(fx, fy, rr, rr * 0.72, (x, y, u, v) => {
              const barb = Math.sin(k * 0.9 + v * 2.2) * 0.05;
              if (v > 0.36) return FEATH[0];
              if (v > 0.04) return pick(FEATH, 0.56 + barb, x, y, 0.32);
              return p < 0.75 ? FEATH[4] : FEATH[3];
            });
          }
        }
      }, K_OUT, 2);
    }

    // Porous textured cork stopper
    layer(() => {
      for (let y = 17; y <= 37; y++) {
        const p = (y - 17) / 20;
        const hw = 13.0 - p * 2.6;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          const pore = hash(Math.floor((cx + dx) / 2), Math.floor(y / 2)) > 0.84 ? -0.26 : 0;
          const lit = (y < 20 ? 0.8 : 0.62) - u * 0.36 + pore;
          put(cx + dx, y, pick(CORK, lit, cx + dx, y, 0.42));
        }
      }
    }, K_OUT, 2);

    // Amphora glass flask filled with shimmering molten golden elixir
    const liqLevel = 81;
    layer(() => {
      for (let y = 34; y <= 140; y++) {
        const hw = flaskHalfWidth(y);
        if (hw < 0) continue;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = cx + dx;
          const u = dx / (hw || 1);
          const edgeDist = hw - Math.abs(dx);
          const wave = Math.sin(dx * 0.12 + a * 2) * 2.8;
          const inLiquid = (y > liqLevel + wave) && y < 136 && edgeDist > 4.0;

          if (inLiquid) {
            const depth = (y - (liqLevel + wave)) / 56;
            let c;
            if (y < liqLevel + wave + 5.6) {
              c = Math.abs(u) < 0.66 ? GOLD[6] : GOLD[5];
            } else {
              const swirl = Math.sin(dx * 0.1 + y * 0.08 - a) * 0.06;
              const l = 0.88 - depth * 0.34 - Math.abs(u) * 0.34 - (u > 0 ? 0.12 : 0) + swirl;
              c = pick(GOLD, l, x, y, 0.42);
              if (depth > 0.84 && Math.abs(u) > 0.3) c = GOLD[0];
            }
            // Rising bright sparkling elixir bubbles
            const b1y = 128 - ((t * 1.1) % 44);
            const b2y = 123 - (((t + 20) * 0.92) % 38);
            const b3y = 130 - (((t + 34) * 0.78) % 36);
            if (Math.hypot(dx + 10, y - b1y) < 3.4 ||
                Math.hypot(dx - 12, y - b2y) < 2.8 ||
                Math.hypot(dx - 2, y - b3y) < 2.1) {
              c = GOLD[6];
            }
            put(x, y, c);
          } else {
            let lit;
            if (edgeDist < 3.8) {
              lit = u < 0 ? 0.78 : (u > 0.78 && y > 68 ? 0.12 : 0.34);
            } else if (y <= 41) {
              lit = 0.86 - u * 0.25;
            } else if (y > 134) {
              lit = 0.38;
            } else {
              lit = 0.52 - u * 0.32;
            }
            put(x, y, pick(GLASS, lit, x, y, 0.36));
          }
        }
      }

      // Crisp curved double glass specular streak down left flank
      for (let y = 72; y <= 118; y++) {
        const hw = flaskHalfWidth(y);
        const sx = Math.round(cx - hw + 7.6);
        if (y >= 98 && y <= 102) continue;
        put(sx, y, GLASS[5]); put(sx + 1, y, GLASS[5]);
        if (y < 97) put(sx + 2, y, GLASS[4]);
      }
      // Glass neck highlight streak
      for (let y = 45; y <= 52; y++) { put(cx - 7, y, GLASS[5]); put(cx - 6, y, GLASS[5]); }
      // Warm golden caustic bounce rim on right lower curve
      for (let y = 108; y <= 125; y++) {
        const hw = flaskHalfWidth(y);
        put(Math.round(cx + hw - 6.0), y, GOLD[5]);
        put(Math.round(cx + hw - 5.0), y, GOLD[4]);
      }
      // Ornate gilded foot ring base
      for (let dx = -22; dx <= 22; dx++) {
        put(cx + dx, 136, dx < 4 ? GOLD[5] : GOLD[3]);
        put(cx + dx, 137, dx < 4 ? GOLD[4] : GOLD[2]);
        put(cx + dx, 138, GOLD[1]);
        put(cx + dx, 139, GOLD[0]);
      }
    }, K_OUT, 2);

    // Crimson & gold knotted neck cord + center ruby medallion tying wings
    layer(() => {
      for (let dx = -14; dx <= 14; dx++) {
        put(cx + dx, 57, dx < 0 ? CORD[3] : CORD[2]);
        put(cx + dx, 58, dx < 0 ? CORD[2] : CORD[1]);
        put(cx + dx, 59, CORD[1]);
        put(cx + dx, 60, CORD[0]);
      }
      disc(cx, 59.5, 6.8, 6.8, (x, y, u, v) => pick(GOLD, 0.66 - (u + v) * 0.35, x, y, 0.3));
      disc(cx, 59.5, 3.0, 3.0, (x, y, u, v) => (u < 0 && v < 0 ? CORD[3] : CORD[2]));
    }, K_OUT, 2);

    // Rising golden starlight sparkles dancing upward
    const sparks = [
      [43, 102, 0], [121, 92, 12], [53, 34, 24], [111, 32, 36]
    ];
    for (let i = 0; i < sparks.length; i++) {
      const [sx, sy, off] = sparks[i];
      const ph = ((t + off) % 24) / 24;
      const yy = Math.round(sy - ph * 19);
      if (yy < 12) continue;
      const r = ph < 0.2 ? 2 : ph < 0.45 ? 5 : ph < 0.7 ? 2 : 0;
      if (r > 0) glintStar(sx, yy, r, GOLD[6], GOLD[4]);
      else put(sx, yy, GOLD[5]);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return tool_elixir_gold_hi;
},
function(){
const tool_mana_crystal_hi = (() => {
  // 魔力結晶石 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#131838");
  const MANA = [
    col("#14265c"), col("#193d8a"), col("#225cb8"), col("#2e80de"),
    col("#47a8f5"), col("#78d0ff"), col("#b8edff"), col("#ebfbff"), col("#ffffff")
  ];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.36) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function poly(pts, fn) {
    let lo = DIM, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const x0 = pts[i][0], y0 = pts[i][1] - 0.01, x1 = pts[j][0], y1 = pts[j][1] - 0.01;
        if ((y0 > y) !== (y1 > y)) xs.push(x0 + (x1 - x0) * (y - y0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      put(x, y, c);
      if (w > 1) { put(x + 1, y, c); put(x, y + 1, c); }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
    if (r >= 5) {
      for (let k = 1; k <= Math.floor(r * 0.42); k++) {
        put(x + k, y + k, c2); put(x - k, y + k, c2);
        put(x + k, y - k, c2); put(x - k, y - k, c2);
      }
    }
  }
  function drawShard(sx, sy, sz, pulse) {
    layer(() => {
      poly([[sx, sy - sz * 1.4], [sx + sz, sy], [sx, sy + sz * 1.4], [sx - sz, sy]], (x, y) => {
        if (x < sx && y < sy) return pulse > 0.5 ? MANA[8] : MANA[6];
        if (x >= sx && y < sy) return MANA[5];
        if (x < sx) return MANA[4];
        return MANA[1];
      });
      seg(sx, sy - sz * 1.2, sx, sy + sz * 1.2, MANA[6], 1);
      seg(sx - sz * 0.8, sy, sx + sz * 0.8, sy, MANA[7], 1);
    }, K_OUT, 2);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 6.8);
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    const cx = 82;
    const cy = 82 + bob;

    // Orbiting satellite sapphire crystal shards
    const s1y = cy - 26 + Math.round(Math.sin(a + 1.2) * 10.5);
    const s2y = cy + 29 + Math.round(Math.cos(a + 0.5) * 9.5);
    drawShard(33, s1y, 10.0, pulse);
    drawShard(131, s2y, 8.6, 1 - pulse);

    // Main faceted octahedral blue mana crystal
    const top = [cx, cy - 55];
    const bot = [cx, cy + 55];
    const left = [cx - 38, cy];
    const right = [cx + 38, cy];
    const midL = [cx - 12, cy - 5];
    const midR = [cx + 14, cy + 5];

    layer(() => {
      // Facet 1: Brightest sunlit upper-left plane
      poly([top, midL, left], (x, y) => {
        const d = (y - top[1]) / 55;
        return pick(MANA, (pulse > 0.45 ? 0.96 : 0.88) - d * 0.24, x, y, 0.3);
      });
      // Facet 2: Luminous center-upper plane
      poly([top, midR, midL], (x, y) => {
        const d = (y - top[1]) / 60;
        const inner = Math.hypot(x - cx, y - cy) < 20 + pulse * 6 ? 0.16 : 0;
        return pick(MANA, 0.84 - d * 0.32 + inner, x, y, 0.32);
      });
      // Facet 3: Sky-blue upper-right plane
      poly([top, right, midR], (x, y) => {
        const d = (y - top[1]) / 55;
        return pick(MANA, 0.62 - d * 0.26, x, y, 0.32);
      });
      // Facet 4: Lower-left cobalt plane
      poly([left, midL, bot], (x, y) => {
        const d = (bot[1] - y) / 60;
        return pick(MANA, 0.24 + d * 0.36, x, y, 0.32);
      });
      // Facet 5: Lower center plane glowing from inner heart
      poly([midL, midR, bot], (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const core = d < 22 + pulse * 7 ? (1 - d / 29) * 0.36 : 0;
        return pick(MANA, 0.30 + core + (y < cy + 28 ? 0.12 : 0), x, y, 0.34);
      });
      // Facet 6: Deepest sapphire lower-right shadow face
      poly([midR, right, bot], (x, y) => {
        const d = (bot[1] - y) / 55;
        return pick(MANA, 0.06 + d * 0.28, x, y, 0.32);
      });

      // Internal refracted crystal cleavage lines
      seg(cx - 26, cy - 10, cx - 16, cy - 22, MANA[7], 1);
      seg(cx + 19, cy - 17, cx + 26, cy - 7, MANA[5], 1);
      seg(cx - 14, cy + 27, cx - 5, cy + 39, MANA[4], 1);
      seg(cx + 11, cy + 24, cx + 23, cy + 12, MANA[3], 1);

      // Razor-sharp gleaming facet edge ridges
      seg(top[0], top[1], midL[0], midL[1], MANA[8], 2);
      seg(left[0], left[1], midL[0], midL[1], MANA[6], 2);
      seg(midL[0], midL[1], midR[0], midR[1], pulse > 0.4 ? MANA[8] : MANA[6], 2);
      seg(top[0], top[1], midR[0], midR[1], MANA[5], 1);
      seg(midL[0], midL[1], bot[0], bot[1], MANA[5], 2);
      seg(midR[0], midR[1], bot[0], bot[1], MANA[3], 1);

      // Pulsing luminous heart diamond inside crystal center
      const coreR = pulse > 0.6 ? 8 : 5;
      glintStar(cx - 2, cy - 2, coreR, MANA[8], MANA[6]);
    }, K_OUT, 2);

    // Floating twinkling arcane sparkles around apex & flanks
    const sp1 = t % 24;
    if (sp1 < 8) glintStar(cx + 4, cy - 55, sp1 < 2 ? 3 : sp1 < 5 ? 7 : 4, MANA[8], MANA[6]);
    const sp2 = (t + 10) % 24;
    if (sp2 < 7) glintStar(45, 106 + bob, sp2 < 3 ? 5 : 3, MANA[8], MANA[5]);
    const sp3 = (t + 18) % 24;
    if (sp3 < 6) glintStar(120, 50 + bob, sp3 < 3 ? 5 : 3, MANA[8], MANA[6]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return tool_mana_crystal_hi;
},
function(){
const tool_iron_key_hi = (() => {
  // 古い鉄の鍵 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#1c1721");
  const IRON = [
    col("#26242c"), col("#383542"), col("#4c4a59"), col("#636273"),
    col("#7d7d8f"), col("#9da0b3"), col("#c3c7d6"), col("#e6eaf5")
  ];
  const RUST = [col("#47261a"), col("#6e3c23"), col("#96562e"), col("#bd7744")];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.4) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const ang = -Math.PI / 4 + Math.sin(a) * 0.06;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const cx = 82, cy = 82 + Math.round(Math.sin(a * 2) * 2.0);
    const sheenPos = -58 + ((t % 40) / 40) * 136;

    layer(() => {
      for (let y = 10; y <= 152; y++) {
        for (let x = 10; x <= 152; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;

          let hit = false;
          let zone = 0; // 1=bow, 2=collar, 3=shaft, 4=bit
          const bs = s + 38.5;
          const bd = Math.hypot(bs, w);

          // Ornate forged trefoil bow ring
          if (bd <= 29.4 && bd >= 15.2) { hit = true; zone = 1; }
          if (Math.hypot(bs + 27.0, w) <= 8.6) { hit = true; zone = 1; }
          if (Math.hypot(bs + 7.2, w - 26.5) <= 7.8) { hit = true; zone = 1; }
          if (Math.hypot(bs + 7.2, w + 26.5) <= 7.8) { hit = true; zone = 1; }
          if (bd < 14.5) hit = false;
          // Ornate inner fleur bar across bow opening
          if (bd < 17.5 && Math.abs(w) < 3.2 && bs > -17 && bs < 19) { hit = true; zone = 1; }
          if (bd < 17.5 && Math.abs(bs) < 3.0 && Math.abs(w) < 16) { hit = true; zone = 1; }

          // Ringed molding collar joining bow and shaft
          if (s >= -13.2 && s <= -2.4 && Math.abs(w) <= 12.0) { hit = true; zone = 2; }
          if (s >= -2.4 && s <= 4.8 && Math.abs(w) <= 9.2) { hit = true; zone = 2; }

          // Sturdy cylindrical iron shaft with rounded finial tip
          if (s >= -9.6 && s <= 66.0 && Math.abs(w) <= 7.0) { hit = true; zone = 3; }
          if (Math.hypot(s - 65.0, w) <= 8.2) { hit = true; zone = 3; }

          // Classic notched dungeon key bit / ward teeth
          if (s >= 32.4 && s <= 60.0 && w >= 4.8 && w <= 32.4) {
            hit = true; zone = 4;
            if (s >= 42.0 && s <= 49.4 && w >= 18.7) hit = false;
            if (s >= 37.9 && s <= 42.2 && w >= 12.0 && w <= 18.7) hit = false;
            if (s >= 51.6 && s <= 55.7 && w >= 14.4 && w <= 22.1) hit = false;
          }
          if (!hit) continue;

          // Hammered aged iron pitting & warm rust patina in crevices
          const pit = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.14;
          const h = Math.sin(x * 0.38 + y * 0.30) * Math.cos(x * 0.18 - y * 0.45);
          const rust = (zone === 1 && bd > 22.0 && h > 0.62) ||
                       (zone === 4 && w > 15.5 && h > 0.58) ||
                       (zone === 2 && s < -8.0 && h > 0.45);

          // Slow dull pewter metallic sheen sweeping along shaft
          const ds = Math.abs(s - sheenPos - w * 0.25);
          if (ds < 5.0) {
            put(x, y, ds < 2.2 ? IRON[7] : IRON[6]);
            continue;
          }

          if (rust) {
            put(x, y, pick(RUST, 0.55 - (w / 32) * 0.35 + pit, x, y, 0.45));
          } else if (zone === 1) {
            const bevel = -0.36 * (w / 28) - 0.30 * (bs / 28) + 0.58 + pit;
            const ringGroove = Math.abs(bd - 22.2) < 1.2 ? -0.22 : 0;
            put(x, y, pick(IRON, bevel + ringGroove, x, y, 0.42));
          } else if (zone === 2) {
            const groove = Math.abs(s + 7.6) < 1.5 || Math.abs(s + 2.4) < 1.2 ? -0.28 : 0;
            put(x, y, pick(IRON, 0.58 - (w / 12) * 0.44 + groove + pit, x, y, 0.38));
          } else if (zone === 3) {
            put(x, y, pick(IRON, 0.60 - (w / 7.2) * 0.46 + pit, x, y, 0.38));
          } else {
            let val = 0.48 - (s - 32) * 0.012 + (w > 27.5 && s < 42 ? 0.26 : 0) + pit;
            if (s < 36.2) val += 0.16;
            if (s > 55.2) val -= 0.18;
            put(x, y, pick(IRON, val, x, y, 0.42));
          }
        }
      }
    }, K_OUT, 2);

    // Subtle dull glint spark on key tip & bow highlight
    if (sheenPos > 38 && sheenPos < 62) {
      const gx = 115, gy = 34;
      put(gx, gy, IRON[7]);
      for (let k = 1; k <= 3; k++) {
        put(gx + k, gy, IRON[6]); put(gx - k, gy, IRON[6]);
        put(gx, gy + k, IRON[6]); put(gx, gy - k, IRON[6]);
      }
    }
    if (t >= 6 && t <= 12) {
      put(34, 106, IRON[7]);
      put(33, 106, IRON[6]); put(35, 106, IRON[6]);
      put(34, 105, IRON[6]); put(34, 107, IRON[6]);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return tool_iron_key_hi;
},
function(){
const tool_treasure_map_roll_hi = (() => {
  // 巻いた宝の地図 12fps・48コマ
  const DIM = 164;
  const cvs = document.createElement("canvas");
  cvs.width = DIM;
  cvs.height = DIM;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let dst = buf, xMin = DIM, yMin = DIM, xMax = 0, yMax = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K_OUT = col("#261717");
  const PARCH = [
    col("#5e391f"), col("#80502b"), col("#a8703c"), col("#cc995a"),
    col("#e6bf7e"), col("#f5deac"), col("#fff4d6")
  ];
  const RIB = [col("#450a18"), col("#6e1427"), col("#9e2135"), col("#cf3547"), col("#f05a5e"), col("#ff9691")];
  const GOLD = [col("#7d4f18"), col("#bd862b"), col("#ebd065")];
  const WAVE = col("#386b99");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let v = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, val, x, y, sp = 0.42) {
    const i = Math.floor(val * ramp.length + (bayer(x, y) - 0.5) * sp);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function put(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || iy < 4 || ix > DIM - 5 || iy > DIM - 5 || !c) return;
    dst[iy * DIM + ix] = c;
    if (ix < xMin) xMin = ix;
    if (ix > xMax) xMax = ix;
    if (iy < yMin) yMin = iy;
    if (iy > yMax) yMax = iy;
  }
  function layer(fn, edge = K_OUT, thick = 1) {
    dst = lyr; xMin = yMin = DIM; xMax = yMax = 0;
    fn();
    dst = buf;
    if (xMax < xMin) return;
    const x0 = Math.max(3, xMin - thick), y0 = Math.max(3, yMin - thick);
    const x1 = Math.min(DIM - 4, xMax + thick), y1 = Math.min(DIM - 4, yMax + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * DIM + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (!edge) continue;
        let hit = lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM];
        if (!hit && thick > 1) hit = lyr[i - 2] || lyr[i + 2] || lyr[i - DIM * 2] || lyr[i + DIM * 2];
        if (hit) buf[i] = edge;
      }
    }
    for (let y = yMin; y <= yMax; y++) lyr.fill(0, y * DIM + xMin, y * DIM + xMax + 1);
  }
  function disc(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function glintStar(x, y, r, c1, c2) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0) return;
    put(x, y, c1);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? c2 : c1;
      put(x + k, y, c); put(x - k, y, c);
      put(x, y + k, c); put(x, y - k, c);
    }
  }

  function renderFrame(t) {
    const a = (t / 48) * Math.PI * 2;
    const cx = 82, cy = 82;
    const ang = -Math.PI / 4 + 0.08;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const flutter = Math.sin(a * 2);
    const sheenPos = -58 + ((t % 40) / 40) * 126;

    // Slightly unrolled peeking treasure map flap showing ocean waves, trail & red X
    layer(() => {
      for (let s = -43; s <= 24; s += 0.48) {
        const p = (s + 43) / 67;
        const flapLen = 32.0 * Math.sin(p * Math.PI * 0.92) + 7.5 + flutter * 1.4;
        for (let w = 19; w <= 19 + flapLen; w += 0.48) {
          const xx = Math.round(cx + ux * s + vx * w);
          const yy = Math.round(cy + uy * s + vy * w);
          const fiber = (hash(xx, yy) - 0.5) * 0.08;
          let lit = 0.56 + (w - 22) * 0.008 + fiber;
          if (w < 25) lit -= 0.22;
          if (w > 19 + flapLen - 3.6) lit += 0.16;
          let c = pick(PARCH, lit, xx, yy, 0.4);
          // Miniature inked ocean wave ripples
          if (Math.abs(w - (31.0 + Math.sin(s * 0.35) * 1.8)) < 1.3 && s > -32 && s < -9 && (Math.floor(s) % 7 < 5)) {
            c = WAVE;
          }
          // Dashed crimson treasure path leading to the mark
          if (Math.abs(w - (35.0 + Math.sin(s * 0.12) * 3.4)) < 1.3 && s > -19 && s < 6 && (Math.floor(s + 40) % 9 < 5)) {
            c = RIB[3];
          }
          // Iconic bold red X treasure mark
          const xs = s - 9.5, xw = w - 36.0;
          if (Math.abs(xs) <= 5.4 && Math.abs(xw) <= 5.4 && (Math.abs(xs - xw) < 1.7 || Math.abs(xs + xw) < 1.7)) {
            c = Math.abs(xs - xw) < 0.7 ? RIB[4] : RIB[2];
          }
          put(xx, yy, c);
        }
      }
    }, K_OUT, 2);

    // Cylindrical rolled weathered sheepskin parchment scroll
    layer(() => {
      for (let y = 12; y <= 152; y++) {
        for (let x = 12; x <= 152; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (s < -56.5 || s > 56.5 || Math.abs(w) > 24.5) continue;
          // Small aged notch tear on parchment edge
          if (s > -34 && s < -29 && w > 19.6) continue;

          const ds = Math.abs(s - sheenPos + w * 0.4);
          if (ds < 5.0 && Math.abs(s) > 10.8) {
            put(x, y, PARCH[6]);
            continue;
          }
          const fiber = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.10;
          const blotch = Math.sin(s * 0.25 + w * 0.35) * Math.cos(s * 0.12 - w * 0.5) * 0.08;
          let lit = 0.50 - 0.54 * (w / 24.5) + fiber + blotch;
          if (Math.abs(s) > 52.5) lit = w < 0 ? 0.26 : 0.10;
          put(x, y, pick(PARCH, lit, x, y, 0.44));
        }
      }

      // Curled concentric spiral parchment openings at both ends
      for (const endS of [-55.0, 55.0]) {
        const ex = cx + ux * endS;
        const ey = cy + uy * endS;
        disc(ex, ey, 16.0, 23.6, (x, y) => {
          const dx = x - ex, dy = y - ey;
          const ls = dx * ux + dy * uy;
          const lw = dx * vx + dy * vy;
          const d = Math.hypot(ls / 12.0, lw / 22.8);
          if (d > 1.0) return 0;
          if (endS > 0) {
            const ang2 = Math.atan2(lw, ls * 1.6);
            const sp = (d * 2.9 + ang2 / (Math.PI * 2) + 4) % 1;
            if (d < 0.20) return K_OUT;
            if (sp < 0.22 && d < 0.92) return PARCH[0];
            return pick(PARCH, lw < -3 ? 0.84 : 0.62, x, y, 0.36);
          }
          return pick(PARCH, lw < -3 ? 0.72 : 0.24, x, y, 0.36);
        });
      }
    }, K_OUT, 2);

    // Snug gold-trimmed crimson silk ribbon band wrapped around center
    layer(() => {
      for (let y = 38; y <= 126; y++) {
        for (let x = 38; x <= 126; x++) {
          const dx = x - cx, dy = y - cy;
          const s = dx * ux + dy * uy;
          const w = dx * vx + dy * vy;
          if (Math.abs(s) > 10.2 || Math.abs(w) > 27.4) continue;
          if (Math.abs(s) > 7.6) {
            put(x, y, pick(GOLD, 0.62 - (w / 28) * 0.42, x, y, 0.3));
          } else {
            put(x, y, pick(RIB, 0.56 - (w / 28) * 0.46, x, y, 0.38));
          }
        }
      }
    }, K_OUT, 2);

    // Plump crimson silk bow & fluttering sea-breeze tails
    const bx = cx + vx * -18.0, by = cy + vy * -18.0;
    layer(() => {
      // Fluttering tail 1 (draping left-up)
      for (let k = 0; k <= 40; k++) {
        const p = k / 40;
        const tx = bx - 5 - p * 29 + Math.sin(p * 4.5 - a * 2) * (p * 7.6);
        const ty = by - 5 - p * 18 + Math.cos(p * 3.8 - a * 2) * (p * 5.2);
        const hw = 4.5 + p * 1.9;
        disc(tx, ty, hw, hw * 0.72, (x, y, u, v) => (Math.abs(v) > 0.72 ? GOLD[1] : pick(RIB, 0.54 - v * 0.38, x, y, 0.36)));
      }
      // Fluttering tail 2 (draping right-up)
      for (let k = 0; k <= 36; k++) {
        const p = k / 36;
        const tx = bx + 7 + p * 26 + Math.cos(p * 4.2 - a * 2) * (p * 6.2);
        const ty = by - 7 - p * 21 + Math.sin(p * 3.5 - a * 2) * (p * 4.8);
        const hw = 4.3 + p * 1.5;
        disc(tx, ty, hw, hw * 0.72, (x, y, u, v) => (Math.abs(v) > 0.72 ? GOLD[1] : pick(RIB, 0.48 - v * 0.38, x, y, 0.36)));
      }
      // Two sculpted plump silk bow loops
      disc(bx - 13.0, by - 6.0, 11.2, 7.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.34) return RIB[0];
        return pick(RIB, 0.60 - v * 0.38 - u * 0.14, x, y, 0.36);
      });
      disc(bx + 13.0, by - 6.0, 11.2, 7.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.34) return RIB[0];
        return pick(RIB, 0.52 - v * 0.38 - u * 0.14, x, y, 0.36);
      });
      // Center silk knot button
      disc(bx, by - 3.6, 6.8, 6.6, (x, y, u, v) => pick(RIB, 0.58 - (u + v) * 0.38, x, y, 0.34));
      disc(bx - 2.0, by - 5.2, 1.8, 1.4, RIB[5]);
    }, K_OUT, 2);

    // Warm golden sparkle glints on X mark & upper parchment corner
    const sp1 = (t + 6) % 24;
    if (sp1 < 7) glintStar(106, 110, sp1 < 3 ? 5 : 3, PARCH[6], GOLD[2]);
    const sp2 = (t + 16) % 24;
    if (sp2 < 6) glintStar(116, 41, sp2 < 3 ? 4 : 2, PARCH[6], PARCH[5]);
  }

  return function(frame = 0) {
    buf.fill(0);
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    renderFrame(t);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return tool_treasure_map_roll_hi;
}
]);
