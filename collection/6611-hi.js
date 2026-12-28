window.pixelBatch("6611-hi",[
function(){
const quilted_down_mitten_hi = (() => {
  // もこもこキルトの赤い手袋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const RED = R("#380a16", "#5e111e", "#871825", "#ad212c", "#cf2e35", "#e84a49", "#f87266", "#ffa694");
  const FUR = R("#7c7a8d", "#a3a0b2", "#c9c5d4", "#e3e0ea", "#f3f1f6", "#ffffff");
  const CORD = R("#221218", "#42212c", "#663646");
  const SNOW = R("#78bfe6", "#b2e2fa", "#e8f8ff", "#ffffff");
  const OUT_L = hex("#5b1925");
  const OUT_D = hex("#2d0d1a");

  // Paint one quilted down mitten into a target buffer with thumb facing inward!
  function paintMitten(buf, occ, cx, cy, angle, thumbSide, isFront) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const localBuf = new Uint32Array(N * N);
    const localOcc = new Uint8Array(N * N);

    for (let y = 26; y <= 140; y++) {
      for (let x = 18; x <= 146; x++) {
        const dx = x - cx, dy = y - cy;
        // rotate into mitten local coordinates (lx right, ly down; palm top at -32, cuff at +30)
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;

        // 1) Main padded mitten body (rounded dome top tapering down slightly to cuff)
        let inBody = false;
        let bDist = 99;
        if (ly >= -34 && ly <= 22) {
          const hw = ly < -6
            ? 23 * Math.sqrt(Math.max(0, 1 - Math.pow((ly + 6) / 28, 2)))
            : 23 - ((ly + 6) / 28) * 3.5;
          if (Math.abs(lx) <= hw) {
            inBody = true;
            bDist = hw - Math.abs(lx);
          }
        }
        // 2) Puffy side thumb angled outward toward thumbSide
        const tx = (lx - thumbSide * 20) * 0.85 - (ly - 4) * thumbSide * 0.52;
        const ty = (lx - thumbSide * 20) * thumbSide * 0.52 + (ly - 4) * 0.85;
        const inThumb = Math.hypot(tx / 9.2, ty / 15.5) <= 1.0;

        if (inBody || inThumb) {
          const i = y * N + x;
          // Pillow height from horizontal edge & vertical curve
          const u = lx / 24, v = (ly + 6) / 30;
          const bodyZ = Math.sqrt(Math.max(0, 1 - clamp(u * u * 0.85 + v * v * 0.35, 0, 1)));
          // Diamond-quilt stitched baffle grid!
          const q1 = (lx + ly) * 0.082;
          const q2 = (lx - ly) * 0.082;
          const f1 = Math.sin(q1 * Math.PI);
          const f2 = Math.sin(q2 * Math.PI);
          const puff = Math.abs(f1 * f2); // 0 at quilt stitches, 1 at puffed cell center!
          const isSeam = inBody && !inThumb && (Math.abs(f1) < 0.14 || Math.abs(f2) < 0.14);
          let lum = 0.24 + 0.52 * bodyZ - (u * 0.20) - (ly > 0 ? 0.12 : -0.14);
          if (isFront) lum += 0.08; else lum -= 0.08;
          if (inThumb) {
            const tz = Math.sqrt(Math.max(0, 1 - (tx / 9.2) ** 2 - (ty / 15.5) ** 2));
            lum = 0.28 + 0.58 * tz - (lx * 0.01) + (ly < 2 ? 0.10 : -0.06);
          } else {
            lum += (puff - 0.35) * 0.34;
            if (isSeam) lum = 0.12 + bodyZ * 0.14;
            // satin highlight crest on sunlit upper-left diamond pillows
            if (!isSeam && puff > 0.72 && ly < 8 && lx < 10) lum += 0.14;
          }
          localBuf[i] = pick(RED, lum, x, y, 0.20);
          localOcc[i] = 1;
        }

        // 3) Fluffy white shearling fleece cuff wrapping wrist bottom!
        if (ly >= 15 && ly <= 36) {
          const bump = Math.sin(lx * 0.55) * 2.2 + smoothNoise(lx * 0.35, ly * 0.35) * 2.5;
          const cw = 23 + Math.sin(((ly - 15) / 21) * Math.PI) * 3.5;
          if (Math.abs(lx) <= cw + (bump - 1.2) && ly >= 15 + bump * 0.4 && ly <= 36 + (bump - 1.5) * 0.7) {
            const i = y * N + x;
            const u = lx / cw, v = (ly - 25) / 11;
            const wool = smoothNoise(lx * 0.48 + 3, ly * 0.48 - 2);
            const curl = Math.sin(lx * 0.75 + wool * 4.5) * 0.14;
            let lum = 0.52 + (1 - Math.abs(v)) * 0.26 - u * 0.20 - v * 0.22 + curl + (wool - 0.5) * 0.24;
            if (ly < 19) lum -= 0.12;
            localBuf[i] = pick(FUR, lum, x, y, 0.34);
            localOcc[i] = 2;
          }
        }
      }
    }

    // Apply selective outline around this mitten before compositing so overlap pops cleanly!
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (localOcc[i]) {
          buf[i] = localBuf[i];
          occ[i] = localOcc[i];
          continue;
        }
        if (localOcc[i - 1] || localOcc[i + 1] || localOcc[i - N] || localOcc[i + N]) {
          buf[i] = y < 56 && x < 105 ? OUT_L : OUT_D;
          occ[i] = 3;
        }
      }
    }
  }

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  // Dark knitted cord loop connecting wrists gently below cuffs
  for (let x = 58; x <= 106; x++) {
    const u = (x - 82) / 24;
    const cy = Math.round(123 + (1 - u * u) * 16);
    for (let dy = -2; dy <= 2; dy++) {
      const braid = (x + dy) % 3 === 0 ? CORD[2] : dy > 0 ? CORD[0] : CORD[1];
      base[(cy + dy) * N + x] = braid;
      occ[(cy + dy) * N + x] = 3;
    }
  }

  // Paint back left mitten first, then overlapping front right mitten!
  paintMitten(base, occ, 58, 84, -0.22, 1, false);
  paintMitten(base, occ, 106, 86, 0.22, -1, true);

  // Crisp delicate 6-point snowflake crystal helper
  function drawSnowflake(cx, cy, rad) {
    const r = Math.round(rad);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (x0 < 8 || x0 > N - 9 || y0 < 8 || y0 > N - 9 || r < 2) return;
    // arms + tiny chevron branches
    const pts = [];
    for (let k = 0; k < 6; k++) {
      const a = k * (Math.PI / 3) - Math.PI / 2;
      for (let d = 0; d <= r; d++) {
        pts.push([Math.round(x0 + Math.cos(a) * d), Math.round(y0 + Math.sin(a) * d), d / r]);
      }
      if (r >= 5) {
        const bx = x0 + Math.cos(a) * r * 0.6;
        const by = y0 + Math.sin(a) * r * 0.6;
        for (const da of [-0.65, 0.65]) {
          for (let d = 1; d <= Math.floor(r * 0.38); d++) {
            pts.push([Math.round(bx + Math.cos(a + da) * d), Math.round(by + Math.sin(a + da) * d), 0.7]);
          }
        }
      }
    }
    for (const [px, py] of pts) {
      if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (!out[(py + oy) * N + (px + ox)]) out[(py + oy) * N + (px + ox)] = SNOW[0];
      }
    }
    for (const [px, py, f] of pts) {
      if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
      out[py * N + px] = f < 0.35 ? SNOW[3] : f < 0.72 ? SNOW[2] : SNOW[1];
    }
  }

  const FLAKES = [
    [34, 34, 7.5, 0.0],
    [131, 40, 7.0, 0.38],
    [28, 106, 6.0, 0.65],
    [135, 100, 7.5, 0.22],
    [82, 30, 5.2, 0.80]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const bob = Math.round(Math.sin(p * Math.PI * 2) * 1.8);

    out.fill(0);
    for (let y = 18; y < 148; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 16; x < 148; x++) {
        const c = base[sr + x];
        if (c) out[dr + x] = c;
      }
    }

    // Gentle drifting winter snowflake crystals
    for (const [fx, fy, fr, ph0] of FLAKES) {
      const ph = (p + ph0) % 1;
      const sx = fx + Math.sin(ph * Math.PI * 2) * 4.5;
      const sy = fy + (ph - 0.5) * 18;
      const tw = 0.65 + 0.35 * Math.sin(ph * Math.PI * 2);
      drawSnowflake(sx, sy, fr * tw);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quilted_down_mitten_hi;
},
function(){
const matcha_bamboo_whisk_cup_hi = (() => {
  // 泡立つ抹茶の黒い茶碗　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.34) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Matte-glazed charcoal-plum black raku pottery + vivid emerald matcha foam + golden bamboo whisk
  const RAKU = R("#14131b", "#201e2a", "#302d3c", "#444052", "#5d586c", "#7b768b", "#a39eb3");
  const CLAY = R("#3d2219", "#613825", "#8a5233", "#b07147");
  const MATCHA = R("#1a3e12", "#2c641b", "#489123", "#6db931", "#96dc48", "#c2f276", "#e6ffb0", "#f7ffdc");
  const BAMBOO = R("#4d3216", "#7a5324", "#ab7c36", "#d6aa54", "#f0cf7f", "#fff0ba");
  const STEAM = R("#c9d9d4", "#e4f0ec", "#f5fbf9", "#ffffff");
  const OUT_D = hex("#0f0e16");
  const OUT_B = hex("#452b13");

  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const cx = 76;

  // Foot ring (kōdai) at bottom of raku chawan revealing rustic unglazed warm clay
  for (let y = 130; y <= 142; y++) {
    const t = (y - 130) / 12;
    const hw = 30 - t * 2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const grain = (hash2(x, y) - 0.5) * 0.14;
      base[y * N + x] = pick(CLAY, 0.52 - u * 0.30 - t * 0.18 + grain, x, y, 0.24);
      occ[y * N + x] = 1;
    }
  }

  // Sculptural chunky black raku tea bowl (chawan) body (y: 54..132)
  for (let y = 54; y <= 132; y++) {
    const t = (y - 54) / 78;
    // slightly irregular hand-pinched wabi-sabi silhouette
    const wobble = Math.sin(t * Math.PI * 3) * 1.4;
    let hw = 52 + Math.sin(t * Math.PI * 0.72) * 5 - Math.pow(t, 2.3) * 22 + wobble;
    if (y < 66) hw -= (66 - y) * 0.16;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      // matte iron-glaze micro-dimples & subtle handmade clay pinch undulations!
      const dimple = smoothNoise(x * 0.16 + 2, y * 0.18 - 1);
      const rough = (hash2(x, y) - 0.5) * 0.06;
      let lum = 0.16 + 0.56 * Math.max(0, -0.45 * u + 0.70 * z) + (dimple - 0.5) * 0.20 + rough;
      // warm subtle terracotta kiln-kissed blush patch on lower right side!
      const isBlush = Math.hypot((x - (cx + 22)) / 18, (y - 104) / 14) < 1.0 && dimple > 0.45;
      // thick matte rim glaze specular catchlight lip around top opening
      const topLip = Math.hypot((x - cx) / 51, (y - 64) / 18.0);
      if (y < 82 && topLip > 0.88 && topLip <= 1.05) {
        lum = 0.55 - u * 0.28 + (y < 66 ? 0.16 : -0.10);
      }
      // skip deep interior oval where matcha foam will sit
      if (topLip < 0.88 && y > 48 && y < 80) continue;
      if (isBlush) {
        base[y * N + x] = pick(CLAY, lum * 0.85, x, y, 0.34);
      } else {
        base[y * N + x] = pick(RAKU, lum, x, y, 0.34);
      }
      occ[y * N + x] = 1;
    }
  }
  // Rear inside glazed wall rim curve above matcha surface
  for (let y = 47; y <= 66; y++) {
    for (let x = 28; x <= 124; x++) {
      const outer = Math.hypot((x - cx) / 51, (y - 64) / 18.0);
      const inner = Math.hypot((x - cx) / 44.5, (y - 65) / 13.8);
      if (outer <= 1.0 && inner >= 0.92 && y <= 65) {
        const u = (x - cx) / 51;
        const l = outer > 0.93 ? 0.72 - u * 0.22 : 0.22 - u * 0.14;
        base[y * N + x] = pick(RAKU, l, x, y, 0.28);
        occ[y * N + x] = 1;
      }
    }
  }

  // Visible split bamboo whisk (chasen) tines fanning clearly down over the rim into the green foam!
  const wx0 = 96, wy0 = 62, wx1 = 136, wy1 = 24;
  const wdx = wx1 - wx0, wdy = wy1 - wy0, wl = Math.hypot(wdx, wdy);
  const wux = wdx / wl, wuy = wdy / wl;
  const wpx = wuy, wpy = -wux;
  for (let y = 18; y <= 70; y++) {
    for (let x = 82; x <= 146; x++) {
      const vx = x - wx0, vy = y - wy0;
      const s = vx * wux + vy * wuy;
      const r = vx * wpx + vy * wpy;
      if (s < -4 || s > wl + 5) continue;
      let hw = 6.0;
      if (s < 18) hw = 11.2 - Math.pow((18 - s) / 22, 2) * 1.4;
      else if (s < 23) hw = 6.6;
      else if (s > wl - 3) hw = 7.2 * Math.sqrt(Math.max(0, 1 - Math.pow((s - (wl - 3)) / 8, 2)));
      else hw = 5.4 + ((s - 23) / (wl - 26)) * 1.6;
      if (Math.abs(r) > hw) continue;
      const nr = r / Math.max(1, hw);
      const z = Math.sqrt(Math.max(0, 1 - nr * nr));
      let lum = 0.30 + 0.56 * z + 0.28 * nr;
      if (s < 18) {
        const tine = Math.cos(nr * Math.PI * 5.0);
        if (tine < -0.18) continue;
        lum = 0.54 + 0.36 * z - (tine < 0.2 ? 0.26 : 0);
        base[y * N + x] = pick(BAMBOO, lum, x, y, 0.20);
        occ[y * N + x] = 2;
      } else if (s >= 18 && s <= 23) {
        base[y * N + x] = (Math.floor(s) % 2 === 0) ? hex("#251e22") : hex("#573a2c");
        occ[y * N + x] = 2;
      } else {
        base[y * N + x] = pick(BAMBOO, lum, x, y, 0.24);
        occ[y * N + x] = 2;
      }
    }
  }

  // Selective crisp outline
  const baseOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { baseOut[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        const isWhisk = occ[i - 1] === 2 || occ[i + 1] === 2 || occ[i - N] === 2 || occ[i + N] === 2;
        baseOut[i] = isWhisk ? OUT_B : OUT_D;
      }
    }
  }

  function steamWisp(bx, by, ph, amp) {
    const life = ph % 1;
    const sx = bx + Math.sin(life * Math.PI * 2.4 + amp) * 5.0;
    const sy = by - life * 28;
    const r = (1 - Math.abs(life - 0.35) * 1.4) * 3.0;
    if (r < 0.8 || sy < 10) return;
    for (let y = Math.floor(sy - r); y <= Math.ceil(sy + r); y++) {
      for (let x = Math.floor(sx - r); x <= Math.ceil(sx + r); x++) {
        if (x < 8 || x > N - 9 || y < 8 || y > N - 9) continue;
        const d = Math.hypot((x - sx) / r, (y - sy) / (r * 1.4));
        if (d < 0.9 && !out[y * N + x]) {
          out[y * N + x] = d < 0.45 ? STEAM[3] : d < 0.72 ? STEAM[2] : STEAM[0];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    out.set(baseOut);

    // Vivid emerald frothy matcha surface gently undulating with micro-bubbles!
    for (let y = 50; y <= 79; y++) {
      for (let x = 29; x <= 123; x++) {
        const rx = (x - cx) / 44.5, ry = (y - 64.5) / 13.8;
        const r = Math.hypot(rx, ry);
        if (r > 1.0) continue;
        const ang = Math.atan2(ry, rx);
        // subtle circular whisk swirl undulation
        const swirl = Math.sin(r * 7.5 - p * Math.PI * 2 + ang * 2) * 0.14;
        const froth = smoothNoise(x * 0.42 + Math.cos(p * Math.PI * 2) * 0.8, y * 0.52 + Math.sin(p * Math.PI * 2) * 0.5);
        const micro = hash2(x * 3, y * 3);
        let lum = 0.44 + (1 - r * 0.75) * 0.28 + swirl + (froth - 0.5) * 0.26;
        // Creamy pale-lime whisked foam crown concentrated toward center-front
        if (r < 0.62 && froth > 0.42) lum += 0.18;
        // tiny distinct aeration bubbles in matcha foam!
        if (micro > 0.92 && r < 0.88) lum = 0.94;
        else if (micro < 0.09 && r > 0.35) lum = 0.18; // deep jade tea peeking through foam
        if (r > 0.88) lum -= 0.24; // shaded bowl rim ring edge
        if (occ[y * N + x] === 2) continue; // keep bamboo whisk tines dipping over foam!
        out[y * N + x] = pick(MATCHA, lum, x, y, 0.30);
      }
    }

    // Slender curling hot steam wisps rising gently above warm matcha bowl
    steamWisp(58, 56, p * 2.0, 0.2);
    steamWisp(76, 52, p * 2.0 + 0.33, 2.0);
    steamWisp(93, 56, p * 2.0 + 0.66, 3.8);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_bamboo_whisk_cup_hi;
},
function(){
const clockwork_tin_duck_hi = (() => {
  // ねじ巻きブリキの黄色いアヒル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.30) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Glossy painted retro tinplate yellow + orange bill/feet + cerulean wing accent + brushed silver clockwork key
  const YELLOW = R("#5e2f0e", "#914d12", "#c47518", "#e8a11f", "#ffc636", "#ffdd54", "#ffefa0", "#fffbe0");
  const ORANGE = R("#541a10", "#8a2b14", "#c44519", "#ea6922", "#ff9642", "#ffc880");
  const BLUE = R("#1a3e6e", "#2d6cb0", "#55a4e3", "#9ad6ff");
  const METAL = R("#283344", "#4b5e76", "#7a90a8", "#aec0d2", "#d8e4ee", "#f4f8fc", "#ffffff");
  const EYE = R("#101018", "#222436", "#ffffff");
  const OUT_L = hex("#6b4010");
  const OUT_D = hex("#2e1810");
  const OUT_M = hex("#1f2b3d");

  // Pre-bake body + head + tail + painted wing + bill facing RIGHT
  const body = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  function duckSDF(x, y) {
    // Plump oval body centered (79, 95)
    const bd = (Math.hypot((x - 79) / 37, (y - 96) / 27) - 1) * 28;
    // Cute upturned tail tip at left-back
    const tl = (Math.hypot((x - 43) / 16, (y - 83) / 11) - 1) * 12;
    // Plump neck & round duck head top-right!
    const hd = (Math.hypot((x - 103) / 23.5, (y - 59) / 22.5) - 1) * 22;
    const nk = (Math.hypot((x - 96) / 15, (y - 78) / 15) - 1) * 15;
    return smin(smin(bd, tl, 8), smin(hd, nk, 10), 11);
  }

  for (let y = 30; y < 128; y++) {
    for (let x = 28; x < 146; x++) {
      const d = duckSDF(x, y);
      if (d <= 0) {
        const eps = 1.5;
        const gx = duckSDF(x + eps, y) - duckSDF(x - eps, y);
        const gy = duckSDF(x, y + eps) - duckSDF(x, y - eps);
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        const z = clamp(Math.sqrt(clamp(-d / 18, 0, 1)), 0, 1);
        let lum = 0.24 + 0.64 * Math.max(0, (-0.45 * nx - 0.58 * ny) * (1 - z * 0.55) + 0.72 * z);
        // Glossy warm tinplate lacquer sheen spot on top of head & upper back!
        if (Math.hypot((x - 95) / 7, (y - 47) / 4) < 1.0) lum = 0.94;
        if (Math.hypot((x - 68) / 12, (y - 79) / 4.5) < 1.0) lum += 0.14;
        // Subtle tinplate seam crimp running along side belly
        if (Math.abs(y - 98) < 0.7 && x > 48 && x < 106) lum -= 0.20;
        body[y * N + x] = pick(YELLOW, lum, x, y, 0.28);
        occ[y * N + x] = 1;
      }
    }
  }

  // Embossed retro painted wing panel with blue & orange decorative arc stripes
  for (let y = 84; y <= 112; y++) {
    for (let x = 52; x <= 96; x++) {
      const dx = (x - 74) / 19, dy = (y - 98) / 11;
      const wq = dx * dx + dy * dy;
      if (wq <= 1.0 && dy < 0.85) {
        const z = Math.sqrt(Math.max(0, 1 - wq));
        let col;
        if (Math.abs(dy - 0.15 + dx * 0.15) < 0.22) {
          col = pick(BLUE, 0.45 + 0.45 * z - dy * 0.2, x, y, 0.22);
        } else if (dy > 0.35 && dy < 0.62) {
          col = pick(ORANGE, 0.48 + 0.45 * z, x, y, 0.22);
        } else {
          col = pick(YELLOW, 0.36 + 0.56 * z - dy * 0.25, x, y, 0.24);
        }
        if (wq > 0.84) col = YELLOW[1]; // embossed rim groove
        body[y * N + x] = col;
      }
    }
  }

  // Cute sculpted tangerine-orange duck bill pointing right
  for (let y = 55; y <= 71; y++) {
    for (let x = 117; x <= 141; x++) {
      const u = (x - 117) / 24, v = (y - 63) / 7.5;
      if (u >= 0 && Math.abs(v) <= (1 - u * 0.58) * (1.0 - Math.pow(u, 3) * 0.5)) {
        const lum = clamp(0.66 - v * 0.42 - u * 0.16, 0, 1);
        const mouthLine = Math.abs(y - (64 + u * 1.2)) < 0.8 && u > 0.1;
        body[y * N + x] = mouthLine ? ORANGE[0] : pick(ORANGE, lum, x, y, 0.22);
        occ[y * N + x] = 2;
      }
    }
  }

  // Glossy round bead eye + cute white catchlight + rosy cheek dot
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 5.2) {
        body[(55 + dy) * N + (109 + dx)] = (dx === -2 && dy === -2) || (dx === -1 && dy === -2) || (dx === -2 && dy === -1)
          ? EYE[2] : (r > 4.2 ? EYE[1] : EYE[0]);
      }
      if (r <= 4.0) {
        const cx = 100 + dx, cy = 67 + dy;
        body[cy * N + cx] = pick(ORANGE, 0.65 - r * 0.06, cx, cy, 0.35);
      }
    }
  }

  // Selective outline on main duck body
  const duckOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (occ[i]) { duckOut[i] = body[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        duckOut[i] = y < 56 && x < 115 ? OUT_L : OUT_D;
      }
    }
  }

  function drawFoot(fx, fy) {
    for (let dy = -4; dy <= 6; dy++) {
      for (let dx = -10; dx <= 15; dx++) {
        const tx = Math.round(fx + dx), ty = Math.round(fy + dy);
        // flat rounded paddle webbed foot + short ankle peg
        const inPeg = Math.abs(dx) <= 3.5 && dy < 1;
        const inPad = dy >= 0 && Math.hypot((dx - 3) / 11.5, (dy - 2.5) / 3.8) <= 1.0;
        if (inPeg || inPad) {
          out[ty * N + tx] = pick(ORANGE, 0.68 - dy * 0.09 - dx * 0.02, tx, ty, 0.22);
        } else if (
          (Math.abs(dx) <= 4.5 && dy < 2) ||
          (dy >= -1 && Math.hypot((dx - 3) / 12.8, (dy - 2.5) / 4.8) <= 1.0)
        ) {
          if (!out[ty * N + tx]) out[ty * N + tx] = OUT_D;
        }
      }
    }
  }

  // Spinning brushed-silver clockwork wind-up key in 3D foreshortening!
  function drawKey(kx, ky, spinAng) {
    const scaleY = Math.cos(spinAng); // foreshortens twin loops vertically as it spins!
    const absY = Math.max(0.28, Math.abs(scaleY));
    // Shaft mounting horizontally into back/flank of duck
    for (let dx = -14; dx <= 4; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const tx = Math.round(kx + dx), ty = Math.round(ky + dy);
        out[ty * N + tx] = Math.abs(dy) === 2 ? OUT_M : pick(METAL, 0.65 - dy * 0.25, tx, ty, 0.2);
      }
    }
    // Twin round bow loops above & below shaft axis foreshortened smoothly
    for (const s of [-1, 1]) {
      const ly = ky + s * 10.5 * absY;
      const lx = kx - 15;
      const rx0 = 7.5, ry0 = 7.5 * absY + 1.8;
      for (let dy = -Math.ceil(ry0 + 2); dy <= Math.ceil(ry0 + 2); dy++) {
        for (let dx = -Math.ceil(rx0 + 2); dx <= Math.ceil(rx0 + 2); dx++) {
          const d = Math.hypot(dx / rx0, dy / ry0);
          const tx = Math.round(lx + dx), ty = Math.round(ly + dy);
          if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
          if (d <= 1.0 && d >= 0.44) {
            const lum = clamp(0.45 + 0.50 * (scaleY > 0 ? 1 : 0.72) - dy / (ry0 * 2.2) - dx / (rx0 * 3), 0, 1);
            out[ty * N + tx] = pick(METAL, lum, tx, ty, 0.2);
          } else if (d <= 1.18 && d >= 0.30) {
            out[ty * N + tx] = OUT_M;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    // Energetic cheerful waddle stride!
    const waddle = Math.sin(p * Math.PI * 4);
    const bounce = Math.round(Math.abs(Math.sin(p * Math.PI * 4)) * -3.5);
    const shiftX = Math.round(Math.sin(p * Math.PI * 2) * 3.0);
    const spin = p * Math.PI * 4;

    out.fill(0);

    // Back orange webbed foot
    drawFoot(72 + shiftX - Math.round(waddle * 7), 124 + Math.max(0, Math.round(waddle * -2)));

    // Spinning silver wind-up key behind duck back
    drawKey(45 + shiftX, 90 + bounce, spin);

    // Copy main painted tinplate duck body shifted by bounce & shiftX
    for (let y = 30; y < 128; y++) {
      const sy = y - bounce;
      if (sy < 0 || sy >= N) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 28; x < 146; x++) {
        const sx = x - shiftX;
        if (sx < 0 || sx >= N) continue;
        const c = duckOut[sr + sx];
        if (c) out[dr + x] = c;
      }
    }

    // Front orange webbed foot striding opposite phase
    drawFoot(84 + shiftX + Math.round(waddle * 7), 126 + Math.max(0, Math.round(waddle * 2)));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_duck_hi;
},
function(){
const stained_glass_suncatcher_hi = (() => {
  // ステンドグラスの青い小鳥飾り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.28) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Cathedral stained glass ramps + dark lead solder came lines + prismatic rainbow sparkles
  const SAPPH = R("#112154", "#1b3d87", "#2c64bd", "#4b91e0", "#82c2f7", "#cceaff");
  const TEAL = R("#0d3b52", "#16627c", "#2694ab", "#4fc4d1", "#93e5eb", "#dcfaff");
  const SKY = R("#1f4d8a", "#377ec2", "#62b3ed", "#9bd9fc", "#dff5ff", "#ffffff");
  const BEAK = R("#61260e", "#a84a18", "#e88424", "#ffc24f", "#fff0ad");
  const LEAD = R("#141720", "#262c3b", "#454f66");
  const CHAIN = R("#384457", "#6f8096", "#bac8d9", "#ffffff");
  const PRISM = [
    hex("#ff7b9b"), hex("#ffe066"), hex("#72f0b5"), hex("#6fd2ff"), hex("#c79eff"), hex("#ffffff")
  ];

  // Polygon fill & lead-came panel helper!
  const birdBuf = new Uint32Array(N * N);
  const birdOcc = new Uint8Array(N * N);

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const h = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - ax - dx * h, py - ay - dy * h);
  }
  function paintGlassPanel(pts, ramp, lightDirX, lightDirY, seed) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const rx = Math.max(4, (x1 - x0) * 0.5), ry = Math.max(4, (y1 - y0) * 0.5);
    for (let y = Math.floor(y0 - 2); y <= Math.ceil(y1 + 2); y++) {
      for (let x = Math.floor(x0 - 2); x <= Math.ceil(x1 + 2); x++) {
        if (!inPoly(x, y, pts)) continue;
        // compute distance to nearest polygon edge for thick lead came border!
        let minE = 999;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          const d = distSeg(x, y, a[0], a[1], b[0], b[1]);
          if (d < minE) minE = d;
        }
        const idx = y * N + x;
        birdOcc[idx] = 1;
        if (minE < 1.55) {
          birdBuf[idx] = minE < 0.7 ? LEAD[0] : (y < cy ? LEAD[2] : LEAD[1]);
        } else {
          // cathedral stained glass wavy striation + crisp translucent bevel highlight!
          const wavy = smoothNoise(x * 0.12 + seed, y * 0.16 - seed);
          const u = (x - cx) / rx, v = (y - cy) / ry;
          let lum = 0.48 + (u * lightDirX + v * lightDirY) * 0.34 + (wavy - 0.5) * 0.24;
          if (minE < 3.0) lum += 0.16; // glowing internal edge bevel catchlight
          if (Math.abs((x - cx) * 0.6 + (y - cy) * 0.8 + 4) < 2.2) lum += 0.22; // specular sheen band
          birdBuf[idx] = pick(ramp, lum, x, y, 0.24);
        }
      }
    }
  }

  // Seamlessly fitted faceted stained-glass bluebird polygons facing right (thick leaded cames!)
  // Fanned tail feathers (back-left, tightly overlapping into rump!)
  paintGlassPanel([[68, 86], [28, 76], [25, 92], [65, 100]], TEAL, -0.6, -0.5, 1.1);
  paintGlassPanel([[70, 94], [28, 94], [32, 110], [68, 106]], SAPPH, -0.5, -0.4, 2.3);
  paintGlassPanel([[74, 100], [42, 110], [52, 120], [78, 106]], SKY, -0.4, -0.5, 3.2);
  // Sweeping upper mosaic wings (packed tightly!)
  paintGlassPanel([[82, 82], [44, 42], [64, 38], [94, 72]], SKY, -0.3, -0.8, 4.1);
  paintGlassPanel([[84, 86], [35, 56], [48, 44], [88, 76]], TEAL, -0.5, -0.6, 5.4);
  paintGlassPanel([[78, 90], [31, 70], [40, 58], [82, 82]], SAPPH, -0.5, -0.4, 6.2);
  // Rounded translucent bluebird breast & back body overlapping wings seamlessly
  paintGlassPanel([[64, 94], [86, 66], [112, 76], [108, 106], [84, 116], [62, 106]], SAPPH, -0.4, -0.6, 7.5);
  paintGlassPanel([[70, 102], [96, 86], [108, 102], [86, 116], [64, 108]], SKY, -0.3, 0.5, 8.2);
  // Sculpted bird head & amber beak pointing right
  paintGlassPanel([[90, 68], [103, 49], [122, 56], [122, 75], [102, 80]], TEAL, -0.3, -0.7, 9.1);
  paintGlassPanel([[120, 58], [139, 65], [120, 73]], BEAK, -0.4, -0.6, 10.3);
  // Tiny dark jewel solder eye bead + glint
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) {
        birdBuf[(62 + dy) * N + (113 + dx)] = (dx === -1 && dy === -1) ? hex("#ffffff") : LEAD[0];
      }
    }
  }

  // Hanging top silver eyelet & teardrop crystal prism below belly!
  function drawPrismDrop(cx, cy, ang) {
    // tiny chain from belly (84, 114) down to crystal top
    const px = Math.round(cx), py = Math.round(cy);
    for (let k = 0; k <= 12; k++) {
      const ly = 114 + k;
      const lx = Math.round(84 + (px - 84) * (k / 12));
      out[ly * N + lx] = k % 2 === 0 ? CHAIN[2] : CHAIN[1];
    }
    // faceted rainbow teardrop crystal pendant (strict integer coords!)
    const ry = 11, rx = 7;
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const taper = dy < 0 ? Math.max(0.08, 1 + dy / (ry * 1.18)) : Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2));
        if (Math.abs(dx) <= rx * taper) {
          const colIdx = Math.floor(((dx + dy + rx + ry + ang * 6) % 12 + 12) % 12 / 2);
          const tx = px + dx, ty = py + dy;
          if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
          if (Math.abs(dx) >= rx * taper - 1.2 || dy === ry) out[ty * N + tx] = LEAD[0];
          else out[ty * N + tx] = (dx <= -1 && dy <= -1 && dy > -5) ? PRISM[5] : PRISM[colIdx];
        }
      }
    }
  }

  function rainbowSparkle(cx, cy, rad, colorIdx) {
    const r = Math.round(rad);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (r < 2 || x0 < 6 || x0 > N - 7 || y0 < 6 || y0 > N - 7) return;
    const cMain = PRISM[colorIdx % PRISM.length];
    for (let d = -r; d <= r; d++) {
      out[y0 * N + x0 + d] = Math.abs(d) < 2 ? PRISM[5] : cMain;
      out[(y0 + d) * N + x0] = Math.abs(d) < 2 ? PRISM[5] : cMain;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const p = t / 48;
    const sway = Math.sin(p * Math.PI * 2) * 0.075; // gentle pendulum swing around top hook (82, 20)
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const pivX = 82, pivY = 20;

    out.fill(0);

    // Top silver hanging ring at (82, 20)
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.5 && d >= 3.2) {
          out[(pivY + dy) * N + (pivX + dx)] = dy < 0 ? CHAIN[3] : CHAIN[1];
        }
      }
    }
    // Delicate hanging silver chains down to wing & head attachment solder rings
    for (const [ax, ay] of [[60, 44], [104, 54]]) {
      const tx = pivX + (ax - pivX) * ca - (ay - pivY) * sa;
      const ty = pivY + (ax - pivX) * sa + (ay - pivY) * ca;
      const steps = 28;
      for (let k = 0; k <= steps; k++) {
        const lx = Math.round(pivX + (tx - pivX) * (k / steps));
        const ly = Math.round(pivY + 5 + (ty - pivY - 5) * (k / steps));
        out[ly * N + lx] = k % 3 === 0 ? CHAIN[3] : CHAIN[1];
      }
    }

    // Rotate pre-baked stained glass bird gently around hanging pivot!
    for (let y = 36; y < 124; y++) {
      for (let x = 22; x < 142; x++) {
        const dx = x - pivX, dy = y - pivY;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx < 0 || sx >= N || sy < 0 || sy >= N) continue;
        const c = birdBuf[sy * N + sx];
        if (c) out[y * N + x] = c;
      }
    }

    // Dangling teardrop rainbow crystal swinging with lag below belly
    const dropX = 84 + Math.sin(sway * 1.4 - 0.15) * 14;
    drawPrismDrop(dropX, 134, p * 4);

    // Scattering prismatic rainbow sparkle motes floating gracefully around bird!
    const SPARKS = [
      [34, 34, 0.0, 0], [130, 42, 0.25, 1], [136, 98, 0.50, 2],
      [30, 120, 0.72, 3], [116, 126, 0.15, 4], [52, 26, 0.60, 1]
    ];
    for (const [sx, sy, ph0, cIdx] of SPARKS) {
      const ph = (p + ph0) % 1;
      const tw = Math.sin(ph * Math.PI);
      if (tw > 0.2) {
        const driftX = (sx > 82 ? 1 : -1) * ph * 6;
        const driftY = (sy > 82 ? 1 : -1) * ph * 4;
        rainbowSparkle(sx + driftX, sy + driftY, 2 + tw * 5.2, cIdx);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_suncatcher_hi;
},
function(){
const wooden_bocce_ball_set_hi = (() => {
  // 芝生に転がる木製ボッチャ球　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAY[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function pick(ramp, v, x, y, d = 0.32) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Lush grass lawn + turned lacquered wood bocce balls (red-gold & blue-yellow) + ivory pallino
  const GRASS = R("#1a3c19", "#2a5d22", "#3e7f2b", "#59a436", "#7cc646", "#a4e260");
  const SOIL = R("#291a14", "#472c1e", "#6a432a", "#8e5f3d");
  const RED_W = R("#420d16", "#731722", "#a8262e", "#d6403e", "#f06a5c", "#ff9e8e");
  const GOLD = R("#613b0d", "#9e6916", "#d99f26", "#f7cc45", "#ffeba0");
  const BLUE_W = R("#10254a", "#1b4482", "#2b6eb8", "#489ce0", "#82ccf7");
  const IVORY = R("#6a6475", "#9d98a6", "#cbc7d0", "#e9e6ec", "#f7f5f8", "#ffffff");
  const OUT_D = hex("#18211b");
  const OUT_W = hex("#2d1514");

  const turf = new Uint32Array(N * N);
  const tOcc = new Uint8Array(N * N);
  const cx = 82, cy = 109, rx = 66, ry = 24;

  // Pre-bake plush rounded oval park lawn turf island with rich earthy cut side!
  for (let y = 78; y <= 145; y++) {
    for (let x = 14; x <= 150; x++) {
      const topQ = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const sideQ = Math.hypot((x - cx) / rx, (y - (cy + 9)) / ry);
      if (topQ <= 1.0) {
        const blades = smoothNoise(x * 0.42, y * 0.52);
        const tuft = hash2(x, Math.floor(y * 0.5));
        let lum = 0.52 - ((x - cx) / rx) * 0.16 - ((y - cy) / ry) * 0.18 + (blades - 0.5) * 0.28 + (tuft - 0.5) * 0.12;
        if (topQ > 0.88) lum -= 0.12;
        turf[y * N + x] = pick(GRASS, lum, x, y, 0.34);
        tOcc[y * N + x] = 1;
      } else if (sideQ <= 1.0 && y > cy) {
        const v = (y - cy) / 32;
        const soilN = smoothNoise(x * 0.3, y * 0.35);
        // overhanging grassy rim lip at top edge of cut soil!
        const grassLip = y < cy + 16 + Math.sin(x * 0.55) * 2.5 + soilN * 3.0;
        if (grassLip && topQ < 1.18) {
          turf[y * N + x] = pick(GRASS, 0.32 + (soilN - 0.5) * 0.25, x, y, 0.30);
        } else {
          turf[y * N + x] = pick(SOIL, 0.48 - v * 0.32 + (soilN - 0.5) * 0.22, x, y, 0.30);
        }
        tOcc[y * N + x] = 1;
      }
    }
  }
  // Tiny sunlit upright grass blade tufts along upper rim
  for (let gx = 28; gx <= 136; gx += 7) {
    const gy = Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - ((gx - cx) / rx) ** 2)));
    const h = 4 + (gx % 3) * 2;
    for (let k = 1; k <= h; k++) {
      const tx = gx + (k > 3 ? (gx % 2 === 0 ? 1 : -1) : 0);
      turf[(gy - k) * N + tx] = k > h - 2 ? GRASS[5] : GRASS[3];
      tOcc[(gy - k) * N + tx] = 1;
    }
  }

  // Selective outline around turf island
  const turfOut = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (tOcc[i]) { turfOut[i] = turf[i]; continue; }
      if (tOcc[i - 1] || tOcc[i + 1] || tOcc[i - N] || tOcc[i + N]) {
        turfOut[i] = OUT_D;
      }
    }
  }

  // Cast soft dark contact shadow onto turf beneath each ball
  function drawShadow(bx, by, srX, srY) {
    for (let y = Math.floor(by - srY); y <= Math.ceil(by + srY); y++) {
      for (let x = Math.floor(bx - srX); x <= Math.ceil(bx + srX); x++) {
        if (x < 6 || x > N - 7 || y < 6 || y > N - 7) continue;
        if (!tOcc[y * N + x]) continue;
        const q = Math.hypot((x - bx) / srX, (y - by) / srY);
        if (q <= 1.0 && (q < 0.6 || bayer(x, y) < (1 - q) * 2.2)) {
          out[y * N + x] = GRASS[0];
        }
      }
    }
  }

  // Draw lacquered turned wood striped bocce sphere with realistic rotating stripes!
  function drawBocceBall(bx, by, rad, mainRamp, stripeRamp, rollAng) {
    const r = Math.ceil(rad + 1.5);
    const cr = Math.cos(rollAng), sr = Math.sin(rollAng);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = Math.round(bx + dx), ty = Math.round(by + dy);
        if (tx < 4 || tx > N - 5 || ty < 4 || ty > N - 5) continue;
        const d = Math.hypot(dx, dy);
        if (d <= rad) {
          const nx = dx / rad, ny = dy / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          // Rotate local 3D surface point around Z axis as ball rolls along X!
          const rx0 = nx * cr - ny * sr;
          const ry0 = nx * sr + ny * cr;
          // Crisp turned decorative dual bands + fine concentric wood grain rings
          const band = Math.abs(rx0);
          const isStripe = (band > 0.22 && band < 0.44);
          const grain = Math.sin(ry0 * 18 + smoothNoise(rx0 * 5, ry0 * 5) * 2.5) * 0.06;
          let lum = 0.22 + 0.72 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.70 * nz) + grain;
          // glossy lacquer specular highlight!
          if (Math.hypot(nx + 0.35, ny + 0.40) < 0.24) lum = 1.0;
          if (d > rad - 1.1) lum -= 0.20;
          out[ty * N + tx] = pick(isStripe ? stripeRamp : mainRamp, lum, tx, ty, 0.24);
        } else if (d <= rad + 1.1) {
          out[ty * N + tx] = OUT_W;
        }
      }
    }
  }

  function drawPallino(bx, by, rad) {
    const r = Math.ceil(rad + 1.5);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = Math.round(bx + dx), ty = Math.round(by + dy);
        const d = Math.hypot(dx, dy);
        if (d <= rad) {
          const nx = dx / rad, ny = dy / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let lum = 0.26 + 0.74 * Math.max(0, -0.40 * nx - 0.54 * ny + 0.74 * nz);
          if (Math.hypot(nx + 0.32, ny + 0.38) < 0.28) lum = 1.0;
          out[ty * N + tx] = pick(IVORY, lum, tx, ty, 0.20);
        } else if (d <= rad + 1.0) {
          out[ty * N + tx] = OUT_D;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Start frame 0 slightly further into the roll so all three balls frame harmoniously!
    const p = ((t / 48) + 0.16) % 1;
    // Red bocce rolls smoothly from left (x=38) to snug stop next to white pallino (x=66), rests briefly, then loops!
    let roll = 0;
    if (p < 0.45) {
      const k = p / 0.45;
      roll = 1 - Math.pow(1 - k, 2.2); // smooth deceleration!
    } else if (p < 0.78) {
      roll = 1.0; // snug still stop right next to pallino!
    } else {
      const k = (p - 0.78) / 0.22;
      roll = 1.0 - k * k * (3 - 2 * k); // smooth return roll
    }
    const redX = 39 + roll * 27;
    const redY = 98 + roll * 4;
    const redAng = roll * Math.PI * 2.5;

    out.set(turfOut);

    // Contact shadows on lawn first
    drawShadow(113, 108, 17, 6.5); // blue ball shadow
    drawShadow(redX + 1, redY + 15, 16, 6.5); // rolling red ball shadow
    drawShadow(87, 121, 8.5, 3.8); // white pallino shadow

    // Stationary blue-and-yellow striped bocce ball on right
    drawBocceBall(112, 93, 16.5, BLUE_W, GOLD, 0.42);
    // Rolling red-and-gold striped bocce ball on left!
    drawBocceBall(redX, redY, 16.5, RED_W, GOLD, redAng);
    // Small crisp ivory target pallino ball near front center
    drawPallino(86, 113, 8.0);

    // Tiny golden glint sparkle when red bocce comes to a gentle stop beside the pallino!
    if (p >= 0.44 && p <= 0.56) {
      const sx = 79, sy = 99;
      for (let d = -4; d <= 4; d++) {
        out[sy * N + sx + d] = Math.abs(d) < 2 ? IVORY[5] : GOLD[3];
        out[(sy + d) * N + sx] = Math.abs(d) < 2 ? IVORY[5] : GOLD[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_bocce_ball_set_hi;
},
function(){
const wooden_kalimba_thumb_hi = (() => {
  // 親指で弾く木製カリンバ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmp = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Warm mahogany box palette, dark plum-umber outlines, silver-steel tines, brass screws, gold sound motes
  const wood = R("#2d1112", "#471c15", "#652818", "#83371e", "#a24a25", "#bf622f", "#d77e40", "#eaa05c");
  const woodRim = R("#381514", "#5c2419", "#8c3c22", "#be6430", "#e69c58");
  const holeIn = R("#16070d", "#260c11", "#3a1615", "#56241a");
  const inlay = R("#744419", "#b0762c", "#e0ab49", "#f8d879");
  const metal = R("#363b4e", "#566178", "#7e8ba3", "#a8b4c9", "#d0dae8", "#f2f6ff");
  const brass = R("#5e3410", "#91581c", "#c6872d", "#e9b950", "#fff0a6");
  const moteCol = R("#b87518", "#ebb02d", "#ffdc64", "#fff6bc");
  const OUT_D = rgb("#210b14");
  const OUT_M = rgb("#3d1814");
  const OUT_L = rgb("#642b1b");

  const cx = 82, cy = 89;

  // Rounded trapezoidal box SDF (slightly wider at bottom like classic kalimba)
  function boxHalfW(y) {
    const t = clamp((y - 34) / 106, 0, 1);
    return 44 + 7 * t - 4 * Math.pow(Math.max(0, t - 0.85) / 0.15, 2) - 5 * Math.pow(Math.max(0, 0.12 - t) / 0.12, 2);
  }
  function boxSDF(x, y) {
    const hw = boxHalfW(y);
    const topY = 34 + Math.max(0, Math.abs(x - cx) - 32) * 0.16;
    const botY = 140 - Math.max(0, Math.abs(x - cx) - 34) * 0.14;
    const dx = Math.abs(x - cx) - hw;
    const dy = Math.max(topY - y, y - botY);
    if (dx <= 0 && dy <= 0) return Math.max(dx, dy);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  }

  // Pre-bake static wooden body, side bevel thickness, soundhole + rosette, wooden bridge & metal pressure bar
  const thickness = 11;
  for (let y = 26; y <= 156; y++) {
    for (let x = 22; x <= 142; x++) {
      const idx = y * N + x;
      const dFront = boxSDF(x, y);
      const dBack = boxSDF(x, y - thickness);

      // Front face of mahogany soundboard
      if (dFront <= 0) {
        occ[idx] = 1;
        const edgeDist = -dFront;
        const nx = (x - cx) / 52;
        const ny = (y - cy) / 58;

        // Vertical flowing mahogany wood grain with gentle cathedral curves around soundhole
        const hx = x - cx, hy = y - 101;
        const hr = Math.hypot(hx, hy);
        const swirl = hr < 34 ? (1 - hr / 34) * Math.sin(Math.atan2(hy, hx) * 2) * 3.8 : 0;
        const g1 = snoise((x + swirl) * 0.19, y * 0.036);
        const g2 = snoise((x + swirl * 0.6) * 0.44 + 7.2, y * 0.09);
        const ring = Math.sin((x * 0.24 + g1 * 3.2 + swirl * 0.25)) * 0.5 + 0.5;
        let l = 0.58 - ny * 0.16 - nx * 0.12;
        l += (ring - 0.5) * 0.18 + (g2 - 0.5) * 0.11;

        // Warm top-left varnish specular sheen
        if (x < 78 && y > 36 && y < 74) {
          l += (1 - Math.hypot((x - 54) / 30, (y - 52) / 22)) * 0.14;
        }
        // Darkened side vignette / rounded bevel chamfer
        if (edgeDist < 6) {
          const b = edgeDist / 6;
          if (y < 46) l += (1 - b) * 0.24;
          else if (x < cx - 10) l += (1 - b) * 0.08;
          else l -= (1 - b) * 0.28;
        }
        // Darkened waist shadow beneath the upper steel tines
        if (y >= 46 && y <= 104 && Math.abs(x - cx) <= 36) {
          l -= 0.08;
        }
        // Decorative carved double inlay border around the perimeter
        if (edgeDist > 5.2 && edgeDist < 6.7) {
          base[idx] = pick(inlay, 0.55 - ny * 0.2 - nx * 0.15, x, y, 0.25);
          continue;
        }
        if (edgeDist >= 6.7 && edgeDist < 7.8) {
          base[idx] = wood[1];
          continue;
        }
        // Rosette floral inlay ring around soundhole
        if (hr >= 15.8 && hr <= 21.8) {
          const ang = Math.atan2(hy, hx);
          const pat = Math.sin(ang * 16) * 0.5 + 0.5;
          if (hr < 17.2 || hr > 20.5) {
            base[idx] = pick(inlay, 0.5 - ny * 0.18 + (hr < 17.2 ? 0.18 : -0.08), x, y, 0.2);
          } else {
            base[idx] = pat > 0.45 ? pick(inlay, 0.72, x, y, 0.25) : wood[0];
          }
          continue;
        }
        // Soundhole recessed dark wood interior + inner lip thickness
        if (hr < 15.8) {
          const innerLip = Math.hypot(hx + 0.5, hy - 3.6);
          if (innerLip >= 15.2) {
            // Visible curved inner thickness of soundboard along bottom-right edge
            base[idx] = pick(woodRim, 0.25 + (hy > 0 ? 0.35 : 0.05) + Math.max(0, -nx) * 0.2, x, y, 0.45);
          } else {
            const dl = clamp(0.18 + (15.8 - innerLip) * 0.01 + (hy > 5 ? 0.12 : 0), 0, 1);
            base[idx] = pick(holeIn, 1 - dl, x, y, 0.35);
          }
          continue;
        }

        // Subtle curved bottom-left specular groove
        if (edgeDist > 1.2 && edgeDist < 2.6 && y > 125) l -= 0.16;

        base[idx] = pick(wood, l, x, y, 0.52);
      } else if (dBack <= 0 && y > 120) {
        // Thick mahogany front lower side wall giving 3D depth
        occ[idx] = 1;
        const depthT = clamp((y - (140 - Math.max(0, Math.abs(x - cx) - 34) * 0.14)) / thickness, 0, 1);
        const g = snoise(x * 0.26, y * 0.35);
        let l = 0.44 - depthT * 0.30 + (g - 0.5) * 0.14 - Math.abs(x - cx) / 140;
        if (depthT < 0.20) l += 0.18;
        base[idx] = pick(woodRim, l, x, y, 0.45);
      }
    }
  }

  // Slight upper rim thickness bevel on sides
  for (let y = 38; y <= 144; y++) {
    for (let x = 22; x <= 142; x++) {
      const idx = y * N + x;
      if (occ[idx]) continue;
      if (boxSDF(x, y - 4) <= 0 && y > 110) {
        occ[idx] = 1;
        const g = snoise(x * 0.2, y * 0.4);
        base[idx] = pick(woodRim, 0.22 + (g - 0.5) * 0.14, x, y, 0.4);
      }
    }
  }

  // Horizontal wooden backrest / upper bridge rail & brass screws
  function rectBake(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const c = fn(x, y);
        if (c) {
          const i = y * N + x;
          base[i] = c;
          occ[i] = 1;
        }
      }
    }
  }

  // Soft cast shadow beneath upper bridge bar
  for (let y = 44; y <= 67; y++) {
    for (let x = 44; x <= 120; x++) {
      const i = y * N + x;
      if (!occ[i]) continue;
      if (y >= 49 && y <= 54) base[i] = wood[0];
      else if (y >= 62 && y <= 66 && Math.abs(x - cx) <= 37) base[i] = wood[0];
    }
  }
  // Upper mahogany bridge block
  rectBake(43, 41, 121, 49, (x, y) => {
    const t = (y - 41) / 8;
    const g = snoise(x * 0.22, y * 0.5);
    let l = 0.72 - t * 0.50 + (g - 0.5) * 0.12 - (x - cx) * 0.002;
    if (y === 41) l += 0.20;
    if (y === 49) return OUT_D;
    return pick(woodRim, l, x, y, 0.35);
  });
  // Carved front saddle ridge just below bridge
  rectBake(46, 61, 118, 65, (x, y) => {
    const t = (y - 61) / 4;
    if (y === 65) return OUT_D;
    return pick(inlay, 0.85 - t * 0.55 - (x - cx) * 0.002, x, y, 0.2);
  });

  // Top edge decorative brass strap rivets & small front wood crest highlight
  const screwXs = [48, 63, 101, 116];
  for (const sx of screwXs) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          const x = sx + dx, y = 45 + dy;
          const l = clamp(0.75 - dx * 0.18 - dy * 0.22, 0.1, 0.99);
          base[y * N + x] = (dx === 0 && dy === 0) ? brass[0] : pick(brass, l, x, y, 0.15);
        }
      }
    }
  }

  // Selective outer outline around static wooden body (1px warm top, 2px deep plum bottom)
  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = base[i]; continue; }
      const adj = occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N];
      if (adj) {
        baked[i] = y > 106 || x > 118 ? OUT_D : y < 48 ? OUT_L : OUT_M;
      }
    }
  }
  // Extra 1px shadow reinforcement directly beneath the bottom wall
  for (let y = 128; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  // 9 steel tines (varying lengths, longest in center)
  const tines = [
    { x: 50, len: 31, phase: 0 },
    { x: 58, len: 42, phase: 12 },
    { x: 66, len: 52, phase: 24 },
    { x: 74, len: 60, phase: 6 },
    { x: 82, len: 68, phase: 18 },
    { x: 90, len: 60, phase: 30 },
    { x: 98, len: 52, phase: 36 },
    { x: 106, len: 42, phase: 42 },
    { x: 114, len: 31, phase: 9 },
  ];

  // Cross steel pressure bar coordinates
  const barY0 = 51, barY1 = 56;

  function px(buf, x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    buf[y * N + x] = c;
  }

  function drawSparkle(buf, cx0, cy0, rad, bright) {
    const r = Math.round(rad);
    if (r <= 0) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const colCore = bright > 0.6 ? moteCol[3] : moteCol[2];
    const colArm = bright > 0.4 ? moteCol[2] : moteCol[1];
    const colOut = moteCol[0];
    // Outlined golden 4-point star
    for (let i = -r; i <= r; i++) {
      px(buf, x0 + i, y0 - 1, colOut); px(buf, x0 + i, y0 + 1, colOut);
      px(buf, x0 - 1, y0 + i, colOut); px(buf, x0 + 1, y0 + i, colOut);
    }
    px(buf, x0 - r - 1, y0, colOut); px(buf, x0 + r + 1, y0, colOut);
    px(buf, x0, y0 - r - 1, colOut); px(buf, x0, y0 + r + 1, colOut);
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.max(1, r >> 1) ? colCore : colArm;
      px(buf, x0 + i, y0, c);
      px(buf, x0, y0 + i, c);
    }
    if (r >= 3) {
      px(buf, x0 - 1, y0 - 1, colCore); px(buf, x0 + 1, y0 - 1, colCore);
      px(buf, x0 - 1, y0 + 1, colCore); px(buf, x0 + 1, y0 + 1, colCore);
    }
  }

  function drawNote(buf, x, y, life, drift) {
    const cx0 = Math.round(x + drift);
    const cy0 = Math.round(y);
    const cMain = life > 0.55 ? moteCol[3] : life > 0.28 ? moteCol[2] : moteCol[1];
    const cEdge = moteCol[0];
    // Tiny crisp 8th note with outline
    const pts = [
      [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2],
      [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [2, -6], [3, -5], [4, -4]
    ];
    for (const [dx, dy] of pts) {
      px(buf, cx0 + dx - 1, cy0 + dy, cEdge);
      px(buf, cx0 + dx + 1, cy0 + dy, cEdge);
      px(buf, cx0 + dx, cy0 + dy - 1, cEdge);
      px(buf, cx0 + dx, cy0 + dy + 1, cEdge);
    }
    for (const [dx, dy] of pts) px(buf, cx0 + dx, cy0 + dy, cMain);
  }

  function drawTine(buf, tInfo, vib) {
    const yStart = 39;
    const yEnd = yStart + tInfo.len;
    const baseW = 2; // half-width -> 5px wide brushed steel tine
    for (let y = yStart; y <= yEnd; y++) {
      const f = clamp((y - 54) / Math.max(12, tInfo.len - 15), 0, 1);
      const sway = y > 56 ? Math.round(vib * f * f * 2.4) : 0;
      const centerX = tInfo.x + sway;

      // Cast drop shadow on mahogany right below tine tip
      if (y > 60) {
        const shX = centerX + 2;
        const shY = y + 3;
        if (shY < 138 && shX < N - 4 && occ[shY * N + shX]) {
          for (let ox = -1; ox <= 2; ox++) {
            const si = shY * N + (shX + ox);
            if (occ[si]) buf[si] = wood[0];
          }
        }
      }

      // Dark side contour around steel tine
      px(buf, centerX - baseW - 1, y, OUT_D);
      px(buf, centerX + baseW + 1, y, OUT_D);
      // Rounded metal tip lip
      if (y === yEnd) {
        for (let dx = -baseW; dx <= baseW; dx++) px(buf, centerX + dx, y + 1, OUT_D);
        for (let dx = -baseW + 1; dx <= baseW - 1; dx++) px(buf, centerX + dx, y + 2, OUT_D);
      }

      // Brushed metal tine face with moving specular highlight during vibration
      const shimmer = Math.abs(vib) * 0.35;
      for (let dx = -baseW; dx <= baseW; dx++) {
        let l = 0.54 - dx * 0.14 - (y - yStart) * 0.002 + shimmer;
        if (dx === -1) l += 0.24;
        if (dx === baseW) l -= 0.22;
        if (y >= yEnd - 3 && y <= yEnd - 1) l += 0.18 * (1 - Math.abs(dx) / 3);
        if (y === yStart) l = 0.9;
        // Subtle brushed horizontal micro-line texture
        if (((y + tInfo.x) & 3) === 0 && dx !== -1) l -= 0.07;
        px(buf, centerX + dx, y, pick(metal, l, centerX + dx, y, 0.22));
      }
      if (y === yStart) {
        for (let dx = -baseW; dx <= baseW; dx++) px(buf, centerX + dx, y - 1, OUT_M);
      }
      if (y === yEnd) {
        for (let dx = -baseW + 1; dx <= baseW - 1; dx++) px(buf, centerX + dx, y + 1, metal[2]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    out.set(baked);

    // Draw tines (with alternating pluck vibrations synced smoothly to 48-frame loop)
    const activeNotes = [];
    for (let i = 0; i < tines.length; i++) {
      const ti = tines[i];
      const age = (f - ti.phase + 48) % 48;
      let vib = 0;
      if (age < 16) {
        const decay = Math.pow(1 - age / 16, 1.5);
        vib = Math.sin(age * 2.1) * decay;
      }
      drawTine(out, ti, vib);

      // Gentle upward golden musical sparks/notes triggered on key plucks
      if (age >= 0 && age < 14 && (i === 4 || i === 2 || i === 6 || i === 1 || i === 7)) {
        const p = age / 13;
        const tipY = 39 + ti.len;
        activeNotes.push({
          x: ti.x + Math.sin(age * 0.6 + i) * 3,
          y: tipY - 6 - p * 38,
          life: 1 - p,
          isNote: i === 4 || i === 6,
          drift: Math.sin(p * Math.PI * 2 + i) * 2
        });
      }
    }

    // Re-stamp steel pressure bar over the tines so tines sit neatly threaded under the bar
    for (let y = barY0; y <= barY1; y++) {
      const t = (y - barY0) / (barY1 - barY0);
      for (let x = 44; x <= 120; x++) {
        if (y === barY0 - 1 || y === barY1) { px(out, x, y, OUT_D); continue; }
        let l = 0.88 - t * 0.56;
        if (y === barY0) l = 0.96;
        if (x === 44 || x === 120) l = 0.25;
        // subtle specular sweep along pressure bar
        const sweep = ((f / 48) * 110 + 25);
        if (Math.abs(x - sweep) < 9) l += 0.22 * (1 - Math.abs(x - sweep) / 9);
        px(out, x, y, pick(metal, l, x, y, 0.2));
      }
      px(out, 43, y, OUT_D);
      px(out, 121, y, OUT_D);
    }
    // End rivets on steel pressure bar
    for (const bx of [47, 117]) {
      px(out, bx, 53, brass[3]); px(out, bx + 1, 53, brass[1]);
      px(out, bx, 54, brass[2]); px(out, bx + 1, 54, brass[0]);
    }

    // Small twinkling golden particles above the top edge & floating notes from plucked tines
    const ambient = [
      { x: 64, y: 21, ph: 4, r: 3.4 },
      { x: 95, y: 17, ph: 20, r: 4.1 },
      { x: 118, y: 25, ph: 35, r: 2.8 },
    ];
    for (const a of ambient) {
      const s = 0.5 + 0.5 * Math.sin(((f + a.ph) / 48) * Math.PI * 2);
      if (s > 0.35) {
        drawSparkle(out, a.x, a.y - (s - 0.35) * 4, a.r * (s - 0.1), s);
      }
    }

    for (const n of activeNotes) {
      if (n.isNote && n.life > 0.25) drawNote(out, n.x, n.y, n.life, n.drift);
      else if (n.life > 0.2) drawSparkle(out, n.x + n.drift, n.y, 1.5 + n.life * 2.5, n.life);
    }

    // Subtle floating glow dot right around center pluck
    const centerPulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 4);
    if (centerPulse > 0.6) {
      drawSparkle(out, 82, 102, 2 + centerPulse * 2, centerPulse);
    }

    // Copy to tmp not needed — write straight via putImageData
    tmp[0] = 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_kalimba_thumb_hi;
},
function(){
const iridescent_abalone_shell_hi = (() => {
  // 虹色に輝くアワビの貝殻素材 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rough rocky outer shell rim (slate-plum-brown with barnacle warm highlights)
  const rimRock = R("#221928", "#352938", "#4d3e49", "#69565e", "#877174", "#ab9692", "#cbbab0");
  // Deep iridescent nacre palette stops (indigo -> royal blue -> emerald -> cyan -> magenta -> pearl white)
  const nacreStops = [
    [22, 26, 78],
    [40, 62, 152],
    [28, 134, 188],
    [36, 206, 178],
    [138, 240, 198],
    [244, 248, 255],
    [214, 134, 232],
    [152, 68, 184],
    [68, 38, 118],
    [22, 26, 78],
  ];
  function packRGB(r, g, b) {
    return (0xff000000 | (clamp(r | 0, 0, 255)) | (clamp(g | 0, 0, 255) << 8) | (clamp(b | 0, 0, 255) << 16)) >>> 0;
  }
  function sampleNacre(p, lumBoost, ditherAmt) {
    const t = ((p % 1) + 1) % 1;
    const f = t * (nacreStops.length - 1);
    const i = Math.floor(f);
    const frac = f - i;
    const a = nacreStops[i], b = nacreStops[i + 1];
    let r = a[0] + (b[0] - a[0]) * frac;
    let g = a[1] + (b[1] - a[1]) * frac;
    let bl = a[2] + (b[2] - a[2]) * frac;
    // Slight quantized posterization for crisp high-bit pixel-art sheen steps
    const lum = lumBoost + ditherAmt;
    r = Math.round((r * lum) / 14) * 14;
    g = Math.round((g * lum) / 14) * 14;
    bl = Math.round((bl * lum) / 14) * 14;
    return packRGB(r, g, bl);
  }

  const OUT_D = rgb("#1a1020");
  const OUT_M = rgb("#322234");
  const OUT_L = rgb("#523d48");

  // Pre-compute organic tilted ear-shaped abalone silhouette mask & interior pixel cache
  const cx = 82, cy = 83;
  const occ = new Uint8Array(N * N);
  const isNacre = new Uint8Array(N * N);
  const nacreU = new Float32Array(N * N);
  const nacreV = new Float32Array(N * N);
  const nacreShade = new Float32Array(N * N);
  const rockBuf = new Uint32Array(N * N);
  const holes = [
    [54, 47, 3.0],
    [66, 44, 3.2],
    [79, 43, 3.5],
    [92, 46, 3.6],
    [104, 53, 3.2],
  ];

  // Abalone ear-shape SDF: broader upper-left flare tapering softly toward bottom-right apex
  function shellSDF(x, y) {
    const dx = x - cx, dy = y - cy;
    // Rotate slightly (~ -22 deg) so wide pearly dish faces up-left
    const rx = dx * 0.92 + dy * 0.39;
    const ry = -dx * 0.39 + dy * 0.92;
    const taper = 1.0 - clamp((rx + 18) / 115, -0.35, 0.36);
    const ex = rx / 63;
    const ey = (ry + Math.sin(clamp(ex, -1, 1) * 1.4) * 4.5) / (46 * taper + 5);
    const scallop = snoise(ex * 5.2 + 2.3, ey * 5.2 - 1.1) * 0.085 + Math.sin(Math.atan2(ey, ex) * 11) * 0.018;
    return Math.hypot(ex, ey) - (0.97 + scallop);
  }

  for (let y = 12; y < N - 12; y++) {
    for (let x = 12; x < N - 12; x++) {
      const i = y * N + x;
      const d = shellSDF(x, y);
      // Lower thick outer cliff wall beneath the shell lip
      const dUnder = shellSDF(x - 1, y - 10);
      if (d > 0 && dUnder > 0) continue;
      occ[i] = 1;

      // Exterior underside wall (dark ridged rocky shell underside)
      if (d > 0 && dUnder <= 0) {
        const ridge = Math.sin((x * 0.25 + y * 0.14) + snoise(x * 0.15, y * 0.15) * 3.0) * 0.5 + 0.5;
        const dropT = clamp((-dUnder) * 6, 0, 1);
        const l = 0.22 + ridge * 0.22 + (1 - dropT) * 0.16 - (y > 96 ? 0.12 : 0);
        rockBuf[i] = pick(rimRock, l, x, y, 0.5);
        continue;
      }

      // Compute concave dish interior boundary
      const edgeT = -d;
      const isBowl = edgeT > 0.14 && x > 32 && y > 36 && shellSDF(x + 2, y + 3) < -0.10;
      const nRough = snoise(x * 0.22, y * 0.22);
      const nFine = hash2(x, y);

      if (!isBowl) {
        // Rough organic rocky rim with growth rings & tiny pale lime barnacle specks
        const growth = Math.sin(d * 34 + nRough * 2.5) * 0.5 + 0.5;
        const litTop = clamp(0.68 - (y - cy) / 92 - (x - cx) / 140, 0.12, 0.92);
        let l = litTop * 0.68 + growth * 0.18 + (nRough - 0.5) * 0.20;
        if (nFine > 0.94 && y < 105) l += 0.26;
        // Inner bevel rim drop right along edge of pearly dish
        if (edgeT > 0.10 && edgeT <= 0.14) l += 0.18;
        rockBuf[i] = pick(rimRock, l, x, y, 0.52);
      } else {
        // Concave pearly nacre basin
        isNacre[i] = 1;
        const dx = (x - 84) / 56;
        const dy = (y - 84) / 42;
        const swirl = Math.atan2(dy, dx + 0.12);
        const rad = Math.hypot(dx, dy);
        const warp = snoise(x * 0.08 + 1.5, y * 0.08 - 0.9) * 0.42;
        // Store swirling pearl phase coordinates for smooth flowing iridescence
        nacreU[i] = (dx * 0.85 - dy * 0.72) + warp * 0.85 + Math.sin(swirl * 2.0) * 0.14;
        nacreV[i] = rad * 1.15 + warp * 0.35;

        // Concave dish lighting: shadow nestled near top-left wall, bright reflection across bottom-right curve
        let shade = 0.74 + dy * 0.24 + dx * 0.16 + (1 - clamp(rad, 0, 1)) * 0.12;
        if (edgeT < 0.21) shade *= 0.68 + (edgeT - 0.14) / 0.07 * 0.32;
        // Radial subtle muscle scar luster lines inside shell
        const stria = Math.sin(swirl * 24 + rad * 5.0) * 0.05;
        nacreShade[i] = clamp(shade + stria, 0.42, 1.24);
      }
    }
  }

  // Stamp natural respiratory pores (exhalant holes) along upper shell lip
  for (const [hx, hy, hr] of holes) {
    for (let dy = -Math.ceil(hr + 2); dy <= Math.ceil(hr + 2); dy++) {
      for (let dx = -Math.ceil(hr + 2); dx <= Math.ceil(hr + 2); dx++) {
        const x = Math.round(hx + dx), y = Math.round(hy + dy);
        const dist = Math.hypot(dx, dy);
        const i = y * N + x;
        if (!occ[i]) continue;
        if (dist <= hr - 0.6) {
          isNacre[i] = 0;
          rockBuf[i] = dist < hr * 0.55 ? OUT_D : rimRock[1];
        } else if (dist <= hr + 1.0) {
          isNacre[i] = 0;
          const hl = 0.65 - dy * 0.14 - dx * 0.12;
          rockBuf[i] = pick(rimRock, hl, x, y, 0.35);
        }
      }
    }
  }

  // Pre-build static rim + tinted outer outline (1px warm upper, 2px deep plum lower)
  const staticRim = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) {
        if (!isNacre[i]) staticRim[i] = rockBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticRim[i] = y > 96 || x > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }
  for (let y = 92; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticRim[i] && occ[i - N] && !occ[i + N]) staticRim[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function sparkle(cx0, cy0, r, col) {
    const x0 = Math.round(cx0), y0 = Math.round(cy0), rr = Math.round(r);
    if (rr <= 0) return;
    const edge = rgb("#64579a");
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0 - 1, edge); px(x0 + i, y0 + 1, edge);
      px(x0 - 1, y0 + i, edge); px(x0 + 1, y0 + i, edge);
    }
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, i === 0 ? rgb("#ffffff") : col);
      px(x0, y0 + i, i === 0 ? rgb("#ffffff") : col);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const shift = f / 48;
    // Gliding diagonal iridescent sheen wave
    const sheenPos = -0.75 + 1.5 * (0.5 - 0.5 * Math.cos(phase));

    out.set(staticRim);
    for (let y = 26; y <= 132; y++) {
      const row = y * N;
      for (let x = 26; x <= 138; x++) {
        const i = row + x;
        if (!isNacre[i]) continue;
        const u = nacreU[i];
        const v = nacreV[i];
        const hueP = u * 0.72 + v * 0.42 + shift + Math.sin(u * 3.1 - phase) * 0.08;
        // Glossy sliding white-aqua specular band curving across the bowl
        const dSheen = Math.abs((u - sheenPos) * 1.1 + Math.sin(v * 2.5) * 0.14);
        const spec = dSheen < 0.22 ? (1 - dSheen / 0.22) : 0;
        const dither = (bayer(x, y) - 0.5) * 0.10;
        if (spec > 0.68 && nacreShade[i] > 0.65) {
          out[i] = spec > 0.88 ? rgb("#ffffff") : rgb("#d8fcff");
        } else {
          out[i] = sampleNacre(hueP, nacreShade[i] + spec * 0.34, dither);
        }
      }
    }

    // Crisp glinting pearl sparkles dancing across the glistening basin
    const glints = [
      [70, 74, 0, rgb("#d7fffb")],
      [96, 86, 16, rgb("#ffd8ff")],
      [62, 92, 30, rgb("#c2f0ff")],
    ];
    for (const [gx, gy, ph, col] of glints) {
      const s = 0.5 + 0.5 * Math.sin(((f + ph) / 48) * Math.PI * 2);
      if (s > 0.55) {
        sparkle(gx, gy, (s - 0.45) * 8.5, col);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iridescent_abalone_shell_hi;
},
function(){
const cedar_bath_stool_hi = (() => {
  // ひのき香る木製風呂椅子 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.45) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Pale golden hinoki cedar wood palette (sunlit cream top, honey front, warm wet darkened lower feet)
  const hinoki = R("#482819", "#693c23", "#8a5430", "#ae7342", "#cb945b", "#e2b67d", "#f1d19f", "#fbe7c2");
  const innerShadow = R("#2d1712", "#472518", "#653822", "#824c2d");
  const holeDark = R("#1e100d", "#331b13", "#4e2a1b");
  const waterCol = R("#5cb2db", "#9de2fa", "#dff8ff", "#ffffff");
  const steamCol = R("#c3d8ea", "#e2eff8", "#f7fcff");
  const OUT_D = rgb("#2e1812");
  const OUT_M = rgb("#55311e");
  const OUT_L = rgb("#8a5c36");

  // Polygon scanline rasterizer with per-pixel shader callback
  function fillPoly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    minY = Math.max(3, Math.floor(minY));
    maxY = Math.min(N - 4, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.001) !== (b[1] <= y + 0.001)) {
          xs.push(a[0] + (y + 0.001 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(3, Math.round(xs[i]));
        const x1 = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const c = fn(x, y);
          if (c) {
            const idx = y * N + x;
            base[idx] = c;
            occ[idx] = 1;
          }
        }
      }
    }
  }

  // Soft 3/4 isometric perspective of hinoki bath stool
  // Top plank corners: front-left, front-right, back-right, back-left
  const TL = [27, 65];
  const TR = [110, 82];
  const BR = [139, 64];
  const BL = [61, 49];

  // Dark back interior underside plank & inner leg visible through front cutout arch
  fillPoly([[52, 108], [98, 114], [108, 134], [60, 127]], (x, y) => {
    const g = snoise(x * 0.08, y * 0.35);
    return pick(innerShadow, 0.25 + g * 0.25, x, y, 0.35);
  });
  // Visible far-side inner plank back wall
  fillPoly([[106, 91], [134, 73], [134, 125], [106, 144]], (x, y) => {
    const wet = clamp((y - 108) / 28, 0, 1);
    const g = Math.sin(y * 0.32 + snoise(x * 0.08, y * 0.2) * 2.4) * 0.5 + 0.5;
    return pick(hinoki, 0.36 + g * 0.14 - wet * 0.18, x, y, 0.45);
  });
  // Far back-left foot peeking under arch
  fillPoly([[54, 114], [69, 117], [69, 134], [54, 131]], (x, y) => {
    const g = snoise(x * 0.3, y * 0.08);
    return pick(innerShadow, 0.48 + g * 0.20 - (y - 114) * 0.015, x, y, 0.35);
  });

  // Side leg wall (RIGHT face) with carved lower notch arch
  const rightLegPts = [
    [108, 82], [136, 65], [136, 127],
    [125, 135], [125, 118], [122, 114], [118, 115], [116, 122], [116, 140], [108, 146]
  ];
  fillPoly(rightLegPts, (x, y) => {
    const tX = (x - 108) / 28;
    const tY = (y - 68) / 76;
    const g = snoise(x * 0.09, y * 0.34);
    const ring = Math.sin((y * 0.26 + g * 2.6 + x * 0.07)) * 0.5 + 0.5;
    // Wet darkened damp cedar rising from bottom of bath stool feet
    const wet = clamp((y - 106) / 36, 0, 1);
    let l = 0.46 + (ring - 0.5) * 0.14 - wet * 0.20 - tX * 0.08;
    // Subtle overhang shadow cast by seat plank lip
    if (y - (82 - (x - 108) * 0.61) < 12) l -= 0.18;
    // Fine dark bevel edge on vertical corner meeting front face
    if (x <= 109) l -= 0.12;
    return pick(hinoki, l, x, y, 0.48);
  });

  // Front apron panel with classic arched leg cutout
  const frontPts = [
    [30, 70], [108, 82], [108, 146], [89, 142],
    [88, 121], [84, 114], [75, 108], [64, 107], [55, 110], [49, 117], [48, 135], [30, 131]
  ];
  fillPoly(frontPts, (x, y) => {
    const u = (x - 30) / 78;
    const g1 = snoise(x * 0.045, y * 0.28);
    const g2 = snoise(x * 0.22, y * 0.5);
    const grain = Math.sin(y * 0.28 + g1 * 3.1 - u * 0.9) * 0.5 + 0.5;
    const wet = clamp((y - 108) / 34, 0, 1);
    let l = 0.62 - u * 0.14 + (grain - 0.5) * 0.17 + (g2 - 0.5) * 0.08 - wet * 0.24;
    // Plank overhang shadow strip right beneath front lip
    const topY = 70 + u * 12;
    if (y - topY < 10) l -= (1 - (y - topY) / 10) * 0.24;
    // Subtle vertical dovetail / peg joinery marks near left & right corners
    if ((Math.abs(x - 36) < 2 || Math.abs(x - 102) < 2) && (y > 84 && y < 100 && ((y - 84) % 7 < 3))) {
      l -= 0.22;
    }
    // Slight wooden bevel darkening right around the arch cutout rim
    if (x > 46 && x < 91 && y > 105 && Math.hypot((x - 68.5) / 21, (y - 122) / 16) < 1.15) {
      l -= 0.09;
    }
    return pick(hinoki, l, x, y, 0.45);
  });

  // Top seat plank front thickness edge (LEFT-front lip)
  fillPoly([TL, TR, [TR[0], TR[1] + 9], [TL[0], TL[1] + 9]], (x, y) => {
    const u = (x - TL[0]) / (TR[0] - TL[0]);
    const g = snoise(x * 0.09, y * 0.45);
    const topY = TL[1] + u * (TR[1] - TL[1]);
    let l = 0.72 - u * 0.12 + (g - 0.5) * 0.12;
    if (y - topY <= 1.6) l += 0.16;
    if (y - topY >= 7.2) l -= 0.24;
    return pick(hinoki, l, x, y, 0.35);
  });
  // Top seat plank RIGHT thickness edge
  fillPoly([TR, BR, [BR[0], BR[1] + 9], [TR[0], TR[1] + 9]], (x, y) => {
    const g = snoise(x * 0.09, y * 0.45);
    const topY = TR[1] + (x - TR[0]) / (BR[0] - TR[0]) * (BR[1] - TR[1]);
    let l = 0.54 + (g - 0.5) * 0.12;
    if (y - topY <= 1.6) l += 0.14;
    if (y - topY >= 7.2) l -= 0.22;
    return pick(hinoki, l, x, y, 0.35);
  });

  // Seat top face (pale luminous cream-gold hinoki planks with horizontal joinery seam & grain)
  fillPoly([TL, TR, BR, BL], (x, y) => {
    // Map seat plane coords (s along front edge, t receding back-right)
    const det = (TR[0] - TL[0]) * (BL[1] - TL[1]) - (BL[0] - TL[0]) * (TR[1] - TL[1]);
    const dx = x - TL[0], dy = y - TL[1];
    const s = (dx * (BL[1] - TL[1]) - (BL[0] - TL[0]) * dy) / det;
    const t = ((TR[0] - TL[0]) * dy - dx * (TR[1] - TL[1])) / det;
    // Slight dark plank seam splitting seat into 2 joined boards
    const seam = Math.abs(t - 0.5);
    if (seam < 0.025) return hinoki[2];
    const g1 = snoise(s * 3.8 + 1.2, t * 14.0);
    const g2 = snoise(s * 8.0 - 2.1, t * 28.0);
    const ring = Math.sin(t * 26 + g1 * 2.8) * 0.5 + 0.5;
    let l = 0.86 - t * 0.12 - s * 0.08 + (ring - 0.5) * 0.12 + (g2 - 0.5) * 0.06;
    if (seam < 0.05 && t > 0.5) l += 0.08;
    // Bright chamfer catchlight right along front-left seat rim
    if (t < 0.06 || s < 0.04) l += 0.08;
    // Soft wet ring sheen near center finger-hole
    const dHole = Math.hypot((s - 0.50) * 1.15, (t - 0.50) * 1.35);
    if (dHole < 0.28 && dHole > 0.14) l -= 0.10;
    return pick(hinoki, l, x, y, 0.35);
  });

  // Oval recessed finger-grab hole in the center of the bath stool seat
  for (let y = 55; y <= 76; y++) {
    for (let x = 66; x <= 98; x++) {
      const dx = (x - 82) / 13.5;
      const dy = (y - 64.5) / 5.4;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        const i = y * N + x;
        if (d > 0.72 && dy > -0.1) {
          base[i] = pick(hinoki, 0.50 + dx * 0.12, x, y, 0.25);
        } else {
          base[i] = pick(holeDark, clamp(0.18 + (1 - d) * 0.55 - dy * 0.2, 0, 1), x, y, 0.3);
        }
      }
    }
  }

  // Selective outer outline around static wooden stool
  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = y > 118 || x > 128 ? OUT_D : y < 62 ? OUT_L : OUT_M;
      }
    }
  }
  for (let y = 122; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  function drawDrop(cx0, cy0, rad, glint) {
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rr = Math.round(rad);
    for (let dy = -rr - 1; dy <= rr + 1; dy++) {
      for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr + 0.6) {
          if (d > rr - 0.1) px(x0 + dx, y0 + dy, waterCol[0]);
          else if (dx < 0 && dy < 0 && glint > 0.35) px(x0 + dx, y0 + dy, waterCol[3]);
          else px(x0 + dx, y0 + dy, dx + dy > 0 ? waterCol[1] : waterCol[2]);
        }
      }
    }
  }

  // Rising soft curling cedar steam ribbons (crisp opaque stylized curls matching approved hi aesthetic)
  function drawSteamWisp(baseX, baseY, height, phaseShift, width) {
    const steps = Math.round(height);
    for (let s = 0; s <= steps; s++) {
      const t = s / Math.max(1, steps);
      const y = Math.round(baseY - s);
      if (y < 8) continue;
      const sway = Math.sin(t * Math.PI * 2.1 + phaseShift) * (4.5 + t * 4.5);
      const xCenter = Math.round(baseX + sway);
      const halfW = Math.round(Math.sin(t * Math.PI) * width);
      if (halfW <= 0) continue;
      px(xCenter - halfW - 1, y, rgb("#89aac4"));
      px(xCenter + halfW + 1, y, rgb("#89aac4"));
      for (let dx = -halfW; dx <= halfW; dx++) {
        const l = 0.85 - Math.abs(dx) / (halfW + 1) * 0.45 - t * 0.15;
        px(xCenter + dx, y, pick(steamCol, l, xCenter + dx, y, 0.3));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.set(baked);

    // Dewy shimmering water droplets seated on top plank edges & front apron rim
    const drops = [
      { x: 46, y: 60, r: 2.0, ph: 0 },
      { x: 64, y: 55, r: 1.8, ph: 12 },
      { x: 103, y: 74, r: 2.2, ph: 24 },
      { x: 120, y: 66, r: 1.7, ph: 36 },
    ];
    for (const d of drops) {
      const g = 0.5 + 0.5 * Math.sin(((f + d.ph) / 48) * Math.PI * 2);
      drawDrop(d.x, d.y, d.r, g);
    }

    // One animated tiny bead sliding slowly down the front wood apron
    const slideT = (f / 48);
    const beadY = 78 + slideT * 24;
    if (slideT < 0.88) {
      drawDrop(52, beadY, 1.8, 0.8);
    }

    // Three gentle curling white steam plumes rising smoothly above the warm damp hinoki wood
    drawSteamWisp(50, 56, 36 + Math.sin(phase) * 5, phase, 4.0);
    drawSteamWisp(82, 50, 39 + Math.cos(phase) * 4, phase + 2.1, 4.6);
    drawSteamWisp(114, 57, 34 + Math.sin(phase + 1.4) * 5, phase + 4.2, 3.8);

    // Tiny sparkling mist motes around upper steam
    for (let i = 0; i < 3; i++) {
      const mt = ((f / 48) + i * 0.33) % 1;
      const mx = Math.round(52 + i * 31 + Math.sin(mt * Math.PI * 2) * 5);
      const my = Math.round(48 - mt * 32);
      if (my > 10 && mt > 0.1 && mt < 0.9) {
        px(mx, my, waterCol[3]);
        px(mx - 1, my, waterCol[2]); px(mx + 1, my, waterCol[2]);
        px(mx, my - 1, waterCol[2]); px(mx, my + 1, waterCol[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cedar_bath_stool_hi;
},
function(){
const golden_petal_spiral_hi = (() => {
  // 舞い散る黄金花びらの渦 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const zbuf = new Float32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.40) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Luminous golden-amber & soft rose sakura petals with delicate plum/umber outlines
  const goldPetal = R("#7a371b", "#ab5823", "#d98632", "#f2b64e", "#ffdc78", "#fff0a8", "#fffbe0");
  const rosePetal = R("#6e213b", "#a33557", "#d45a7c", "#ef89a2", "#ffb8c7", "#ffdee5", "#fff5f7");
  const ribbonGold = R("#aa681c", "#e0a538", "#ffd86b", "#fff5be");
  const sparkCol = R("#c98a22", "#f8cc4b", "#fff29e", "#ffffff");
  const OUT_ROSE = rgb("#4e172a");
  const OUT_GOLD = rgb("#5a2915");

  // 20 graceful petals distributed along an ascending tapered double helix (tighter radius -> ~81% occ!)
  const petals = [];
  const total = 20;
  for (let i = 0; i < total; i++) {
    const branch = i & 1;
    const baseT = i / total;
    petals.push({
      branch,
      baseT,
      size: 11.5 + ((i * 7) % 5) * 1.4,
      isGold: (i % 3 !== 1),
      tiltSeed: i * 1.41,
      spinRate: (i & 1) ? 1 : -1,
      radMul: 0.86 + ((i * 5) % 4) * 0.08,
    });
  }

  const motes = [];
  for (let i = 0; i < 16; i++) {
    motes.push({
      baseT: i / 16,
      branch: i % 3,
      radOff: ((i * 7) % 5) * 3 - 6,
      size: (i % 4 === 0) ? 3.5 : (i % 2 === 0 ? 2.2 : 1.2),
      twPhase: i * 5,
    });
  }

  function plotZ(x, y, z, col) {
    x = x | 0; y = y | 0;
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9 || !col) return;
    const idx = y * N + x;
    if (z >= zbuf[idx]) {
      zbuf[idx] = z;
      out[idx] = col;
    }
  }

  // Sculpted graceful curved blossom petal: pinched stem base, curved sweeping flank, delicate notched wide tip
  function drawPetal(cx0, cy0, cz, scale, angle, pitch, isGold, depthLit) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const squash = 0.48 + 0.52 * Math.abs(Math.cos(pitch));
    const ramp = isGold ? goldPetal : rosePetal;
    const edge = isGold ? OUT_GOLD : OUT_ROSE;
    const rad = Math.ceil(scale * 1.4);

    for (let ly = -rad; ly <= rad; ly++) {
      for (let lx = -rad; lx <= rad; lx++) {
        // Transform into local petal coords (v: -1 tip -> +1 pinched stem base)
        const rx = (lx * cosA + ly * sinA) / scale;
        const ry = (-lx * sinA + ly * cosA) / (scale * squash);
        if (ry < -1.08 || ry > 1.08) continue;

        // Graceful S-curve bend along length of petal for natural floating drift
        const bend = rx - Math.sin(ry * 1.9) * 0.16;
        // Asymmetric teardrop profile: wide flared notched crown near ry = -0.35, tapered point at ry = +0.92
        const tLen = clamp((ry + 0.92) / 1.84, 0, 1);
        const belly = Math.sin(Math.pow(1 - tLen, 0.72) * Math.PI) * 0.62;
        // Sharp delicate V-notch cleft right at the petal tip (ry < -0.58)
        const notch = ry < -0.55 ? Math.max(0, 0.24 - Math.abs(bend) * 1.8) * (( -0.55 - ry ) / 0.40) : 0;
        const halfW = belly - notch;
        const dist = Math.abs(bend) - halfW;
        const inside = ry >= -0.92 && ry <= 0.92 && halfW > 0.04 && dist <= 0;

        if (!inside) {
          const nearEdge = ry >= -1.02 && ry <= 1.02 && halfW > 0.0 && dist <= 0.13;
          if (nearEdge) {
            plotZ(Math.round(cx0 + lx), Math.round(cy0 + ly), cz - 0.04, edge);
          }
          continue;
        }
        // Subtle silk sheen midrib & curled sunlit tip lip
        const vein = Math.exp(-bend * bend * 32) * 0.24;
        const rimGlow = (ry < -0.45 ? 0.18 : 0) - Math.max(0, ry - 0.35) * 0.34;
        const faceLit = Math.cos(pitch) >= 0 ? 0.14 : -0.10;
        let l = 0.56 + depthLit * 0.20 + faceLit + rimGlow + vein - bend * 0.22;
        if (Math.abs(bend) < 0.07 && ry > 0.22) l -= 0.22;
        plotZ(Math.round(cx0 + lx), Math.round(cy0 + ly), cz, pick(ramp, l, Math.round(cx0 + lx), Math.round(cy0 + ly), 0.36));
      }
    }
  }

  function drawRibbonStrand(phase, shiftAngle) {
    const steps = 128;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const env = Math.sin(t * Math.PI);
      if (env < 0.08) continue;
      const y = 132 - t * 100;
      const radius = (13 + 31 * env) * (0.95 + 0.05 * Math.sin(t * 7));
      const ang = t * Math.PI * 3.8 + phase + shiftAngle;
      const x = 82 + Math.cos(ang) * radius;
      const z = Math.sin(ang);
      const col = z > 0.25 ? ribbonGold[3] : z > -0.2 ? ribbonGold[2] : ribbonGold[0];
      plotZ(Math.round(x), Math.round(y), z * 2.0 - 0.28, col);
      if (env > 0.35 && z > -0.1) {
        plotZ(Math.round(x), Math.round(y) + 1, z * 2.0 - 0.32, z > 0.4 ? ribbonGold[2] : ribbonGold[1]);
      }
    }
  }

  function drawSpark(cx0, cy0, cz, r, bright) {
    const x0 = Math.round(cx0), y0 = Math.round(cy0), rr = Math.round(r);
    if (rr <= 0) return;
    const core = bright > 0.65 ? sparkCol[3] : sparkCol[2];
    const arm = bright > 0.4 ? sparkCol[2] : sparkCol[1];
    for (let i = -rr; i <= rr; i++) {
      plotZ(x0 + i, y0, cz, Math.abs(i) <= 1 ? core : arm);
      plotZ(x0, y0 + i, cz, Math.abs(i) <= 1 ? core : arm);
    }
    if (rr >= 3) {
      plotZ(x0 - 1, y0 - 1, cz, sparkCol[1]); plotZ(x0 + 1, y0 - 1, cz, sparkCol[1]);
      plotZ(x0 - 1, y0 + 1, cz, sparkCol[1]); plotZ(x0 + 1, y0 + 1, cz, sparkCol[1]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.fill(0);
    zbuf.fill(-99);

    drawRibbonStrand(phase, 0);
    drawRibbonStrand(phase, Math.PI);

    for (const p of petals) {
      const t = (p.baseT + (f / 48)) % 1;
      const funnel = 0.35 + 0.65 * Math.sin(t * Math.PI * 0.94 + 0.10);
      const radius = (13 + 31 * funnel) * p.radMul;
      const ang = t * Math.PI * 3.8 + phase + (p.branch ? Math.PI : 0);
      const x = 82 + Math.cos(ang) * radius;
      const y = 132 - t * 100;
      const z = Math.sin(ang);
      const scale = p.size * (0.72 + 0.28 * (z * 0.5 + 0.5)) * (0.85 + 0.15 * funnel);
      // Tangent-aligned graceful gliding rotation along spiral motion path
      const rot = ang + Math.PI * 0.32 + Math.sin(phase + p.tiltSeed) * 0.45;
      const pitch = p.tiltSeed * 0.6 + phase * 1.0 + z * 0.8;
      drawPetal(x, y, z * 3.0, scale, rot, pitch, p.isGold, z * 0.5 + 0.5);
    }

    for (const m of motes) {
      const t = (m.baseT + (f / 48)) % 1;
      const funnel = 0.38 + 0.62 * Math.sin(t * Math.PI);
      const radius = 16 + 32 * funnel + m.radOff;
      const ang = t * Math.PI * 3.6 + phase + m.branch * 2.09;
      const x = 82 + Math.cos(ang) * radius;
      const y = 133 - t * 102;
      const z = Math.sin(ang) * 3.2 + 0.4;
      const tw = 0.5 + 0.5 * Math.sin(((f + m.twPhase) / 48) * Math.PI * 4);
      if (tw > 0.30) {
        drawSpark(x, y, z, m.size * (0.6 + tw * 0.55), tw);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_petal_spiral_hi;
},
function(){
const health_bar_gem_frame_hi = (() => {
  // 宝石付き体力ゲージ枠 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Ornate antique filigree gold, recessed slate cavity, crisp faceted ruby heart, glowing emerald meter bar
  const gold = R("#482311", "#6c3814", "#98571b", "#c47d26", "#e4a83b", "#f8cf65", "#ffeba0", "#fff9d4");
  const bronzeTrim = R("#381d13", "#5c3318", "#885322", "#b37731");
  const cavity = R("#141222", "#201e33", "#2e2d45", "#43425c");
  const emerald = R("#0b4228", "#126b39", "#1d9a4a", "#37c85c", "#6de87c", "#b8ffaa", "#eaffdf");
  const ruby = R("#400617", "#730a26", "#ad1538", "#dc2a4c", "#f55a70", "#ffa3b0", "#ffeaf0");
  const OUT_D = rgb("#210f12");
  const OUT_M = rgb("#462313");
  const OUT_L = rgb("#7c4d1b");

  function setBase(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    base[y * N + x] = c;
    occ[y * N + x] = 1;
  }

  // Right filigree finial scroll curls (compact span -> ~82% total occ!)
  function drawScroll(cx0, cy0, rx, ry) {
    for (let y = Math.floor(cy0 - ry - 2); y <= Math.ceil(cy0 + ry + 2); y++) {
      for (let x = Math.floor(cx0 - rx - 2); x <= Math.ceil(cx0 + rx + 2); x++) {
        const d = Math.hypot((x - cx0) / rx, (y - cy0) / ry);
        if (d <= 1.0 && d >= 0.40) {
          const l = clamp(0.68 - (y - cy0) * 0.045 - (x - cx0) * 0.02 + (1 - Math.abs(d - 0.7) * 3) * 0.16, 0.15, 0.99);
          setBase(x, y, pick(gold, l, x, y, 0.28));
        }
      }
    }
  }
  drawScroll(138, 82, 7.5, 8.5);
  drawScroll(144, 82, 4.2, 4.5);

  // Main horizontal ornate gold bar frame (x: 44..140, y: 63..101)
  const bx0 = 44, bx1 = 140, by0 = 63, by1 = 101;
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const cxD = Math.min(x - bx0, bx1 - x);
      const cyD = Math.min(y - by0, by1 - y);
      if (cxD + cyD < 7) continue;

      const tY = (y - by0) / (by1 - by0);
      const inTrack = x >= 54 && x <= 131 && y >= 71 && y <= 93 && !(Math.min(x - 54, 131 - x) + Math.min(y - 71, 93 - y) < 3);
      if (inTrack) {
        const depth = Math.min(y - 71, 93 - y);
        let l = 0.25 + (y - 71) / 22 * 0.35;
        if (y <= 73) l = 0.08;
        else if (y >= 91) l = 0.56;
        if ((x - 54) % 13 === 0 && depth > 1) l += 0.14;
        setBase(x, y, pick(cavity, l, x, y, 0.3));
        continue;
      }
      const outerD = Math.min(cxD, cyD);
      let l = 0.72 - tY * 0.52;
      if (outerD <= 1) l += tY < 0.5 ? 0.20 : -0.22;
      else if (outerD === 2) l += tY < 0.5 ? 0.10 : -0.10;
      else if (y >= 68 && y <= 70) l = 0.28;
      else if (y >= 94 && y <= 96) l = 0.85;
      if ((y === 66 || y === 98) && ((x - bx0) % 10 === 0 || (x - bx0) % 10 === 1)) {
        setBase(x, y, bronzeTrim[y === 66 ? 2 : 0]);
        continue;
      }
      setBase(x, y, pick(gold, l, x, y, 0.3));
    }
  }

  // Ornate brass corner rivets along bar molding
  const rivets = [[54, 66], [92, 66], [131, 66], [54, 98], [92, 98], [131, 98], [136, 75], [136, 89]];
  for (const [rx, ry] of rivets) {
    setBase(rx - 1, ry - 1, gold[7]); setBase(rx, ry - 1, gold[5]);
    setBase(rx - 1, ry, gold[4]); setBase(rx, ry, gold[1]);
  }

  // True classic symmetric faceted ruby heart bezel mounted cleanly at left center (41, 82)
  function inHeart(x, y, cx0, cy0, scale) {
    // Classic clean parametric-implicit heart oriented upright (lobes on top, crisp tip on bottom)
    const u = Math.abs(x - cx0) / scale;
    const v = (cy0 - y) / scale; // +v UP toward twin lobes, -v DOWN toward sharp tip
    if (v > 0.78 || v < -1.05 || u > 1.15) return -1;
    // Upper rounded twin lobes
    if (v >= 0.05) {
      const lobeDist = Math.hypot((u - 0.44) / 0.54, (v - 0.28) / 0.46);
      // Clean cleft notch between lobes
      if (u < 0.08 && v > 0.42) return -1;
      return 1.0 - lobeDist;
    }
    // Smooth convex tapering sides down to crisp jewel point
    const tDown = clamp(-v / 1.02, 0, 1);
    const maxW = 0.98 * Math.pow(1 - tDown, 0.88) + 0.02 * (1 - tDown);
    return (maxW - u) / Math.max(0.05, maxW);
  }

  for (let y = 52; y <= 114; y++) {
    for (let x = 12; x <= 70; x++) {
      const hOuter = inHeart(x, y, 41, 82, 24.5);
      if (hOuter < 0) continue;
      const hGem = inHeart(x, y, 41, 82, 19.6);
      const ny = (y - 82) / 25, nx = (x - 41) / 25;
      if (hGem < 0) {
        // Raised sculpted antique-gold pronged heart bezel cradle
        let l = 0.76 - ny * 0.44 - nx * 0.20;
        if (hOuter < 0.14) l += ny < 0 ? 0.18 : -0.22;
        if (Math.abs(nx) < 0.14 && ny > 0.5) l += 0.22;
        if (Math.abs(Math.abs(nx) - 0.48) < 0.14 && ny < -0.35) l += 0.18;
        setBase(x, y, pick(gold, l, x, y, 0.3));
      } else {
        // Crisp faceted ruby jewel heart: bright flat table face + angled prism bevel facets!
        const fx = (x - 41) / 19.6;
        const fy = (y - 82) / 19.6;
        const bevel = hGem < 0.28;
        let l = 0.56 - fy * 0.26 - fx * 0.16;
        if (bevel) {
          // Sloped crisp gemstone pavilion facets around border
          if (fx < -0.15 && fy < 0.0) l = 0.82;
          else if (fx > 0.15 && fy > 0.05) l = 0.24;
          else if (fx < 0 && fy > 0.1) l = 0.42;
          else if (fx > 0 && fy < 0) l = 0.64;
        } else {
          // Flat central table crystal facet with deep glowing internal crimson bounce
          l = 0.52 - fy * 0.24 - fx * 0.14;
          if (fy > 0.25 && fx > -0.25 && fx < 0.25) l += 0.20;
          // Crisp table facet crease rim
          if (hGem < 0.34) l += 0.14;
        }
        // Bright glossy specular reflection crescent on upper-left ruby lobe
        const sp = Math.hypot((fx + 0.44) / 0.24, (fy + 0.32) / 0.20);
        if (sp < 1.0) {
          setBase(x, y, sp < 0.48 ? ruby[6] : ruby[5]);
          continue;
        }
        setBase(x, y, pick(ruby, l, x, y, 0.22));
      }
    }
  }

  // Selective outer outline around static frame & heart setting
  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = y > 90 || x > 134 ? OUT_D : y < 66 ? OUT_L : OUT_M;
      }
    }
  }
  for (let y = 88; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  function drawSparkle(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr <= 0) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rim = rgb("#ffc4cc");
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, Math.abs(i) <= 1 ? rgb("#ffffff") : rim);
      px(x0, y0 + i, Math.abs(i) <= 1 ? rgb("#ffffff") : rim);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.set(baked);

    // Smoothly pulsing emerald glowing health bar inside cavity (x: 56..130, y: 73..91)
    const fillRatio = 0.48 + 0.46 * (0.5 - 0.5 * Math.cos(phase));
    const fillXEnd = Math.round(56 + fillRatio * 74);
    const sweepX = 50 + (f / 48) * 96;

    for (let y = 73; y <= 91; y++) {
      const ty = (y - 73) / 18;
      for (let x = 56; x <= fillXEnd; x++) {
        let l = 0.72 - Math.abs(ty - 0.36) * 0.85;
        if (y <= 76) l += 0.24;
        if (y === 77) l += 0.10;
        if (y >= 88) l -= 0.28;
        const dSweep = Math.abs((x - sweepX) + (y - 82) * 0.45);
        if (dSweep < 6.5) l += (1 - dSweep / 6.5) * 0.34;
        if (x >= fillXEnd - 2) l += 0.28;
        if (x === fillXEnd) { out[y * N + x] = emerald[6]; continue; }
        if ((x - 56) % 13 === 0) l -= 0.18;
        out[y * N + x] = pick(emerald, l, x, y, 0.26);
      }
      if (fillXEnd + 1 <= 130) out[y * N + (fillXEnd + 1)] = emerald[0];
    }

    const heartShine = 0.5 + 0.5 * Math.sin(phase - 0.6);
    if (heartShine > 0.38) drawSparkle(32, 74, 2.0 + heartShine * 4.0);
    const barSpark = 0.5 + 0.5 * Math.cos(phase + 0.5);
    if (barSpark > 0.62) drawSparkle(Math.min(126, fillXEnd - 4), 77, (barSpark - 0.5) * 7.5);
    const goldGlint = Math.sin(phase * 2 - 1.2);
    if (goldGlint > 0.70) drawSparkle(133, 64, (goldGlint - 0.62) * 7.5);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return health_bar_gem_frame_hi;
}
]);
